import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import test from 'node:test'
import worker from './worker.mjs'

const origin='https://game.example'
function fixture(){
 const db=new DatabaseSync(':memory:')
 db.exec(readFileSync(new URL('./schema.sql',import.meta.url),'utf8'))
 db.exec(readFileSync(new URL('./board.sql',import.meta.url),'utf8'))
 function query(sql,args=[]){
  const statement=db.prepare(sql)
  return {
   bind:(...values)=>query(sql,values),
   first:()=>statement.get(...args),
   run:()=>statement.run(...args),
   all:()=>({results:statement.all(...args)})
  }
 }
 const env={DB:{prepare:query,batch:statements=>statements.map(s=>s.all())},
  ADMIN_KEY:'test',GAME_ORIGIN:origin,LIMIT:{limit:()=>({success:true})}}
 const call=(path,id,headers={})=>{
  const body=JSON.stringify(id)
  return worker.fetch(new Request('https://api.example/api/'+path,{method:body?'POST':'GET',body,
   headers:{...(body?{'Content-Type':'application/json',origin}:{}),...headers}}),env)
 }
 const admin=()=>call('admin',undefined,{Authorization:'Bearer test'}).then(r=>r.json())
 return {db,env,call,admin}
}
test('parallel check-ins retain one number per browser, distinct from play counts',async()=>{
 const {call,admin,db}=fixture()
 const id=crypto.randomUUID(),other=crypto.randomUUID()
 const results=await Promise.all([id,id,other,id].map(x=>call('stamp',x).then(r=>r.json())))
 assert.deepEqual(results.map(r=>r.number),[1,1,2,1])
 assert.notEqual(db.prepare('SELECT visitor FROM stamps WHERE number=1').get().visitor,id)
 assert.deepEqual(await (await call('total')).json(),{played:0})
 await Promise.all([id,id,id].map(x=>call('play',x)))
 assert.deepEqual(await (await call('total')).json(),{played:1})
 const report=await admin()
 assert.equal(report.stamps,2)
 assert.deepEqual(report.days[0],{day:results[0].day,active:1,first:1,checks:2})
 assert.equal(report.days.length,14)
})
test('historical estimate includes the first measured player and never creates visits',async()=>{
 const {call,admin}=fixture()
 const id=crypto.randomUUID()
 const initial=await admin()
 assert.equal(initial.estimated,226)
 assert.equal(initial.played,0)
 await call('play',id)
 assert.equal((await admin()).estimated,226)
 await call('play',crypto.randomUUID())
 await call('play',id)
 const report=await admin()
 assert.equal(report.estimated,227)
 assert.equal(report.played,2)
 assert.equal(report.days[0].active,2)
 assert.equal(report.stamps,0)
})
test('reject invalid writes and protect analytics',async()=>{
 const {call,env}=fixture()
 assert.equal((await call('play','bad')).status,400)
 assert.equal((await call('play','x'.repeat(101))).status,400)
 assert.equal((await call('play',crypto.randomUUID(),{'Content-Length':'101'})).status,413)
 assert.equal((await call('stamp',crypto.randomUUID(),{origin:'https://unrelated.example'})).status,403)
 assert.equal((await call('admin')).status,401)
 assert.equal((await call('admin',undefined,{Authorization:'Bearer wrong'})).status,401)
 env.LIMIT.limit=()=>({success:false})
 assert.equal((await call('stamp',crypto.randomUUID())).status,429)
})
test('midnight in Shanghai separates daily players while keeping their first stamp',async t=>{
 const {call,admin}=fixture()
 const id=crypto.randomUUID()
 t.mock.timers.enable({apis:['Date'],now:Date.parse('2026-12-15T15:59:59Z')})
 await call('play',id)
 await call('stamp',id)
 t.mock.timers.tick(2000)
 await call('play',id)
 assert.equal((await (await call('stamp',id)).json()).day,'2026-12-15')
 const report=await admin()
 assert.equal(report.played,1)
 assert.deepEqual(report.days[0],{day:'2026-12-16',active:1,first:0,checks:0})
})
test('public board is anonymous, retry-safe and separate from statistics',async t=>{
 const {call,admin}=fixture()
 const data={id:crypto.randomUUID(),body:'  路过三教，还是很想念这里。  ',color:'mint'}
 t.mock.timers.enable({apis:['Date'],now:Date.parse('2026-12-16T04:00:00Z')})
 assert.deepEqual(await (await call('board')).json(),{announcement:null,releases:[],notes:[],next:null})
 assert.equal((await call('notes',{...data,body:'  '})).status,400)
 assert.equal((await call('notes',{...data,body:'长'.repeat(81)})).status,400)
 assert.equal((await call('notes',{...data,body:'https://example.com'})).status,422)
 assert.equal((await call('notes',{...data,color:'wrong'})).status,400)
 assert.equal((await call('notes',data,{origin:'https://other.example'})).status,403)
 for(let i=0;i<2;i++)assert.deepEqual(await (await call('notes',data)).json(),{id:1})
 const {notes}=await (await call('board')).json()
 assert.deepEqual(notes,[{id:1,body:data.body.trim(),day:'2026-12-16',color:'mint'}])
 assert.equal((await call('notes',{...data,body:'太快了'})).status,429)
 for(const body of ['第二张','第三张','第四张']){
  t.mock.timers.tick(61000)
  assert.equal((await call('notes',{...data,body})).status,body==='第四张'?429:200)
 }
 t.mock.timers.tick(86400000)
 assert.equal((await call('notes',data)).status,200)
 assert.equal((await admin()).played,0)
 assert.equal((await admin()).stamps,0)
})
test('only the administrator can publish announcements or remove notes',async()=>{
 const {call}=fixture()
 const board=async(path='board')=>(await call(path)).json()
 const edit=(action,extra={})=>call('admin/board',{action,...extra},{origin:'https://api.example',Authorization:'Bearer test'})
 assert.equal((await call('admin/board',{action:'publish',body:'no'},{origin:'https://api.example'})).status,401)
 assert.equal((await call('admin/board',{action:'unpin'},{Authorization:'Bearer test'})).status,403)
 assert.equal((await edit('publish',{body:' '})).status,400)
 assert.equal((await edit('publish',{body:'欢迎！'})).status,200)
 assert.equal((await board()).announcement.body,'欢迎！')
 const letter='春'.repeat(2000)
 assert.equal((await edit('publish',{body:letter})).status,200)
 assert.equal((await edit('publish',{body:letter+'夏'})).status,400)
 assert.equal((await board()).announcement.body,letter)
 await edit('publish',{body:'第二版'})
 for(let i=0;i<14;i++)await call('notes',{id:crypto.randomUUID(),body:'便签 '+i,color:'lemon'})
 const first=await board()
 assert.equal(first.notes.length,12)
 assert.equal(first.announcement.body,'第二版')
 assert.deepEqual((await board('board?before='+first.next)).notes.map(n=>n.id),[2,1])
 assert.equal((await call('board?before=a')).status,400)
 assert.equal((await edit('remove',{id:14})).status,200)
 assert.equal((await board()).notes[0].id,13)
 await edit('unpin')
 assert.equal((await board()).announcement,null)
})
test('only admins may maintain dated releases, independent of the letter and notes',async()=>{
 const {call}=fixture()
 const headers={origin:'https://api.example',Authorization:'Bearer test'}
 const edit=data=>call('admin/board',data,headers)
 const read=async()=>(await call('board')).json()
 const log={action:'release',day:'2026-12-16',body:'换装系统',kind:'dev'}
 await edit({action:'publish',body:'Hans'})
 await call('notes',{id:crypto.randomUUID(),body:'保留便签',color:'mint'})
 assert.equal((await call('admin/board',log,{origin:headers.origin})).status,401)
 for(const bad of [{day:'2026-02-30'},{day:'12.16'},{body:' '},{kind:'other'},{id:-1},{body:'x'.repeat(201)}]){
  assert.equal((await edit({...log,...bad})).status,400)
 }
 await edit({...log,body:'雨天'})
 await edit({...log,day:'2026-12-15',kind:'live',body:'邯郸校区'})
 await edit(log)
 await edit(log)
 const {releases}=await read()
 assert.deepEqual(releases.map(r=>r.body),['换装系统','雨天','邯郸校区'])
 const id=releases[0].id
 assert.equal((await edit({...log,id,kind:'live'})).status,200)
 assert.equal((await read()).releases[0].kind,'live')
 assert.equal((await edit({action:'withdraw',id})).status,200)
 const after=await read()
 assert.equal(after.releases.length,2)
 assert.equal(after.announcement.body,'Hans')
 assert.equal(after.notes[0].body,'保留便签')
})
