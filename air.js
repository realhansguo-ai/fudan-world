import {Vector3} from './vendor/three.module.min.js'
import {clear,groundHeight,bounds,inside,dist2,playable} from './layout.js'

// The buildings themselves supply their roof elevations, including the
// bespoke halls. Keep courtyard holes open and use the topmost overlapping roof.
const grid=new Map(),cell=n=>Math.floor(n/32),key=(x,z)=>x*8192+z
function bucket(i,j){
 const k=key(i,j)
 if(!grid.has(k))grid.set(k,{roofs:[],points:[]})
 return grid.get(k)
}
export function branch(x,z,y){
 if(y>6)bucket(cell(x),cell(z)).points.push(new Vector3(x,y,z))
}
export const silhouettes=[]
export function roof(polygon,y,hook=true){
 if(hook)silhouettes.push({polygon,y})
 const [l,t,r,b]=bounds(polygon[0])
 const item={polygon,y}
 for(let i=cell(l-1);i<=cell(r+1);i++)
 for(let j=cell(t-1);j<=cell(b+1);j++)bucket(i,j).roofs.push(item)
 if(!hook)return
 for(const ring of polygon)for(let i=1;i<ring.length;i++){
   const [x,z]=ring[i-1],[u,v]=ring[i],n=Math.ceil(Math.hypot(x-u,z-v)/9)
   for(let j=0;j<n;j++)branch(x+(u-x)*j/n,z+(v-z)*j/n,y)
 }
}
export function roofAt(x,z,pad=0){
 let top=0
 const zone=grid.get(key(cell(x),cell(z)))
 if(!zone)return top
 for(const {polygon,y} of zone.roofs){
   if(y<=top)continue
   if(inside(x,z,polygon)||pad&&polygon.some(r=>r.some((p,i)=>i&&dist2(x,z,r[i-1],p)<pad*pad)))top=y
 }
 return top
}
const clamp=(x,l,h)=>Math.max(l,Math.min(h,x))
const lerp=(x,y,k,dt)=>x+(y-x)*(1-Math.exp(-k*dt))
function visible(p,q){
 const n=Math.ceil(Math.hypot(q.x-p.x,q.z-p.z)/1.6)
 for(let i=1;i<n;i++){
   const t=i/n
   if(roofAt(p.x+(q.x-p.x)*t,p.z+(q.z-p.z)*t)>p.y+1+(q.y-p.y-1)*t+.1)return false
 }
 return true
}
function target(p,yaw,pitch,old){
 const candidates=[],sx=-Math.sin(yaw),sz=-Math.cos(yaw)
 for(let i=cell(p.x-116);i<=cell(p.x+116);i++)
 for(let j=cell(p.z-116);j<=cell(p.z+116);j++){
   const zone=grid.get(key(i,j))
   if(!zone)continue
   for(const q of zone.points){
     const x=q.x-p.x,z=q.z-p.z,h=q.y-p.y-1
     const along=x*sx+z*sz,side=Math.abs(x*sz-z*sx)
     if(q===old||along<5||along>115||side>along*1.24||h<3.2||h>150)continue
     const score=side/(along+4)*45+Math.abs(along-33)*.29+
       Math.abs(Math.atan2(h,along)-clamp(.42-pitch,.18,1.26))*19
     candidates.push({q,score})
   }
 }
 candidates.sort((a,b)=>a.score-b.score)
 return candidates.find(({q})=>visible(p,q))?.q
}
// Airspace includes the streets between parcels. Cache the margin in coarse
// tiles instead of doing polygon tests at the physics substep rate.
const margin=new Map()
function inRange(x,z){
 const i=Math.floor(x/12),j=Math.floor(z/12),k=key(i,j)
 if(!margin.has(k)){
   let ok=false
   for(let u=-5;u<=5&&!ok;u++)for(let v=-5;v<=5;v++){
     if(u*u+v*v<=25&&playable((i+u+.5)*12,(j+v+.5)*12)){ok=true;break}
   }
   margin.set(k,ok)
 }
 return margin.get(k)
}
// Bounds of the lintel and its three openings in the gate model.
const gate=(x,z)=>Math.abs(z-290.37)<2.55&&Math.abs(x+232.77)<16.3
const passage=x=>Math.abs(x+232.77)<4.2||Math.abs(Math.abs(x+232.77)-6.65)<.64
const canLand=(x,z)=>!gate(x,z)&&!roofAt(x,z,.5)&&clear(x,z,'walk',.48)
function landing(p){
 if(canLand(p.x,p.z))return new Vector3(p.x,0,p.z)
 for(let r=1;r<=105;r+=r<10?1:3){
   for(let i=0;i<32;i++){
     const a=i*2.4,x=p.x+Math.cos(a)*r,z=p.z+Math.sin(a)*r
     if(!canLand(x,z))continue
     return new Vector3(x,0,z)
   }
 }
}
export function movement(p,signal=()=>{}){
 const v=new Vector3(),radial=new Vector3(),prev=new Vector3()
 let mode='',anchor=null,length=0,timer=0,age=0,takeoff=0,goal=null,holding=false
 let old=null,limit=false,exitGate=0
 function change(next){
   mode=next
   if(next!=='swing')anchor=null
   if(next!=='landing')goal=null
   signal(next)
 }
 function reset(){
   holding=false;old=null;timer=age=length=takeoff=0;limit=false
   exitGate=0;v.set(0,0,0);change('')
 }
 function fly(){
   holding=false
   if(mode==='flight'){
     takeoff=0;v.set(0,0,0);goal=landing(p)
     if(goal)change('landing')
     else signal('noLanding')
     return
   }
   exitGate=gate(p.x,p.z)&&p.y<=4.87?Math.sign(p.z-290.37)||1:0
   takeoff=mode?0:p.y+27
   v.multiplyScalar(.55)
   change('flight')
 }
 function hook(yaw,pitch){
   const q=target(p,yaw,pitch,old)
   timer=.15
   if(!q)return false
   const first=!mode
   anchor=q;old=q;age=0
   length=radial.copy(p).sub(anchor).setY(p.y+1-anchor.y).length()
   if(first||mode==='flight'||mode==='landing'){
     v.clampLength(0,32)
     v.x-=Math.sin(yaw)*14;v.z-=Math.cos(yaw)*14
     v.y=Math.max(v.y,first?21:6)
   }else if(v.y<0)v.y*=.45
   change('swing')
   return true
 }
 function web(on,yaw,pitch){
   holding=on
   if(!on){
     old=null
     if(mode==='swing'){
       v.y=Math.max(v.y,4.8)
       change('coast')
     }
     return
   }
   if(!hook(yaw,pitch)){
     if(!mode){holding=false;signal('miss')}
     else if(mode!=='coast'){v.clampLength(0,38);change('coast')}
   }
 }
 function step(dt,{x,z,yaw,pitch,lift,boost}){
   if(!mode)return
   const n=Math.max(1,Math.ceil(dt*120)),h=dt/n
   const sin=Math.sin(yaw),cos=Math.cos(yaw),scale=1/Math.max(1,Math.hypot(x,z))
   const dx=(x*cos+z*sin)*scale,dz=(z*cos-x*sin)*scale
   let edge=false
   for(let i=0;i<n&&mode;i++){
     timer-=h
     if(holding&&!anchor&&timer<=0)hook(yaw,pitch)
     if(mode==='flight'){
       if(lift||p.y>=takeoff-.3)takeoff=0
       const speed=boost?90:39
       v.x=lerp(v.x,dx*speed,5,h);v.z=lerp(v.z,dz*speed,5,h)
       v.y=lerp(v.y,takeoff?clamp((takeoff-p.y)*3,0,28):lift*(boost?58:25),7,h)
       if(exitGate){
         if(gate(p.x,p.z)){v.x=0;v.z=exitGate*9}
         else exitGate=0
       }
       v.clampLength(0,90)
     }else if(mode==='landing'){
       // Approach an open patch before descending over buildings or water.
       const u=goal.x-p.x,w=goal.z-p.z,d=Math.hypot(u,w)
       if(d>.1){
         const k=Math.min(22/d,1/h)
         v.set(u*k,0,w*k)
         const nx=p.x+v.x*h,nz=p.z+v.z*h
         const obstacle=gate(nx,nz)&&p.y>4.87?9.1:roofAt(nx,nz,.44)
         if(p.y<obstacle+.28||p.y<Math.min(4,d)){
           v.set(0,22,0)
         }
       }else{
         p.x=goal.x;p.z=goal.z
         v.set(0,-Math.min(40,4+2*Math.max(0,p.y-groundHeight(p.x,p.z))),0)
       }
     }else{
       // Tangential steering and gravity. Only a taut line can pull. Reel
       // in while approaching the pivot so low branches clear the pavement.
       v.y-=15.4*h
       const steer=anchor?14:8
       v.x+=(dx*steer-v.x*.055)*h;v.z+=(dz*steer-v.z*.055)*h
       if(anchor){
         age+=h
         radial.copy(p).sub(anchor);radial.y+=1
         const d=radial.length()
         radial.normalize()
         const along=v.dot(radial)
         if(along<0)length=Math.min(length,d+.04)
         const minLength=clamp(anchor.y-6,3,19)
         if(length>minLength)length=Math.max(minLength,length-(anchor.y>30?19:12)*h)
         if(d>=length-.1){
           const pull=Math.max(0,along+Math.max(0,d-length)*16)
           v.addScaledVector(radial,-pull)
         }
         if(age>.28&&(radial.x*sin+radial.z*cos<-.46||age>2.85||d<2.7)){
           v.y=Math.max(v.y,5)
           change('coast');timer=.11
         }
       }
       v.clampLength(0,48)
     }
     prev.copy(p)
     p.addScaledVector(v,h)
     if(p.y>225){p.y=225;v.y=Math.min(0,v.y)}
     if(mode!=='landing'&&!inRange(p.x,p.z)){
       p.x=prev.x;p.z=prev.z;v.x=v.z=0;edge=true
     }
     // The arch is open under the central lintel. Keep the low
     // passage usable without passing through the lintel on ascent.
     const under=gate(p.x,p.z),open=under&&passage(p.x)&&prev.y<=4.87
     if(open&&p.y>4.87){p.y=4.87;v.y=0}
     const top=under&&!open?9.1:roofAt(p.x,p.z,.4)
     if(top&&p.y<top+.18){
       if(prev.y>=top+.18){p.y=top+.18;v.y=0}
       else{
         p.x=prev.x;p.z=prev.z;v.x=v.z=0
         if(anchor){
           // Redirect momentum up the wall so a held swing can crest its ledge.
           v.y=Math.max(v.y,Math.min(34,Math.sqrt(31*Math.max(4,top-p.y+4))))
           timer=.18;change('coast')
         }
       }
     }
     const floor=groundHeight(p.x,p.z)+.04
     if(mode==='flight'){
       if(p.y<floor+.5){p.y=floor+.5;v.y=Math.max(0,v.y)}
     }else if(mode!=='landing'||v.y<0){
       if(p.y<=floor||mode!=='landing'&&top&&p.y<=top+.18){
         if(canLand(p.x,p.z)){
           p.y=floor
           if(holding&&hook(yaw,pitch)){v.y=12;continue}
           reset()
         }else{
           p.y=Math.max(p.y,floor+.5,roofAt(p.x,p.z,.4)+.2)
           v.set(0,0,0);goal=landing(p);holding=false
           change(goal?'landing':'flight')
         }
       }
     }
   }
   if(edge&&!limit)signal('edge')
   limit=edge
 }
 return {step,fly,web,reset,v,get mode(){return mode},get anchor(){return anchor},get holding(){return holding}}
}
