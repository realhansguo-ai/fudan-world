import assert from 'node:assert/strict'
import {readFile,writeFile} from 'node:fs/promises'
import {features,campus,clear,groundHeight,roads,inCampus,inside} from '../layout.js'
import {features as main} from '../main-campus/campus-data.js'
import {gatehouses,fences} from '../network.js'
import {anchors} from '../avenues.js'
import {familyStore} from '../courts.js'
import {fields} from '../fields.js'
import {units} from '../precincts.js'
import {outerPlans} from '../outer.js'
import {surveyed} from '../survey.js'
import {directory,approach} from '../directory.js'
import {movement,branch,roof,roofAt} from '../air.js'
import {Vector3} from '../vendor/three.module.min.js'

const list=features.filter(b=>b.layer==='building')
assert.equal(campus.length,13)
assert.equal(list.length,369)
assert.equal(units.size,173)
assert.equal(directory.length,364)
const entries=new Map(directory.map(b=>[b.id,b]))
assert.equal(entries.size,directory.length)
assert.equal(Object.keys(outerPlans).length,111)
assert.equal(gatehouses.length,24)
for(const [x,z] of gatehouses){
 assert.ok(inCampus(x,z)&&!clear(x,z))
 assert.ok(!list.some(b=>b.parts.some(p=>inside(x,z,p))))
}
assert.equal(fields.filter(f=>f.track).length,1)
assert.equal(fences.filter(f=>f.type==='pitch').length,6)
assert.ok(roads.find(r=>r.id===176802614).width<4)
// The shop belongs west of the sculpture, in the open courtyard. Test the
// actual rotated parts, not just the pin (which used to sit inside Building 2).
assert.ok(anchors.store[0]<anchors.fruit[0])
{
 const parts=[]
 familyStore({block(){},sign:()=>({rotation:{}})},(x,z,a)=>{
   const c=Math.cos(a),s=Math.sin(a)
   const point=(u,d)=>[x+u*c+d*s,z-u*s+d*c]
   function piece(u,d,y,w,h,t){
     for(const i of [-1,1])for(const j of [-1,1]){
       const [px,pz]=point(u+i*w/2,d+j*t/2)
       assert.ok(clear(px,pz,'camera',1),'store overlaps a teaching building')
     }
     parts.push({u,d,y,w,h,t})
   }
   return {point,piece}
 })
 assert.ok(Math.abs(roofAt(...anchors.store)-3.611)<1e-6)
 const goods=parts.filter(p=>p.h===.247&&p.w===.144)
 assert.equal(goods.length,102)
 const shelves=parts.filter(p=>p.h===.073)
 assert.equal(shelves.length,6)
 for(const b of shelves){
   const row=goods.filter(p=>Math.abs(p.u-b.u)<=(b.w-p.w)/2&&
     Math.abs(p.d-b.d)<=(b.t-p.t)/2&&Math.abs(p.y-b.y-(p.h+b.h)/2)<1e-6)
   assert.equal(row.length,17)
   for(const p of row)assert.ok(!parts.some(q=>p!==q&&
     Math.abs(p.u-q.u)<(p.w+q.w)/2-1e-6&&Math.abs(p.d-q.d)<(p.t+q.t)/2-1e-6&&
     Math.abs(p.y-q.y)<(p.h+q.h)/2-1e-6),'packaging intersects the storefront')
 }
}
assert.ok(entries.get(-286).parts[0][0][0][1]>430)
for(const [id,n] of [[14884526,13],[14884527,4],[729110439,5],[302928372,4],[369194005,2],[72259335,3]]){
 assert.equal(entries.get(id).levels,n)
 if(outerPlans[id])assert.equal(outerPlans[id][1],n)
}
const revised={
 [-286]:'店面实景和报道，位置及尺寸推定',
 14884525:'两端共墙位置与现场反馈，廊柱和标高推定',
 14884526:'十三层介绍及入口照片，上部体量推定',
 14884527:'四层教室表及修缮照片',
 729110439:'五层教室表及院落航拍',
 302928372:'校方四层资料和外观照片，边界收进量推定',
 369194005:'校方二层资料及揭幕照片',
 193057314:'北区食堂项目航拍，屋面坡度推定',
 302928373:'南区舞厅旧址正面照片，背面推定',
 72259335:'现场反馈及场馆资料，店铺面宽和层高推定',
 19482187:'参考相邻十八号楼与同批修缮记录，开间及层数推定'
}
const original=main.filter(b=>b.layer==='building')
assert.equal(original.length,78)
for(const b of original)assert.deepEqual(list.find(f=>f.id===b.id)?.parts,b.parts,String(b.id))
const record=await readFile(new URL('../main-campus/gis/buildings.csv',import.meta.url),'utf8')
const notes=new Map(record.trim().split('\n').slice(1).map(r=>r.split(',')).map(r=>[+r[0],r[4]]))
const special=new Set([20462552,244262924,301674304,301674311,301674319,302897747,1423491906])
const table=['地图编号,地图分区,目的地,建筑或分体,方案,参考范围,观察点X,观察点Z']
for(const b of list){
 const sub=b.id>=498705155&&b.id<=498705159
 const item=entries.get(sub?301674304:b.id)
 assert.ok(item&&(sub||special.has(b.id)||surveyed(b.id)),String(b.id))
 const p=approach(item)
 assert.ok(p&&p.length===4&&p.every(Number.isFinite)&&clear(p[0],p[1]),item.label)
 assert.ok(Number.isFinite(groundHeight(p[0],p[1])))
 const plan=outerPlans[b.id]
 if(plan){
   const [wall,n,h,,bays]=plan
   assert.ok(b.parts[0][0][wall]&&wall>0&&n>0&&h>0&&bays>0,String(b.id))
 }
 const unit=units.get(b.id)
 const type=unit?'编号单元':plan?.[3]||(notes.has(b.id)?'本部':'专项')
 const basis=revised[b.id]||notes.get(b.id)||(unit?'同组外观推定，详见 dorms.csv':
   b.id===296012277?'屋面工程及外观，尺寸部分推定':
   plan?(b.name?'立面推定':'轮廓及立面推定'):'参考范围见 buildings.md 或 precincts.md')
 table.push([b.id,item.area,item.label,sub?'光华楼分体':item.label,type,basis,...p.slice(0,2).map(n=>n.toFixed(2))].join(','))
}
if(process.argv.includes('--write'))await writeFile(new URL('world-buildings.csv',import.meta.url),'\ufeff'+table.join('\n')+'\n')

