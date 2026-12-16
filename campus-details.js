import {roof} from './air.js'

const pale=0xdedbd1,metal=0x39454b,wood=0x815338,glass=0x395263
const sides=[-1,1]
function row(n,w,draw){
 for(let i=0;i<n;i++)draw(((i+.5)/n-.5)*w,i,w/n)
}
function shelf(P,u,d,y,w,count){
 const books=[0xc4b194,0x8b5648,0x777664,0xafab9e,0x435766,0xe2d5ad]
 P(u,d,y,w,1.84,.19,wood)
 for(let j=0;j<5;j++){
   const base=y-.88+j*.355
   P(u,d+.15,base,w,.049,.32,0x4b3326)
   row(count,w-.06,(v,i,t)=>P(u+v,d+.21,base+.15,t-.018,.24+i%3*.027,.14,books[(i*5+j*3)%books.length]))
 }
}

// The shop faces west. Leave the recessed coffee window and terrace
// outside the footprint, so a visitor can walk along the counter.
function jingshi({shell,edges,sash,word,column,api}){
 shell(8.33,0x505552,(f,i,w,P)=>{
   if(i===1)return
   if(i===3){
     for(let k=0;k<2;k++)row(10,w-1,(x,j,t)=>sash(f,x,.06,2.47+k*3.8,t-.4,1.61,2))
   }else{
     row(39,w-.2,x=>P(x,.06,1.94,.091,3.9,.16,metal))
     P(0,.19,6.08,w,3.98,.5,wood)
     sash(f,0,.47,6.01,w-2,3.25,10)
   }
 })
 const f=edges[1],P=f.piece,w=f.w
 P(0,.79,4.04,w+.42,.39,2.14,0x603e30)
 P(0,.9,8.39,w+.73,.32,2.49,metal)
 P(0,.06,1.93,w,3.82,.115,glass)
 for(const x of [-10,-5,5])shelf(P,x,.09,1.61,4.84,24)
 row(16,w,(x,i,t)=>{
   P(x,.41,1.92,.085,3.84,.17,metal)
   P(x,.51,6.12,t-.085,3.76,.21,i%2?0x37494b:0x475658)
   P(x,.78,6.12,.128,3.98,.21,wood)
   if(i%4===0)column(f,x,1.44,.22,4,metal)
 })
 for(const u of [-1.75,1.75])P(u,.53,1.84,.13,3.61,.17,wood)
 for(const s of sides){
   P(s*.085,.65,1.33,.049,.84,.049,0xe9d8af)
   P(0,.43,1.83+s*1.61,6.9,.114,.12,wood)
   P(s*14.76,.87,6.15,.46,4.11,1.6,wood)
 }
 // Dark folded metal at the corner, timber cladding and raised lettering.
 row(24,6.65,x=>P(x+11.82,.86,1.93,.12,3.86,1.37,metal))
 for(let j=0;j<23;j++)P(10.3,1.28,4.4+j*.166,9.65,.162,.51,[0x855435,0x855737,0x895b3c][j%3])
 word(f,'经 世 书 局',10.3,1.56,6.42,6.85,1.27,'#f7e4ba')
 word(f,'JINGSHI BOOKSTORE',10.3,1.56,5.28,5.9,.41,'#f6dcad')
 P(-10,.76,.58,6.22,1.16,1.28,0x74513c)
 P(-10,.91,1.18,6.46,.1,1.58,0xb5966d)
 P(-10,1.02,3.05,6.36,.73,.94,metal)
 word(f,'咖 啡   C O F F E E',-10,1.51,3.05,4.22,.44,'#f8e3bd')
 for(let i=0;i<7;i++)P(-12+i*.37,1.25,1.34,.13,.25,.13,0xf2e3cc)
 for(const u of [-9,-5.8,5.2]){
   P(u,3.75,.79,1.18,.09,1.18,0xb48b63)
   P(u,3.75,.4,.14,.8,.14,metal)
   api.block(...f.point(u,3.75),1.26,1.26)
   for(const s of sides){
     P(u+s*.93,3.75,.22,.46,.44,.47,wood)
     P(u+s*1.15,3.75,.69,.073,.54,.5,wood)
   }
 }
}

