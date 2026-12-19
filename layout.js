import {currentSite,siteFor} from './model-sites.js'
import {features as raw,alignment} from './campus-data.js'
import {profiles} from './avenues.js'
import {terrain,paths,onBridge,rampHeight} from './relief.js'
import {extendNetwork,gatehouses} from './network.js'
import {names,units,zones,local,southPool,plazas} from './precincts.js'
export {alignment}
// Display names cross-checked against the 2026 campus plan. Keep OSM's
// source records intact. The twin offices are marked as a group on the plan.
export const campusNames={
 369194005:'杨咏曼楼（东区艺术教育馆）',14884525:'文科楼与五教连廊',
 72259335:'南区露天游泳池',302226353:'留学生公寓',
 302214182:'保卫处（北楼）',302214171:'保卫处（南楼）',302214195:'外国留学生工作处',
 302532395:'中国农业银行',1423491900:'中国银行',302897774:'校园生活服务平台',
 302928376:'元·创中心',302897769:'仓库',302532394:'邮局 · 卿云轩',
 1423500403:'档案馆（1000号楼）',301674303:'校医院（5号楼）'
}
// Visual corrections in scene metres. Keep the public OSM export unchanged.
// The broad American Studies outline includes a forecourt. Estimate the
// wall setbacks from the documented floor area of the two wings.
function revised(f){
 if(f.id===302928372)return {...f,levels:4,parts:f.parts.map(p=>p.map(r=>r.map(([x,z])=>[-323+(x+323)*.78,413+(z-413)*.78])))}
 const levels=({14884526:13,14884527:4,729110439:5,369194005:2,72259335:3})[f.id]
 if(levels)f={...f,levels}
 return campusNames[f.id]?{...f,name:campusNames[f.id]}:f
}
// Negative identifiers belong to this game only. The long shopfront faces
// Guonian Road, opposite Teaching Building 5, south of the library.
const bookstore={id:-286,layer:'building',name:'经世书局',levels:2,parts:[[[[-147,461],[-143,491],[-124,488.47],[-128,458.47],[-147,461]]]]}
export const features=[...raw.map(revised),bookstore,{layer:'water',id:'south-pool',parts:[[southPool]]}]
export const byLayer=layer=>features.filter(f=>f.layer===layer)
export const campus=byLayer('campus')[0].parts
export const start=[0,145.6]
export const stops=[
 ['光华楼',0,44,'抬头看，两座塔楼之间是空中连廊。',0],
 ['光华楼前草坪',0,104,'沿草坪南侧的光华大道向西，可前往相辉堂。',0],
 ['相辉堂',-607.5,115,'身后是相辉堂草坪，东侧是子彬院。',.223],
 ['子彬院',-528.42,162.51,'沿登辉环路向南，去找老校门。',.224],
 ['燕园',-451,266,'燕园的西边就是老校门。',Math.PI],
 ['老校门',-542,254.66,'回头看看门楼另一面的匾额。',.218],
 ['复旦正门',-232.77,296,'穿过门廊，沿主路向北进入校园。',0],
 ['第四教学楼',-398.28,60,'入口右侧的书本时钟是四教的标志。',.031],
 ['立人生物楼',-155.8,115,'立人生物楼的入口位于两翼之间的内院。',.031]
]
// Positions are on walkable ground. Camera angles point to the photographed
// facade, which is not necessarily the nearest building in a courtyard.
export const tours=[
 [
  ['第二教学楼',-147,192,2.99,-.24,65,'院落推定'],
  ['第三教学楼',-133,193,.874,-.218,66,'实景参考'],
  ['第四教学楼',-398,73.2,.031,-.25,65,'实景参考'],
  ['第五教学楼',-241,474,-.32,-.328,63,'实景参考'],
  ['第六教学楼',-245,469,3.02,-.25,60,'航拍及教室表'],
  ['化学楼',-322,134,.01,-.17,56,'实景参考'],
  ['恒隆物理楼',-238,79,.005,-.268,61,'实景参考'],
  ['抹云楼',-458,29,.93,-.36,71,'实景参考'],
  ['外文楼',-648,59,.604,-.305,67,'实景参考'],
  ['立人生物楼',-155.51,124,.031,-.146,61,'实景参考']
 ],[
  ['本部2号楼',39,247,.012,-.193,58,'旧照推定'],
  ['本部3号楼',-45,243,0,-.192,58,'档案推定'],
  ['本部7号楼',-48,200,-.062,-.192,58,'档案推定'],
  ['本部8号楼',134,152,-.066,-.165,56,'实景参考'],
  ['东区17号楼',303,86,.044,-.29,63,'实景参考'],
  ['东区18号楼',383,89,.43,-.179,56,'实景参考'],
  ['留学生公寓',-797,-529,-.565,-.514,73,'实景参考']
 ]
]
const clearViews=tours.flat().map(([,x,z,a])=>[[x,z],[x-32*Math.sin(a),z-32*Math.cos(a)]])
// Keep the exact polygons, including interior courtyards, for movement and camera checks.
const grid=new Map()
const key=(x,z)=>x*8192+z
function index(box,item){
 for(let x=Math.floor(box[0]/24);x<=Math.floor(box[2]/24);x++)
 for(let z=Math.floor(box[1]/24);z<=Math.floor(box[3]/24);z++){
  const k=key(x,z)
  if(!grid.has(k))grid.set(k,[])
  grid.get(k).push(item)
 }
}
export function bounds(ring){
 const x=ring.map(p=>p[0]),z=ring.map(p=>p[1])
 return [Math.min(...x),Math.min(...z),Math.max(...x),Math.max(...z)]
}
export function inside(x,z,loops){
 let inArea=false
 for(const ring of loops)for(let i=1;i<ring.length;i++){
  const [a,b]=ring[i-1],[c,d]=ring[i]
  if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)inArea=!inArea
 }
 return inArea
}
export function dist2(x,z,[a,b],[c,d]){
 const t=Math.max(0,Math.min(1,((x-a)*(c-a)+(z-b)*(d-b))/((c-a)**2+(d-b)**2||1)))
 return (x-a-t*(c-a))**2+(z-b-t*(d-b))**2
}
function near(x,z,path,r){
 for(let i=1;i<path.length;i++)if(dist2(x,z,path[i-1],path[i])<r*r)return true
 return false
}
function register(loops,kind,r=0){
 const [a,b,c,d]=bounds(loops[0]),m=r+8
 index([a-m,b-m,c+m,d+m],{loops,kind,r})
}
export function block(x,z,w,d){
 const r=Math.max(w,d)/2
 index([x-r-4,z-r-4,x+r+4,z+r+4],{kind:'prop',x,z,w:w/2,d:d/2})
}
// The mapped edge follows the projecting drum, above an open portico.
export function arcadeRing(r){
 return r.map(([x,z],i)=>i>=5&&i<=12?[-78.3+(x+78.3)*.819,259.86+(z-259.86)*.819]:[x,z])
}
export const streets=byLayer('street').flatMap(f=>f.parts.map(path=>({path,width:f.kind==='primary'?10:7.5})))
export const roads=[]
for(const f of features){
 for(const p of f.parts){
   if(f.id===14884525){block(-263.35,433.95,8.3,12.66);register(p,'court')} // open underneath the first elevated span
   else if(f.layer==='building'&&f.name!=='老校门')register(f.id===301674311?[arcadeRing(p[0])]:p,'building')
   if(f.layer==='water')register(p,'water')
   if(f.layer==='sport'||f.layer==='green')register(p,f.layer)
   if(f.layer==='road'){
    const section=profiles[f.id]
    const width=f.id===176802614?3.35:section?.width||f.width||(['footway','path','steps'].includes(f.kind)?3:f.name?8:5.5)
    roads.push({path:p,width,name:f.name,kind:f.kind,id:f.id,section})
    register([p],'road',width/2+(section?.walk||0))
   }
 }
}
// Gaps between separate campus parcels are represented by short connecting streets.
const links=[
 [[-233,301],[-233,372]], [[-95,297],[-95,383]], [[204,81],[265,81]],
 [[187,-30],[223,-36]], [[361,-40],[360,-68]], [[-330,633],[-355,637]],
 [[-183,515],[-151,515]], [[-99,362],[-72,359]], [[-181,739],[-93,735]],
 [[-188,611],[-185,633]], [[55,572],[59,595]], [[74,682],[96,678]],
 [[-37,739],[-25,765]], [[-178,808],[-178,838]], [[-39,730],[-12,724]]
]
for(const path of links){
 const width=path[0][0]>=180?3.24:7
 roads.push({path,width,link:true})
 register([path],'road',width/2)
}
export const pond=[-449,286,8,10]
for(const p of plazas)register([p],'court')
extendNetwork({roads,clear,register,campus,inCampus})
for(const [x,z,a,w] of gatehouses){
 const ring=[[-1,-1],[1,-1],[1,1],[-1,1],[-1,-1]].map(([i,j])=>[
   x+i*w*.5*Math.cos(a)+j*1.34*Math.sin(a),z-i*w*.5*Math.sin(a)+j*1.34*Math.cos(a)])
 register([ring],'building')
}
for(const [width,path] of paths){
 roads.push({path,width,garden:true})
 register([path],'road',width*.5)
}
export function inCampus(x,z){
 return campus.some(p=>inside(x,z,p))
}
export function playable(x,z){
 return Math.abs(x+232.77)<24&&z>=289&&z<316||inCampus(x,z)||links.some(path=>near(x,z,path,6))
}
export function clear(x,z,mode='walk',padding=.36){
 if(mode==='walk'&&!playable(x,z))return false
 if(mode!=='camera'&&((x-pond[0])/(pond[2]+padding))**2+((z-pond[1])/(pond[3]+padding))**2<1)return false
 const items=grid.get(key(Math.floor(x/24),Math.floor(z/24)))
 if(!items)return true
 for(const b of items){
  if(b.kind==='prop'){
   if(Math.abs(x-b.x)<b.w+padding&&Math.abs(z-b.z)<b.d+padding)return false
  }else if(b.kind==='fence'){
   if(near(x,z,b.loops[0],padding+b.r))return false
  }else if(b.kind==='road'){
   if(mode==='plant'&&near(x,z,b.loops[0],padding+b.r))return false
  }else if(b.kind==='building'||mode!=='camera'&&(b.kind==='water'||mode==='plant')){
    if(b.kind==='water'&&mode==='walk'&&onBridge(x,z,Math.min(.34,padding))!==null)continue
    if(inside(x,z,b.loops)||b.loops.some(loop=>near(x,z,loop,padding)))return false
  }
 }
 return true
}
// Observe a numbered unit from its own court. Keep the sightline on
// the same side of walls even when an adjoining street is closer.
export function doorstep(u){
 const f=u.entry
 const photo=u.profile==='xide'||u.profile==='aux'||u.profile==='youth'
 const source=u.zone==='N'?(photo?'组团实景':'分区推定'):photo?'入口推定':u.common?'底层推定':'立面推定'
 let dist=2.8
 for(let d=3;d<=(photo?19:15);d+=.5){
   if(!clear(f.x+d*Math.sin(f.angle),f.z+d*Math.cos(f.angle),'walk',1.35))break
   dist=d
 }
 const x=f.x+dist*Math.sin(f.angle),z=f.z+dist*Math.cos(f.angle)
 return [u.name,x,z,f.angle,u.common?-.052:-Math.min(.46,Math.atan(6/dist)),69,source]
}
const districtViews=[
 [doorstep(zones.S[30]),['南区学活',-672,693,.26,-.18,63,'实景参考'],
  ['南区林荫道',...local(-452,953),-.316,-.07,65,'道路参考'],
  ['南区一期',...local(-306,778),-1.48,-.09,67,'街区定位'],
  ['南区小园',...local(-445,1021),-1.19,.055,65,'校图推定'],
  ['学活广场',...local(-420,862),-1.33,-.12,62,'实景参考']],
 [doorstep(zones.N[133]),doorstep(zones.N[130]),doorstep(zones.N[98]),doorstep(zones.N[59]),
  doorstep(zones.N[25]),doorstep(zones.N[40]),['北区入口',...local(-780,103),.41,-.03,65,'实景参考']]
]
districtViews.push([
 ['曦园西坡',-181,263,-1.37,-.041,62,'地形推定'],
 ['青松岭',-149,259,-1.51,-.117,60,'地形推定'],
 ['卿云亭',-131,258.8,2.74,.18,60,'山顶远眺'],
 ['荷塘拱桥',-150.25,278,-2.498,.04,60,'形制推定'],
 ['燕园小径',-426,294,.127,-.035,60,'地形推定'],
 ['四教坡道',-414,54,-1.25,-.068,58,'尺寸推定'],
 ['登辉环路',-613,222,.281,-.042,60,'标高参考'],
 ['光华楼台阶',-.01,43,.017,-.18,61,'尺寸推定']
])
districtViews.push([
 ['光华大道',-84,147.48,1.549,-.057,60,'实景参考'],
 ['日月路',-232.8,282,.057,-.063,60,'实景参考'],
 ['日月东路',-204,224,.008,-.049,60,'宽度推定'],
 ['日月西路',-268.7,129,-3.106,-.042,60,'宽度推定'],
 ['本部学生超市',-80.4,230.9,-3.068,-.201,61,'实景参考'],
 ['三教全家',-161.2,185.9,1.602,-.047,60,'西侧朝东'],
 ['硕果',-144,198,.53,-.074,60,'点位参考'],
 ['主席像',-235,235,.067,-.149,60,'高度参考'],
 ['望道园',-311,248.1,Math.PI,-.025,60,'实景参考'],
 ['校训墙',-345,154,1.571,-.02,60,'实景参考']
])
for(const group of districtViews){
 tours.push(group)
 for(const [,x,z,a] of group)clearViews.push([[x,z],[x-19*Math.sin(a),z-19*Math.cos(a)]])
}
// Keep trees outside the foreground of photographed entrances.
clearViews.push([[-764,730],[-757,706]],[[-714,-340],[-696,-360]],
 [[-494,746],[-508,738]],[[-683,691],[-677,673]],[[-656,690],[-646,686]])
