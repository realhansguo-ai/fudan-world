import * as T from './vendor/three.module.min.js'
import {terrain} from './relief.js'
import {envelopes} from './avenues.js'
import {roads,streets,dist2} from './layout.js'
import {roof as registerRoof} from './air.js'
import {fences,gatehouses} from './network.js'
import {local,plazas,southPool,units} from './precincts.js'

// Metal palings have a real masonry sill, posts and rails. Cutout
// panels keep the cost independent of the number of vertical pickets.
export function streetscape(scene,api,Surface,ground,roadRibbon,front,bricks){
 const {texture,block}=api,iron=new Surface(),masonry=new Surface()
 const bars=texture(512,256,c=>{
   for(let j=0;j<16;j++){
     const x=j*32
     c.fillStyle='#343e40';c.fillRect(x+3,11,8,245)
     c.fillStyle='#687374';c.fillRect(x+3,10,2,246)
     c.beginPath();c.moveTo(x+7,0);c.lineTo(x,18);c.lineTo(x+14,18);c.fill()
   }
   c.fillStyle='#394244';for(const y of [37,207])c.fillRect(0,y,512,8)
 })
 bars.wrapS=T.RepeatWrapping
 for(const {u,v,type} of fences){
   const len=Math.hypot(v[0]-u[0],v[1]-u[1])
   const f=front((u[0]+v[0])/2,(u[1]+v[1])/2,Math.atan2(u[1]-v[1],v[0]-u[0]))
   const P=f.piece,n=Math.ceil(len/4.8),solid=type==='plaster',brick=type==='brick'
   const pitch=type==='pitch'
   const h=pitch?1.51:solid?1.93:brick?.67:.46
   if(pitch){
     for(let j=0;j<=n;j++)P((j/n-.5)*len,0,3.12,.113,6.24,.12,0x34594d)
     for(const y of [3.63,6.14])P(0,0,y,len,.094,.09,0x305e4a)
     const ring=[[-1,-1],[1,-1],[1,1],[-1,1],[-1,-1]].map(([x,z])=>f.point(x*len/2,z*.15))
     registerRoof([ring],6.21,false)
   }
   P(0,0,h/2-.04,len,h+.08,.28,solid?0xcfc8b5:brick?0x974839:0xb2aa98)
   P(0,0,h,len+.03,.105,.36,0x817d73)
   if(brick)for(const d of [-.142,.142])masonry.wall(f.point(-len/2,d),f.point(len/2,d),.04,h-.05,0xffffff,len/3.84,.15)
   if(!solid)iron.wall(u,v,h,pitch?6.12:2.06,0xffffff,Math.ceil(len/2.25))
   for(let i=0;i<=n;i++){
      const x=(i/n-.5)*len
      P(x,0,1.04,.43,2.18,.43,brick?0x9a4937:0xbdb7a8)
      P(x,0,2.16,.53,.14,.53,0xe0dacc)
      P(x,0,2.26,.43,.065,.43,0x777973)
   }
 }
 // Small glazed gatehouses stand beside the openings. The models
 // indicate the portals, not the actual equipment or staffing.
 for(const [x,z,a,w] of gatehouses){
   const f=front(x,z,a),P=f.piece,steel=0x37444a
   P(0,0,.49,w,.98,2.68,0x969991)
   P(0,0,1.82,w-.09,1.71,2.56,0x425d65)
   P(0,0,2.82,w+.21,.37,2.87,steel)
   P(0,0,3.1,w+.92,.19,3.58,0xc2c3b8)
   for(const s of [-1,1]){
     for(let j=-2;j<=2;j++)P(j*(w-.09)/4,s*1.29,1.84,.061,1.76,.08,0xd6d6ce)
     P(s*w/2,0,1.8,.08,1.8,.11,steel)
     P(0,s*1.34,1,w+.17,.098,.22,steel)
     P(0,s*1.29,2.29,w,.064,.086,0xc3c7c3)
   }
   P(0,1.46,2.82,w,.47,.08,0x234970)
   api.sign('校 园 保 安',...position(f,0,1.51,2.82),2.18,.34,'#fff7dc').rotation.y=a
   registerRoof([[[-1,-1],[1,-1],[1,1],[-1,1],[-1,-1]].map(([i,j])=>f.point(i*(w/2+.44),j*1.74))],3.22,false)
 }
 const screen=iron.build(scene,bars)
 screen.material.alphaTest=.39
 screen.customDepthMaterial=new T.MeshDepthMaterial({map:bars,alphaTest:.39,side:T.DoubleSide,depthPacking:T.RGBADepthPacking})
 masonry.build(scene,bricks)
 // Child paths stop at the road edge. Asphalt sits above the pale paving
 // and through streets continue under the broad crossings.
 const segs=[]
 for(const r of [...streets,...roads]){
   const {path,width}=r,outer=streets.includes(r),walk=width<4
   const y=outer?-.028:walk?.031:r.link?.022:.042
   if(r.section){
     // A continuous apron under the asphalt closes the inside of turns.
     // The upper asphalt layer cuts it back at all intersecting streets.
     roadRibbon(ground,path,width+2*r.section.walk,.032,0xbcb9ae)
     roadRibbon(ground,path,width+2*r.section.walk+.26,.015,0x8b887d)
   }
   else if(!r.entry)roadRibbon(ground,path,width+(outer?3.7:walk?.31:1.26),outer?-.044:.009,0xc7c0ae)
   roadRibbon(ground,path,width,y,walk?0xc9c0ac:outer?0x787e82:r.link?0x9d9c93:0x818589)
   for(let i=1;i<path.length;i++)segs.push({a:path[i-1],b:path[i],width,outer,y,r})
 }
 for(const seg of segs){
   const {a,b,width,outer,y,r}=seg
   if(width<4||r.link)continue
   const len=Math.hypot(b[0]-a[0],b[1]-a[1])
   if(len<2)continue
   const f=front((a[0]+b[0])/2,(a[1]+b[1])/2,Math.atan2(a[1]-b[1],b[0]-a[0]))
   // Split long kerbs, paint and drains over the museum grade. A single
   // horizontal kerb would disappear into the raised end of the road.
   if(envelopes.some(([l,t,u,v])=>Math.max(a[0],b[0])+7>l&&Math.min(a[0],b[0])-7<u&&Math.max(a[1],b[1])+7>t&&Math.min(a[1],b[1])-7<v)||Math.max(a[0],b[0])>-686&&Math.min(a[0],b[0])<-574&&Math.max(a[1],b[1])>176&&Math.min(a[1],b[1])<260){
     const put=f.piece
     f.piece=(x,d,y,w,h,depth,c)=>{
       const count=Math.ceil(w/1.25),step=w/count
       for(let j=0;j<count;j++){
         const u=x+(j+.5-count/2)*step
         const y0=terrain(...f.point(u-step/2,d)),y1=terrain(...f.point(u+step/2,d))
         put(u,d,y+(y0+y1)/2,Math.hypot(step,y1-y0),h,depth,c,Math.atan2(y1-y0,step))
       }
     }
   }
   const near=segs.filter(t=>t!==seg&&dist2(f.point(0,0)[0],f.point(0,0)[1],t.a,t.b)<(len/2+width+13)**2)
   const free=(p,pad)=>!near.some(t=>dist2(...p,t.a,t.b)<(t.width/2+pad)**2)
   if(r.section&&len>32){
     // Terminate the crossing on each footway. Use the same draped
     // surface as the road so the stripes cannot disappear up the grade.
     for(const s of [-1,1]){
       const u=s*(len/2-7.3)
       if(!free(f.point(u,0),1.77)||r.path.length<3)continue
       for(let j=-4;j<=4;j++){
         const d=j*(width-.8)/9,w=(width-.8)/17
         ground.face([[[u-1.45,d-w/2],[u+1.45,d-w/2],[u+1.45,d+w/2],[u-1.45,d+w/2],[u-1.45,d-w/2]].map(p=>f.point(...p))],y+.008,0xe3e2d8)
       }
     }
   }
   if(outer||(r.section?r.id===52509361||r.id===52509502:width>6||len>34)){
     for(let x=-len/2+3;x<len/2-1.6;x+=outer?7:5.4){
       if((!r.section||Math.abs(Math.abs(x)-len/2+7.3)>2.65)&&free(f.point(x,0),1.68))f.piece(x,0,y+.008,outer?3:2.26,.01,.119,outer||r.section?0xece8d9:0xead49a)
     }
   }
   for(const side of [-1,1]){
     // Split kerbs at pedestrian connections as well as at junctions.
     const n=Math.ceil(len/1.4),w=len/n,d=side*(width/2+.055)
     let start
     for(let j=0;j<=n;j++){
       const inCrossing=r.section&&len>32&&Math.abs(Math.abs(-len/2+(j+.5)*w)-len/2+7.3)<1.85
       if(j<n&&!inCrossing&&free(f.point(-len/2+(j+.5)*w,d),.6)){
         if(start===undefined)start=j
       }else if(start!==undefined){
         const x=(start+j)*w/2-len/2,span=(j-start)*w
         f.piece(x,d,y+.009,span,.105,.184,r.id===52509361?0xe0ad42:0xc0baad)
         if(!r.section&&(outer||width>6))f.piece(x,d-side*.33,y+.007,span,.01,.088,outer?0xeeeada:0xd1ae60)
         if(span>7)for(let k=2;k<span;k+=19){
           f.piece(x-span/2+k,d-side*.28,y+.013,.74,.015,.29,0x475151)
           for(let v=-3;v<=3;v++)f.piece(x-span/2+k+v*.091,d-side*.28,y+.023,.035,.014,.28,0x91928e)
         }
         start=undefined
       }
     }
   }
 }
 // Zebra stripes where a cross-campus walk really intersects a carriageway.
 for(const {a,b,r} of segs)if(r.link){
   for(const q of segs)if(q.outer){
     const [dx,dz]=[b[0]-a[0],b[1]-a[1]],ex=q.b[0]-q.a[0],ez=q.b[1]-q.a[1]
     const det=dx*ez-dz*ex
     if(Math.abs(det)<.001)continue
     const ox=q.a[0]-a[0],oz=q.a[1]-a[1],t=(ox*ez-oz*ex)/det,k=(ox*dz-oz*dx)/det
     if(t<0||t>1||k<0||k>=1)continue
     const f=front(a[0]+dx*t,a[1]+dz*t,Math.atan2(-ez,ex))
     for(let m=-2;m<=2;m++)f.piece(m*.91,0,.054,.48,.015,q.width-.66,0xefece2)
   }
 }
 // Paved courts at 28/29 and 30. Align paver joints and the tactile strip
 // with the campus grid, independent of the axis of the 3D scene.
 for(const poly of plazas)ground.face([poly],.034,0xc2bcae)
 const court=front(...local(-420,851),-Math.atan2(local(1,0)[1],local(1,0)[0]))
 for(let j=-8;j<=6;j++)court.piece(j*2.8,3,.036,.024,.003,10,0x968f83)
 for(let j=0;j<4;j++)court.piece(-2.8,-2+j*2.8,.036,39.2,.003,.024,0x968f83)
 for(let k=0;k<3;k++)court.piece(-3,5.2+k*.11,.04,40,.005,.09,0xd4b465)
 for(const u of units.values()){
   if(u.zone!=='N')continue
   const f=front(u.entry.x,u.entry.z,u.entry.angle)
   roadRibbon(ground,[f.point(0,-.02),f.point(0,2.64)],4.72,.035,0xb5b2a5)
   for(const s of [-1,1]){
     f.piece(1.68*s,1.61,.075,1.25,.14,1.76,0xb5af99)
     f.piece(1.68*s,1.61,.16,1.08,.04,1.55,0x645749)
   }
 }
 for(let i=1;i<southPool.length;i++){
   const [a,b]=southPool[i-1],[u,v]=southPool[i]
   const w=Math.hypot(u-a,v-b),f=front((a+u)/2,(b+v)/2,Math.atan2(b-v,u-a))
   const n=Math.ceil(w/1.18)
   for(let k=0;k<n;k++)f.piece(w*((k+.5)/n-.5),0,.07,w/n-.014,.19,.49,k%3===1?0xa6a494:0xb7b19e)
 }
 const [x,z]=local(-793,89)
 const entrance=front(x,z,.32)
 entrance.piece(0,0,1.07,8.56,2.14,.52,0x884833)
 entrance.piece(0,0,2.18,8.67,.11,.62,0xa77056)
 block(x,z,8.4,.72)
 api.sign('北 区 学 生 公 寓',...position(entrance,0,.28,1.19),6.6,.92,'#f7db88','STKaiti,serif').rotation.y=entrance.angle
}
function position(f,u,d,y){const [x,z]=f.point(u,d);return [x,y,z]}