// The vertical name and the stepped metal-and-glass canopy are based
// on the 2019 rededication photograph.
function yang({shell,edges,sash,word,column}){
 shell(10.08,0xdeddd9,(f,i,w,P)=>{
   row(Math.ceil(w/.58),w,x=>P(x,.036,5.12,.027,9.84,.077,0xaaaead))
   if(i===3||w<4)return
   row(Math.ceil(w/6),w,(x,j,t)=>{
     for(const y of [2.69,7.05])sash(f,x,.091,y,t*.63,2.51,3)
   })
 })
 const f=edges[3],P=f.piece
 ;[[-11,1.6,7.23,1.77],[-4,3.82,6.95,2.94],[2.4,1.81,6.05,1.57],[10,4.42,7.43,3.62]].forEach(([x,w,y,h])=>{
   P(x,.15,y,w+.48,h+.46,.38,0xf0eee7)
   sash(f,x,.36,y,w,h,Math.max(2,Math.ceil(w/1.24)))
 })
 for(let i=0;i<4;i++)word(f,'杨咏曼楼'[i],-15.75,.157,9.01-i*1.02,.93,.92,'#242322')
 P(1,.12,2.05,23,4.1,.23,0x292e2e)
 sash(f,1,.29,1.86,22.33,3.52,17)
 for(const [u,d,w] of [[-2.6,2.78,16.9],[9,4.1,7.54]]){
   P(u,d/2,4.18,w,.29,d,metal)
   P(u,d,4.17,w,.53,.26,metal)
   for(const s of sides)column(f,u+s*(w/2-.17),d-.21,.18,4.32,metal)
   for(let i=-2;i<=2;i++)P(u+i*w/6,d*.68,4.01,.23,.047,.23,0xffefc6)
 }
 P(-13,1.41,.45,6.3,.89,.44,0x474845)
 word(f,'复旦大学  艺术教育馆',-13,1.65,.48,5.36,.45,'#edcc86')
}

function wenke({shell,edges,sash,word,column,brick,masonry,front,polygon,detail}){
 const podium=10.95,top=47.85
 shell(podium,0xb48361,(f,i,w,P)=>{
   if(w<2.95)return
   row(Math.max(1,Math.round(w/3.71)),w-.5,(x,j,t)=>{
     for(let k=0;k<3;k++){
       if(!k&&i===5&&Math.abs(x+2.6)<7)continue
       sash(f,x,.05,k*3.61+2.05,t-.47,2.26,3)
     }
     P(x+t/2,.105,5.55,.19,10.82,.29,0xbd9476)
   })
   for(const y of [3.62,7.26,10.76])P(0,.1,y,w+.04,.42,.25,pale)
 })
 const center=front(-239.9,411.2,.029)
 const ring=[[-31,-4.4],[-26,-4.4],[-20,-7.73],[20,-7.73],[26,-4.4],[31,-4.4],[31,5.12],[23,5.12],[23,10.49],[-21,10.49],[-21,5.12],[-31,5.12],[-31,-4.4]].map(p=>center.point(...p))
 detail.face([ring],top,0x968d81)
 roof([ring],top)
 for(let j=1;j<ring.length;j++){
   const [x,z]=ring[j-1],[a,b]=ring[j],w=Math.hypot(x-a,z-b)
   const f=front((x+a)/2,(z+b)/2,Math.atan2(b-z,x-a))
   const P=f.piece
   P(0,0,(top+podium)/2,w+.12,top-podium,.27,0xb38a6f)
   row(Math.max(1,Math.round(w/3.28)),w-.24,(u,i,t)=>{
     P(u+t*.5,.18,29.4,.27,37.04,.4,0xcba586)
     for(let k=0;k<10;k++){
       const y=podium+k*3.69
       sash(f,u,.16,y+1.99,t-.34,2.16,3,0xe3e1d7)
       if(i%4===0)P(u+.43,.33,y+.51,.87,.56,.51,0xb9b7a9)
     }
   })
   for(let k=1;k<=10;k++)P(0,.21,podium+k*3.69-.24,w+.09,.44,.46,0xdfd6c9)
   P(0,.08,top+.21,w+.42,.62,.61,0xb49682)
 }
 center.piece(-2,1,49.52,18.1,3.35,9.8,0x9b8474)
 center.piece(-2,1,51.26,18.54,.22,10.24,pale)
 const head=[[-11,-4],[7,-4],[7,6],[-11,6],[-11,-4]].map(p=>center.point(...p))
 roof([head],51.39)
 const f=edges[5],P=f.piece
 P(-2.6,.18,3.5,15.7,7,.6,metal)
 sash(f,-2.6,.52,3.14,15.46,6.03,12)
 for(const s of sides){
   for(const u of [4.03,7.62])column(f,-2.6+s*u,1.96,.9,7.95,0xac7450,1.21)
   P(-2.6+s*5.8,2.59,6.8,2.7,1.61,.27,pale)
   for(let i=-2;i<=2;i++)P(-2.6+s*5.8+i*.41,2.75,6.78,.23,.85,.09,0xae9b81,i*.24)
 }
 P(-2.6,1.45,8.06,16.47,.36,3.12,pale)
 P(-2.6,2.62,7.16,7.21,1.66,.44,0xb38a64)
 word(f,'文 科 楼',-2.6,2.86,7.21,4.43,.85,'#f6e2a6')
 for(let i=0;i<4;i++)P(-2.6,2.8-i*.44,.09+i*.16,17-i*.46,.18,2,pale)
}

