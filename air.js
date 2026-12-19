import {currentSite,modelRoof} from './model-sites.js'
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
// building: the id of the footprint whose roof edge supplies this hook point.
// Tree branches and other hooks leave it undefined.
export function branch(x,z,y,building){
 if(y<=6)return
 const q=new Vector3(x,y,z)
 if(currentSite){q.site=currentSite;q.originalHeight=y}
 if(building!==undefined)q.building=building
 bucket(cell(x),cell(z)).points.push(q)
}
export const silhouettes=[]
export function roof(polygon,y,hook=true,surface=null,building){
 if(hook)silhouettes.push({polygon,y})
 const [l,t,r,b]=bounds(polygon[0])
 const item={polygon,y,surface,l,t,r,b,site:currentSite}
 for(let i=cell(l-1);i<=cell(r+1);i++)
 for(let j=cell(t-1);j<=cell(b+1);j++)bucket(i,j).roofs.push(item)
 if(!hook)return
 for(const ring of polygon)for(let i=1;i<ring.length;i++){
   const [x,z]=ring[i-1],[u,v]=ring[i],n=Math.ceil(Math.hypot(x-u,z-v)/9)
   for(let j=0;j<n;j++)branch(x+(u-x)*j/n,z+(v-z)*j/n,y,building)
 }
}
// Use the same local axes, ridge and hip cuts as the rendered tiles.
// y is the upper bound for broad phase rejection and distant shadows.
export function roofPanel(x,z,angle,w,d,eaves,rise=0,hip=0){
 const c=Math.cos(angle),s=Math.sin(angle),a=w/2,b=d/2
 const ring=[[-a,-b],[a,-b],[a,b],[-a,b],[-a,-b]].map(([u,v])=>[x+c*u+s*v,z-s*u+c*v])
 roof([ring],eaves+rise,false,rise?(px,pz)=>{
   const u=Math.abs((px-x)*c-(pz-z)*s),v=Math.abs((px-x)*s+(pz-z)*c)
   return eaves+rise*Math.max(0,Math.min(1-v/b,hip?(a-u)/hip:1))
 }:null)
}
// Barycentric height on the actual triangles of non-planar roofs.
export function roofTriangle(a,b,c){
 const [x,y,z]=a,dx=b[0]-x,dz=b[2]-z,ex=c[0]-x,ez=c[2]-z,det=dx*ez-dz*ex
 if(!Number.isFinite(det)||Math.abs(det)<.00001)return
 roof([[a,b,c,a].map(v=>[v[0],v[2]])],Math.max(y,b[1],c[1]),false,(u,v)=>{
   const i=((u-x)*ez-(v-z)*ex)/det,j=(dx*(v-z)-dz*(u-x))/det
   return Math.min(Math.max(y,b[1],c[1]),y+(b[1]-y)*i+(c[1]-y)*j)
 })
}
export function roofAt(x,z,pad=0){
 let top=modelRoof(x,z,pad)
 const zone=grid.get(key(cell(x),cell(z)))
 if(!zone)return top
 for(const {polygon,y,surface,l,t,r,b,site} of zone.roofs){
   if(site?.model)continue
   if(y<=top||x<l-pad||x>r+pad||z<t-pad||z>b+pad)continue
   if(inside(x,z,polygon)||pad&&polygon.some(r=>r.some((p,i)=>i&&dist2(x,z,r[i-1],p)<pad*pad)))top=surface?Math.max(top,surface(x,z)):y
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
// hand: -1 left, 1 right. Each hand prefers anchors ahead and to its own side.
function target(p,yaw,pitch,old,hand=0,taken=null){
 const candidates=[],sx=-Math.sin(yaw),sz=-Math.cos(yaw)
 for(let i=cell(p.x-116);i<=cell(p.x+116);i++)
 for(let j=cell(p.z-116);j<=cell(p.z+116);j++){
   const zone=grid.get(key(i,j))
   if(!zone)continue
   for(const q of zone.points){
     if(q.site){
       // Move each hook to the replacement roof edge. Ignore anchors over
       // empty courtyards and retain the footprint ID for achievements.
       q.y=q.site.model?q.site.elevation(q.x,q.z,.75):q.originalHeight
       if(q.y<6)continue
     }
     const x=q.x-p.x,z=q.z-p.z,h=q.y-p.y-1
     const along=x*sx+z*sz,side=Math.abs(x*sz-z*sx)
     if(q===old||q===taken||along<5||along>115||side>along*1.24||h<3.2||h>150)continue
     const lateral=hand*(x*-sz+z*sx)/(along+4)
     const score=(hand?Math.abs(lateral-.3)*38+(lateral<-.05?14:0):side/(along+4)*45)+Math.abs(along-33)*.29+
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
 const y=roofAt(p.x,p.z)
 if(y&&p.y>=y-.01&&playable(p.x,p.z))return new Vector3(p.x,y,p.z)
 if(canLand(p.x,p.z))return new Vector3(p.x,groundHeight(p.x,p.z),p.z)
 for(let r=1;r<=105;r+=r<10?1:3){
   for(let i=0;i<32;i++){
     const a=i*2.4,x=p.x+Math.cos(a)*r,z=p.z+Math.sin(a)*r
     if(!canLand(x,z))continue
     return new Vector3(x,groundHeight(x,z),z)
   }
 }
}
// swung(anchor,hand) fires once per attachment, the first time a hand's strand
// carries the player SWING metres while it stays hooked to that anchor.
const SWING=.5
export function movement(p,signal=()=>{},swung=()=>{}){
 const v=new Vector3(),radial=new Vector3(),prev=new Vector3()
 let mode='',takeoff=0,goal=null
 let limit=false,exitGate=0,deck=false,fall=false
 const drift=new Vector3()
 // Feet are in world space. Ground-only obstacles (trunks, fences and
 // building footprints) must never block a player several floors above.
 function jump(){
   if(mode||fall)return false
   v.y=3.65;fall=true
   return true
 }
 function walk(dt,dx,dz){
   if(mode||dt<=0)return 0
   const x0=p.x,z0=p.z,y0=p.y
   const n=Math.max(1,Math.ceil(dt*120)),h=dt/n
   for(let i=0;i<n;i++){
     const ground=groundHeight(p.x,p.z)
     if(!fall&&!deck)p.y=ground+.04
     const raised=deck||p.y>ground+1.85
     const ox=p.x,oz=p.z
     if(!fall)drift.set(dx/dt,0,dz/dt)
     else if(dx||dz){
       drift.x=lerp(drift.x,dx/dt,6,h)
       drift.z=lerp(drift.z,dz/dt,6,h)
     }
     for(const axis of ['x','z']){
       if(!drift[axis])continue
       const x=p.x+(axis==='x'?drift.x*h:0),z=p.z+(axis==='z'?drift.z*h:0)
       if(raised){
         if(!inRange(x,z))continue
         // Step onto low curbs, jump to clear parapets. A higher wall
         // stops only its normal component, so movement slides along it.
         const up=roofAt(x,z)-p.y+.04
         if(up>(fall?.025:.31))continue
         const wall=roofAt(x,z,.22)
         if(wall>p.y+.68&&wall>roofAt(p.x,p.z,.22)+.001)continue
       }else if(!clear(x,z)||Math.abs(groundHeight(x,z)-groundHeight(p.x,p.z))>.34)continue
       p.x=x;p.z=z
     }
     const top=raised?roofAt(p.x,p.z):0
     const floor=(top||groundHeight(p.x,p.z))+.04
     if(!fall&&p.y-floor>.34){
       fall=true
       drift.set((p.x-ox)/h,0,(p.z-oz)/h)
     }
     if(fall){
       p.y+=v.y*h-4.905*h*h;v.y-=9.81*h
       if(v.y>0||p.y>floor)continue
       if(!top&&!clear(p.x,p.z)){
         goal=landing(p)
         v.set(0,0,0);fall=deck=false
         change(goal?'landing':'flight');break
       }
     }
     p.y=floor;deck=!!top;fall=false;v.y=0
   }
   return Math.hypot(p.x-x0,p.z-z0,fall?0:p.y-y0)
 }
 // One strand per hand. Each holds, attaches and lets go independently.
 const hands={
   left:{name:'left',side:-1,holding:false,anchor:null,length:0,age:0,timer:0,old:null,carried:null,travel:0,swung:false},
   right:{name:'right',side:1,holding:false,anchor:null,length:0,age:0,timer:0,old:null,carried:null,travel:0,swung:false}
 }
 const both=[hands.left,hands.right]
 const other=hand=>hand===hands.left?hands.right:hands.left
 const attached=()=>both.some(hand=>hand.anchor)
 function change(next){
   mode=next
   if(next)deck=fall=false
   if(next!=='swing')for(const hand of both)hand.anchor=null
   if(next!=='landing')goal=null
   signal(next)
 }
 function letGo(){for(const hand of both){hand.holding=false;hand.old=null}}
 function reset(onRoof=false){
   deck=onRoof;fall=false;drift.set(0,0,0)
   for(const hand of both){hand.holding=false;hand.old=null;hand.timer=hand.age=hand.length=0}
   takeoff=0;limit=false
   exitGate=0;v.set(0,0,0);change('')
 }
 function fly(){
   letGo()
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
 function hook(hand,yaw,pitch){
   const q=target(p,yaw,pitch,hand.old,hand.side,other(hand).anchor)
   hand.timer=.15
   if(!q)return false
   const first=!mode,joining=mode==='swing'&&other(hand).anchor
   hand.anchor=q;hand.old=q;hand.age=0;hand.travel=0;hand.swung=false
   hand.length=radial.copy(p).sub(q).setY(p.y+1-q.y).length()
   if(first||mode==='flight'||mode==='landing'){
     v.clampLength(0,32)
     v.x-=Math.sin(yaw)*14;v.z-=Math.cos(yaw)*14
     v.y=Math.max(v.y,first?21:6)
   }else if(!joining&&v.y<0)v.y*=.45
   if(mode!=='swing')change('swing')
   return true
 }
 // A released hand drops its strand. Letting go of the last strand flings
 // the rider into a glide.
 function web(name,on,yaw,pitch){
   const hand=hands[name]
   hand.holding=on
   if(!on){
     hand.old=null
     if(hand.anchor){
       hand.anchor=null
       if(mode==='swing'&&!attached()){
         v.y=Math.max(v.y,4.8)
         change('coast')
       }
     }
     return
   }
   if(!hook(hand,yaw,pitch)){
     if(!mode){hand.holding=false;signal('miss')}
     else if(mode!=='coast'&&!attached()){v.clampLength(0,38);change('coast')}
   }
 }
 function release(){
   for(const name of ['left','right'])if(hands[name].holding)web(name,false)
 }
 function step(dt,{x,z,yaw,pitch,lift,boost,level=.3}){
   if(!mode)return
   // At boost speed even a single 120 Hz tick can skip a parapet.
   const n=Math.max(1,Math.ceil(dt*Math.max(120,(boost?90:v.length())/.22))),h=dt/n
   const sin=Math.sin(yaw),cos=Math.cos(yaw),scale=1/Math.max(1,Math.hypot(x,z))
   const dx=(x*cos+z*sin)*scale,dz=(z*cos-x*sin)*scale
   let edge=false
   for(let i=0;i<n&&mode;i++){
     for(const hand of both){
       hand.timer-=h
       if(hand.holding&&!hand.anchor&&hand.timer<=0)hook(hand,yaw,pitch)
     }
     if(mode==='flight'){
       if(lift||p.y>=takeoff-.3)takeoff=0
       const speed=boost?90:39
       // Flying forward follows the view: look below the level camera to
       // dive, above it to climb. A small dead zone keeps level flight easy.
       const aim=pitch-level,tilt=Math.abs(aim)<.1?0:clamp((aim-Math.sign(aim)*.1)*1.5,-1.15,1.15)
       const ahead=clamp(-z,0,1)*scale,glide=Math.cos(tilt*ahead)
       v.x=lerp(v.x,dx*speed*glide,5,h);v.z=lerp(v.z,dz*speed*glide,5,h)
       const climb=lift*(boost?58:25)-Math.sin(tilt)*ahead*speed
       v.y=lerp(v.y,takeoff&&!lift?clamp((takeoff-p.y)*3,0,28):climb,7,h)
       if(exitGate){
         if(gate(p.x,p.z)){v.x=0;v.z=exitGate*9}
         else exitGate=0
       }
       v.clampLength(0,90)
     }else if(mode==='landing'){
       // Descend in place over a roof, or approach clear ground over water.
       const u=goal.x-p.x,w=goal.z-p.z,d=Math.hypot(u,w)
       if(d>.1){
         const k=Math.min(22/d,1/h)
         v.set(u*k,0,w*k)
         const nx=p.x+v.x*h,nz=p.z+v.z*h
         const obstacle=roofAt(p.x,p.z)>p.y+.01?0:roofAt(nx,nz,.44)
         if(p.y<obstacle+.28||p.y<Math.min(4,d)){
           v.set(0,22,0)
         }
       }else{
         p.x=goal.x;p.z=goal.z
         v.set(0,-Math.min(40,4+2*Math.max(0,p.y-goal.y)),0)
       }
     }else{
       // Tangential steering and gravity. Only a taut line can pull. Reel
       // in while approaching the pivot so low branches clear the pavement.
       v.y-=9.81*h
       // Two strands reel in faster and steer harder than one.
       const pair=hands.left.anchor&&hands.right.anchor
       const steer=pair?18:attached()?14:8
       v.x+=(dx*steer-v.x*.055)*h;v.z+=(dz*steer-v.z*.055)*h
       for(const hand of both){
         const anchor=hand.anchor
         if(!anchor)continue
         hand.age+=h
         radial.copy(p).sub(anchor);radial.y+=1
         const d=radial.length()
         radial.normalize()
         const along=v.dot(radial)
         if(along<0)hand.length=Math.min(hand.length,d+.04)
         const minLength=clamp(anchor.y-6,3,19)
         if(hand.length>minLength)hand.length=Math.max(minLength,hand.length-(anchor.y>30?19:12)*(pair?1.3:1)*h)
         if(d>=hand.length-.1){
           const pull=Math.max(0,along+Math.max(0,d-hand.length)*16)
           v.addScaledVector(radial,-pull)
         }
         // Past the pivot, the strand detaches and re-shoots while held.
         if(hand.age>.28&&(radial.x*sin+radial.z*cos<-.46||hand.age>2.85||d<2.7)){
           hand.anchor=null;hand.timer=.11
           if(!attached()){
             v.y=Math.max(v.y,5)
             change('coast')
           }
         }
       }
       v.clampLength(0,hands.left.anchor&&hands.right.anchor?54:48)
     }
     // Strands still hooked after the pivot checks carry this substep's move.
     for(const hand of both)hand.carried=mode==='swing'?hand.anchor:null
     prev.copy(p)
     p.addScaledVector(v,h)
     if(p.y>225){p.y=225;v.y=Math.min(0,v.y)}
     if(mode!=='landing'&&!inRange(p.x,p.z)){
       p.x=prev.x;p.z=prev.z;v.x=v.z=0;edge=true
     }
     // The arch is open under the central lintel. Keep the low
     // passage usable without passing through the lintel on ascent.
     const under=gate(p.x,p.z),open=under&&passage(p.x)&&prev.y<=4.87
     const before=roofAt(prev.x,prev.z)
     if(open&&p.y>4.87){p.y=4.87;v.y=0}
     const next=roofAt(p.x,p.z)
     const ceiling=open?0:under?9.068:roofAt(p.x,p.z,.32)
     const crossing=next>before+.001&&next>prev.y+.01
     if(!open&&ceiling>prev.y+.005&&p.y<ceiling&&
        (crossing||ceiling>roofAt(prev.x,prev.z,.32)+.001)){
       p.x=prev.x;p.z=prev.z;v.x=v.z=0
       if(attached()){
         v.y=Math.max(v.y,Math.min(34,Math.sqrt(31*Math.max(4,ceiling-p.y+4))))
         for(const hand of both)hand.timer=.18
         change('coast')
       }
     }
     // Credit the actual displacement, after the wall checks, to each strand
     // that was hooked to the same anchor throughout the substep.
     const moved=p.distanceTo(prev)
     if(moved>0)for(const hand of both){
       if(!hand.carried||hand.anchor!==hand.carried)continue
       hand.travel+=moved
       if(!hand.swung&&hand.travel>=SWING){hand.swung=true;swung(hand.anchor,hand.name)}
     }
     // Resolve downward crossings at the feet, never at the padded
     // wall radius. A player below an overhang can still reach the ground.
     const surface=roofAt(p.x,p.z),below=surface>prev.y+.01
     const top=below?0:surface,floor=(top||groundHeight(p.x,p.z))+.04
     if(below&&p.y>surface-1.8&&prev.y<=surface-1.8){p.y=surface-1.8;v.y=0}
     if(p.y>floor||v.y>0)continue
     const supported=top?playable(p.x,p.z):below?clear(p.x,p.z):canLand(p.x,p.z)
     if(supported){
       p.y=floor
       if(both.some(hand=>hand.holding&&hook(hand,yaw,pitch))){v.y=12;continue}
       reset(!!top)
     }else{
       p.y=floor+.05;v.set(0,0,0)
       if(mode!=='flight'){
         goal=landing(p);letGo()
         change(goal?'landing':'flight')
       }
     }
   }
   if(edge&&!limit)signal('edge')
   limit=edge
 }
 return {step,fly,web,release,reset,walk,jump,v,get onRoof(){return deck},get falling(){return fall},get mode(){return mode},
   get anchors(){return {left:hands.left.anchor,right:hands.right.anchor}},
   get anchor(){return hands.right.anchor||hands.left.anchor},
   get holding(){return hands.left.holding||hands.right.holding},
   isHolding:name=>hands[name].holding}
}
