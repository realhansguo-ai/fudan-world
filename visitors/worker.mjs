import {dashboard} from './dashboard.mjs'
import {readBoard,postNote,editBoard} from './board.mjs'
import {estimatedPlayers} from '../visitor-count.js'

const dayAt = ms => new Date(ms+8*3600000).toISOString().slice(0,10)
const hash = async value => {
  const data = await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value))
  return Array.from(new Uint8Array(data),x=>x.toString(16).padStart(2,'0')).join('')
}
const total = 'SELECT played FROM totals WHERE id=1'
// Some clients stream requests without Content-Length. Bound the actual bytes.
async function readJSON(req,limit){
  if(!req.body)return null
  const reader=req.body.getReader(),bytes=new Uint8Array(limit)
  let size=0
  while(true){
    const {done,value}=await reader.read()
    if(done)break
    if(size+value.byteLength>bytes.length){
      await reader.cancel()
      return null
    }
    bytes.set(value,size)
    size+=value.byteLength
  }
  try{return JSON.parse(new TextDecoder().decode(bytes.subarray(0,size)))}catch{return null}
}
async function summary(db,now) {
  const since=dayAt(now-13*86400000)
  const [all,stamps,active,first,checks]=await db.batch([
    db.prepare(total),
    db.prepare('SELECT count(*) AS n FROM stamps'),
    ...['daily','players','stamps'].map(table=>db.prepare(
      'SELECT day,count(*) AS n FROM '+table+' WHERE day>=? GROUP BY day'
    ).bind(since))
  ])
  const count=(result,day)=>result.results.find(row=>row.day===day)?.n??0
  const days=Array.from({length:14},(_,i)=>{
    const day=dayAt(now-i*86400000)
    return {day,active:count(active,day),first:count(first,day),checks:count(checks,day)}
  })
  const {played}=all.results[0]
  return {played,estimated:estimatedPlayers(played),stamps:stamps.results[0].n,days}
}

export default {
  async fetch(req,env) {
    const url=new URL(req.url),path=url.pathname,origin=req.headers.get('Origin')
    const headers={
      'Cache-Control':'no-store','X-Content-Type-Options':'nosniff',
      'Referrer-Policy':'no-referrer','Vary':'Origin'
    }
    const json=(data,status=200)=>Response.json(data,{status,headers})
    const error=status=>json({error:status},status)
    if(path==='/admin'&&req.method==='GET'){
      const nonce=crypto.randomUUID()
      return new Response(dashboard(nonce),{headers:{...headers,
        'Content-Type':'text/html; charset=utf-8','X-Robots-Tag':'noindex',
        'Content-Security-Policy':"default-src 'none'; frame-ancestors 'none'; form-action 'none'; connect-src 'self'; style-src 'unsafe-inline'; script-src 'nonce-"+nonce+"'"
      }})
    }
    const admin=path==='/api/admin'||path==='/api/admin/board'
    if(origin&&origin!==url.origin){
      if(admin||origin!==env.GAME_ORIGIN)return error(403)
      headers['Access-Control-Allow-Origin']=origin
      headers['Access-Control-Allow-Headers']='Content-Type'
      headers['Access-Control-Allow-Methods']='GET, POST'
      headers['Access-Control-Max-Age']='3600'
    }
    if(req.method==='OPTIONS')return new Response(null,{status:204,headers})
    try {
      const db=env.DB,now=Date.now(),day=dayAt(now)
      if(path==='/api/total'&&req.method==='GET')return json(await db.prepare(total).first())
      if(!admin&&!['/api/play','/api/stamp','/api/board','/api/notes'].includes(path))return error(404)
      const key=(admin?'admin:':path+':')+(req.headers.get('CF-Connecting-IP')||'local')
      if(!(await env.LIMIT.limit({key})).success)return error(429)
      if(path==='/api/board'){
        if(req.method!=='GET')return error(405)
        const before=Number(url.searchParams.get('before')??Number.MAX_SAFE_INTEGER)
        if(!Number.isSafeInteger(before)||before<1)return error(400)
        return json(await readBoard(db,before))
      }
      if(admin){
        if(!env.ADMIN_KEY||req.headers.get('Authorization')!=='Bearer '+env.ADMIN_KEY)return error(401)
        if(path==='/api/admin/board'){
          if(req.method!=='POST'||req.headers.get('Content-Type')!=='application/json')return error(405)
          return await editBoard(db,await readJSON(req,16384),day)?json({ok:true}):error(400)
        }
        if(req.method!=='GET')return error(405)
        return json(await summary(db,now))
      }
      if(req.method!=='POST')return error(405)
      if(!origin||req.headers.get('Content-Type')!=='application/json')return error(403)
      const note=path==='/api/notes',limit=note?768:100
      if(Number(req.headers.get('Content-Length'))>limit)return error(413)
      const data=await readJSON(req,limit),id=note?data?.id:data
      if(typeof id!=='string'||!/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(id))return error(400)
      if(note){
        const result=await postNote(db,data,await hash('board:'+id),day,now)
        return json(result,result.error??200)
      }
      const visitor=await hash(id)
      if(path==='/api/play'){
        const results=await db.batch([
          db.prepare('INSERT OR IGNORE INTO players(visitor,day) VALUES(?,?)').bind(visitor,day),
          db.prepare('INSERT OR IGNORE INTO daily(day,visitor) VALUES(?,?)').bind(day,visitor),
          db.prepare(total)
        ])
        return json({...results[2].results[0],day})
      }
      const [,stamp]=await db.batch([
        db.prepare('INSERT OR IGNORE INTO stamps(visitor,day) VALUES(?,?)').bind(visitor,day),
        db.prepare('SELECT number,day FROM stamps WHERE visitor=?').bind(visitor)
      ])
      return json(stamp.results[0])
    }catch{return error(503)}
  }
}
