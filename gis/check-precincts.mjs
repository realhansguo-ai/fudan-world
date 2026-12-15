import assert from 'node:assert/strict'
import {roads,clear,doorstep,tours,start,bounds,campus,inside} from '../layout.js'
import {units,zones} from '../precincts.js'
import {directory,approach} from '../directory.js'
import {fences} from '../network.js'
assert.deepEqual(Object.values(zones).map(z=>Object.keys(z).length),[121,42,10])
assert.equal(new Set([...units.values()].map(u=>u.name)).size,173)
assert.equal(zones.S[39].b.id,1423500449)
assert.equal(roads.filter(r=>r.entry).length,173)
const views=tours.flat()
const errors=[]
for(const u of units.values()){
 assert.ok(u.group.includes(u.no)&&u.approach,u.name)
 views.push(doorstep(u))
 const [a,b,c]=u.approach
 for(const [p,q] of [[a,b],[b,c]]){
   const n=Math.ceil(Math.hypot(p[0]-q[0],p[1]-q[1])*4)
   for(let k=p===a?1:0;k<=n;k++){
     if(!clear(...p.map((x,i)=>x+(q[i]-x)*k/n))){errors.push('approach '+u.name);break}
   }
 }
 const [,x,z,angle]=doorstep(u)
 const l=Math.hypot(x-u.entry.x,z-u.entry.z)
 for(let i=0;i<l-.05;i+=.25){
   if(!clear(x-i*Math.sin(angle),z-i*Math.cos(angle),'camera',0)){errors.push('sight '+u.name);break}
 }
 assert.ok(inside(x-(l+.03)*Math.sin(angle),z-(l+.03)*Math.cos(angle),u.b.parts[0]),u.name)
}
// Flood the playable ground from the starting lawn. A 2 m grid and intermediate
// samples keep the test inexpensive without jumping thin fence lines.
const [x0,z0,x1,z1]=bounds(campus.flat(2))
const step=2,W=Math.ceil((x1-x0)/step)+4,H=Math.ceil((z1-z0)/step)+4
const index=(x,z)=>Math.round((x-x0)/step)+1+(Math.round((z-z0)/step)+1)*W
const seen=new Uint8Array(W*H),queue=new Int32Array(W*H)
let tail=1
queue[0]=index(...start)
seen[queue[0]]=1
for(let head=0;head<tail;head++){
 const i=queue[head],x=x0+(i%W-1)*step,z=z0+(Math.floor(i/W)-1)*step
 for(const delta of [-1,1,W,-W]){
   const j=i+delta
   if(seen[j])continue
   const dx=delta%W,dz=Math.trunc(delta/W)
   if(!clear(x+dx*step,z+dz*step)){seen[j]=2;continue}
   if(!clear(x+dx,z+dz)||!clear(x+.5*dx,z+.5*dz)||!clear(x+1.5*dx,z+1.5*dz))continue
   seen[j]=1;queue[tail++]=j
 }
}
for(const [title,x,z] of views){
 if(!clear(x,z,'walk',1.35))errors.push('blocked '+title)
 if(seen[index(x,z)]!==1)errors.push('disconnected '+title)
}
// Some doorsteps fall between grid cells. Require a clear final segment
// to a reachable cell, including when the nearest cell is behind a wall.
function connected([x,z]){
 for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
   if(seen[index(x+i*step,z+j*step)]!==1)continue
   const a=x0+(Math.round((x-x0)/step)+i)*step,b=z0+(Math.round((z-z0)/step)+j)*step
   if(Array.from({length:24},(_,n)=>clear(x+(a-x)*n/24,z+(b-z)*n/24)).every(Boolean))return true
 }
 return false
}
for(const item of directory)if(!connected(approach(item)))errors.push('disconnected '+item.label)
const length=lines=>Math.round(lines.reduce((sum,path)=>sum+path.slice(1).reduce((s,[x,z],i)=>s+Math.hypot(x-path[i][0],z-path[i][1]),0),0))
console.log({units:units.size,destinations:directory.length,reachableCells:tail,fences:fences.length,fenceMetres:length(fences.map(f=>[f.u,f.v])),newLaneMetres:length(roads.filter(r=>r.extra&&!r.entry).map(r=>r.path)),approachMetres:length(roads.filter(r=>r.entry).map(r=>r.path))})
if(errors.length)throw Error(errors.length+' failures: '+errors.slice(0,20).join(', '))
