import assert from 'node:assert/strict'
import {axes,profiles} from '../avenues.js'
import {terrain} from '../relief.js'
import {roads,features,clear,tours,dist2} from '../layout.js'

// Model consistency checks. Limits below are not field measurements.
const round=x=>+x.toFixed(2)
const streets=roads.filter(r=>r.section)
assert.equal(streets.length,Object.keys(profiles).length)
let samples=0
for(const r of streets){
 const segments=axes.filter(a=>a.id===r.id)
 assert.equal(segments.length,r.path.length-1)
 let peak=0,rise=0,length=0
 for(const a of segments){
   const n=Math.ceil(a.len*2)
   let h=terrain(a.x,a.z)
   for(let j=1;j<=n;j++){
     const y=terrain(...a.at(a.len*j/n,0))
     peak=Math.max(peak,Math.abs(h-y)*n/a.len)
     rise+=Math.abs(h-y)
     h=y
   }
   length+=a.len
   if(a.plane)for(const side of [-1,0,1]){
     for(let d=1;d<a.len-1;d+=.25){
       const p=a.at(d,side*(a.width/2+a.walk-.9))
       assert.ok(clear(...p,'walk',.36),r.name+' '+p)
       samples++
     }
   }
 }
 assert.ok(peak<.023,r.name+' abrupt centreline grade '+peak)
 if(r.name!=='望道路')assert.ok(rise>.05,r.name+' flattened')
 console.log(r.name,r.id,round(length)+' m',round(peak*100)+'% peak')
}
for(const id of [52519781,52531401,301674306,302532397]){
 const {path}=roads.find(r=>r.id===id)
 for(let i=1;i<path.length;i++){
   const [x,z]=path[i-1],[u,v]=path[i],n=Math.ceil(Math.hypot(u-x,v-z))
   let last=terrain(x,z)
   for(let j=1;j<=n;j++){
     const h=terrain(x+(u-x)*j/n,z+(v-z)*j/n)
     assert.ok(Math.abs(h-last)<.042,id+' junction '+[i,j,h-last])
     last=h
   }
 }
}
// Outline vertices relative to the nearest segment of the named way.
for(const [id,way,expected] of [
 [52519829,52509361,12],[52519829,52531334,10.5],[52519809,52531334,10.3],
 [301674319,52531334,8.3],[301674307,71461972,12.7],[301674314,71461972,11.9],
 [52519929,52509361,16.2],[301674305,52509361,16],[52519932,52509361,16.2]
]){
 const b=features.find(f=>f.id===id),r=streets.find(s=>s.id===way)
 const d=Math.sqrt(Math.min(...b.parts.flat(2).flatMap(p=>r.path.slice(1).map((q,i)=>dist2(...p,r.path[i],q)))))
 const curb=d-r.width/2,verge=curb-r.section.walk
 assert.ok(Math.abs(d-expected)<.1&&verge>1.8,b.name+' setback '+d)
 console.log(b.name,r.name,'centre / curb / walk',...[d,curb,verge].map(round))
}
assert.equal(tours[5].length,10)
for(const [name,x,z] of tours[5])assert.ok(clear(x,z,'walk',1.35),name)
console.log(samples+' centreline and footway samples')
