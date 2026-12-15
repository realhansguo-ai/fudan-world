// Run from the project root with node gis/check-buildings.mjs.
import assert from 'node:assert/strict'
import {features,tours,clear,inside} from '../layout.js'
import {surveyed} from '../survey.js'

// Frontage edge, approximate length in metres, building ID. Re-check these
// after importing new geometry, especially if OSM reversed a node sequence.
const frontage={
 第二教学楼:[13,38,52519809],第三教学楼:[3,65.5,52519829],
 第五教学楼:[9,26.1,14884527],第六教学楼:[13,14.3,729110439],
 化学楼:[15,51.4,301674307],恒隆物理楼:[10,16,301674316],
 外文楼:[3,70.9,302089574],抹云楼:[7,12.2,1423491903],
 本部2号楼:[3,75.9,52519921],本部3号楼:[3,71.8,52519928],
 本部7号楼:[3,71.8,52519929],本部8号楼:[5,21.4,301674305],
 东区17号楼:[3,46,496441474],东区18号楼:[2,81.5,19482186],
 留学生公寓:[3,34.4,302226353]
}
const buildings=features.filter(f=>f.layer==='building')
assert.equal(new Set(buildings.filter(f=>f.id>0).map(f=>f.id)).size,368)
for(const [name,[i,width,id]] of Object.entries(frontage)){
 const b=buildings.find(f=>f.id===id)
 assert.ok(b&&surveyed(id),name)
 const ring=b.parts[0][0], [x,z]=ring[i-1],[u,v]=ring[i]
 assert.ok(Math.abs(Math.hypot(x-u,z-v)-width)<.4,name+' facade length')
 const [,a,c,angle]=tours.flat().find(t=>t[0]===name)
 assert.ok(clear(a,c,'walk',1.35),name+' viewpoint blocked')
 let hit=false
 for(let j=1;j<=400;j++){
   const px=a-j*.125*Math.sin(angle),pz=c-j*.125*Math.cos(angle)
   if(inside(px,pz,b.parts[0])){hit=true;break}
   assert.ok(clear(px,pz,'camera',0),name+' view obstructed')
 }
 assert.ok(hit,name+' misses footprint')
}
console.log('Checked '+Object.keys(frontage).length+' facades and sightlines.')