// The two narrow shared walls are the actual attachment points of the
// mapped connector. Leave the space below the spans open to pedestrians.
function link({front,polygon,edges,word,column}){
 const f=front(-260.52,434.02,1.6),P=f.piece
 const span=21.2
 for(let k=1;k<=4;k++){
   const y=k*4.04
   P(0,1.47,y,span,.34,3.94,pale)
   if(k===4)continue
   for(const s of sides){
     P(0,1.47+1.77*s,y+.65,span,1.14,.22,0xdbd5c7)
     P(0,1.47+1.77*s,y+1.31,span,.082,.09,metal)
     for(let j=-4;j<=4;j++)P(j*2.24,1.47+s*1.75,y+2,.16,3.9,.21,metal)
   }
 }
 for(const u of [-8.55,-2.77,3.05,8.79])for(const d of [-.26,3.17])column(f,u,d,.44,16.27,0x914a38)
 const g=front(-263.35,433.95,.03),G=g.piece
 G(0,0,8.16,8.3,16.32,12.66,0xa35540)
 for(let i=0;i<4;i++){
   G(0,6.32,i*4.04+3.85,8.57,.39,.48,pale)
   G(0,6.41,i*4.04+2,6.9,2.31,.18,glass)
   for(let j=-3;j<=3;j++)G(j*.94,6.56,i*4.04+2,.072,2.41,.13,pale)
 }
 G(0,0,16.41,8.83,.28,13,pale)
 word(f,'文科楼  ·  五教',0,3.48,4.72,6.53,.54,'#645242')
 roof(polygon,16.64)
}

// Split the research centre at its recessed entrance. The taller red
// brick wing ends where the lower glazed rotunda begins.
function america({shell,edges,word,column,polygon,detail,front,sash,brick,masonry}){
 const r=polygon[0]
 const upper=[...r.slice(0,4),[-313.2,413.3],r[11],r[12],r[0]]
 shell(8.41,brick,(f,i,w,P)=>{
   if(i===4)return
   if(i>=5&&i<=10){
     row(Math.max(1,Math.round(w/5.6)),w,(u,j,t)=>{
       P(u,.046,3.44,t-.22,6.56,.13,glass)
       for(let k=-2;k<=2;k++)P(u+t*k/6,.15,3.44,.061,6.54,.074,metal)
       for(let k=1;k<5;k++)P(u,.16,k*1.31,t,.075,.087,metal)
       P(u-t/2,.25,3.48,.49,6.96,.58,0xcab99b)
     })
     P(0,.24,6.86,w+.19,.31,.53,pale)
   }else for(let j=0;j<2;j++)office(f,w,j*4.2)
 })
 function office(f,w,y){
   row(Math.round(w/3.91)||1,w-.22,(x,i,t)=>{
     sash(f,x,.126,y+2.27,t-.56,2.22,4)
     f.piece(x,.14,y+1.11,t-.33,.13,.32,pale)
   })
   f.piece(0,.08,y+4.01,w+.12,.21,.38,0xd6c4a6)
 }
 detail.face([upper],16.68,0x908179)
 for(let i=1;i<upper.length;i++){
   const [x,z]=upper[i-1],[a,b]=upper[i],w=Math.hypot(x-a,z-b)
   const f=front((x+a)/2,(z+b)/2,Math.atan2(z-b,a-x))
   masonry(brick,f,0,0,12.54,w,8.32)
   office(f,w,8.4);office(f,w,12.55)
   f.piece(0,0,16.92,w+.11,.62,.34,0x995034)
 }
 roof([upper],17.22)
 // A second brick band follows the segmented arc of the southern wing.
 const lower=r.slice(3,12).map(([x,z])=>[-326+(x+326)*.74,427+(z-427)*.69])
 lower.push(lower[0])
 detail.face([lower],10.69,0x817670)
 for(let i=1;i<lower.length;i++)brick.wall(lower[i-1],lower[i],8.38,10.69,0xffffff,3,.69)
 roof([lower],10.7)
 const f=edges[4],P=f.piece
 sash(f,0,.1,3.46,f.w-.13,6.41,7)
 P(0,1.75,4.46,11.12,.71,4.21,0x8c4638)
 for(const s of sides)column(f,s*4.61,3.2,.42,4.39,0xd0b796)
 word(f,'美国研究中心',0,3.88,4.48,5.07,.56,'#e9d1a6')
}

