import {avenueGrade,envelopes} from './avenues.js'
// Horizontal distances and relative heights are in metres in the game's
// rotated local plane. Only the two museum grades are published elevations.
// Other values are reconstruction parameters, documented in gis/main-campus.md.
export const museum={
 1423491905:{grade:3.07,height:15.23,storeys:3},
 302897767:{grade:2.89,height:17.02,storeys:3}
}
const datum=museum[302897767].grade
export const ridge=[-131,258]
export const paths=[
 [2.45,[[-196,245],[-193,255],[-183,264],[-174,266],[-166,265],[-157,263],[-149,259],[-140,256],ridge]],
 [2.22,[[-172,245],[-172,252],[-176,258],[-174,266],[-172,276],[-165,282],[-160,290],[-160,296],[-168,299]]],
 [2.1,[[-153,244],[-153,250],[-152,255],[-149,259],[-155,272],[-151,278],[-148,281]]],
 [2.14,[ridge,[-128,258.9],[-124,258],[-114,259],[-110,263],[-116,266],[-114,273],[-117,286],[-126,293],[-135,295],[-139,293]]],
 [2.38,[[-96,258],[-103,264],[-116,266],[-126,268],[-136,268],[-145,272],[-155,272],[-172,276]]],
 [2.1,[[-418,265],[-423,271],[-428,279],[-427,287],[-432,297],[-441,300],[-455,300],[-469,294],[-475,283],[-471,273],[-457,266],[-444,262]]],
 [2.3,[[-427,287],[-433,281],[-438,275],[-451,266]]]
]
const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
function rise(x,z,cx,cz,rx,rz,h,flat=0){
 const d=Math.hypot((x-cx)/rx,(z-cz)/rz)
 return h*ease((1-d)/(1-flat))
}
function gardenGrade(x,z){
 if(x>=-200&&x<=-104&&z>=244&&z<=288){
   // Preserve the level water in the mapped lotus pond, and a flat
   // crown underneath the pair of shelters. The paths climb the same mesh.
   const hill=rise(x,z,...ridge,22,13,2.02,.29)
   const west=rise(x,z,-167,266,12,18,1.28,.09)
   const outer=rise(x,z,-186,253,12,8,.91)
   return (hill+west+outer)*ease((z-246)/5)
 }
 if(x>=-450&&x<=-410&&z>=257&&z<=302)
   return rise(x,z,-428,281,12,19,1.64,.13)+rise(x,z,-436,269,10,8,.48)
 // Published difference between museum 100 and 200. Both footprints are
 // level. Transition perpendicular to the rotated ends of the two halls.
 if(x>=-674&&x<=-586&&z>=188&&z<=256){
   const across=x+629-(z-220)*.227
   const along=z-220+(x+629)*.227
   return (museum[1423491905].grade-datum)*ease((along+22)/8)*ease((27-along)/11)*ease((34-Math.abs(across))/15)
 }
 return 0
}
// Sample once. Meshes and movement use identical triangles on a one-metre
// lattice. Out-of-patch geometry is kept at its original resolution.
function sample(x,z){
 const local=gardenGrade(x,z)
 if(!envelopes.some(([l,t,r,b])=>x>=l&&x<=r&&z>=t&&z<=b))return local
 return Math.max(local,avenueGrade(x,z))
}
const tiles=[...envelopes,[-200,244,-104,288],[-450,257,-410,302],[-674,188,-586,256]].map(([l,t,r,b])=>{
 const w=r-l+1,data=new Float32Array(w*(b-t+1))
 for(let z=t;z<=b;z++)for(let x=l;x<=r;x++)data[(z-t)*w+x-l]=sample(x,z)
 return {l,t,r,b,w,data}
})
export function terrain(x,z){
 for(const {l,t,r,b,w,data} of tiles){
   if(x<l||x>=r||z<t||z>=b)continue
   const i=Math.floor(x),j=Math.floor(z),a=x-i,d=z-j,k=(j-t)*w+i-l
   return a+d<=1?data[k]*(1-a-d)+data[k+1]*a+data[k+w]*d:
    data[k+w+1]*(a+d-1)+data[k+w]*(1-a)+data[k+1]*(1-d)
 }
 return 0
}
// Clip layered ground polygons at exactly the same lattice edges. Merely
// raising the ends of a long path would cut through the hill under it.
export function drape(out,p,q,r,color){
 const y=p[1],uv=[y,0,y,0,y,0]
 function emit(poly,lift){
   const points=lift?poly.map(([x,h,z])=>[x,h+terrain(x,z),z]):poly
   for(let i=2;i<points.length;i++)out.triangle(points[0],points[i-1],points[i],color,uv)
 }
 function split(poly,axis,v,fn){
   const lo=[],hi=[]
   const value=p=>(axis===1?p[0]+p[2]:p[axis])-v
   let a=poly.at(-1),u=value(a)
   for(const b of poly){
     const w=value(b)
     if(u*w<0){
       const t=u/(u-w),pt=[a[0]+(b[0]-a[0])*t,y,a[2]+(b[2]-a[2])*t]
       if(axis!==1)pt[axis]=v
       lo.push(pt);hi.push(pt)
     }
     if(w<=0)lo.push(b)
     if(w>=0)hi.push(b)
     a=b;u=w
   }
   if(lo.length>2)fn(lo)
   if(hi.length>2)fn(hi)
 }
 function visit(poly){
   let x0=Infinity,z0=Infinity,x1=-Infinity,z1=-Infinity
   for(const [x,,z] of poly){x0=Math.min(x0,x);z0=Math.min(z0,z);x1=Math.max(x1,x);z1=Math.max(z1,z)}
   if(!tiles.some(({l,t,r,b})=>x1>l&&x0<r&&z1>t&&z0<b))return emit(poly,false)
   const a=Math.floor(x0),b=Math.floor(z0),w=Math.ceil(x1)-a,h=Math.ceil(z1)-b
   if(w>=h&&w>1)split(poly,0,a+Math.floor(w/2),visit)
   else if(h>1)split(poly,2,b+Math.floor(h/2),visit)
   else split(poly,1,a+b+1,part=>emit(part,true))
 }
 visit([p,q,r])
}

// Timber arch at the narrow part of the pond. Direction is local +Z.
export const bridge={x:-143.5,z:287,a:Math.atan2(9,12),half:7.5,width:2.28}
export function deck(d){return .84*Math.max(0,1-(d/bridge.half)**2)}
export function onBridge(x,z,margin=0){
 const {x:u,z:v,a,width,half}=bridge,co=Math.cos(a),si=Math.sin(a)
 const d=(x-u)*si+(z-v)*co
 if(Math.abs(d)>half||Math.abs((x-u)*co-(z-v)*si)>width*.5-margin)return null
 return deck(d)
}
// Fourth teaching building. South entrance, same frame as the staircase.
export const fourth={x:-403.605,z:49.35,angle:.03064}
export const ramp={start:-6.4,end:.46,d:1.58,width:1.84,rise:.54}
export function rampHeight(x,z){
 const {start,end,d,width,rise}=ramp
 const co=Math.cos(fourth.angle),si=Math.sin(fourth.angle)
 const u=(x-fourth.x)*co-(z-fourth.z)*si,v=(x-fourth.x)*si+(z-fourth.z)*co
 return Math.abs(v-d)<=width*.5&&u>=start&&u<=end?rise*(u-start)/(end-start):0
}
