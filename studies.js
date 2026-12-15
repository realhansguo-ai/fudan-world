import {plans} from './blocks.js'
import {roof as collision} from './air.js'

// Wall numbers follow the local footprint. Each drawing chooses its own
// elevations, returns, blank walls and roof volumes. Dimensions in metres.
const lime=0xeeeae0,ash=0xbcb6a9,iron=0x363d3d,umber=0x754633,brass=0xb5955d,
      greyBlue=0x415964,red=0xa04232,cream=0xe2d6bf,sides=[-1,1]
const run=(n,w,action,center=0)=>{
 for(let j=0;j<n;j++)action(center+(j+.5-n/2)*w/n,j,w/n)
}
const floors=(n,h,action,base=0)=>{for(let k=0;k<n;k++)action(base+k*h,k)}
export function drawStudy(ctx){
 const {id,edges,shell,sash,word,windowBay,steps,api,brick,grey,detail,patch,roof}=ctx
 const [edge,n,h,,,kind,rise,offset=0]=plans[id],f=edges[edge],P=f.piece,w=f.w
 const H=h/n
 // Openings sit clear of the masonry. Flashings, projecting lintels,
 // ventilators and cast shadows are separate from the glazing.
 function light(e,x,y,width,height,panels=2,finish=ash,d=.065){
   const B=e.piece
   B(x,d,y,width+.173,height+.19,.126,finish)
   sash(e,x,d+.072,y,width,height,panels)
   B(x,d+.063,y-height*.5-.075,width+.28,.119,.382,finish)
 }
 function face(i,count,rows,pitch,width,height,base,panels=2,finish=ash){
   const e=edges[i]
   run(count,e.w-.74,(x,j,span)=>{
     floors(rows,pitch,y=>light(e,x,y+base,Math.min(width,span-.45),height,panels,finish))
   })
 }
 function blades(e,x,y,width,height,depth=.11,color=iron){
   e.piece(x,depth,y,width,height,.088,iron)
   const m=Math.ceil(height/.142)
   for(let i=0;i<m;i++)e.piece(x,depth+.086,y-height/2+(i+.5)*height/m,width-.07,.062,.152,color)
 }
 function ac(e,x,y,d=.32){
   const B=e.piece
   B(x,d,y,.84,.54,.43,0xc8c5b8)
   for(let k=-2;k<3;k++)B(x,d+.224,y+.081*k,.51,.043,.042,0x767977)
   for(const s of sides)B(x+s*.315,d,y-.314,.041,.076,.58,iron)
 }
 function door(e,x,width,height,c=iron,base=.1,d=.18){
   windowBay(e,x,d,base+height/2,width,height,c,Math.max(2,2*Math.round(width/2.7)),[.76],false)
   for(const s of sides)e.piece(x+.153*s,d+.208,base+1.24,.048,.613,.058,brass)
 }
 function column(e,x,d,r,height,c,round=false){
   const [a,b]=e.point(x,d)
   if(round)api.add('pier',c,a,height*.5,b,r,height,r)
   else e.piece(x,d,height/2,r*2,height,2*r,c)
   api.block(a,b,2*r,2*r)
 }
 function top(e,x,d,width,depth,height,c=ash,y=h){
   e.piece(x,d,y+height*.5,width,height,depth,c)
   e.piece(x,d,y+height,width+.24,.16,depth+.23,0x7b7770)
   const loop=[[-1,-1],[1,-1],[1,1],[-1,1],[-1,-1]].map(([a,b])=>e.point(x+a*width/2,d+b*depth/2))
   collision([loop],y+height+.09)
 }
 function sill(e,y,c=lime,d=.42,thick=.16){e.piece(0,.08,y,e.w+.09,thick,d,c)}
 function plinth(e,x,width,depth,count=2){
   e.piece(x,depth/2,count*.074,width,count*.148,depth,ash)
   steps(e,x,depth,width,count,.32,.148)
 }
 function pipe(e,x,c=0x716e66){
   const [a,b]=e.point(x,.215)
   api.pole(c,a,h/2,b,.079,h)
   for(let y=1.06;y<h;y+=3.6)e.piece(x,.175,y,.21,.063,.239,iron)
 }
 function panel(e,x,d,y,width,height,col){
   e.piece(x,d,y,width,height,.14,col)
 }
 function pitch(e,depth,hip=0){roof(e,0,-depth/2,h,e.w+1.08,depth+1.1,rise,hip)}
 function skin(finish,c=0x99958b){shell(h,finish,()=>{},c)}
 function plaque(text,x,d,y,width,height,tint='#765130'){word(f,text,x,d,y,width,height,tint)}
 function ridge(e,x,d,width,y,r,c){
   patch(detail,e,[[x-width/2,d,y],[x+width/2,d,y],[x,d,y+r]],c)
   e.piece(x,d,y,width+.21,.14,.4,c)
   for(const s of sides)e.piece(x+s*width/4,d+.044,y+r*.5,Math.hypot(width/2,r)+.24,.15,.36,c,-s*Math.atan2(2*r,width))
 }
 function portal(e,x,d,width,y,c,round=false){
   e.piece(x,d/2,y,width,.28,d+.28,c)
   for(const s of sides)column(e,x+s*(width/2-.36),d-.31,.208,y,c,round)
 }
 const build=studies[id]
 build({edges,f,w,P,H,n,h,offset,api,brick,grey,detail,sash,word,windowBay,steps,roof,patch,
         face,blades,ac,door,column,top,sill,plinth,pipe,panel,pitch,skin,plaque,ridge,portal,light})
}
export const studies={
 // Shao Yifu Building. West stair tower, six storeys and a cantilevered
 // top storey on the east wing. Lecture hall adjoins the tower at grade.
 302897790({edges:E,f,P,h,skin,light,face,column,plinth,door,plaque,api,top,sash,word}){
   skin(0xe7e4dd)
   const left=E[18],right=E[22]
   for(const e of [left,right]){
     const width=e===left?2.98:3.17
     run(e===left?2:4,e.w-1.5,(u,j,p)=>{
       floors(5,3.66,(y,k)=>{
         if(k===0&&e===left)return
         light(e,u,y+2.44,width,1.94,2,0x837e75)
       })
       e.piece(u,.46,20.86,p+.015,3.82,1.23,lime)
       light(e,u,20.88,width,2.18,2,ash,1.13)
     })
     e.piece(0,.52,18.98,e.w+.32,.28,1.48,ash)
   }
   for(const [i,m] of [[1,4],[3,3],[4,4],[10,5],[12,3],[13,2],[17,3]])face(i,m,6,3.66,2.52,1.96,2.21)
   for(const i of [5,7,9,19,21]){
     const e=E[i]
     if(e.w>3)face(i,1,5,3.66,1.66,2.17,2.33)
   }
   P(-9.97,.15,10.97,10.55,21.9,.46,iron)
   for(let i=0;i<6;i++)sash(f,-10,.43,1.94+i*3.66,9.17,3.21,5)
   for(const u of [-3.14,2.18,7.51,12.82])for(let k=1;k<6;k++)light(f,u,2.03+k*3.66,3.12,2.25,3,lime)
   const [a,b]=f.point(-7.74,.63)
   api.add('pier',0xa7482a,a,12.92,b,2.08,25.84,2.08)
   api.block(a,b,3.7,3.57)
   for(let k=1;k<=6;k++)P(-7.74,2.709,1.1+3.58*k,.53,3.12,.073,iron)
   for(let k=1;k<=6;k++)api.add('pier',0xbf7850,a,3.61*k,b,2.12,.122,2.12)
   top(f,-7.74,-1.07,2.53,2.8,2.83,red)
   P(3.1,2.27,4.36,21.58,.76,4.96,lime)
   P(3.1,4.79,4.28,21.58,.087,.065,ash)
   for(const u of [-5.68,2.98,12.33])column(f,u,4.28,.31,4.07,red,true)
   plinth(f,3.1,18.24,4.36,2);door(f,3,7.4,3.31,iron,.3)
   word(right,'逸 夫 楼',4.28,1.263,22.46,5.51,.84,'#936a32')
   const g=E[18];g.piece(0,.016,2.05,10.78,4.1,.21,umber)
   sash(g,-1,.17,1.88,7.3,3.14,6)
 },
 // Computer centre. Five rows of pale strip windows in a deep red grid.
 100234317({skin,edges:E,f,P,w,h,light,face,ac,sill,plinth,door,sash,plaque,top}){
   skin(0xa54a40)
   for(const [i,m] of [[4,7],[10,10]]){
     const e=E[i]
     run(m,e.w-1,(x,j,t)=>{
       for(let k=0;k<5;k++){
         const y=1.98+3.81*k
         e.piece(x,.091,y,t-.41,3.66,.204,0xe2ddd0)
         if(i===4&&j===3&&k===0)continue
         light(e,x,y+.15,t-.61,2.14,4,lime,.233)
         if(k&&((j*3+k*5)%7<4))ac(e,x+.78,y-1.12,.49)
       }
       e.piece(x-t/2,.254,9.48,.37,18.97,.65,red)
     })
     sill(e,19.06,red,.647,.824)
     sill(e,4.09,red,.74,.446)
   }
   for(const i of [1,7])for(const s of sides){
     const e=E[i]
     floors(5,3.81,(y,k)=>{
       for(const u of [-.65,.65])light(e,s*e.w*.32+u,y+2.06,1.03,1.88,1,lime)
       if(k&&s<0)ac(e,s*e.w*.32,y+.77)
     })
   }
   for(const i of [2,6,9])face(i,1,5,3.81,2.56,2.14,2.1)
   P(0,1.03,3.61,7.58,.34,2.38,lime)
   plinth(f,0,6.81,1.92);door(f,0,4.38,2.98,iron,.296)
   plaque('计算中心',0,2.238,3.65,2.87,.362)
   top(f,8.95,-14.75,7.1,5.5,2.55,red)
 },
 // Rebuilt Nordic Centre portico.
 302897742({skin,grey,edges:E,f,P,face,h,ridge,column,plinth,door,top,light,sill,plaque}){
   skin(grey)
   for(const i of [1,2,3,5,7,10,11,12]){
     const e=E[i],m=({1:14,2:8,3:4,5:8,7:4,10:12,11:4,12:6})[i]
     run(m,e.w-1.02,(u,j)=>{
       if(i===1&&Math.abs(u)<5.33)return
       for(const y of [2.21,6.38])light(e,u,y,.91,2.97,1,lime)
       e.piece(u,.05,4.36,1.5,1.12,.204,0xcabdaa)
       e.piece(u,.163,4.36,.57,.61,.058,ash)
     })
     sill(e,8.46,ash,.63,.54)
   }
   P(0,.03,3.79,10.64,7.58,.26,0xb1a490)
   for(const x of [-5.23,-2.22,2.22,5.23]){
     column(f,x,3.36,.353,7.36,cream,true)
     for(const y of [.83,7.23])P(x,3.36,y,.98,.36,.98,cream)
   }
   plinth(f,0,12.68,4.13,5);door(f,0,4.87,4.05,brass,.74)
   P(0,1.86,7.62,12.82,.69,4.38,cream)
   ridge(f,0,4.06,12.77,7.84,2.85,cream)
   ridge(f,0,4.19,10.18,8.08,2.21,ash)
   ridge(f,0,4.27,9.14,8.19,1.89,cream)
   plaque('马 锦 明 楼',0,4.31,8.91,3.2,.49)
   top(f,0,-9.39,10.76,8.21,3.21,ash)
   for(const x of [-3,0,3])light(f,x,10.26,1.47,1.82,2,cream,-5.22)
 },
 // Hanbing after reconstruction. White corner bays and red-painted frames.
 302897759({skin,edges:E,f,P,h,light,door,sill,face,plinth,plaque,pipe,ridge,top}){
   skin(0xe4e1d9)
   for(const e of [f,E[3]]){
     for(const s of sides){
       for(const u of [3.66,6.22,8.78,11.34,13.91,17.96]){
         const deep=u>16?.53:.061
         if(u>16)e.piece(s*u,.21,h*.5,4.62,h,.55,lime)
         floors(3,3.93,y=>light(e,s*u,y+2.2,u>16?2.52:1.55,2.32,2,0x83392b,deep))
       }
       pipe(e,s*15.31,0x49433e)
     }
     sill(e,11.77,0x994129,.84,.283)
     sill(e,.36,ash,.29,.7)
   }
   for(const i of [2,4]){
     face(i,4,3,3.93,1.7,2.26,2.16,2,0x873a28)
     sill(E[i],11.71,red,.685,.26)
   }
   P(0,.31,6.28,4.66,12.57,.76,0xeae5d8)
   for(const u of [-1.27,0,1.27])light(f,u,7.68,.89,6.18,1,umber,.794)
   ridge(f,0,.87,5.22,12.29,1.45,cream)
   P(0,.19,12.25,4.62,.56,1.21,cream)
   P(0,1.04,3.63,6.38,.34,2.37,ash)
   door(f,0,3.02,2.85,umber,.45,.85);plinth(f,0,5.35,2,3)
   plaque('寒 冰 馆',0,.921,11.63,2.7,.54)
 },
 // Science Building. Continuous panel ribbons sit behind 28 narrow ribs.
 302928379({skin,f,P,w,h,H,face,edges:E,sash,ac,plinth,column,door,blades,light,plaque}){
   skin(0xeadac3)
   for(const e of [f,E[3]]){
     const B=e.piece
     run(28,w-.6,(u,j,t)=>{
       floors(6,H,(y,k)=>{
         if(!k&&Math.abs(u)<9)return
         light(e,u,y+H*.59,t-.137,1.96,3,ash)
         if(k&&((j*11+k*13)%17)<10)ac(e,u+.51,y+.596)
       })
       const start=e===f&&Math.abs(u-t/2)<9.6?4.48:0
       B(u-t/2,.192,(h+start)*.5,.185,h-start+.28,.685,j%7===0?0x925645:cream)
     })
     B(0,.1,h-.073,w+.1,.316,.69,cream)
   }
   for(const i of [2,4])face(i,3,5,H,1.82,2.18,H+2,2)
   // Expansion joints across the roof and paired ventilation grilles.
   run(12,w-3.72,u=>P(u,-6.83,h+.04,.087,.08,11.95,0x7a746c))
   for(const x of [-30.2,-9.8,12.7,32.47]){
     P(x,-7.12,h+.18,2.37,.36,1.76,ash)
     for(let k=0;k<9;k++)P(x,-7.81+.17*k,h+.37,2.06,.08,.09,iron)
   }
   P(0,.116,2.13,19.63,4.25,.28,iron)
   for(const s of sides){
     for(const u of [3.2,6.1,9.24])column(f,s*u,2.82,.176,3.97,cream)
     for(let i=0;i<6;i++)for(let j=0;j<5;j++){
       const u=s*(6.15+i*.489)
       P(u,2.87,.8+j*.527,.497,.525,.32,ash)
       P(u,3.042,.8+j*.527,.359,.364,.057,0x545854)
     }
   }
   plinth(f,0,20.13,3.09,3)
   P(0,1.61,4.17,20.71,.64,3.75,cream)
   door(f,0,7.56,3.18,iron,.445,.36)
   plaque('科 学 楼',0,3.52,4.19,3,.487)
 },
 // Yifu Science and Technology. Independent western slab and auditorium.
 302897793({skin,edges:E,detail,top,face,light,door,plinth,column,plaque,sash,api,word,h}){
   skin(0xb15c4f)
   const west=E[15],B=west.piece
   top(west,0,-16.985,15.85,33.97,17.69,0xe6e1dc)
   top(E[12],0,-3.23,E[12].w,6.46,17.69,0xd8d2cc)
   for(const e of [west,E[12],E[9]]){
     run(e===E[12]?6:4,e.w-.73,(u,j,t)=>{
       for(let k=0;k<7;k++)light(e,u,2.83+k*3.56,t-.45,2.36,3,greyBlue,.09)
       if(j===0||j===2)e.piece(u-t/2,.14,13,.44,26.12,.74,0xaf594a)
     })
   }
   B(5.43,-2.22,13.79,2.94,27.58,5.87,red)
   B(-4.6,-2.5,13.44,1.21,26.88,6.77,lime)
   top(west,5.39,-2.64,2.79,4.45,1.66,red,26.04)
   // The east side rises above the auditorium and follows the return at 16.
   for(const u of [1,5.24,9.48,13.72,17.96,22.2,26.44]){
     for(let k=3;k<7;k++)light(E[16],u,2.83+k*3.56,3.53,2.36,3,greyBlue,.145)
     E[16].piece(u-2.1,.16,19.21,.29,13.66,.53,red)
   }
   const lobby=E[2]
   const hall=E.slice(1,8).map(e=>e.point(-e.w/2,0))
   hall.push(hall[0])
   detail.face([hall],12.543,0x938f88)
   collision([hall],12.55)
   for(const e of E.slice(1,8)){
     const Q=e.piece
     Q(0,.012,6.74,e.w+.12,6.72,.22,0x934439)
     // Mitre both ends of each band at the angled wall joins.
     const left=e.i===1?0:Math.tan((e.angle-E[e.i-1].angle)/2)
     const right=e.i===7?0:Math.tan((E[e.i+1].angle-e.angle)/2)
     for(const [y,thick,d,color] of [[10.24,1.52,1.63,lime],[11.79,1.52,1.63,lime],[10.97,.068,1.69,iron],[9.43,.135,1.66,0x4c4d50]]){
       Q(d*(right-left)/2,(d-.5)/2,y,e.w+d*(left+right)+.018,thick,d+.5,color)
     }
     if(e.i>2&&e.i<7){
       column(e,0,1.02,.265,9.65,lime,true)
       sash(e,0,.13,1.82,e.w-.56,3.26,6)
     }
   }
   const Q=lobby.piece
   for(let j=-3;j<=3;j++)Q(j*4.02,.26,2.4,.121,4.81,.56,ash)
   Q(0,.28,2.04,32,4.08,.15,0x564a44)
   for(let i=0;i<16;i++)Q(i*2-15,1.51,9.31,.083,.133,2.84,iron)
   for(const u of [-14,-1.86,12.8])column(lobby,u,1.47,.355,9.56,lime,true)
   for(const u of [-2,2,6,10,14])sash(lobby,u,.412,1.97,3.72,3.43,3)
   door(lobby,-8.86,7.59,3.69,greyBlue,.46,.38);plinth(lobby,-8.86,10.57,2.45,3)
   for(let j=0;j<4;j++)Q(-8.86,.15,5+j*.95,9.51,.935,.29,0x466c68)
   word(lobby,'逸夫科技楼',-8.86,.391,6.76,6.96,1.04,'#efe5c1')
 },
 // Yuejin. Brown brick piers and separate blue plaque on the right.
 302928378({skin,brick,edges:E,f,P,H,h,face,sill,light,ac,door,portal,plinth,plaque,pipe}){
   skin(brick)
   for(const e of [E[4],f]){
     run(13,57.9,(u,j,t)=>{
       e.piece(u,.024,h*.5,3.38,h-.21,.087,0xcac6ba)
       for(let k=0;k<5;k++){
         if(e===f&&!k&&j===6)continue
         light(e,u,2.32+k*H,3.25,2.34,3,0xa6a497,.113)
         if(k&&j%3!==k%3)ac(e,u+.78,H*k+.57,.49)
       }
       if(j===1||j===10)pipe(e,u+t/2)
     })
     sill(e,h,ash,1.51,.34)
   }
   for(const i of [1,3])face(i,2,5,H,1.37,2.13,2.28)
   P(0,.1,2.25,6.97,4.54,.28,0x5d5046)
   plinth(f,0,7.73,2.68,3);door(f,0,3.78,3.37,iron,.447,.36)
   portal(f,0,2.88,6.57,4.21,lime)
   P(0,1.57,4.43,7.47,.42,3.35,ash)
   P(3.9,.21,2.17,1.12,.59,.26,0x164473)
   plaque('跃进楼',3.9,.356,2.17,.92,.284,'#ffffff')
 },
 100234258({skin,brick,edges:E,f,P,face,plinth,light,ac,H,h,sill,plaque,door}){
   skin(brick)
   for(const i of [1,3])face(i,3,4,H,1.91,1.95,2.15,2,lime)
   face(4,13,4,H,2.48,2.15,2.05,3)
   for(const s of sides)for(let i=0;i<5;i++){
     const x=s*(5.66+i*3.89)
     for(let k=0;k<4;k++){
       light(f,x,2.15+k*H,2.74,2.04,3,lime)
       if(k>0&&i===3)ac(f,x,k*H+.63)
     }
     P(x,.09,4.03,2.83,.62,.22,cream)
   }
   P(0,.214,7.71,6.71,15.3,.46,0xd2baa0)
   for(const u of [-1.92,0,1.92])light(f,u,9.5,1.49,9.74,2,umber,.55)
   door(f,0,4.39,2.87,umber,.46,.51);plinth(f,0,7.32,1.62,3)
   P(0,1,3.58,7.38,.76,2.46,0x733e31);plaque('智 库 楼',0,2.254,3.59,3.26,.56,'#f3d184')
   sill(f,h-.08,lime,.89,.23)
 },
 302897745({skin,f,P,edges:E,face,h,door,sill,light,top,plinth,plaque}){
   skin(0xceba9e)
   for(const i of [1,4,5,7,9,10,12,13,14,18,22,23,24]){
     const e=E[i]
     face(i,Math.max(1,Math.round(e.w/4.1)),4,4.02,2.13,2.67,2.32,3,ash)
     sill(e,8.36,cream)
   }
   run(39,163.43,(x,j)=>{
     if(j>11&&j<17)return
     for(let k=0;k<4;k++)light(f,x,2.3+4.02*k,2.49,2.76,3,ash)
     if(j%7===0)P(x-2.03,.07,8.13,.54,16.26,.41,cream)
   })
   const m=-20.93
   P(m,.46,8.23,20.97,16.46,1.16,cream)
   for(const x of [-7.38,-3.68,0,3.68,7.38])for(let k=1;k<4;k++)light(f,m+x,2.19+4*k,2.17,2.77,3,ash,1.109)
   for(const y of [4.21,8.19,12.24,16.42])P(m,.8,y,21.34,.29,1.29,lime)
   plinth(f,m,15,2.3,4);door(f,m,6.96,3.3,iron,.592,1.12)
   top(f,m,-5.13,12.24,12,1.68,cream)
   plaque('现代物理研究所',m,1.474,17.16,8.38,.82)
 },
 1423500403({skin,grey,f,edges:E,face,light,plinth,P,pitch,door,plaque,pipe}){
   skin(grey)
   face(3,11,2,4.25,1.62,2.64,2.51,2,lime)
   for(const i of [2,4])face(i,4,2,4.25,1.24,2.33,2.47)
   for(const s of sides){
     for(let j=0;j<4;j++)for(const y of [2.48,6.74])light(f,s*(5.07+j*3.25),y,1.83,2.64,2,lime)
     P(s*3.06,.21,4.52,.61,8.43,.69,ash);pipe(f,15.91*s)
   }
   plinth(f,0,6.05,1.34,3);door(f,0,4.11,3.11,umber,.46)
   light(f,0,6.96,4.56,2.68,4,lime)
   P(0,.756,3.98,6.62,.69,1.84,cream);plaque('档 案 馆',0,1.711,4.02,2.25,.48)
   pitch(f,18.49,5.5)
 },
 // Research buildings with projections aligned to their actual wall returns.
 302928384({skin,f,edges:E,face,P,light,door,blades,ac,plinth,plaque,top}){
   skin(0xc4b8ac)
   face(1,7,5,3.76,2.84,2.19,2.26,3);face(3,15,5,3.76,2.7,2.23,2.14,3)
   face(4,4,5,3.76,2.14,2.19,2.19);face(2,3,5,3.76,2.24,2.51,2.14)
   for(const s of sides)for(let j=0;j<3;j++){
     const u=s*(5.43+4.32*j)
     for(let k=0;k<5;k++){
       light(f,u,2.41+3.76*k,3.36,2.11,3,cream)
       if(j===1&&k)ac(f,u+.21,3.76*k+.53)
     }
     P(u+2.03*s,.14,9.54,.4,18.92,.54,0xac7556)
   }
   for(let k=0;k<4;k++)light(f,0,5.77+k*3.76,5.54,2.67,5,greyBlue)
   top(f,0,-3.87,6.56,7.61,2.39);blades(f,0,20.05,4.01,1.31,.06,ash)
   P(0,1.39,3.86,8.29,.39,3.25,0x7f5944)
   door(f,0,4.88,3.03,iron,.45);plinth(f,0,7.09,2.55,3);plaque('遗传楼',0,3.047,3.86,2.02,.347,'#f9e1b9')
 },
 302928375({skin,brick,edges:E,f,P,h,H,sash,door,portal,plaque,face,pipe,plinth,top,blades}){
   skin(brick)
   for(const i of [1,3])face(i,4,5,H,1.78,2.09,2.15)
   for(const e of [f,E[4]])run(15,66.75,(x,j,t)=>{
     floors(5,H,(y,k)=>{
       if(e===f&&!k&&j===5)return
       e.piece(x,.095,y+1.13,t-.5,1.78,.23,0xd1c4b8)
       sash(e,x,.245,y+2.52,t-.63,2.01,4)
       e.piece(x,.23,y+1.51,t-.31,.16,.41,lime)
     })
     if([2,8,12].includes(j))pipe(e,x-t/2)
   })
   const x=-8.9
   for(const s of sides)P(x+s*2.3,.2,h/2,.36,h,.71,cream)
   top(f,x,-3.49,5.36,6.82,1.81);blades(f,x,h+.82,3.8,.91,.17,ash)
   portal(f,x,2.16,6.68,3.61,cream);door(f,x,3.7,2.94,iron,.3);plinth(f,x,5.81,2,2)
   P(x,2.16,3.87,6.67,.55,.29,cream);plaque('袁 成 英 楼',x,2.324,3.87,3.41,.46)
 },
 302928371({skin,edges:E,f,P,H,h,face,door,light,portal,plinth,plaque,sill,blades,top}){
   skin(0xc7c5bb)
   for(const [i,m] of [[1,2],[3,2],[4,6],[5,4],[6,5],[8,14],[10,6],[11,4],[12,3]])face(i,m,5,H,2.62,2.08,2.14,3)
   run(12,48,(x,j)=>{
     if(j===3||j===4)return
     floors(5,H,y=>light(f,x,y+2.11,3.34,2.31,3,greyBlue))
   })
   for(let j=1;j<5;j++)sill(f,H*j,greyBlue,.68,.23)
   P(-8,.272,h/2,7.76,h,.74,greyBlue)
   for(let j=1;j<5;j++)light(f,-8,H*j+1.81,6.47,3.33,5,iron,.68)
   for(const u of [-11.47,-4.53])P(u,.78,9.81,.37,19.6,.63,lime)
   plinth(f,-8,8.43,2.72,3);door(f,-8,5.4,3.07,iron,.444,.74)
   portal(f,-8,2.83,8.46,3.8,ash)
   top(f,-8,-4.08,7.85,8,2.93,greyBlue)
   plaque('微电子学院',-8,1,18.94,5,.65,'#e9d6a0')
   blades(E[7],0,4,7,4,.16,ash)
 },
 302897772({skin,brick,f,P,H,edges:E,light,face,pipe,sill,plinth,door,plaque}){
   skin(brick)
   face(3,14,5,H,2.69,2.1,2.21,3);face(2,3,5,H,1.47,1.99,2.14)
   face(6,2,5,H,1.89,1.94,2.23)
   run(15,56.9,(x,j,t)=>{
     if(j===5){P(x,.12,9.34,3.46,18.62,.35,cream);return}
     for(let k=0;k<5;k++)light(f,x,2.05+H*k,2.92,2.1,3,lime)
     P(x,.03,4.19,2.94,.88,.12,ash)
     if(j%4===0)pipe(f,x+t/2,umber)
   })
   for(let k=1;k<=4;k++)light(f,-7.59,1.92+k*H,2.42,2.95,2,greyBlue,.35)
   P(-7.59,1.46,3.47,7.16,.52,3.32,cream)
   door(f,-7.59,3.12,2.82,iron,.3,.38);plinth(f,-7.59,6.3,2.38)
   plaque('兴业光学楼',-7.59,3.143,3.51,3.69,.437);sill(f,18.54,ash,.93,.21)
 },
 302897780({skin,f,P,face,H,h,light,blades,door,sill,plaque,top,ac}){
   skin(0xd4c9b5)
   face(5,9,4,H,2.49,2.19,2.16,3)
   face(6,2,4,H,1.53,2.19,2.16)
   for(const x of [-11.61,-8.06,-4.51,-.96,2.59,6.14])floors(4,H,(y,k)=>{
     light(f,x,y+2.08,2.68,2.25,3,ash)
     if(k&&x<0)ac(f,x+.33,y+.61)
   })
   for(let k=1;k<4;k++)sill(f,k*H,umber,.39,.12)
   P(10.67,.32,h/2,5.3,h,.76,0x926149)
   for(let k=1;k<4;k++)blades(f,10.67,1.74+k*H,3.76,2.83,.736,cream)
   P(10.67,1.17,3.33,5.92,.61,2.66,cream)
   door(f,10.67,3.1,2.99,umber,.061,.73);plaque('电光源楼',10.67,2.526,3.34,2.36,.47)
   top(f,10.67,-3,5.31,6.4,1.47,0x926149)
 },
 302897782({skin,f,P,face,H,w,light,edges:E,blades,door,plinth,ac,plaque}){
   skin(0xbba886)
   face(5,11,4,H,2.13,2.38,2.12,3)
   face(3,2,4,H,1.37,2.1,2.12)
   run(11,w-1.5,(x,j,t)=>{
     floors(4,H,(y,k)=>{
       if(!k&&j===4)return
       light(f,x,y+2.25,2.21,2.09,2,lime)
       if(k&&j%3===1)ac(f,x+.38,y+.48)
     })
     P(x,.055,1.03,2.47,.29,.21,umber)
   })
   for(const y of [2.2,6.1,9.9])blades(E[6],0,y,5.36,1.83,.14,ash)
   P(-3.58,.97,3.36,5.79,.53,2.17,ash);door(f,-3.58,2.96,2.65,iron,.44)
   plinth(f,-3.58,4.13,1.51,3);plaque('材料一楼',-3.58,2.082,3.34,2.62,.4)
 },
 1423491902({skin,brick,edges:E,f,P,H,h,face,blades,door,light,plaque,top}){
   skin(brick)
   face(1,8,3,H,2.25,2.34,2.27,2,lime);face(6,3,3,H,1.75,2.16,2.31)
   for(let j=0;j<6;j++){
     const x=-11.24+j*3.4
     for(let k=0;k<3;k++)light(f,x,2.37+k*H,2.56,2.43,3,lime)
   }
   P(9.83,.11,h/2,6.22,h,.34,cream)
   for(const y of [6.26,10.41])light(f,9.83,y,3.58,2.78,3,ash,.34)
   P(9.83,.99,3.47,6.54,.47,2.33,lime);plaque('材料二楼',9.83,2.189,3.47,2.91,.391)
   door(f,9.83,3.24,3.11,iron,.116,.38);blades(E[2],0,2.61,4.27,2.39,.21,ash)
   top(f,-7.8,-6.4,5.84,4.31,1.77)
 },
 302897740({skin,f,P,H,h,face,light,door,plinth,top,blades,edges:E,api}){
   skin(0xd9c6ae)
   for(const [i,j] of [[1,4],[2,3],[3,7],[4,2],[6,2],[7,2],[8,3],[10,2],[11,4],[12,2]])face(i,j,5,H,2.44,1.92,2.25,3)
   run(8,32,(x,j)=>{
     floors(5,H,(y,k)=>{
       if(!k&&Math.abs(x)<3)return
       light(f,x,y+2.11,3.22,2.18,3,greyBlue)
     })
     if(j%2===0)P(x-1.88,.126,h/2,.41,h,.45,0xb06b47)
   })
   for(const x of [-12,-4,4,12]){
     top(f,x,-3.25,3.84,4.04,1.41)
     const [a,b]=f.point(x,-3.25)
     api.pole(iron,a,h+2.68,b,.236,2.54)
     api.pole(ash,a,h+3.94,b,.39,.27)
   }
   P(0,1.14,3.41,7.48,.31,2.53,greyBlue)
   door(f,0,5.48,2.98,greyBlue,.302);plinth(f,0,6.96,2.07)
   blades(E[5],0,2.11,6.2,1.53,.08,ash)
 },
 302207140({skin,edges:E,f,P,face,door,H,plinth,sill,portal,light,plaque,top}){
   skin(0xe5ddcd)
   for(const i of [2,3,4,5,6,7,8,10,13,14,15])face(i,Math.max(1,Math.round(E[i].w/3.46)),6,H,2.67,1.86,2.14,3,lime)
   for(let k=0;k<6;k++){
     run(12,41.1,(x,j)=>{
       if(k===0&&[6,7,8].includes(j))return
       light(f,x,H*k+2.09,3.12,1.99,3,ash)
     })
     sill(f,H*(k+1),0x997e68,.45,.25)
   }
   portal(f,5.27,3.21,10.21,3.48,cream,true);plinth(f,5.27,9.31,2.73)
   door(f,5.27,6.28,2.99,greyBlue,.299)
   P(5.27,3.26,3.74,10.32,.59,.28,cream);plaque('综 合 楼',5.27,3.43,3.73,3.35,.48)
   top(f,5.42,-5.36,9.31,8,2.31,cream)
 },
 // Along the main gate. The two bank sites are on opposite sides of the
 // boundary, so their lettered entrances face in different directions.
 302532394({skin,f,P,plaque,face,door,sash,blades}){
   skin(0xd7d1bb)
   P(9.64,.407,3.51,14.57,.96,.93,0x16584a)
   plaque('中国邮政',10.32,.884,3.52,4.31,.68,'#ffdc72')
   for(let j=0;j<4;j++)sash(f,4.28+3.51*j,.13,1.73,3.16,2.55,3)
   door(f,9.48,3.24,2.84,greyBlue)
   P(-7.23,.49,3.48,19.16,.89,1.06,0x704736)
   plaque('卿 云 轩',-7.08,1.049,3.47,3.73,.64,'#efce87')
   for(let j=0;j<9;j++)sash(f,-15.7+j*2.09,.07,1.61,1.96,2.73,2)
   door(f,-7.33,2.19,2.75,umber)
   face(4,8,1,4,1.81,1.08,2.21)
 },
 1423491900({skin,f,P,face,door,light,plaque,blades,h}){
   skin(0xcec9bd)
   P(0,.4,3.52,28.89,1.09,.97,lime)
   P(0,.92,3.02,28.81,.087,.09,red)
   plaque('中国银行',-1.92,.923,3.55,4.63,.79,'#352f2b')
   plaque('BANK OF CHINA',3.68,.925,3.51,5.79,.404,'#45382d')
   for(const x of [-11.95,-7.76,7.76,11.95])light(f,x,1.66,3.46,2.36,3)
   door(f,0,6.45,2.83);face(1,2,1,4,2,1.8,1.92)
   face(4,2,1,4,2,1.81,1.91);face(3,7,1,4,2.43,1.23,2.14)
 },
 302532395({skin,f,P,edges:E,face,door,light,word,blades}){
   skin(0xbdb9ad)
   const street=E[4],B=street.piece
   B(0,.268,3.36,33.95,.96,.61,0x087469)
   word(street,'中国农业银行',-3.71,.603,3.39,6.81,.71,'#fffdf4')
   word(street,'AGRICULTURAL BANK OF CHINA',5.09,.603,3.38,9.87,.358,'#fffdf4')
   door(street,0,5,2.8,greyBlue)
   for(const s of sides)for(let j=0;j<4;j++)light(street,s*(4.7+3.4*j),1.65,3.1,2.28,3)
   face(2,6,1,4,2.65,1.14,2.33);blades(E[1],0,2.29,4.87,1.04,.14,ash)
 },
 302897774({skin,f,P,face,edges:E,door,plaque,light,sill,plinth,blades}){
   skin(0xe7dfcd)
   face(1,10,2,3.55,2.57,1.91,2.08);face(2,4,2,3.55,2.14,1.89,2.07)
   face(6,3,2,3.55,1.91,2,2.11)
   run(8,31.79,(x,j)=>{
     light(f,x,5.51,3.11,1.93,3,lime)
     if(j!==3&&j!==4)light(f,x,1.61,3.51,2.63,3,greyBlue)
   })
   P(0,.92,3.43,15.43,.89,2.17,0x386065)
   plaque('校园生活服务平台',0,2.046,3.41,7.45,.61,'#fff3d8')
   door(f,0,6.24,2.62,iron,.3);plinth(f,0,8.14,1.67)
   sill(E[1],3.37,0x426868,1.26,.46)
   blades(E[3],0,2.17,2.44,1.13,.154,ash)
 },
 302214182({skin,brick,f,P,pitch,face,door,light,plinth,plaque,pipe}){
   skin(brick);pitch(f,10.51,2.83)
   face(3,6,2,3.53,1.72,1.91,2.04);face(4,2,2,3.53,1.46,1.96,2)
   face(2,2,2,3.53,1.46,1.96,2)
   for(const s of sides){pipe(f,8.72*s);for(const y of [2.1,5.71])for(const u of [3.92,7.12])light(f,s*u,y,1.88,2.06,2,lime)}
   light(f,0,5.57,2.76,2.36,3,lime);door(f,0,2.75,2.68,umber,.304)
   plinth(f,0,3.95,1.27);P(0,.84,3.18,4.69,.44,1.94,lime)
 },
 302214171({skin,brick,f,P,pitch,face,door,light,plinth,portal,sill,edges:E}){
   skin(brick);pitch(f,10.51,2.94);face(1,5,2,3.61,2.07,2,2.11,2,lime)
   for(const i of [2,4])face(i,2,2,3.61,1.36,2.18,2.06)
   for(const u of [-7.41,-4.31,-1.21,1.89,4.99,8.09])for(const y of [2.11,5.77]){
     if(y<3&&u===-4.31)continue
     light(f,u,y,1.81,2.16,2,cream)
   }
   sill(f,3.68,cream,.29,.145)
   portal(f,-4.31,1.84,4.38,3.32,ash);door(f,-4.31,2.62,2.78,umber,.317);plinth(f,-4.31,4.63,1.41)
 },
 302214195({skin,brick,f,P,face,plaque,door,pitch,plinth,ridge,light}){
   skin(brick);pitch(f,10.53,2.81)
   face(3,5,2,3.59,2.35,1.97,2.16);face(4,2,2,3.59,1.45,1.96,2.04)
   for(const s of sides)for(const x of [3.94,7.21])for(const y of [2.1,5.76])light(f,s*x,y,2.06,2.16,2,lime)
   P(0,.15,3.76,4.53,7.51,.49,cream);ridge(f,0,.51,5.02,7.32,1.14,cream)
   light(f,0,5.54,2.7,2.35,3,ash,.441);door(f,0,3.02,2.76,iron,.3,.415)
   plinth(f,0,5.24,1.59)
   P(0,.96,3.4,5.62,.61,2.24,lime);plaque('外国留学生工作处',0,2.104,3.39,4.42,.418)
 },
 // The stepped south elevation of Ye Yaozhen is separate from the shop.
 1423491899({skin,edges:E,f,P,h,H,light,top,plaque,pipe,door,sill,face}){
   skin(0xd1b7a1)
   const t=35.6/9
   run(9,35.6,(x,j)=>{
     floors(4,H,(y,k)=>{
       if(j===5&&k<2)return
       light(f,x,y+2.34,2.16,1.94,3,0x998778)
       P(x,.131,y+3.42,2.46,.16,.43,cream)
     })
     if(j<5)P(x-t*.49,.28,7.94,.39,15.84,.68,0xba9d88)
   })
   top(f,10.91,-7.64,13.62,15.52,3.71,0xdcc4ab)
   for(const x of [7.91,11.87,15.82])light(f,x,17.24,2.12,1.74,2,ash,.16)
   plaque('叶 耀 珍 楼',12.23,.19,19.14,6.61,.993)
   for(const i of [3,5,6,2])face(i,i===2?2:3,4,H,1.94,2.07,2.24)
   for(const x of [-13.91,-6.13,3.82,11.73])pipe(f,x+1.61,0xa48b75)
   P(3.96,.49,4.63,6.26,7.34,1.18,0xab9382)
   for(const y of [2.48,6.32])light(f,3.96,y,5.78,2.61,5,ash,1.134)
   door(E[1],0,4.14,3.12)
   sill(f,15.84,cream,.61,.24)
 },
 1423491897({skin,f,P,face,light,blades,edges:E,plaque,door,top,pipe}){
   skin(0xe2ded0)
   for(const e of [f,E[1]]){
     for(const s of sides){
       for(let j=0;j<5;j++)for(const y of [2.63,6.29])light(e,s*(4.08+2.51*j),y,1.87,.81,2,ash)
       pipe(e,s*15.64)
     }
   }
   for(const i of [2,4])for(const x of [-3.45,3.45])blades(E[i],x,5.22,4.13,2.39,.067,greyBlue)
   P(0,.18,3.74,6.07,7.49,.48,0x548283)
   P(0,1.26,3.23,7.74,.37,2.98,cream);door(f,0,4.02,2.87,iron,.104,.46)
   plaque('本部浴室',0,.449,4.93,3.85,.83,'#ffffff')
   top(f,-7.1,-7.18,8.15,5.36,2.12)
 },
 1423491898({skin,edges:E,f,P,face,sash,door,plaque,sill}){
   skin(0xe8dec8);face(2,4,2,3.45,2.41,1.89,2.06);face(5,4,2,3.45,2.69,1.97,2.07);face(6,6,2,3.45,2.62,2,2.15)
   for(let j=0;j<7;j++){
     const u=(j-3)*2.92
     P(u-1.41,.17,3.55,.24,7.09,.57,red)
     for(const y of [1.51,5.42])if(u||y>4)sash(f,u,.118,y,2.57,2.44,3)
   }
   door(f,0,2.64,2.88);P(0,.74,3.28,21.84,.58,1.71,0x774232)
   plaque('学生活动中心',0,1.62,3.27,5.11,.476,'#fff4df');sill(f,7.1,ash,.91,.17)
 },
 // Lower buildings. Keep anonymous volumes anonymous. Roofs follow the
 // turns and setbacks of each polygon rather than bridging an empty court.
 302897744({skin,edges:E,face,door,blades,pipe}){
   skin(0xd4c3a7)
   for(const i of [1,4,7,9,11,14,16])face(i,[1,7,11,16].includes(i)?3:2,2,3.52,1.57,1.92,1.93)
   face(2,3,1,3.5,1.92,1.97,5.31)
   door(E[2],-2,2.33,2.77);blades(E[2],2.43,2.07,3.14,.92,.13,ash)
   pipe(E[16],4.83);pipe(E[7],-3.84)
 },
 302897749({skin,f,P,pitch,face,light,door,pipe}){
   skin(0xbaa68a);pitch(f,9.99,1.76)
   face(3,7,2,3.52,1.64,1.91,2.09)
   for(const i of [2,4])face(i,2,2,3.52,1.22,1.78,2.2)
   for(let j=0;j<6;j++){
     for(const y of [2.13,5.66])if(j!==4||y>4)light(f,-10.21+j*4.12,y,2.11,1.86,2,cream)
   }
   door(f,6.27,2.53,2.63);pipe(f,11.86)
   P(6.27,.73,2.89,3.77,.24,1.76,umber)
 },
 302897769({skin,edges:E,blades,face,door,P,roof,f,h}){
   skin(0xb9b5a6)
   for(const i of [2,3,6])face(i,7,1,5.1,2.27,.94,4.01)
   for(const x of [-10.6,0,10.6]){
     blades(f,x,2.33,5.92,4.54,.152,0x777d75)
     P(x,.58,4.89,7.3,.19,1.42,iron)
   }
   for(const d of [-5.33,-15,-24.49])roof(f,1.42,d,h,27.08,9.98,1.1)
 },
 302897784({skin,f,P,edges:E,face,light,door,blades,top}){
   skin(0xb4a58c);face(3,3,2,3.46,2.11,1.71,2.16);face(7,2,2,3.46,2.32,1.82,2.05)
   run(7,28.71,(u,j)=>{
     light(f,u,5.68,2.34,1.24,2)
     if(j===1||j===6)door(f,u,2.72,2.86)
     else blades(f,u,2.49,2.26,.99,.129,ash)
   })
   P(0,.37,3.21,29.86,.24,1.07,ash);top(f,0,-4.44,5,4.23,1.15)
 },
 302897786({skin,f,P,h,edges:E,blades,door,face,pipe}){
   skin(0xb2afa7);face(2,5,1,4,2.22,1.16,2.36)
   face(4,3,1,4,2.71,1.41,2.34);face(6,4,1,4,2.4,.91,2.52)
   for(let j=-3;j<=3;j++){
     if(j===2)door(f,12,3.72,3.35)
     else blades(f,j*6,3.22,3.9,1.13,.18,0x79746b)
     pipe(f,j*6-2.66)
   }
   P(0,.37,h,43.74,.185,1.25,iron)
 },
 302928374({skin,edges:E,face,H,sill,light,door,blades,top}){
   skin(0xd0c5af)
   for(const i of [1,2,3,4,6,7,8,9,10,11,16])face(i,Math.floor(E[i].w/3.7),4,H,2.61,2.28,2.08,3)
   for(const i of [12,14]){
     const e=E[i]
     run(i===12?11:9,e.w-1.31,(u,j)=>{
       for(let k=0;k<4;k++)if(!k&&j===3)door(e,u,2.94,3.22)
       else light(e,u,H*k+2.11,2.76,2.11,3,ash)
     })
     for(const y of [4,8,12])sill(e,y,0x8d7667,.66,.29)
   }
   for(const i of [4,8])top(E[i],0,-4.07,10.91,5.92,2.76,ash)
 },
 302928376({skin,brick,P,f,face,sash,plaque,plinth,door,portal,pipe,top}){
   skin(brick);face(4,16,4,3.52,2.68,2.03,2.13,3);face(1,4,4,3.52,2.42,2.03,2.1)
   face(3,3,4,3.52,2.51,2.14,2.16)
   for(const s of sides)for(let j=0;j<6;j++){
     const u=s*(7.54+4.19*j)
     P(u,.094,7.09,3.63,13.94,.26,cream)
     for(let k=0;k<4;k++)sash(f,u,.26,2.07+3.52*k,3.56,2.19,3)
     if(j%3===1)pipe(f,u+s*1.92)
   }
   P(0,.09,7.13,9.67,14.28,.37,iron)
   for(let k=1;k<4;k++)sash(f,0,.35,1.81+3.52*k,9.25,3.25,6)
   portal(f,0,2.51,10.27,3.33,ash);plinth(f,0,10.78,2.07)
   door(f,0,6.16,2.75,greyBlue,.29,.39)
   P(0,2.57,3.57,10.42,.69,.36,iron)
   plaque('元·创中心',0,2.77,3.58,4,.58,'#fbf7ec')
   top(f,0,-7,9.68,8.32,1.29,red)
 },
 302928387({skin,edges:E,f,P,face,door,pipe,blades}){
   skin(0xcbbfa8);face(3,4,1,4,2.2,1.34,2.38);face(5,3,1,4,1.74,1.22,2.37)
   for(const u of [-9.62,-4.88,.08,5.03])blades(f,u,2.58,3.6,1.36,.11,ash)
   door(f,10,3.03,3.12);pipe(E[6],5.91)
   P(9.67,.58,3.41,5.32,.24,1.38,greyBlue)
 },
 // East courtyard and Renzhong residences. No copy of the facade of #8.
 52519858({skin,grey,f,P,h,H,face,light,pitch,door,plinth,pipe,plaque,ridge,edges:E}){
   skin(grey);pitch(f,16.39,5.73)
   face(1,24,3,H,1.69,2.03,2.14,2,lime)
   for(const i of [2,4])face(i,3,3,H,1.28,2.21,2.06)
   for(const s of sides){
     for(let j=0;j<11;j++){
       const u=s*(4.19+3.08*j)
       for(const y of [2.13,5.76,9.31])light(f,u,y,1.64,2.06,2,lime)
       if(j%4===2)pipe(f,u+1.41*s)
     }
     P(2.32*s,.136,5.42,.49,10.8,.58,cream)
   }
   P(0,.133,5.41,4.21,h,.43,ash)
   for(const y of [5.58,9.27])light(f,0,y,2.68,2.34,3,lime,.391)
   ridge(f,0,.38,5.47,h,1.22,cream)
   plinth(f,0,5.01,1.51,3);door(f,0,2.96,2.74,umber,.444,.39)
   P(0,.94,3.42,5.77,.56,2.13,lime);plaque('1',0,2.035,3.42,.4,.433)
 },
 52519932({skin,grey,f,P,h,H,face,pitch,pipe,plaque,plinth,light,roof,door,sill}){
   skin(grey);pitch(f,18.51,6.51)
   face(1,22,4,H,1.88,2.01,2.07);face(2,3,4,H,1.59,1.99,2.01);face(4,3,4,H,1.59,1.99,2.01)
   for(const s of sides){
     for(let j=0;j<10;j++){
       const u=s*(5.36+3.36*j)
       for(let k=0;k<4;k++){
         light(f,u,2.01+k*H,2.03,1.92,2,lime)
         if(k)P(u,.113,.297+H*k,2.17,.958,.26,cream)
       }
       if(j%4===0)pipe(f,u-1.52*s)
     }
     for(const u of [9.5,23.12]){
       P(u*s,-3.66,h+1.15,2.69,2.1,1.87,0x813e33)
       light(f,u*s,h+1.42,1.69,1.11,2,lime,-2.657)
       roof(f,u*s,-3.66,h+2.17,3.01,2.32,.75)
     }
   }
   P(0,.27,6.92,6.81,h,.67,0x998e7e)
   for(let k=1;k<4;k++)for(const u of [-1.76,0,1.76])light(f,u,2.04+k*H,1.19,2.36,1,lime,.667)
   plinth(f,0,7.1,1.96,2);door(f,0,3.89,2.76,umber,.3,.65)
   P(0,1.22,3.25,7.41,.51,2.82,lime);plaque('6',0,2.669,3.27,.48,.432)
   sill(f,h,ash,.78,.26)
 },
 301674308({skin,grey,f,P,H,h,edges:E,face,light,plinth,plaque,ridge,door,sill,roof}){
   skin(grey)
   for(const i of [1,3,7,9]){face(i,7,4,H,2.09,1.91,2.03,2,lime);sill(E[i],h,cream,.62)}
   face(11,6,4,H,2.08,2.02,2.09);face(2,3,4,H,1.31,1.99,2.07);face(8,3,4,H,1.31,1.99,2.07)
   roof(f,0,-9.62,h,71.92,16.33,3.04,5.41)
   roof(f,0,-9.51,h,22.16,20.1,3.61,3.53)
   for(const s of sides){
     for(const u of [4.49,7.92])for(let k=0;k<4;k++)light(f,u*s,2.12+k*H,2.31,1.98,3,lime)
     P(s*2.64,.221,7.16,.54,14.38,.65,lime)
   }
   ridge(f,0,.29,6.35,h,1.43,cream)
   for(let i=1;i<4;i++)light(f,0,1.94+i*H,3.44,2.14,3,lime)
   door(f,0,3.52,2.88,umber,.296);plinth(f,0,5.86,1.99)
   P(0,1.1,3.46,6.29,.63,2.72,cream);plaque('11',0,2.489,3.46,.61,.49)
 },
 301674309({skin,grey,f,P,face,light,door,plinth,roof,h,plaque,pipe}){
   skin(grey)
   for(const i of [1,3,7,9])face(i,5,3,3.58,1.85,2,2.17,2,cream)
   face(11,11,3,3.58,1.99,2.04,2.19)
   for(const i of [2,8])face(i,2,3,3.58,1.43,1.87,2.14)
   roof(f,0,-7.33,h,70.78,12.89,2.64,4)
   roof(f,0,-7.33,h,36.23,15.67,3.24,2.91)
   run(11,34.49,(x,j)=>{
     if(j===2||j===8)pipe(f,x-1.47)
     for(let k=0;k<3;k++)if(k||j!==5)light(f,x,2.05+3.58*k,j===5?2.32:1.74,2.12,2,lime)
   })
   door(f,0,2.93,2.69,iron,.31);plinth(f,0,4.56,1.83)
   P(0,.942,3.19,5.24,.49,2.16,ash);plaque('10',0,2.046,3.21,.64,.411)
 },
 301674312({skin,f,P,face,H,edges:E,light,sash,door,plaque,pipe,top,plinth}){
   skin(0xc6926b)
   face(1,12,4,H,1.87,1.97,2);face(2,6,4,H,2.14,2.03,2.06)
   face(3,3,4,H,1.94,2.06,2.08);face(4,4,4,H,2.08,1.93,1.99);face(10,2,4,H,1.34,1.81,2.19)
   for(let j=-2;j<=2;j++)for(let k=0;k<4;k++){
     if(j===0&&!k)continue
     P(j*3.61,.127,1.79+H*k,3.07,3.31,.276,cream)
     sash(f,j*3.61,.284,2.08+H*k,2.76,1.98,3)
   }
   pipe(f,9.54);plinth(f,0,4.45,1.32);door(f,0,3.18,2.67,iron,.3)
   P(0,.87,3.22,5.31,.41,2.04,lime);plaque('4',0,1.919,3.21,.44,.364)
   top(E[2],2.33,-5.06,5.35,6.19,1.95,cream)
 },
 301674303({skin,f,P,H,edges:E,face,light,portal,door,plinth,sill,plaque,top}){
   skin(0xe1ded4)
   for(const [i,m] of [[2,8],[3,7],[5,2],[6,4],[7,2],[11,2],[12,3],[14,5],[15,5],[16,4]])face(i,m,3,H,2.54,1.92,2.24,3)
   for(const e of [f,E[1]]){
     const offset=e===f?-3:1.12
     run(e===f?9:7,e.w-1.21,(u,j,t)=>{
       for(let k=0;k<3;k++)if(k||Math.abs(u-offset)>4)light(e,u,H*k+2.14,t-.97,2.07,3,lime)
     })
     for(const y of [4,8,11.86])sill(e,y,0x588084,.53,.2)
     door(e,offset,5.34,3.15,greyBlue,.3);plinth(e,offset,7.52,2.31)
   }
   portal(f,-3,3.14,10.68,3.82,lime)
   P(-3,3.11,3.82,10.87,.94,.54,0x216862);plaque('复旦大学校医院',-3,3.412,3.85,6.23,.7,'#ffffff')
   top(E[6],1.51,-3.21,7.24,5.78,2.55)
 },
 301674310({skin,edges:E,f,P,face,H,plaque,door,plinth,light,column,sash,top}){
   skin(0xcfb89b)
   for(const [i,m] of [[1,3],[3,9],[4,9],[5,3],[7,3]])face(i,m,7,H,2.38,1.89,2.04,2,cream)
   run(9,33.92,(x,j,t)=>{
     if(j===4||j===5)return
     for(let k=0;k<7;k++)light(f,x,2.02+k*H,2.33,1.93,2,cream)
     if(j===0||j===8)P(x,.1,12,t,24.1,.152,0xb09679)
   })
   for(let k=1;k<7;k++)sash(f,1.89,.18,1.72+k*H,7.23,3.18,5)
   for(const u of [-1.92,5.71])P(u,.197,12.08,.58,24.16,.68,cream)
   P(1.89,2.01,3.58,10.61,.7,4.28,0x745543)
   for(const u of [-2.66,6.44])column(f,u,3.74,.244,3.39,cream,true)
   door(f,1.89,5.23,2.83,brass,.313);plinth(f,1.89,8.16,3.34)
   plaque('卿 云 楼',1.89,4.181,3.56,3.4,.58,'#ffdf99')
   top(f,.65,-10,10.21,7.14,2.73,cream)
 },
 301674315({skin,brick,edges:E,f,P,w,face,light,door,sash,plaque,sill}){
   skin(brick)
   for(const [i,m] of [[1,2],[4,8],[6,2],[7,3],[9,4],[10,3],[13,2]])face(i,m,3,3.67,2.66,1.94,2.22)
   for(let j=0;j<8;j++){
     const u=(j-3.5)*4.02
     for(const y of [5.85,9.56])light(f,u,y,3.11,2.22,3,cream)
     if(j%3===1)door(f,u,3.12,2.85)
     else sash(f,u,.19,1.63,3.74,2.56,3)
     P(u,.91,3.09,3.99,.29,2.09,0x496058)
   }
   P(0,.17,3.71,32.87,.93,.56,0xf1e6cc);plaque('学生服务站',0,.474,3.69,5.88,.718)
   sill(f,7.42,cream,.48,.24)
 },
 301674318({skin,edges:E,face,f,P,H,sill,door,plinth,light,column,word,top}){
   skin(0xd7c7b4)
   face(1,20,4,H,2.87,2.2,2.24,3);face(5,4,4,H,2.25,2.04,2.11)
   for(const i of [2,6])face(i,2,4,H,1.65,2.31,2.29)
   run(16,57.21,(u,j,t)=>{
     for(let k=0;k<4;k++)if(k||Math.abs(u+5.36)>5)light(f,u,H*k+2.12,t-.33,2.39,3,ash)
   })
   for(let i=1;i<=4;i++)sill(f,H*i,cream,.74,.21)
   for(const u of [-11,-7.23,-3.49,.28])column(f,u,1.93,.217,3.79,ash)
   door(f,-5.36,6.38,3.16,iron,.31);plinth(f,-5.36,10.82,1.62)
   P(-5.36,1.21,3.98,13.11,.88,2.79,0x755343)
   word(f,'复旦正大发展中心',-5.36,2.63,3.98,8.09,.69,'#ecd2a4')
   top(f,18,-6.2,8.3,6.41,2.04)
 }
}


