import {roof as registerRoof,roofPanel,roofTriangle} from './air.js'
import {survey} from './survey.js'
import {fourth,ramp} from './relief.js'
import {registerSteps} from './layout.js'
import {settings} from './settings.js'
import * as T from './vendor/three.module.min.js'

// Edges are one-based in the local snapshot, counted from the first node.
// Only substitute the photographed frontage. Retain the full footprint for every other face.
export const detailedEdges={
 20462552:[1,2,3,4,5,6,7,8,9,10,11,12],302897747:[2,4,6],244262924:[2],301674319:[5]
}

export function landmarks(scene,api,front,Surface,bricks){
 const {box,add,block,sign,pole,texture}=api
 const hq=settings.hqModels
 const quietFront=(x,z,angle,offset=0)=>{
   const f=front(x,z,angle,offset)
   if(!hq)return f
   return {
     point:f.point,angle:f.angle,
     piece(u,d,y,w,h,depth,c,roll=0){
       if(!roll&&y+offset>=6&&w>=.76&&depth>=.76&&w*depth>=1.5){
         const [px,pz]=f.point(u,d)
         roofPanel(px,pz,angle,w,depth,y+offset+h/2)
       }
     }
   }
 }
 const white=0xeeeae1,ivory=0xe4e0d5,stone=0xaca79b,frame=0x393e40,red=0x853626,wood=0x583824
 const hall=quietFront(-611.49,93.785,.22375),zi=quietFront(-533.27,141.21,.22375)
 const four=front(fourth.x,fourth.z,fourth.angle),bio=front(-156.16,103.215,.0311)
 const isHqFront=f=>hq&&(f===hall||f===zi||f._hq)
 const glass=new Surface(),brick=new Surface(),detail=new Surface(),tile=new Surface()
 let seed=189
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 function word(f,text,u,d,y,w,h,color='#81592b'){
   if(isHqFront(f))return
   const [x,z]=f.point(u,d)
   sign(text,x,y,z,w,h,color,'STKaiti, Kaiti SC, KaiTi, serif').rotation.y=f.angle
 }
 function portal(f,u,d,w,h){
   const [x,z]=f.point(u,d*.5)
   block(x,z,w,h||d)
 }
 function vertex(f,u,d,y){const [x,z]=f.point(u,d);return [x,y,z]}
 function patch(mesh,f,pts,c,tw=1,th=1,walkable=false){
   const [a,b,l,r]=pts.map(p=>vertex(f,...p))
   if(mesh===tile||walkable){
     roofTriangle(a,b,l)
     if(r)roofTriangle(l,b,r)
   }
   if(isHqFront(f))return
   mesh.triangle(a,b,l,c,[0,0,tw,0,0,th])
   if(r)mesh.triangle(l,b,r,c,[0,th,tw,0,tw,th])
 }
 // A high pitched roof can have either a straight gable or a clipped hip.
 function roof(f,u,d,y,w,depth,rise,hip=0){
   roofPanel(...f.point(u,d),f.angle,w,depth,y,rise,hip)
   const a=u-w/2,b=u+w/2,run=Math.hypot(depth/2,rise)
   for(let s of [-1,1]){
     const e=d+s*depth/2
     const corners=[[a,e,y],[b,e,y],[a+hip,d,y+rise],[b-hip,d,y+rise]]
     const [p,q,r,t]=corners.map(v=>vertex(f,...v))
     if(!isHqFront(f)){
       tile.triangle(p,q,r,0xffffff,[0,0,w/4,0,hip/4,run/4])
       tile.triangle(r,q,t,0xffffff,[hip/4,run/4,w/4,0,(w-hip)/4,run/4])
     }
     f.piece(u,e,y-.065,w,.17,.17,0x5b3c30)
     const side=u+s*w*.5
     patch(hip?tile:detail,f,[[side,d-depth/2,y],[side,d+depth/2,y],[side-s*hip,d,y+rise]],hip?0xdedede:white,depth/4,Math.hypot(hip,rise)/4)
   }
   f.piece(u,d,y+rise,w-2*hip+.16,.16,.24,0x64615d)
 }
 // Bronze or painted wood frames sit in a recessed shadow and have separate mullions.
 function windowBay(f,u,d,y,w,h,c,columns=3,rows=[.7],sill=true){
   if(isHqFront(f))return
   const v=y-h/2, timber=f===hall
   f.piece(u,d+.018,y,w+.17,h+.17,.12,0x555046)
   glass.wall(f.point(u-w/2,d+.089),f.point(u+w/2,d+.089),v,v+h,
     [0xe7ebea,0xd2dcdf,0xf7f3e7,0xc2ced4][Math.floor(rnd()*4)])
   for(let j=0;j<=columns;j++){
     const end=j===0||j===columns
     f.piece(u-w/2+j*w/columns,d+.12,y,timber?(end?.141:.094):end?.088:.055,h+.06,.089,c)
   }
   for(let a of [0,...rows,1])f.piece(u,d+.127,v+h*a,w+.082,timber?.124:(a===0||a===1?.098:.066),.102,c)
   if(sill)f.piece(u,d+.119,v-.097,w+.34,.12,.37,ivory)
 }
 function rail(f,x,d,y,w,h,c,n){
   for(const v of [0,h])f.piece(x,d,y+v,w+.14,.104,.136,c)
   for(let i=0;i<=n;i++)f.piece(x-w/2+i*w/n,d,y+h/2,.062,h,.069,c)
 }
 function steps(f,x,d,w,n,depth,rise,back=0){
   if(f!==hall)registerSteps(f,x,d,w,n,depth,rise,back)
   for(let j=0;j<n;j++){
    let h=.04+(n-j)*rise
    f.piece(x,d+(j+.5)*depth,h/2,w,h,depth+.002,stone)
    f.piece(x,d+(j+.5)*depth,h,w+.08,.048,depth+.05,0xded6c6)
   }
 }
 // South hall. Paired red timber windows, grey cornice, a hipped end
 // with an exposed triangular vent, and two return flights off the lawn.
 const H=hall.piece
 registerRoof([[[-23.8,0],[23.8,0],[23.8,-20.3],[-23.8,-20.3],[-23.8,0]].map(t=>hall.point(...t))],10.13)
 roof(hall,0,-10.04,10.13,48.52,21.14,5.1,5.24)
 H(0,.01,4.95,47.28,9.86,.15,0xe7e6e1)
 for(const [y,h,d,c] of [[.39,.78,.27,0xb2aaa0],[9.17,.17,.42,0xbabbb6],[9.47,.49,.38,white],[9.78,.11,.56,0x8e8b81],[9.968,.19,.82,ivory],[10.09,.107,1.12,wood]])H(0,.1,y,47.57,h,d,c)
 for(let j=-17;j<=17;j++)H(j*1.07,-10.04,15.275,.18,.21,.32,0x7f7a70)
 const lacquer=0xa43721
 for(const s of [-1,1]){
   for(const u of [6.72,11.81,15.05,20.26]){
     for(const y of [2.78,7.32]){
       windowBay(hall,u*s,.135,y,2.83,2.96,lacquer,5,[.26,.58,.76])
       H(u*s,.346,y+.206,2.92,.105,.098,wood)
       for(const t of [-1,1])H(u*s+t*.858,.324,y,.106,3.05,.085,red)
     }
   }
   for(const u of [4.08,9.29,17.69,22.96]){
     H(s*u,.119,4.92,.28,9.04,.187,0xd8d8cf)
     H(s*u,.273,4.99,.111,9.8,.123,0x454342)
     for(const y of [1.1,4.7,8.8,9.29])H(s*u,.29,y,.19,.104,.138,0x302f2e)
     H(s*u,.244,9.63,.34,.44,.34,0x585957)
   }
   windowBay(hall,2.72*s,.12,7.35,.96,3.08,red,1,[.27,.51,.74])
   const face=Object.assign(quietFront(...hall.point(23.695*s,-10.05),hall.angle+s*Math.PI/2),{_hq:true}),Q=face.piece
   Q(0,.01,5,20.19,10,.19,0xe6e4de)
   for(const u of [-7.25,-2.28,2.28,7.25]){
     windowBay(face,u,.16,7.49,1.42,2.34,red,2,[.54,.76])
     if(Math.abs(u)>6)windowBay(face,u,.17,2.67,1.38,2.26,red,2,[.54,.76])
   }
   Q(0,.19,9.24,20.56,.21,.54,ivory)
   Q(0,.18,9.95,20.71,.28,.77,ivory)
   Q(0,.249,10.11,20.88,.133,.91,wood)
   Q(0,.32,2.53,10.05,5.03,.59,white)
   windowBay(face,0,.62,1.92,4.53,3.72,wood,6,[.76],false)
   Q(0,.87,3.96,5.12,.21,.73,stone)
   word(face,'相 輝 堂',0,.639,4.58,3.61,.72,'#775530')
   Q(0,-4.79,14.15,4.23,1.84,.4,red)
   for(let k=-6;k<=6;k++)Q(k*.298,-4.549,14.07,.056,1.63,.096,wood)
 }
 windowBay(hall,0,.15,7.29,3.67,3.36,lacquer,6,[.42,.67,.83],false)
 H(0,.36,6.04,2.05,1.94,.17,red)
 for(const x of [-.92,0,.92])H(x,.456,6.21,.083,2.14,.065,wood)
 for(const x of [-.147,.147])H(x,.506,6.16,.057,.491,.105,0xc09248)
 H(0,1.48,4.92,4.74,.24,3.1,white)
 H(0,.189,1.67,3.91,3.34,.17,0x30201c)
 windowBay(hall,0,.32,1.58,3.39,3.01,wood,4,[.24,.79],false)
 H(0,2.82,4.13,4.7,1.68,.36,white)
 H(0,2.82,5.02,4.87,.13,.5,stone)
 // The renovated inscription reads left-to-right.
 word(hall,'相 輝 堂',.023,3.02,4.076,2.71,.87,'#694524')
 word(hall,'相 輝 堂',0,3.041,4.12,2.71,.87,'#ae792c')
 function fret(face,x,d,y){
   const P=face.piece
   P(x,d,y,.822,.806,.051,0x333733)
   for(const t of [-1,1]){
     P(x+t*.423,d+.03,y,.069,.92,.074,white)
     P(x,d+.03,y+t*.42,.92,.067,.074,white)
     P(x+t*.25,d+.048,y,.069,.37,.061,ivory)
     P(x,d+.048,y+t*.25,.37,.071,.062,ivory)
     for(const u of [-1,1]){
       P(x+t*.32,d+.059,y+u*.166,.156,.066,.067,ivory)
       P(x+t*.166,d+.059,y+u*.315,.067,.156,.068,ivory)
     }
   }
 }
 for(const s of [-1,1]){
   for(let d=.25;d<7;d+=.36){
     block(...hall.point(s*8.76,d),.21,.21)
     if(d>3.1)block(...hall.point(s*6.38,d),.21,.21)
   }
   for(let u=0;u<6.43;u+=.36)block(...hall.point(s*u,3.07),.21,.21)
   H(s*2.13,1.65,1.7,.53,3.4,2.73,white)
   for(let i=0;i<15;i++){
     const y=2.42+(15-i)*.17
     H(s*(2.37+i*.277),1.59,y/2,.282,y,2.67,0xbbb5a9)
     H(s*(2.37+i*.277),1.59,y,.291,.043,2.68,0xd5d1c9)
   }
   H(s*7.57,1.57,1.22,2.32,2.44,3,white)
   steps(hall,s*7.57,3.02,2.2,14,.286,.17)
   for(const u of [6.38,8.76]){
     const f=Object.assign(quietFront(...hall.point(s*u,5.02),hall.angle+Math.PI/2),{_hq:true})
     patch(detail,f,[[-2.03,0,0],[2.03,0,0],[-2.03,0,1.03],[2.03,0,3.53]],white)
     f.piece(0,0,2.28,4.84,.148,.34,stone,.549)
     f.piece(0,0,.49,4.05,.98,.19,white)
   }
   H(s*8.73,1.63,1.78,.247,3.56,3.03,white)
   H(s*8.73,1.63,3.59,.351,.164,3.23,stone)
   H(s*7.57,3.01,1.18,2.22,2.36,.13,0xc3b8a3)
   patch(detail,hall,[[s*2.31,3.01,0],[s*6.48,3.01,0],[s*2.31,3.01,4.99],[s*6.48,3.01,2.47]],white)
   H(s*4.39,3.044,3.77,4.96,.145,.33,ivory,-s*.544)
   patch(detail,hall,[[s*1.93,3.094,0],[s*6.48,3.094,0],[s*1.93,3.094,.12],[s*6.48,3.094,2.64]],0xdadad4)
   H(s*4.15,3.094,1.37,5.2,.119,.27,ivory,s*.511)
   fret(hall,s*5.63,3.132,1.11)
   const flank=Object.assign(quietFront(...hall.point(s*8.87,2.68),hall.angle+Math.PI/2*s),{_hq:true})
   fret(flank,0,0,1.314)
   H(s*7.54,.334,3.028,2.38,1.184,.191,white)
   H(s*7.54,.378,3.65,2.56,.14,.356,stone)
 }
 // The expansion has a flat fly tower behind a stepped auditorium,
 // visible from the west and from above. Separate roof collision volumes.
 const theatre=(u,d,w,l,y,color)=>{
   H(u,d,(y+9.96)/2,w,y-9.96,l,color)
   H(u,d,y,w+.22,.21,l+.23,0x635b56)
   H(u,d,y+.145,w-.68,.153,l-.76,0x999995)
   for(const sign of [-1,1]){
     H(u+sign*(w/2-.065),d,y+.48,.15,.87,l,0x585957)
     H(u,d+sign*(l/2-.065),y+.48,w,.87,.15,0x585957)
   }
   const ring=[[-1,-1],[-1,1],[1,1],[1,-1],[-1,-1]].map(([x,z])=>hall.point(u+x*w/2,d+z*l/2))
   registerRoof([ring],y+.222)
 }
 theatre(.58,-45.64,31.76,40.48,11.13,0xdbdbd6)
 theatre(.67,-36.79,24.75,22.51,14.37,0xe8e6e0)
 theatre(.59,-56.1,27.14,17.74,20.82,0xe0deda)
 for(const s of [-1,1]){
   const f=Object.assign(quietFront(...hall.point(s*15.97+.62,-45.75),hall.angle+s*Math.PI/2),{_hq:true}),P=f.piece
   P(0,.03,5.37,40.38,10.86,.48,0xdadad5)
   for(let i=-5;i<=5;i++){
     P(i*3.54,.36,4.98,.26,9.58,.48,0xebe9e3)
     if(Math.abs(i)>1)windowBay(f,i*3.54-1.25,.31,5.04,1.47,6.49,frame,2,[.3,.62])
   }
   windowBay(f,0,.36,3.43,8.79,6.61,frame,7,[.48,.71])
   P(0,1.06,3.64,9.97,.24,2.49,ivory)
   for(let i=-2;i<=2;i++)P(10.35*s+i*2.28,-2.323,18.63,1.14,1.74,.132,0x41413f)
 }
 // Zibin: central pediment, two projecting hipped bays and four dormers.
 const Z=zi.piece
 roof(zi,0,-5.48,10.07,43,12.54,5.16,3.1)
 roof(zi,0,-37,10.11,56.88,14.75,4.55,6)
 for(let s of [-1,1]){
   roof(zi,s*20.62,-5.83,10.13,13.43,18.21,5.38,6.63)
   Z(s*20.56,2.755,5.05,12.82,9.99,.19,0xe4e4e1)
   Z(s*10.77,.08,5,6.45,10,.19,white)
   for(let [x,d] of [[10.65,.23],[17.62,2.91],[23.19,2.91]]){
     const xs=x===10.65?[7.72,9.36,11.37,13.01]:[x-1.09,x+1.09]
     for(let u of xs){
       for(let y of [2.87,7.71])windowBay(zi,s*u,d,y,1.36,2.97,frame,2,[.69,.8])
       Z(s*u,d+.12,5.19,1.45,1.19,.2,white)
     }
   }
   for(let x of [14.18,19.98,26.66])Z(s*x,3.02,5.04,.32,9.95,.46,white)
   for(let x of [15.4,25.64])Z(s*x,3.11,5.09,.081,10,.15,0x8d8b82)
   // Shed dormer and the outer arched dormer.
   Z(8.6*s,-1.59,11.55,4.98,3.6,3.5,white)
   Z(8.6*s,-1.68,13.38,5.38,.24,4.25,0x545255)
   const cx=s*20.62
   Z(cx,.03,11.51,3.96,2.1,3.89,white)
   for(let u of [7.65,9.47])windowBay(zi,s*u,.21,11.76,1.26,2.34,frame,2,[.7])
   windowBay(zi,cx,2.05,11.58,2.61,1.36,frame,3,[.75])
   for(let j=0;j<22;j++){
     const a=j*Math.PI/22,b=(j+1)*Math.PI/22
     const pt=t=>[cx+1.84*Math.cos(t),2.07,12.35+1.32*Math.sin(t)]
     patch(detail,zi,[[cx,2.07,12.35],pt(a),pt(b)],white)
     const [x,,y]=pt(a),[v,,h]=pt(b)
     Z((x+v)/2,.67,(y+h)/2,Math.hypot(x-v,y-h)+.06,.16,3.04,0xc6c5c0,Math.atan2(h-y,v-x))
   }
   Z(cx,2.14,12.39,4.1,.132,.28,ivory)
 }
 Z(0,-3.6,6.83,13.51,13.66,10.16,white)
 patch(detail,zi,[[-6.75,1.49,13.59],[6.75,1.49,13.59],[0,1.49,18.72]],white)
 for(let s of [-1,1]){
   Z(s*3.46,-3.03,16.16,8.82,.32,10.13,0x44444a,-s*.649)
   Z(s*3.46,2.02,16.13,8.83,.21,.23,white,-s*.649)
   Z(s*3.1,1.58,15.74,7.83,.2,.29,0xc6c6c2,-s*.649)
   windowBay(zi,s*.85,1.59,15.21,1.14,1.44,frame,2,[.76])
 }
 for(let i=-1;i<=1;i++)for(let s of [-1,1]){
   for(const y of [2.91,7.61,11.9])windowBay(zi,i*4.18+s*.83,1.54,y,1.29,y>10?2.48:2.86,frame,2,[.71,.82])
 }
 for(let x of [-6.33,-2.1,2.1,6.33]){
   Z(x,1.72,6.93,.59,13.44,.47,white)
   for(let y of [5.27,10.08,13.42])Z(x,1.78,y,.85,.29,.57,ivory)
 }
 Z(0,1.66,13.51,13.64,.28,.88,white)
 for(let s of [-1,1]){
    for(let u of [2.18,4.19])Z(s*u,1.567,14.28,.83,.66,.12,0xcfcfcb)
    Z(s*1.92,1.592,14.96,.21,2.48,.134,white)
    Z(s*.76,1.592,16.88,1.98,.138,.161,0xd4d2c8,-s*.636)
 }
 Z(0,1.72,10,13.52,.21,.88,ivory)
 rail(zi,0,2.04,10.06,13.29,.91,ivory,49)
 Z(0,1.84,2.41,4.02,4.53,.26,0x554c40)
 windowBay(zi,0,2.02,2.27,3.04,3.79,wood,4,[.2,.76],false)
 Z(0,3.45,5.02,8.96,.69,4.53,0xb3aa95)
 Z(0,3.53,5.38,9.21,.16,4.71,stone)
 Z(0,2.93,.22,8.89,.44,4.83,stone)
 portal(zi,0,2.07,4.1)
 steps(zi,0,5.35,9.13,3,.346,.135)
 rail(zi,0,5.75,5.46,8.82,.92,0x8e877a,26)
 for(let x of [-4.03,-2.37,2.37,4.03]){
   const [px,pz]=zi.point(x,5.07)
   if(!hq){
     pole(0xbab4a6,px,2.56,pz,.306,4.37)
     for(let y of [.52,4.59])pole(stone,px,y,pz,.428,.31)
   }
   block(px,pz,.77,.77)
 }
 Z(-5,-6,15.52,.77,2.25,.81,ivory)
 Z(-5,-6,16.68,.97,.15,1.03,stone)

 // No. 4: the 2025 south facade has five floors, one short balcony stack and a projecting stair core.
 const F=four.piece
 F(0,.04,9.63,42.44,19.27,.18,0xf2f1ec)
 for(let j=0;j<7;j++)for(const [u,w] of [[-10.13,22.17],[14.95,12.5]])
   F(u,.19,j*.161+.101,w,.154,.26,j%2?0x9a6653:0xb68167)
 for(let s of [-1,1]){
   F(5+s*3.98,.52,2.16,.45,4.32,1.07,white)
   F(5+s*.19,.41,1.75,.06,.8,.087,0xe0dbc5)
 }
 F(5,.34,1.41,7.23,.06,.076,0xd7d4c8)
 for(let j=0;j<5;j++){
   const y=j*3.78+2.41
   for(const u of [-18.91,-14.64,-10.37,-6.1,-1.83,15.22,19.09]){
     windowBay(four,u,.15,y,3.55,2.36,0x303c41,3,[.71])
   }
   if(j===0)windowBay(four,5.05,.14,2.24,7.34,3.87,frame,5,[.74],false)
   else{
    windowBay(four,5.1,.156,y,8.68,2.73,frame,5,[.71],false)
    F(5,1.26,y-1.79,9.24,.23,2.49,0xdddcd3)
    F(5,2.42,y-1.26,9.28,1.22,.245,white)
    F(9.51,1.26,y-1.25,.22,1.21,2.49,white)
    rail(four,5,2.4,y-.67,9,.38,0x5e6260,10)
    if(j===1)word(four,'第 四 教 学 楼',5,2.564,y-1.26,4.52,.806,'#99641d')
   }
 }
 for(let i=0;i<14;i++)for(let j=0;j<2;j++)
   F(10.7+j*1.47,1.24,1.31+i*1.35,1.458,1.326,2.28,0xd0d5d4)
 F(11.43,.91,10.08,2.96,18.94,2.72,0x858b87)
 F(11.46,2.411,18.12,1.48,.74,.07,0x676b68)
 for(let j=0;j<8;j++)F(11.46,2.47,17.8+j*.093,1.48,.032,.061,stone)
 portal(four,11.42,2.46,2.91)
 F(5,1.22,.29,9.09,.58,2.74,ivory)
 steps(four,5,2.61,9.09,4,.38,.135)
 // The accessible approach rises from the west to the shared landing.
 const {start,end,width,d,rise}=ramp
 const run=end-start,tilt=Math.atan2(rise,run)
 const center=(start+end)/2
 F(center,d,rise/2-.021,Math.hypot(run,rise),.12,width,0xbdb7a8,tilt)
 for(const s of [-1,1]){
   const v=d+s*(width/2-.046)
   for(let i=0;i<=6;i++){
     const x=start+run*i/6,y=rise*i/6
     F(x,v,y+.46,.049,.93,.051,frame)
     block(...four.point(x,v),.054,.054)
     if(i<6)F(x+run/12,v,(y+.06)/2,run/6+.01,y+.09,.093,stone)
   }
   for(const h of [.085,.69,.939])F(center,v,rise/2+h,Math.hypot(run,rise),h<.1?.128:.048,.068,h<.1?stone:frame,tilt)
 }
 const [bx,bz]=four.point(12.04,6)
 pole(0x777568,bx,.21,bz,3.34,.42)
 pole(0x6b8935,bx,.438,bz,3.23,.17)
 for(let j=0;j<157;j++){
   const a=j*2.4,r=1.36+1.71*rnd()
   add('ball',j%3===1?0x8d3852:j%3===2?0x4f6a2b:0xab572f,bx+r*Math.cos(a),.51+.1*rnd(),bz+r*Math.sin(a),.226,.14,.216)
 }
 block(bx,bz,5.25,5.25)
 F(12.04,6,.76,2.67,.72,2.04,0x645d54)
 F(12.04,7.07,.86,1.98,.46,.095,0xa49b88)
 word(four,'复 旦 大 学',12.04,7.127,.89,1.1,.22,'#483c2b')
 for(let j=0;j<8;j++){
   const a=Math.sin(j*2.79)*.32
   for(let dy of [-.109,0,.109])box(dy?0x443f39:j%2?0x958877:0x57524e,bx,1.26+j*.258+dy,bz,dy?2.35:2.22,dy?.05:.207,dy?1.86:1.75,0,a)
 }
 F(12.04,6,3.9,1.77,1.77,1.77,0x898682)
 for(let j=0;j<12;j++)F(12.04+.645*Math.sin(j*Math.PI/6),6.92,3.9+.645*Math.cos(j*Math.PI/6),.052,.172,.065,white,-j*Math.PI/6)
 F(11.884,6.946,4.04,.46,.076,.081,frame,-.74)
 F(12.27,6.959,4.09,.64,.059,.089,frame,.71)
 // Liren Biology Building, recessed centre bay, red brick with pale spandrels.
 const B=bio.piece
 brick.wall(bio.point(-25.89,.09),bio.point(25.89,.09),.14,10.76,0xffffff,13.49,2.76)
 for(const s of [-1,1]){
   for(let u of [4.61,9.4,13.88,18.36,22.84]){
    for(let j=0;j<3;j++){
     B(s*u,.18,1+j*3.45,u===4.61?1.7:2.98,.89,.104,white)
     windowBay(bio,s*u,.25,2.55+3.45*j,u===4.61?1.68:2.93,2.17,frame,u===4.61?2:4,[.69])
     if(j===0||u===9.4){
      B(s*(u+1.94),.46,1.57+j*3.45,.77,.52,.64,0xbaa998)
      B(s*(u+1.94),.796,1.57+j*3.45,.433,.38,.046,0x7b7e74)
     }
    }
   }
   for(const u of [5.74,11.73,20.76])B(s*u,.32,5.25,.098,10.22,.109,white)
   B(s*3.21,2.67,2.03,.608,4.06,.645,0x8b906d)
   block(...bio.point(s*3.21,2.67),.608,.645)
 }
 for(let j=1;j<=2;j++)windowBay(bio,0,.23,2.52+j*3.45,3.14,2.17,frame,4,[.69])
 B(0,.31,2.01,6.15,4.02,.31,0x4a3027)
 windowBay(bio,0,.5,1.57,3.07,2.67,frame,4,[.75],false)
 word(bio,'立 人 生 物 楼',0,.545,3.48,3.93,.74,'#caa259')
 for(let s of [-1,1]){
   B(s*2.184,.54,2.496,.878,.563,.049,0xb79657)
   for(let j=0;j<3;j++)B(s*2.184,.57,2.6-j*.107,.562,.024,.021,0x745026)
   B(s*.163,.704,1.42,.061,.73,.114,0xc2bcb0)
 }
 B(0,1.66,4.52,8.46,.93,3.35,0x84866a)
 for(let j=-30;j<=30;j++)B(j*.14,3.34,4.52,.009,.93,.012,0x606248)
 for(let j=-3;j<=3;j++)B(0,3.34,4.52+j*.14,8.46,.009,.012,0x606248)
 B(0,1.56,.192,8.46,.383,3.34,stone)
 steps(bio,0,3.23,8.42,3,.31,.125)
 // Timber gate with projecting courses of round clay barrel tiles and lifted corners.
 const old=Object.assign(quietFront(-542,254.66,.218),{_hq:true}),O=old.piece
 for(const s of [-1,1]){
  O(s*3.11,0,1.91,1.781,3.82,1.56,white)
  for(let y of [.13,.56,.79,3.27,3.56])O(s*3.11,0,y,1.928,.148,1.82,y<1?stone:ivory)
  O(s*3.11,0,.33,1.86,.67,1.67,0xb1a597)
  for(let d of [-.8,.8]){
    for(let u of [2.49,3.73])O(s*u,d,2.06,.089,1.89,.079,ivory)
    for(let y of [1.12,3])O(s*3.11,d,y,1.32,.09,.079,ivory)
  }
  for(let u of [1.22,2.19]){
   O(s*u,0,1.97,.171,3.94,.43,wood)
   block(...old.point(s*u,0),.17,.43)
  }
  block(...old.point(s*3.11,0),1.8,1.63)
  // Side leaves stay shut, the centre leaves fold inwards so visitors can pass.
  for(let i=0;i<7;i++){
    O(s*(1.28+i*.14),0,1.34,.073,2.18,.09,0x724d31)
    O(s*1.13,-.16-i*.152,1.43,.083,2.31,.073,0x69492f)
  }
  for(let y of [.39,2.12]){
   O(s*1.7,0,y,1.08,.11,.134,wood)
   O(s*1.13,-.61,y,.134,.107,1.26,wood)
  }
  block(...old.point(s*1.69,0),1.06,.21)
  block(...old.point(s*1.13,-.64),.14,1.24)
 }
 O(0,0,3.99,4.57,1.42,.97,wood)
 for(let y of [3.36,3.56,4.46])O(0,0,y,4.81,.11,1.23,0x745139)
 for(let s of [-1,1]){
  O(0,s*.65,3.967,2.49,.928,.144,0x242525)
  const [x,z]=old.point(0,s*.733)
  if(!hq)sign(s>0?'學 大 旦 復':'群 樂 業 敬',x,3.96,z,2.17,.673,'#c9b478','STKaiti,serif').rotation.y=.218+(s<0?Math.PI:0)
 }
 function eave(cx,y,w,depth,rise,lift){
   if(hq)return
   const n=Math.ceil(w/.144)
   for(let i=0;i<=n;i++){
    const x=cx+w*(i/n-.5),h=y+lift*(i/n*2-1)**6
    O(x,0,h+rise,.16,.14,.165,0x53504b)
    for(let s of [-1,1]){
     const [px,pz]=old.point(x,s*depth/4)
     const obj=new T.Quaternion().setFromEuler(new T.Euler(Math.PI/2+s*Math.atan2(rise,depth/2),.218,0,'YXZ'))
     const r=new T.Euler().setFromQuaternion(obj)
     add('pole',i%3?0x484845:0x55524d,px,h+rise/2,pz,.085,Math.hypot(depth/2,rise)+.08,.085,r.x,r.y,r.z)
    }
   }
 }
 eave(0,4.66,6.95,2.67,.61,.47)
 for(let s of [-1,1])eave(s*3.22,3.72,2.07,2.26,.49,.092)
 O(0,0,.2,3.24,.4,2.36,stone)
 steps(old,0,1.18,3.24,4,.31,.09,-1.18)
 const rear=Object.assign(quietFront(-542,254.66,.218+Math.PI),{_hq:true})
 steps(rear,0,1.18,3.24,4,.31,.09,-1.18)
 const tiles=texture(512,512,c=>{
   c.fillStyle='#252326';c.fillRect(0,0,512,512)
   for(let j=0;j<16;j++)for(let k=0;k<24;k++){
     const v=79+rnd()*27
     const roll=c.createLinearGradient(k*512/24,0,(k+1)*512/24,0)
     for(const [u,l] of [[0,6],[.24,24],[.51,0],[1,-21]])roll.addColorStop(u,'rgb('+(v+l)+','+(v-4+l)+','+(v-7+l)+')')
     c.fillStyle=roll
     c.fillRect(k*512/24,j*32,20.32,29)
     c.fillStyle='#ffffff2e';c.fillRect(k*512/24+1,j*32,3,29)
     c.fillStyle='#19191b66';c.fillRect(k*512/24,j*32+25,21,4)
   }
 })
 tiles.wrapS=tiles.wrapT=T.RepeatWrapping
 const reflected=texture(512,512,c=>{
    const sky=c.createLinearGradient(0,0,0,512)
    for(let [v,k] of [[0,'#22272c'],[.14,'#404d5a'],[.58,'#758691'],[.94,'#303a3a'],[1,'#232727']])sky.addColorStop(v,k)
    c.fillStyle=sky;c.fillRect(0,0,512,512)
    for(let j=0;j<1700;j++){
      const x=512*rnd(),y=431+20*Math.cos(x*.018)+rnd()*143
      c.fillStyle='rgba(26,38,33,.13)';c.beginPath();c.arc(x,y,rnd()*17,0,6.29);c.fill()
    }
    for(let j=0;j<48;j++){
      const x=512*rnd(),y=307+Math.sin(x*.044)*34+52*rnd()
      c.fillStyle='#16252185';c.fillRect(x,y,2.3,512-y)
      for(let i=0;i<63;i++){
        const a=rnd()*6.28,r=39*rnd()
        c.fillStyle=rnd()>.6?'#37493a9a':'#172b26aa'
        c.beginPath();c.arc(x+Math.sin(a)*r,y+Math.cos(a)*r,1.8+rnd()*7,0,6.29);c.fill()
      }
    }
    for(let i=0;i<64;i++){c.fillStyle='rgba(205,199,183,'+rnd()*.1+')';c.fillRect(8*i,0,8,512)}
 })
 // World-space sky and treeline highlights move across the windows as one reflection.
 survey(scene,api,front,Surface,{brick,detail,tile,patch,word,steps,roof,windowBay,reflected})
 reflected.wrapS=T.RepeatWrapping
 const panes=glass.build(scene,reflected)
 panes.material.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec3 facadePoint;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfacadePoint=position;')
   shader.fragmentShader='varying vec3 facadePoint;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 gaze=normalize(facadePoint-cameraPosition);
    float sky=smoothstep(.0,.39,gaze.y+.044*cos(gaze.x*19.)+.016*sin(gaze.x*72.));
    vec3 n=inverseTransformDirection(normal,viewMatrix);
    vec3 refl=reflect(gaze,n);
    vec3 trees=texture2D(map,vec2(.5+atan(refl.x,refl.z)*.71,clamp(.36+refl.y,.06,.94))).rgb;
    float glare=pow(1.-abs(dot(gaze,n)),3.);
    float curtain=step(.78,fract(sin(floor(facadePoint.x*.57))*148.9))*smoothstep(.43,.45,vMapUv.y);
    vec3 shine=mix(vec3(.013,.025,.017),vec3(.112,.163,.224),sky);
    outgoingLight=outgoingLight*.58+trees*(.36+.65*glare)+shine*.32+vec3(.077,.067,.046)*curtain;
    if(distance(facadePoint.xz,vec2(-611.49,93.785))<2. && facadePoint.y<3.36)outgoingLight*=.22;
    #include <opaque_fragment>
   `)
 }
 detail.build(scene)
 for(const [mesh,map,depth] of [[brick,bricks,.043],[tile,tiles,.078]]){
   const surface=mesh.build(scene,map)
   const old=surface.material
   surface.material=new T.MeshStandardMaterial({map,bumpMap:map,bumpScale:depth,side:T.DoubleSide,vertexColors:true,roughness:.84})
   old.dispose()
   api.facadeMaterial(surface.material)
 }
}