// Repeatable flight tests in an isolated airspace using a narrow synthetic
// wall and branch anchors. Full scene checks also run in the browser.
const p=new Vector3(-232.77,.04,315),air=movement(p)
function run(seconds,action={}){
 for(let i=0;i<seconds*40;i++){
   air.step(.025,{x:0,z:0,lift:0,yaw:0,pitch:.1,...action})
   assert.ok(Number.isFinite(p.y)&&p.y>=roofAt(p.x,p.z)-.1)
   assert.ok(air.v.length()<=90.00001)
 }
}
air.fly();run(2)
assert.ok(p.y>25&&p.y<30)
roof([[[-251,230],[-217,230],[-217,231],[-251,231],[-251,230]]],70,false)
run(2,{z:-1,boost:true})
assert.ok(p.z>231&&p.z<232)
run(1.4,{lift:1,boost:true});run(.86,{z:-1,boost:true})
assert.ok(p.z<202)
air.fly();run(10)
assert.ok(!air.mode&&clear(p.x,p.z))
p.set(-232.77,groundHeight(-232.77,315)+.04,315)
branch(-238,281,16)
air.web('left',true,0,0);run(.85)
assert.ok(air.anchor&&p.y>5)
air.web('left',false);const z=p.z;run(.25)
assert.ok(air.mode==='coast'&&p.z<z)
run(9);assert.ok(!air.mode&&clear(p.x,p.z))
console.log(list.length,'outlines,',directory.length,'destinations, flight, wall, swing and landing OK')
