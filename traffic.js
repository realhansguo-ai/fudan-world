import {roads,clear,groundHeight} from './layout.js'
import {roofAt} from './air.js'

// Straight lanes joined by two half circles. Distance along the route
// determines both position and tangent, including through a U-turn.
export function pose(route,metres){
 const {x,z,u,v,len,r}=route,half=len+Math.PI*r
 const d=metres%(half*2),side=d<half?1:-1,k=d%half
 const a=Math.max(0,k-len)/r,s=Math.sin(a),c=Math.cos(a)
 const along=side*(Math.min(k,len)-len/2+s*r),across=side*c*r
 return {x:x+u*along-v*across,z:z+v*along+u*across,
   dx:side*(u*c+v*s),dz:side*(v*c-u*s),turn:k>len}
}

export function makeRoutes(){
 const routes=[]
 function lane(x,z,u,v,length,r,kind){
   const radius=kind==='shuttle'?1.22:kind==='cycle'?.71:.34
   const route={x,z,u,v,len:length-2*r,r,kind}
   const total=2*(route.len+Math.PI*r)
   for(let i=0;i<total;i+=radius*1.45){
     const q=pose(route,i)
     if(!clear(q.x,q.z,'walk',radius)||roofAt(q.x,q.z,.12))return false
   }
   const index=routes.length
   Object.assign(route,{metres:total*((index*.618+.16)%1),speed:0,
     cruise:(kind==='shuttle'?4.9:kind==='cycle'?3.81:1.23)*(1+.12*Math.sin(index*41))})
   routes.push(route)
   return true
 }
 // Give the entrance, lawns and teaching courts some foot traffic too.
 for(const [x,z,a,l] of [[-230,302,1.53,15],[-235,277,1.55,17],[-148,181,-.031,23],
    [-157,193,-.031,22],[-96,236,0,17],[-607,107,-.224,29],[-530,158,-.22,20],
    [-14,134.4,-.025,15],[14,133.7,-.025,18],[-16,52,-.025,17],[19,53,-.025,15],
    [42,91,1.57,51],[-43,93,1.57,48],[-397,69,-.02,19],[129,-54,-.02,28]]){
   lane(x,z,Math.cos(a),Math.sin(a),l,.42,'walk')
 }
 for(const {path,width,link,section,kind} of roads){
   if(link||width<4.8||kind==='steps')continue
   for(let i=1;i<path.length;i++){
     const [ax,az]=path[i-1],[bx,bz]=path[i],d=Math.hypot(bx-ax,bz-az)
     if(d<36)continue
     const u=(bx-ax)/d,v=(bz-az)/d,x=(ax+bx)/2,z=(az+bz)/2
     const motor=width>=7.45&&d>83&&i%3===2
     const r=motor?2.12:Math.min(width*.31,2.26)
     for(const length of [d-11,d*.63,29]){
       if(lane(x,z,u,v,length,r,motor?'shuttle':'cycle'))break
     }
     for(const side of [-1,1]){
       const offset=side*(width*.5+(section?section.walk*.69:-.49))
       for(const length of [Math.min(72,d-10),23,13]){
         if(lane(x-v*offset,z+u*offset,u,v,length,.32,'walk'))break
       }
     }
   }
 }
 return routes
}

// Simulate routes independently of the visible actor pool. Slow down in
// bends and give way to the player on the same level.
export function advance(route,dt,player){
 const q=pose(route,route.metres)
 const x=player.x-q.x,z=player.z-q.z,along=x*q.dx+z*q.dz
 const vehicle=route.kind==='shuttle'
 const stop=vehicle?2.55:route.kind==='cycle'?1.47:.73
 let target=q.turn?Math.min(route.cruise,Math.sqrt(2.8*route.r)):route.cruise
 if(along>0&&along<8&&Math.abs(x*q.dz-z*q.dx)<(vehicle?1.45:.84)&&
    Math.abs(player.y-groundHeight(q.x,q.z))<2)
   target=Math.min(target,Math.max(0,(along-stop)*1.55))
 route.speed+=Math.max(-6*dt,Math.min(2.2*dt,target-route.speed))
 route.metres+=route.speed*dt
 return pose(route,route.metres)
}
