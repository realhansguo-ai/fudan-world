import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import test from 'node:test'
import worker from './worker.mjs'

const origin='https://game.example'
function fixture(){
 const db=new DatabaseSync(':memory:')
 db.exec(readFileSync(new URL('./schema.sql',import.meta.url),'utf8'))
 function query(sql,args=[]){
  const statement=db.prepare(sql)
  return {
   bind:(...values)=>query(sql,values),
   first:()=>statement.get(...args),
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