function northDining({shell,edges,sash,word,patch,detail,polygon,column}){
 const blue=0x566e7c,roofBlue=0x364550
 shell(10.85,0x8297a3,(f,i,w,P)=>{
   const n=Math.round(w/7.7)
   row(n,w-.82,(x,j,t)=>{
     sash(f,x,.1,5.42,t-.8,8.89,5)
     P(x,.23,5.14,t-.66,.36,.51,metal)
     P(x-t/2,.69,5.41,.55,10.85,1.56,blue)
     P(x-t/2,1.49,5.41,.13,10.67,.12,0xb0bfc2)
     P(x,.5,10.21,t,.93,1.23,blue)
   })
   P(0,.62,10.81,w+1.78,.31,1.51,0xa1aeb2)
 })
 const f=edges[3],P=f.piece
 const depth=edges[2].w
 for(const [y,width,len,rise] of [[11.03,depth-4,f.w-5,2.13],[13.14,depth-13,f.w-14,3.63]]){
   const point=(s,t,h)=>[s*(len/2-h*2.98),-depth/2+t*(width/2-h*3.28),y+h*rise]
   for(const s of sides){
     patch(detail,f,[point(-1,s,0),point(1,s,0),point(-1,s,1),point(1,s,1)],roofBlue,1,1,true)
     patch(detail,f,[point(s,-1,0),point(s,1,0),point(s,-1,1),point(s,1,1)],blue,1,1,true)
   }
   P(0,-depth/2,y+rise,len-5.86,.16,width-6.51,roofBlue)
   P(0,-depth/2,y-.17,len,.49,width,metal)
   const loop=[[-1,-1],[1,-1],[1,1],[-1,1],[-1,-1]].map(v=>f.point(...point(...v,0)))
   roof([loop],y)
 }
 for(const u of [-24.2,9.6]){
   P(u,1.94,4.36,14.7,.47,4.1,blue)
   for(const s of sides)column(f,u+s*6.56,3.71,.37,4.26,metal)
   P(u,3.97,4.57,13.38,1.04,.15,metal)
   word(f,u>0?'北 区 食 堂':'科 文 时 光 中 心',u,4.06,4.59,7.36,.75,'#f0e7cd')
 }
}

