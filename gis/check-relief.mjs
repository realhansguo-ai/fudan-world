import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {clear,features,groundHeight,tours} from '../layout.js'
import {bridge,deck,drape,fourth,museum,paths,ramp,ridge,terrain} from '../relief.js'
const near=(a,b,tol=.0001)=>assert.ok(Math.abs(a-b)<tol,a+' ≠ '+b)
const data=JSON.parse(await readFile(new URL('handan.geojson',import.meta.url)))
// Independently recompute local ellipsoid distances from raw geographic
// points. Test scale and rotation preservation, not the survey accuracy.
const way=features.find(f=>f.name==='光华大道'&&f.layer==='road')
const raw=data.features.find(f=>f.id===way.osm).geometry
const line=raw.type==='MultiLineString'?raw.coordinates[0]:raw.coordinates
const rad=Math.PI/180
const geo=([x,z],[u,v])=>{
 const phi=(z+v)*.5*rad, k=1-.00669438*Math.sin(phi)**2
 return Math.hypot((x-u)*rad*6378137*Math.cos(phi)/Math.sqrt(k),(z-v)*rad*6335439.327/k**1.5)
}
const length=(p,d)=>p.slice(1).reduce((total,q,i)=>total+d(q,p[i]),0)
const real=length(line,geo),rendered=length(way.parts[0],([x,z],[u,v])=>Math.hypot(x-u,z-v))
near(real/rendered,1,.001)
for(const [id,m] of Object.entries(museum)){
 const footprint=features.find(f=>f.id===+id).parts[0][0]
 for(const p of footprint)near(terrain(...p),m.grade-2.89)
}
for(const p of features.find(f=>f.id===302089575).parts[0][0])near(terrain(...p),0)
for(const p of [[-233,296],[0,104],[0,200],[-678,-310],[-723,658]])near(terrain(...p),0)
near(terrain(...ridge),2.02)
const project=({x,z,angle:a},u,d)=>[x+u*Math.cos(a)+d*Math.sin(a),z-u*Math.sin(a)+d*Math.cos(a)]
for(let i=0;i<=100;i++){
 const t=i/100,d=(2*t-1)*bridge.half
 const p=project({...bridge,angle:bridge.a},0,d)
 const q=project(fourth,ramp.start+(ramp.end-ramp.start)*t,ramp.d)
 near(groundHeight(...p),deck(d))
 near(groundHeight(...q),ramp.rise*t)
 assert.ok(clear(...p)&&clear(...q))
}
let count=0,maxSlope=0
for(const [,line] of paths)for(let i=1;i<line.length;i++){
 const [x,z]=line[i-1],[u,v]=line[i],distance=Math.hypot(x-u,z-v)
 const n=Math.ceil(distance*10)
 let last=terrain(x,z)
 for(let j=0;j<=n;j++){
   const p=[x+(u-x)*j/n,z+(v-z)*j/n]
   assert.ok(clear(...p,'walk',1),p.join())
   const h=terrain(...p)
   maxSlope=Math.max(maxSlope,Math.abs(last-h)*n/distance)
   last=h
 }
 // Rendering and collision must agree even between vertices.
 const tri=[ [x,.031,z],[u,.031,v],[x+1.8,.031,z+1.3] ]
 drape({triangle(a,b,c){
   const [x,y,z]=a.map((v,k)=>(v+b[k]+c[k])/3)
   near(y,.031+terrain(x,z))
   count++
 }},...tri,0)
}
for(const [name,x,z] of tours[4])assert.ok(clear(x,z,'walk',1.35),name)
assert.ok(maxSlope<.21&&count>500)
console.log({OSM:real,scene:rendered,checkedTriangles:count,maxPathGrade:maxSlope})