// The paths below are local approaches, not new GIS street centrelines.
// End the pavement at the first crossing or the specified courtyard edge.
export function forecourts(api,front,ground,ribbon,features){
 const {add,block}=api
 for(const [id,depth,width,landing] of [
  [52519858,8,3.19,6],[52519932,10,4.73,9],[301674309,9,3.85,6],
  [100234258,13.4,4.48,9],[100234317,17.1,5.33,9.8],[301674303,11,5.63,15.1],
  [301674310,12.7,6.1,14.94],[301674312,9.16,3,6],[301674315,10,6.34,32.8],
  [301674318,4.6,4,19.9],[302207140,9.5,5.7,13.4],[302214171,6.5,3.24,5],
  [302214182,5.96,3.51,6.27],[302214195,6.17,4.48,7.26],[302532394,6.5,3.7,34.3],
  [302897742,9.12,7.76,15.1],[302897745,11,8,23.76],[302897759,5.32,6.17,9.14],
  [302897772,9.6,4.35,8],[302897774,4.8,4.08,27.2],[302897780,7.9,3.28,5.44],
  [302897782,7,3.22,6.91],[302897790,14.13,7.19,25.1],[302897793,11,7.38,30.3],
  [302928371,15.1,5.4,11.92],[302928375,10.59,5.05,9.81],[302928378,9.14,5,10.51],
  [302928379,11,15,32],[302928384,11.28,6.6,12.3],[302928376,21,6.45,17.52],
  [1423491897,8.3,5.59,11.4],[1423491898,5.82,4.62,9.45],[1423491900,6.19,4.81,28],
  [1423491902,6.36,3.73,6.32],[1423500403,8.04,4.33,9.76]
 ]){
   const [i,,,,,,,x=0]=plans[id],r=features.find(b=>b.id===id).parts[0][0]
   const rev=r.slice(1).reduce((sum,[x,z],j)=>sum+r[j][0]*z-r[j][1]*x,0)>0
   const [a,b]=r[i-1],[c,d]=r[i]
   const angle=Math.atan2(b-d,c-a)+(rev?Math.PI:0)
   const e=front((a+c)/2,(b+d)/2,angle)
   const len=Math.min(depth*.74,Math.max(3.26,landing*.32))
   const coords=[[-landing/2,0],[landing/2,0],[landing/2,len],[width/2,len],[width/2,depth],[-width/2,depth],[-width/2,len],[-landing/2,len],[-landing/2,0]]
   ground.face([coords.map(([u,v])=>e.point(x+u,v))],.0327,0xb5afa4)
 }
 // Science Building forecourt. The circular basin and its return paths
 // can be seen in the anniversary photograph, radii are estimates.
 const x=-245.5,z=-23.23
 for(const side of sides){
   const path=[]
   for(let i=0;i<=20;i++){
     const t=Math.PI*i/20
     path.push([x+side*8.72*Math.sin(t),z-8.8*Math.cos(t)])
   }
   ribbon(ground,path,3.51,.034,0xbcb5aa)
 }
 ribbon(ground,[[x,z+8.73],[-245.4,-9.64],[-246.15,2.21],[-252,9.4]],3.08,.034,0xc3bbaf)
 for(const [r,y,height,color] of [[5.7,.107,.193,0x9a968b],[5.3,.232,.19,0xc8bfae],[4.92,.351,.08,0x5e8382],[1.58,.493,.34,ash],[1.07,.87,.41,cream]])add('pier',color,x,y,z,r,height,r)
 for(let j=0;j<40;j++){
   const a=j*Math.PI/20
   add('box',0xd5cdbb,x+5.11*Math.sin(a),.458,z+5.11*Math.cos(a),.793,.22,.51,0,a,0)
   if(!(j%5))add('pier',0x737b6a,x+3.22*Math.sin(a),.466,z+3.22*Math.cos(a),.072,.17,.072)
 }
 block(x,z,9.88,9.88)
 ribbon(ground,[[-350,-18],[-350,-11],[-329,1],[-315,1]],4.1,.034,0xbab4a7)
 ribbon(ground,[[-464,70],[-451,70],[-444,73]],5.9,.034,0xc3bdac)
 ribbon(ground,[[-140,6],[-141,13],[-164,14],[-172,13]],3.68,.034,0xbab5ae)
 ribbon(ground,[[-240.2,-16.4],[-235.3,-13],[-208,-13],[-198,-12]],3.2,.034,0xc3bca9)
 ribbon(ground,[[148,186],[133,186],[132,191]],2.58,.034,0xbab6aa)
}
