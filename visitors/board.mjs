// Only published text and dates leave the service. No handles or author links.
export async function readBoard(db,cursor){
 const [pinned,page,log]=await db.batch([
  db.prepare('SELECT body,day FROM announcements WHERE id=1'),
  db.prepare("SELECT id,body,color,day FROM notes WHERE body<>'' AND id<? ORDER BY id DESC LIMIT 13").bind(cursor),
  ...(cursor===Number.MAX_SAFE_INTEGER?[db.prepare('SELECT id,day,kind,body FROM release_log ORDER BY day DESC,id DESC')]:[])
 ])
 const notes=page.results.slice(0,12)
 return {announcement:pinned.results[0]??null,releases:log?.results,notes,next:page.results.length>12?notes[11].id:null}
}

function clean(value,max){
 if(typeof value!=='string'||value.length>max)return ''
 return value.normalize('NFC').replace(/[\u0000-\u0009\u000b-\u001f\u007f\u200b\u202a-\u202e\u2066-\u2069]/gu,'').trim().replace(/\n{3,}/g,'\n\n')
}

export async function postNote(db,data,writer,day,now){
 const body=clean(data.body,80)
 if(!body||!['lemon','mint','rose','sky'].includes(data.color))return {error:400}
 if(/https?:|www\.|@|(?:\d[ -]*){8}/i.test(body.normalize('NFKC')))return {error:422}
 // Batch the conditional write and lookup. A retry of the same text is harmless.
 const [,found]=await db.batch([
  db.prepare(`INSERT INTO notes(writer,day,body,color,created)
    SELECT ?,?,?,?,? WHERE
    (SELECT count(*) FROM notes WHERE writer=? AND day=?)<3
    AND NOT EXISTS(SELECT 1 FROM notes WHERE writer=? AND day=? AND (body=? OR created>?))`)
   .bind(writer,day,body,data.color,now,writer,day,writer,day,body,now-60000),
  db.prepare('SELECT id FROM notes WHERE writer=? AND day=? AND body=?').bind(writer,day,body)
 ])
 return found.results[0]??{error:429}
}

export async function editBoard(db,data,day){
 if(data?.action==='release'){
  const {day:date,kind,id}=data,body=clean(data.body,200)
  if(!body||!['dev','live'].includes(kind)||typeof date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(date))return false
  const ms=Date.parse(date)
  if(!Number.isFinite(ms)||new Date(ms).toISOString().slice(0,10)!==date)return false
  if(id===undefined){
   // A retry must not create a duplicate or change an existing release status.
   await db.prepare('INSERT INTO release_log(day,kind,body) VALUES(?,?,?) ON CONFLICT(day,body) DO NOTHING').bind(date,kind,body).run()
   const saved=await db.prepare('SELECT kind FROM release_log WHERE day=? AND body=?').bind(date,body).first()
   return saved?.kind===kind
  }
  if(!Number.isSafeInteger(id)||id<=0)return false
  return !!await db.prepare('UPDATE OR IGNORE release_log SET day=?,kind=?,body=? WHERE id=? RETURNING id').bind(date,kind,body,id).first()
 }else if(data?.action==='withdraw'&&Number.isSafeInteger(data.id)&&data.id>0){
  await db.prepare('DELETE FROM release_log WHERE id=?').bind(data.id).run()
 }else if(data?.action==='publish'){
  const body=clean(data.body,2000)
  if(!body)return false
  await db.prepare('INSERT OR REPLACE INTO announcements(id,body,day) VALUES(1,?,?)').bind(body,day).run()
 }else if(data?.action==='unpin'){
  await db.prepare('DELETE FROM announcements WHERE id=1').run()
 }else if(data?.action==='remove'&&Number.isSafeInteger(data.id)&&data.id>0){
  // Erase the message but keep the daily quota and avoid recycling its id.
  await db.prepare("UPDATE notes SET body='' WHERE id=?").bind(data.id).run()
 }else return false
 return true
}
