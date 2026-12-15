import {features} from './layout.js'

// Lines and equipment share the axis of the mapped playing area. The
// outer track, markings and small-court subdivisions are visual estimates.
export const fields=[]
for(const b of features.filter(t=>t.layer==='sport')){
 const r=b.parts[0][0].slice(0,-1)
 if(r.length!==4)continue
 const x=r.reduce((s,p)=>s+p[0]/4,0),z=r.reduce((s,p)=>s+p[1]/4,0)
 const [long,short]=r.slice(0,2).map(([u,v],i)=>{
   const [a,b]=r[i+1]
   return [Math.hypot(a-u,b-v),Math.atan2(a-u,b-v)]
 }).sort((a,b)=>b[0]-a[0])
 const soccer=b.id===193057332||b.id===1548060213
 fields.push({track:b.id===193057332,x,z,a:long[1],l:long[0],w:short[0],soccer})
}
export function trackAt(x,z){
 return fields.some(f=>{
   if(!f.soccer)return false
   const u=(x-f.x)*Math.cos(f.a)-(z-f.z)*Math.sin(f.a)
   const v=(x-f.x)*Math.sin(f.a)+(z-f.z)*Math.cos(f.a)
   if(!f.track)return Math.abs(u)<36&&Math.abs(v)<56
   return Math.hypot(u,Math.max(0,Math.abs(v)-42.2))<47
 })
}
export function athletics(ground,front,api){
 const white=0xf5f0de
 for(const {x,z,a,w,l,soccer,track:running} of fields){
   const f=front(x,z,a),P=f.piece
   function face(points,y,color){
     const loop=points.map(v=>f.point(...v))
     ground.face([[...loop,loop[0]]],y,color)
   }
   function rect(u,v,width,depth,y,color){
     face([[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[u+i*width/2,v+j*depth/2]),y,color)
   }
   function box(u,v,width,depth,t=.115){
     for(const d of [-1,1]){
       rect(u+d*width/2,v,t,depth,.024,white)
       rect(u,v+d*depth/2,width,t,.024,white)
     }
   }
   function ring(u,v,r,width,half=0,colour=white,y=.024){
     const n=half?40:64
     const pt=(i,R)=>[u+R*Math.cos(i*Math.PI*(half||2)/n),v+R*Math.sin(i*Math.PI*(half||2)/n)]
     for(let i=0;i<n;i++)face([pt(i,r),pt(i+1,r),pt(i+1,r+width),pt(i,r+width)],y,colour)
   }
   if(soccer){
     const track=(r,t,h,col)=>{
       for(const d of [-1,1]){
         rect(d*(r+t/2),0,t,84.4,h,col)
         ring(0,42.2*d,r,t,d,col,h)
       }
     }
     if(running)track(36.48,9.84,.012,0xa74e3c)
     if(running)for(let j=0;j<=8;j++)track(36.49+1.22*j,.067,.021,white)
     for(let i=0;i<14;i++)rect(0,(i-6.5)*7.5,67.5,7.5,.014,i%2?0x548048:0x608953)
     box(0,0,67,104)
     rect(0,0,67,.134,.024,white)
     ring(0,0,9.15,.14)
     for(const d of [-1,1]){
       box(0,d*43.75,40.32,16.5)
       box(0,d*49.25,18.32,5.5)
       rect(0,d*41,.23,.23,.024,white)
       for(const s of [-1,1]){
         P(3.66*s,52*d,1.24,.122,2.44,.122,white)
         api.block(...f.point(3.66*s,52*d),.14,.14)
       }
       P(0,52*d,2.46,7.45,.125,.121,white)
       for(let j=-12;j<=12;j++)P(j*.3,53.2*d,1.21,.017,2.4,.017,0xc5c8be)
       for(let j=1;j<=8;j++)P(0,53.2*d,.3*j,7.3,.016,.018,0xc5c8be)
       if(running)for(let i=0;i<=10;i++)rect(41.4*d,i*3.65-38,9.75,.063,.022,white)
     }
   }else if(w>13&&l>=27){
     // Subdivide the long paved strips across the shorter dimension.
     const count=w>=28?Math.floor(l/16.6):1
     const across=w>=28
     const courtL=across?Math.min(28,w-1.8):Math.min(28,l-1.8)
     const courtW=Math.min(15,(across?l/count:w)-1.6)
     for(let j=0;j<count;j++){
       const v=across?l*((j+.5)/count-.5):0
       const L=across?courtL:courtW,D=across?courtW:courtL
       rect(0,v,L+.71,D+.71,.013,j%2?0x467f78:0x567e74)
       box(0,v,L,D,.082)
       rect(0,v,across?.08:L,across?D:.08,.022,white)
       ring(0,v,1.8,.082)
       for(const s of [-1,1]){
         const d=s*(courtL/2-2.87)
         rect(across?d:0,v+(across?0:d),across?5.72:4.9,across?4.9:5.72,.018,0xa8664d)
         box(across?d:0,v+(across?0:d),across?5.72:4.9,across?4.9:5.72,.09)
         const q=s*(courtL/2-.54),u=across?q:0,z0=v+(across?0:q)
         P(u,z0,1.63,.124,3.22,.124,iron)
         P(u,z0,3.36,across?.098:1.84,1.06,across?1.84:.098,white)
         api.block(...f.point(u,z0),.16,.16)
         api.add('ring',0xb64b26,...rim(f,across?u-s*.29:0,across?z0:z0-s*.29),.23,.23,.22,Math.PI/2)
       }
     }
   }
 }
}
const iron=0x475659
function rim(f,u,d){const [x,z]=f.point(u,d);return [x,3.05,z]}

