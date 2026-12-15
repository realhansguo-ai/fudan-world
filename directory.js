import {units} from './precincts.js'
import {outerPlans} from './outer.js'
import {doorstep} from './layout.js'
import {studies} from './studies.js'
import {plans} from './blocks.js'
import {clear,nearby,features,stops,tours} from './layout.js'
export const directory=features.filter(f=>f.layer==='building'&&!(f.id>=498705155&&f.id<=498705159)).map(f=>{
 const unit=units.get(f.id)
 const [x,z]=f.parts[0][0][0]
 const area=unit?({N:'北区',S:'南区',P:'南区一期'})[unit.zone]:
   f.id===301674312?'本部':x>210&&z<270?'东区':z< -185?'北区':z>615||z>460&&x< -355?'南区':z>330?'邯郸路南侧':'本部'
 const label=unit?unit.name:f.id===301674311?'本超 · 学生活动中心':f.name?.match(/^\d+#$/)?area+f.name.replace('#','号楼'):f.name||'未命名 · '+f.id
 return {...f,label,area}
}).sort((a,b)=>a.label.localeCompare(b.label,'zh-CN',{numeric:true}))
// Street viewpoints where the direct line to the entrance is obstructed.
const viewpoints={
 729110411:[-683,691,-.31,-.166],
 729110410:[-656,690,-1.141,-.128],
 302928373:[-764,730,-.307,-.23],
 193057314:[-714,-340,-.72,-.18],
 [-286]:[-155.83,464.12,-2.01,-.197],
 14884525:[-239,432.4,1.6,-.265],
 14884526:[-236,441,.09,-.64],
 369194005:[347,15.6,.015,-.128],
 729116299:[-125,450,.22,-.245],
 72259335:[-494,746,.91,-.14],
 296012277:[-450,730,-1.42,-.31],
 "52519858":[138.83,234.5,0.025,-0.222],
 "301674303":[139,222.65,-3.116,-0.24],
 "301674310":[166.4,240,-1.6,-0.35],
 "302897742":[-514,249,-.57,-.355],
 "302897759":[-557,100,-.968,-.34],
 "302897790":[-353,13.6,0,-0.245],
 "302897793":[-467,83,.231,-.29],
 "302928378":[-319,-58,0.3,-0.455],
 "302928379":[-245.12,6.6,0.013,-0.197]}
export function approach(b){
 const unit=units.get(b.id)
 if(unit){
   const [,x,z,a,t]=doorstep(unit)
   if(clear(x,z))return [x,z,a,t]
 }
 const view=viewpoints[b.id]
 if(view&&clear(view[0],view[1],'walk',.6))return view
 const plan=plans[b.id],outer=outerPlans[b.id]
 const [i,,height]=plan||outer||[]
 if(b.id===301674317)return [136.98,-1.34,.021,-.162]
 if(b.id===20462552)return [-603.09,130.7,.22375,-.147]
 if(!i){
   const t=tours.flat().find(([name])=>name===b.label||name==='本部学生超市'&&b.id===301674311)
   if(t)return t.slice(1,5)
   const spot=stops.find(([name])=>name===b.label)
   if(spot)return [spot[1],spot[2]+6,spot[4],b.name==='光华楼'?-.49:-.19]
 }
 const r=b.parts[0][0]
 const flip=r.slice(1).reduce((s,[x,z],i)=>s+r[i][0]*z-x*r[i][1],0)>0
 const edges=r.slice(1).map(([x,z],j)=>{
   const [u,v]=r[j],w=Math.hypot(u-x,v-z)
   return {w,j:j+1,angle:Math.atan2(v-z,x-u)+(flip?Math.PI:0),x:(x+u)/2,z:(z+v)/2}
 }).sort((a,b)=>Number(b.j===i)-Number(a.j===i)||b.w-a.w)
 for(const e of edges){
   const a=e.angle,c=Math.cos(a),s=Math.sin(a)
   const shift=e.j!==i?0:b.id===301674314?e.w/2:(outer?outer[5]:plan[7])||0
   const x=e.x+shift*c,z=e.z-shift*s
   if((outer||studies[b.id])&&e.j===i){
     // Stay in the forecourt even when another building is directly
     // opposite. Try both diagonals to keep the approach clear of trunks.
     const target=Math.min(46,Math.max(height*1.56+3,Math.min(e.w*.61,height*2.3)))
     let score=-1,choice
     for(const tilt of [0,.19,-.19,.37,-.37,.58,-.58,.82,-.82]){
       const yaw=a+tilt,dx=Math.sin(yaw),dz=Math.cos(yaw)
       for(let d=1.54;d<target+1.5;d+=.44){
         const X=x+d*dx,Z=z+d*dz
         if(!clear(X,Z,'camera',.32))break
         if(d<4.43||!clear(X,Z,'walk',1.4))continue
         const value=(Math.min(d,target)+6)*Math.cos(tilt)**2.5*(1-.15*Math.abs(tilt))
         if(value<=score)continue
         score=value
         choice=[X,Z,yaw,-Math.min(.54,Math.atan2(Math.min(height*.45,d*.43)-1.26,d))]
       }
     }
     if(choice)return choice
   }
   let best
   for(let d=2;d<Math.min(32,height*1.7+4);d+=.55){
     const u=x+d*s,v=z+d*c
     if(!clear(u,v,'walk',.62)){if(d>5)break;continue}
     if(d>5)best=[u,v,a,-Math.min(.56,Math.atan2(height*.45-1.5,d))]
   }
   if(best)return best
 }
 const [x,z]=r[0],p=nearby(x,z)
 if(p)return [...p,Math.atan2(p[0]-x,p[1]-z),-.26]
}

// Derive each new tour from the same viewpoint used for map clicks.
export function areaTour(ids){
 return ids.map(id=>{
   const b=directory.find(f=>f.id===id)
   const r=b.parts[0][0]
   const pin=[0,1].map(i=>(Math.min(...r.map(p=>p[i]))+Math.max(...r.map(p=>p[i])))/2)
   return [b.label,...approach(b),65,id===296012277?'屋盖实景':id===72259335?'场地资料':[369194005,-286,302928372].includes(id)?'实景参考':id===14884526?'入口实景':'立面推定',pin]
 })
}
