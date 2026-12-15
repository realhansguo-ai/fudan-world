// Edge numbers index the snapshot rings. For buildings in studies.js the
// drawing itself sets spacing, finish and detailing (columns 4–6 unused).
// Facade edge, storeys, eaves (metres), bay spacing, finish, detail family,
// roof rise, entrance offset. See README for the limits of the evidence.
export const plans={
 302207139:[2,3,12.36,3.66,'chalk','first',2.94],
 301674314:[2,2,9.84,4.22,'red','library',0],
 302897755:[1,3,11.66,3.28,'grey','jinglai',3.6],
 302897767:[1,3,12.96,3.48,'grey','jiangong',4.06],
 1423491905:[4,3,11.81,3.13,'grey','xiangbo',3.6],
 302897765:[2,2,9.05,3.24,'grey','alumni',3.25],
 302897759:[1,3,11.84,3.15,'grey','ice',0],
 302897776:[2,4,14.8,3.74,'sand','japan',3.44],
 1169365211:[9,4,16.7,3.25,'slate','gallery',0],
 1169365212:[11,5,20.1,3.68,'slate','archive',0],
 301674317:[23,4,19.24,4.64,'chalk','dining',0],
 301674303:[9,3,12.22,3.35,'chalk','clinic',0,-3],
 301674310:[2,7,24.1,3.42,'sand','hotel',0,1.89],
 301674315:[12,3,11.32,4.31,'red','shop',0],
 301674318:[3,4,15.64,3.49,'sand','terrace',0,-5],
 302532394:[2,1,4.05,3.51,'tan','post',0,-4],
 302532395:[2,1,4.03,3.28,'tan','low',0],
 1423491900:[2,1,4.26,3.09,'chalk','low',0],
 1423491897:[3,2,7.48,3.22,'tan','bath',0],
 1423491898:[1,2,7.13,3.86,'chalk','shed',0],
 1423491899:[4,4,16.16,3.64,'red','lintel',0],
 52519858:[3,3,10.82,3.21,'grey','dorm1',3.52],
 52519932:[3,4,13.89,3.09,'grey','dorm6',3.88],
 301674308:[5,4,14.11,3.04,'grey','dorm11',3.61],
 301674309:[5,3,10.95,3.11,'grey','dorm10',3.24],
 301674312:[7,4,13.56,3.2,'tan','dorm4',0],
 100234258:[2,4,15.21,3.56,'peach','fins',0],
 100234317:[4,5,19.75,3.7,'slate','tower',0],
 302207140:[1,6,21.8,3.61,'chalk','ribbon',0,5.5],
 302897740:[9,5,18.45,3.41,'tan','lab',0],
 302897742:[1,2,8.61,3.28,'peach','tower',0],
 302897745:[2,4,16.41,4.18,'sand','lab',0,-21],
 302897772:[1,5,18.61,3.54,'red','ribbon',0,-7.59],
 302897780:[1,4,14.7,3.13,'chalk','fins',0,10.67],
 302897782:[2,4,15.07,3.26,'tan','lab',0,-3.58],
 302897790:[20,6,22.9,3.95,'peach','tower',0,3.1],
 302897793:[2,2,8.35,3.66,'sand','fins',0,-8.86],
 302928371:[2,5,19.66,3.43,'slate','ribbon',0,-8],
 302928375:[2,5,19.75,3.27,'red','tower',0,-8.9],
 302928378:[2,5,20.96,3.38,'tan','lintel',0],
 302928379:[1,6,24.68,3.35,'chalk','fins',0],
 302928384:[5,5,19.02,3.62,'sand','lab',0,1.4],
 1423491902:[5,3,12.39,3.21,'tan','lab',0,9.83],
 1423500403:[1,2,8.76,3.36,'grey','lintel',2.54],
 // Unnamed buildings retain their map IDs. No fictional signs or addresses.
 302214171:[3,2,7.23,3.25,'grey','low',1.92,-4.31],
 302214182:[1,2,7.08,3.22,'grey','low',2.06],
 302214195:[1,2,7.22,3.23,'grey','low',2.1],
 302897744:[2,2,7.8,3.36,'chalk','low',0],
 302897749:[1,2,7.5,3.31,'grey','low',2.19],
 302897769:[1,1,5.14,3.87,'tan','shed',1.1],
 302897774:[5,2,7.11,3.22,'sand','low',0],
 302897784:[1,2,7.12,3.78,'tan','shed',0],
 302897786:[8,2,7.89,3.41,'chalk','shed',0],
 302928374:[12,4,15.14,3.63,'tan','lab',0],
 302928376:[2,4,14.3,3.19,'sand','low',0],
 302928387:[1,2,7.2,3.87,'chalk','shed',0]
}
const finishes={chalk:0xebe7da,peach:0xdab8a3,slate:0x525f65,sand:0xd9cbb4,tan:0xc2b6a0}
const white=0xeee9dc,cap=0xbeb9ad,iron=0x465054,dark=0x333a40
export function buildBlock({id,polygon,edges,front,shell,roof,sash,word,windowBay,brick,grey,steps,name,api}){
 const [edge,n,h,bay,finish,kind,rise,offset=0]=plans[id]
 const f=edges[edge],H=h/n,P=f.piece
 const rug=kind==='gallery'||kind==='archive',dorm=kind.startsWith('dorm')
 const hall=['jinglai','jiangong','xiangbo','alumni','ice'].includes(kind)
 const band=rug||['ribbon','shop','hotel'].includes(kind)
 const stone=hall||dorm||finish==='grey',door=kind==='library'?f.w/2:offset
 const material=finish==='red'?brick:stone?grey:finishes[finish]
 shell(h,material,(face,i,w,B)=>{
   if(w<1.15)return
   const frontSide=i===edge,side=w<7,mainDoor=frontSide&&name
   const split=kind==='library'&&(i===2||i===3)
   const span=side?bay*1.25:bay
   const count=Math.max(1,Math.round((w-.5)/span)),pitch=(w-.42)/count
   const trim=stone?white:finish==='slate'?0x8c9a99:0xd8d3c6
   if(w>3)B(0,.1,h-.09,w+.29,.18,.45,rug?iron:trim)
   if(w<2.1||side&&kind==='shed')return
   for(let j=0;j<count;j++){
     const u=(j+.5-count/2)*pitch
     const jamb=mainDoor&&Math.abs(u-door)<(kind==='first'?4.1:2.35)
     if(split&&Math.abs(u+(i===2?-1:1)*w/2)<5.7)continue
     const spine=frontSide&&kind==='tower'&&Math.abs(u-offset)<3.5
     for(let k=0;k<n;k++){
       if(k===0&&jamb)continue
       const vent=kind==='bath'||kind==='shed'
       const width=pitch*(vent?.46:band?.91:kind==='first'?.51:hall?.48:spine?.89:dorm?.59:.67)
       const height=H*(vent?.25:rug||spine?.74:hall?.59:kind==='library'?.68:.53)
       const y=H*(k+(vent?.72:.55))
       const d=spine?.36:.045
       if(stone||kind==='first'||spine){
         B(u,d,y,width+.21,height+.22,.12,spine?iron:trim)
       }
       sash(face,u,d+.074,y,width,height,width>2?3:2)
       if(stone||frontSide||hall||kind==='first')B(u,d+.135,y-height/2-.095,width+.32,.13,.36,trim)
       if(hall)B(u,.105,y+height/2+.124,width+.31,.24,.24,white)
       if((rug||dorm&&kind!=='dorm1')&&k>0)B(u,.08,H*k,width+.15,H*.33,.16,rug?iron:white)
       if((kind==='lab'||kind==='hotel')&&j%3===1&&k>0){
         B(u+.24,.34,y-height/2-.43,.91,.57,.5,0xbec2bf)
         for(let l=-1;l<=1;l++)B(u+.18,.601,y-height/2-.43+l*.11,.6,.04,.036,iron)
       }
     }
     if((kind==='fins'||kind==='first'||rug||kind==='library'||kind==='clinic')&&w>9&&j&&!jamb)
       B(u-pitch/2,.185,h*.5,.26,h-.22,.42,kind==='library'?0x9c4936:trim)
   }
   for(let k=1;k<n;k++)if(band||hall||kind==='lintel'||kind==='first')
     B(0,.15,k*H,w+.1,.17,.38,rug?dark:trim)
   if(w>11&&stone)for(const s of [-1,1])B(s*(w/2-.22),.125,h/2,.16,h-.19,.21,iron)
   if(kind==='lab'&&w>25){
     for(let j=0;j<Math.floor(w/17);j++){
       const u=(j+.5)*w/Math.floor(w/17)-w/2
       B(u,-2,h+.56,2.7,1.11,1.87,0x858c8b)
       for(let k=-1;k<=1;k++)B(u,-2,h+1.25+k*.07,2.94,.034,2.09,iron)
     }
   }
 },rug?0x88924e:0x9c9b92)
 // Fit ridges to the building's own oriented footprint, not a world-axis box.
 if(rise){
   const [cx,cz]=f.point(0,0),c=Math.cos(f.angle),s=Math.sin(f.angle)
   const u=polygon[0].map(([x,z])=>(x-cx)*c-(z-cz)*s)
   const d=polygon[0].map(([x,z])=>(x-cx)*s+(z-cz)*c)
   const depth=-Math.min(...d),w=Math.max(...u)-Math.min(...u)
   const mid=(Math.max(...u)+Math.min(...u))/2
   if(kind==='first'){
     roof(f,0,-7,h,f.w+1.3,15.3,rise,4)
     for(const i of [5,9]){
       const side=edges[i]
       roof(side,0,-4.97,h,side.w+1,11.08,2.42,3)
     }
   }else{
     const hip=Math.min(w*.35,depth*.38,6.2)
     roof(f,mid,-depth/2,h,w+1.16,depth+1.22,rise,hip)
     if(kind==='japan'){
       for(let j=1;j<=2;j++)roof(f,mid,-depth/2,h+j*1.32,w+1-j*7,depth+1-j*5.5,rise-j*.61,4)
     }
     if(hall){
       for(const sign of [-1,1])for(let k=-1;k<=1;k++)
         P(mid,sign*(depth/2+.6+k*.14)-depth/2,h+k*.11,w+1.51,.132,.18,iron)
       if(kind==='jiangong'||kind==='jinglai')for(const sign of [-1,1]){
         const x=sign*w*.31
         P(x,-3.66,h+1.1,2.21,2.1,1.83,white)
         sash(f,x,-2.73,h+1.36,1.6,1.1,2)
         roof(f,x,-3.66,h+2.12,2.66,2.5,.68)
       }
     }
   }
 }else if(rug){
   for(const e of edges.slice(1))e.piece(0,0,h+.26,e.w+.05,.54,.24,0xb1b4aa)
 }else if(h>10&&f.w>10){
   P(0,-4,h+.83,5.87,1.66,4.2,0xb2afa5)
   P(0,-4,h+1.71,6.14,.16,4.45,cap)
   for(let i=-2;i<=2;i++)P(i*.8,-1.86,h+.72,.51,.65,.1,iron)
 }
 if(!name)return
 const x=door
 if(kind==='library'){
   // The entrance straddles two nearly collinear OSM edges.
   P(x,.17,4.77,10.88,9.54,.41,0x913e2d)
   for(let i=-1;i<=1;i++){
     windowBay(f,x+i*3.35,.4,6.73,2.88,3.55,iron,3,[.68])
     P(x+i*3.35,.55,4.12,3.14,1.36,.28,white)
     windowBay(f,x+i*3.35,.38,1.98,2.84,2.81,iron,3,[.76],false)
   }
   for(const s of [-1,1]){
     P(x+s*1.68,.58,4.91,.53,9.03,.53,0xaf5540)
     P(x+s*1.68,.92,3.47,.146,.44,.21,0xb0a996)
   }
   for(let j=-1;j<=1;j++){
     for(const sign of [-1,1]){
       P(x+j*3.35+sign*.073,.575,1.65,.064,2.16,.069,0xb5ad97)
       P(x+j*3.35+sign*.19,.618,1.55,.046,.526,.07,0xe4d6af)
     }
     P(x+j*3.35,.566,2.74,2.76,.092,.098,0xb8ac93)
   }
   P(x,.67,9.05,11.1,.25,1.37,cap)
   P(x,1.16,.27,14,.54,2.34,cap)
   steps(f,x,2.32,14,4,.36,.135)
   P(x,.57,9.59,11.05,.71,.32,0x944536)
   word(f,'图 书 馆',x,.752,9.56,3.88,.62,'#f4d295')
   return
 }
 const entrance=kind==='first'?8.3:hall?5.4:dorm?3.45:Math.min(5.9,f.w*.8)
 const lobby=kind==='first'||hall||kind==='clinic'
 const deep=kind==='first'?3.2:hall?2.37:dorm?1.3:1.84
 const y=Math.min(3.37,H-.32)
 P(x,deep/2,.12,entrance+.85,.24,deep,cap)
 steps(f,x,deep,entrance+.85,2,.35,.12)
 P(x,deep/2,y,entrance+.75,.49,deep+.32,kind==='clinic'?0x387476:trimColour())
 windowBay(f,x,.17,(y+.16)/2,Math.min(entrance-.56,4.15),y-.33,iron,dorm?3:4,[.77],false)
 for(const sign of [-1,1]){
   P(x+sign*.085,.368,1.47,.068,2.48,.085,0xbdb6a6)
   P(x+sign*.19,.45,1.34,.039,.57,.06,0xe0cab2)
 }
 P(x,.379,y-.71,Math.min(entrance-.56,4.15),.091,.098,0xbeb7a9)
 if(lobby)for(const s of [-1,1]){
   const [a,b]=f.point(x+s*entrance*.34,deep-.4)
   const r=kind==='first'?.45:.24
   api.pole(white,a,y/2,b,r,y)
   api.block(a,b,2*r,2*r)
   P(x+s*entrance*.34,deep-.4,.31,.89,.62,.89,cap)
 }
 if(hall||kind==='japan')roof(f,x,-.19,y+.24,entrance+1.23,deep*2+.6,1.16,1.03)
 if(dorm){
   P(x+1.53,.41,1.84,.58,.78,.16,0x214b75)
   word(f,name.replace('#',''),x+1.53,.51,1.84,.43,.54,'#ffffff')
 }else{
   const label=name.replace('博物馆（','').split('（')[0].split('）')[0].split(' ')[0]
   if(label.length<11)word(f,label,x,deep+.18,y,Math.min(entrance-.25,label.length*.59),.42,kind==='clinic'?'#ffffff':'#543b2a')
 }
 function trimColour(){return stone?white:0xd8d5ca}
}