// Each East residence uses the orientation of its own stair landings,
// not a single south-facing doorway. Profiles without photos are estimates.
function eastHouse({id,shell,edges,sash,word,column}){
 const [no,entry,n,bays,stairs,plaster,trim,offset]={
   496440257:[13,4,5,12,[3,9],0xdbd1b9,0x96664a,1.49],
   496440256:[14,1,5,13,[4,9],0xdbcdb3,0x775a44,1.54],
   496440255:[15,2,5,12,[2,8],0xe3dccd,0x957659,4.5],
   496440254:[16,2,5,12,[3,8],0xe3ddd3,0x8e7160,2.71],
   19482187:[19,2,4,14,[4,11],0xf2e3c1,0xc99b5a,4.1]
 }[id]
 const step=no===19?3.41:3.24,h=step*n+.54
 shell(h,plaster,(f,i,w,P)=>{
   if(w<16){
     P(0,.04,h/2,w,h,.12,trim)
     for(let k=0;k<n;k++)sash(f,-w*.22,.13,k*step+1.99,1.22,1.78,2)
     return
   }
   const balcony=(no===13||no===16)&&i!==entry
   const count=w>36?bays:Math.round(w/3.63)
   row(count,w-1.02,(x,j,t)=>{
     const stair=i===entry&&stairs.includes(j)
     if(stair)P(x,.08,h*.5,t-.26,h,.26,trim)
     for(let k=0;k<n;k++){
       if(!k&&i===entry&&Math.abs(x-offset)<3.2)continue
       const y=k*step+.24
       sash(f,x,.234,y+1.62,t*.64,stair?2.61:1.79,3)
       P(x,.29,y+.65,t*.73,.115,.53,pale)
       if(no===19){
         for(const s of sides)P(x+s*t*.346,.23,y+1.61,.17,2.07,.56,pale)
         P(x,.23,y+2.61,t*.74,.14,.58,pale)
       }else if(k&&balcony){
         P(x,.64,y,t,.19,1.38,pale)
         P(x,1.21,y+.48,t,.84,.12,0xb8b4a2)
         P(x,1.22,y+1.1,t,.071,.09,metal)
       }else if(k&&!stair&&j%2===0)P(x+.61,.36,y+.35,.83,.47,.5,0xacaea6)
     }
   })
   P(0,.23,h,w+.45,.29,.72,pale)
   if(no===15||no===14)for(let k=1;k<n;k++)P(0,.14,k*step,w,.26,.46,trim)
 })
 const f=edges[entry],P=f.piece
 sash(f,offset,.35,1.59,3.48,2.97,4)
 P(offset,1.04,3.2,4.67,.31,2.49,pale)
 for(const s of sides)column(f,offset+2.17*s,1.91,.22,3.15,trim)
 P(offset,2.3,3.18,1.01,.72,.13,metal)
 word(f,String(no),offset,2.38,3.18,.72,.49,'#ffedd1')
}


// Photograph of the old dance hall site, Fudan Economist, p.137.
// The glazed upper volume is narrower than the brick base.
function southDining({shell,brick,edges,sash,word,column,polygon}){
 const f=edges[7],P=f.piece
 shell(10.16,brick,(g,i,w,B)=>{
   if(i===7||w<3)return
   row(Math.max(1,Math.floor(w/4.04)),w-.44,(x,j,t)=>{
     for(const y of [2.28,6.88]){
       sash(g,x,.09,y,t-.54,3.31,4)
       B(x,.12,y-1.72,t-.37,.17,.42,pale)
     }
   })
   if(w>9)B(0,.19,9.95,w+.48,.33,.73,pale)
 })
 for(const s of sides){
   column(f,s*6.06,.79,.56,8.7,pale,1.42)
   for(let i=0;i<2;i++)for(const y of [2.37,6.81]){
     const x=s*(8.89+i*4.27)
     sash(f,x,.07,y,3.43,3.41,4)
     P(x,.19,y-1.78,3.64,.16,.49,pale)
   }
 }
 for(const y of [4.57,8.61])P(0,.83,y,12.61,.51,1.82,pale)
 sash(f,0,.154,6.55,11.37,3.59,9)
 sash(f,0,.18,2.11,11.64,4.07,10)
 P(0,1.92,4.04,13.62,.51,4.02,0xc8c2b4)
 word(f,'复 旦 大 学    学 生 食 堂',0,.15,9.59,11.73,.72,'#f4dcac')
 word(f,'STUDENT  CANTEEN',0,.15,9.03,6.14,.27,'#ead8b3')
 P(0,-6.03,12.33,29.66,4.47,10.73,0x536778)
 for(const d of [-.59,-11.47]){
   for(let j=-9;j<=9;j++)P(j*1.56,d,12.33,.062,4.44,.09,metal)
   for(let j=-1;j<=1;j++)P(0,d,12.3+j*1.07,29.61,.071,.092,metal)
 }
 P(0,-6.03,14.65,30.8,.32,11.9,pale)
 roof([[[-15,0],[15,0],[15,-12],[-15,-12],[-15,0]].map(v=>f.point(...v))],14.83)
}
export const custom={southDining,bookshop:jingshi,wenke,yang,link,america,northDining,eastHouse}