export function reserved(x,z){
 if(x> -163&&x< -139&&z>454&&z<492||x>332&&x<363&&z> -12&&z<23||x> -250&&x< -230&&z>423&&z<441)return true
 return clearViews.some(([a,b])=>dist2(x,z,a,b)<30)||stops.some(([,a,b,,ang])=>dist2(x,z,[a,b],[a+16*Math.sin(ang),b+16*Math.cos(ang)])<14)
}
export function nearby(x,z){
 for(const r of [0,2,4,7,10,14,20,28,38,50,65,84]){
  for(let i=0;i<(r?32:1);i++){
   const u=x+r*Math.sin(i*.19635),v=z+r*Math.cos(i*.19635)
   if(clear(u,v,'walk',1.35))return [u,v]
  }
 }
}
export function localName(x,z){
 for(const group of tours)for(const [title,u,v] of group){
   if(Math.hypot(x-u,z-v)<4)return title+' · 观察点'
 }
 let best=18,name='邯郸校区'
 for(const f of features){
   if(!f.name||!['building','green','road'].includes(f.layer))continue
   for(const p of f.parts){
    const ring=f.layer==='road'?p:p[0]
    if(f.layer==='green'&&inside(x,z,p))return f.name
    for(let i=1;i<ring.length;i++){
     let d=Math.sqrt(dist2(x,z,ring[i-1],ring[i]))
     if(f.layer==='road')d+=3
     if(d<best){best=d;name=names.get(f.id)||f.name}
    }
   }
 }
 return name
}

// Register stairs in the same coordinate system as the mesh. Interpolate over each
// tread for the camera, keeping the full elevation on its landing.
const entrances=[]
export function registerSteps(front,x,d,width,n,depth,rise,back=0){
 const [u,v]=front.point(x,d)
 entrances.push({site:currentSite,u,v,co:Math.cos(front.angle),si:Math.sin(front.angle),width:width/2,length:n*depth,h:rise*n,back:back-d})
}
export function groundHeight(x,z){
 let elevation=Math.max(terrain(x,z),onBridge(x,z)??0,rampHeight(x,z))
 for(const f of entrances){
   if(f.site?.model&&f.site.ids[0]!==1423491906)continue
   const a=x-f.u,b=z-f.v
   const side=Math.abs(a*f.co-b*f.si)
   if(side>f.width)continue
   const d=b*f.co+a*f.si
   if(d>=f.back&&d<f.length)elevation=Math.max(elevation,f.h*Math.min(1,1-d/f.length))
 }
 // The imported central stair has two flights with a broad landing.
 const tower=siteFor(301674304)
 if(tower.model&&z>20&&z<50&&Math.abs(x)<40){
   // Profile measured down the centre line. Under the portico the top
   // surface is the canopy, so use the tread heights, not the roof map.
   const s=Math.sin(tower.angle),c=Math.cos(tower.angle)
   const d=(x-tower.x)*s+z*c,u=(x-tower.x)*c-z*s
   if(Math.abs(u)<33.8&&d>=21){
     const flight=(start,end)=>Math.max(0,Math.min(1,(start-d)/(start-end)))
     elevation=Math.max(elevation,1.75*flight(48.2,43.3)+1.78*flight(34.6,29.25))
   }
 }
 // Return staircase on the south side of Xianghui Hall.
 if(!siteFor(20462552).model&&Math.abs(x+611.49)<12&&Math.abs(z-93.785)<11){
   const c=Math.cos(.22375),s=Math.sin(.22375)
   const u=Math.abs((x+611.49)*c-(z-93.785)*s),d=(x+611.49)*s+(z-93.785)*c
   if(u<8.7&&d>=0&&d<3.05)elevation=Math.max(elevation,2.42+2.58*Math.min(1,Math.max(0,(6.43-u)/4.1)))
   else if(u>6.41&&u<8.7&&d>=3.05&&d<=7.024)elevation=Math.max(elevation,2.42*(7.024-d)/3.974)
 }
 return elevation
}
