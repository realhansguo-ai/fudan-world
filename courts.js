import * as T from './vendor/three.module.min.js'
import {arcadeRing} from './layout.js'
import {anchors} from './avenues.js'
import {roofPanel} from './air.js'
import {settings} from './settings.js'

// Fixed architectural features. Build the silhouettes in stone/bronze,
// using the recorded site points and the documented pedestal heights.
export function courts(scene,api,front,Surface,ground,ribbon){
 const {pole,add,block,box,sign}=api,stone=new Surface()
 const ink=0x656960,sand=0xc5babc,bronze=0x58564a,ivory=0xdedcd2
 function letters(f,title,u,d,h,w,size,c){
   const [x,z]=f.point(u,d)
   sign(title,x,h,z,w,size,c,'STKaiti,serif').rotation.y=f.angle
 }
 function carve(f,rings,color,n=20){
   // y, horizontal radii, local offsets, fold amplitude
   function point([y,w,r,u=0,d=0,fold=0],i){
     const a=i*2*Math.PI/n,k=1+fold*Math.sin(7*a)
     const [x,z]=f.point(u+w*k*Math.sin(a),d+r*k*Math.cos(a))
     return [x,y,z]
   }
   for(let j=1;j<rings.length;j++)for(let i=0;i<n;i++){
     const a=point(rings[j-1],i),b=point(rings[j-1],i+1)
     const c=point(rings[j],i+1),d=point(rings[j],i)
     stone.triangle(a,b,d,color);stone.triangle(b,c,d,color)
   }
 }
 function oval(f,u,d,y,w,h,l,c){
   const [x,z]=f.point(u,d)
   add('sphere',c,x,y,z,w,h,l,0,f.angle)
 }
 function head(f,y,s,c){
   const rings=[[0,.26,.26,0,0],[.14,.33,.34,0,.072],[.36,.412,.407,0,.033],[.71,.416,.429,0,-.025],[.893,.32,.366,0,-.075],[.995,.14,.24,0,-.073],[1.018,.001,.001,0,-.07]]
   carve(f,rings.map(([v,w,r,u,d])=>[y+s*v,s*w,s*r,u,d*s]),c)
   oval(f,0,.441*s,y+.402*s,.079*s,.119*s,.092*s,c)
   for(const t of [-1,1]){
     oval(f,.41*s*t,0,y+.392*s,.066*s,.099*s,.064*s,c)
     oval(f,.147*s*t,.406*s,y+.55*s,.131*s,.048*s,.043*s,c)
   }
   f.piece(0,.416*s,y+.212*s,.204*s,.021*s,.032*s,c)
 }
 const f=front(...anchors.chair,.035)
 block(...anchors.chair,6.6,5.76)
 if(!settings.hqModels){
 for(const [w,d,y,h,c] of [[7.21,6.39,.11,.22,ink],[6.35,5.58,.34,.24,sand],[5.74,4.98,.586,.26,ivory],
 [4.26,3.98,2.72,4.11,0xa59185],[4.61,4.24,4.84,.2,0xc0a994],[4.96,4.51,5.05,.22,0xb5a08f]]){
   f.piece(0,0,y,w,h,d,c)
 }
 for(let j=0;j<6;j++)f.piece(0,0,.88+j*.67,4.277,.031,3.998,0x928075)
 for(const s of [-1,1]){
   f.piece(s*.55,.15,5.34,.69,.35,1.22,ivory)
   carve(f,[[5.42,.32,.45,.55*s],[6.88,.42,.5,.5*s],[8.1,.51,.58,.45*s]],ivory)
   carve(f,[[8.54,.21,.32,s*.57,-.75],[8.94,.27,.33,s*.99,-.46],[9.56,.31,.396,s*1.03,-.16],[10.34,.31,.361,s*.92],[10.58,.15,.25,s*.85]],ivory)
 }
 carve(f,[[6.43,1.15,.81,.05,-.06,.094],[6.69,1.27,.86,.065,-.05,.08],[8.22,.95,.696,0,0,.04],
 [9.17,.86,.644],[10.12,1.012,.652],[10.54,1.01,.562],[10.82,.57,.485],[10.95,.374,.351],[11.41,.308,.295]],ivory,32)
 for(const s of [-1,1])f.piece(s*.246,.53,10.57,.35,.68,.146,0xd3cfc3,s*-.66)
 for(let j=0;j<6;j++)oval(f,.083,.666,8.65+j*.319,.055,.055,.045,0xb9b7ad)
 head(f,11.14,1.10,ivory)
 }
 // Bronze bust, lawn south of Wangdao Road. The site is approximate.
 const w=front(-311,260.4,Math.PI-.024)
 ribbon(ground,[[-312,247],[-311,260.4],[-323,276]],2.16,.033,0xc2bcae)
 w.piece(0,0,.116,1.73,.235,1.71,ink)
 w.piece(0,0,.885,1.08,1.43,1.022,0x904537)
 w.piece(0,0,1.59,1.19,.121,1.128,0x803a2a)
 w.piece(0,.526,.78,.67,.38,.034,0xc8bca3)
 letters(w,'陈 望 道',0,.536,1.237,.82,.212,'#ffe2ae')
 carve(w,[[1.63,.382,.251],[2.022,.566,.306],[2.16,.488,.279],[2.26,.165,.172],[2.39,.142,.134]],bronze)
 head(w,2.29,.51,bronze)
 block(-311,260.4,1.71,1.72)
 // Circular metal work between the teaching buildings. Keep the front
 // path offset so the sculpture is visible from both colonnades.
 const [x,z]=anchors.fruit
 pole(0x9c9488,x,.158,z,2.98,.316)
 pole(0x686f67,x,.327,z,2.84,.047)
 pole(0xbfbcb4,x,.615,z,.91,.68)
 pole(0x87816e,x,.988,z,1.08,.115)
 add('sphere',0xb98447,x,2.251,z,1.21,1.215,1.21)
 for(let i=0;i<10;i++)add('ring',0xe0b85a,x,2.25,z,1.196,1.196,.24,0,i*Math.PI/10,0)
 sign('硕 果',x,.633,z+.93,.58,.25,'#594835')
 block(x,z,4.86,4.86)
 // Inscribed granite slab at the fork of the two Boxue streets.
 const m=front(-363.76,154,1.526)
 m.piece(0,0,.2,11.4,.39,1.45,0x837a6f)
 const [mx,mz]=m.point(0,0)
 m.piece(0,0,1.234,10.95,1.97,.837,0xb78e82)
 m.piece(0,0,2.23,11.04,.065,.86,0xccad99)
 letters(m,'博学而笃志　切问而近思',0,.426,1.16,9.25,.653,'#ffde82')
 block(mx,mz,1.42,10.98)
 // Courtyard paving and paths to the two shops.
 ground.face([[[-193.2,176],[-127.68,174.56],[-126.99,196.58],[-139,198],[-166,200],[-185,200],[-193.2,176]]],.025,0xbeb7a7)
 ground.face([[[-94,242],[-64,241],[-62,247],[-64,258],[-93,258],[-94,242]]],.035,0xaaa8a4)
 ribbon(ground,[[-96,256],[-89,254],[-85,249],[-77,244],[-57,243]],3.91,.033,0xc7beaa)
 ribbon(ground,[[-79,246],[-79,234]],5.33,.034,0xbeb6a6)
 ribbon(ground,[[-164,184],[-164,196],[-166,213]],3.43,.032,0xc6c1b3)
 ground.face([[[105,-61],[161,-63],[169,-55],[169,-52],[104,-48],[105,-61]]],.035,0xbab6ad)
 // Connect the side doors and theatre entrances to the actual street
 // alignments. Leave a planted strip against the south hall's outer bays.
 const court=front(-611.49,93.785,.22375)
 const paved=(loop,y)=>ground.face([[...loop,loop[0]].map(p=>court.point(...p))],y,0xbab8b1)
 paved([[-9.55,0],[9.55,0],[9.55,7.14],[-9.55,7.14]],.037)
 for(const s of [-1,1]){
   paved([[23.4,-13.55],[32,-13.55],[32,-6.82],[23.4,-6.82]].map(([u,d])=>[s*u,d]),.034)
   paved([[16,-57],[22.6,-57],[25.1,-52],[36.8,-52],[36.8,-40],[24,-40],[21,-32],[16,-32]].map(([u,d])=>[s*u,d]),.033)
   paved([[21,-53],[24,-53],[26,-21],[27.2,-12],[24.36,-12],[23.2,-21]].map(([u,d])=>[u*s,d]),.032)
 }
 // A static, folded flag above the lawn. Coordinates use a 30 × 20 grid.
 const cloth=(u,v,d=0)=>[-235.72+u*.135,17.49-v*.135-.009*u,
    102+.006*u*Math.sin(u*.44+v*.037)+d]
 for(let i=0;i<30;i++)for(let j=0;j<20;j+=2){
   const a=cloth(i,j),b=cloth(i+1,j),c=cloth(i+1,j+2),d=cloth(i,j+2)
   stone.triangle(a,d,c,0xba2327);stone.triangle(c,b,a,0xba2327)
 }
 for(const [u,v,r] of [[5,5,3],[10,2,1],[12,4,1],[12,7,1],[10,9,1]]){
   const a=r===3?-Math.PI/2:Math.atan2(5-v,5-u)
   for(const offset of [-.019,.019]){
     const point=i=>{
       const t=a+Math.PI*i/5,s=r*(i%2?.382:1)
       return cloth(u+s*Math.cos(t),v+s*Math.sin(t),offset)
     }
     for(let i=0;i<10;i++)stone.triangle(cloth(u,v,offset),point(i+1),point(i),0xffdb49)
   }
 }
 stone.build(scene)
}

// North drum of Ye Yaozhen Student Activity Centre. The tiled upper wall
// spans the open colonnade. The shopfront follows the recessed ground ring.
export function studentMarket({scene,Surface,api,shell,front,edges,word,detail,polygon,sash}){
 const [cx,cz]=[-78.3,259.86],a=edges[9].angle
 const band=0x453e40,metal=0x9fa4a0,cream=0xe1d6c9
 const enamel=api.texture(512,512,c=>{
   c.fillStyle='#b1a3a1';c.fillRect(0,0,512,512)
   for(let j=0;j<16;j++)for(let i=0;i<16;i++){
     const v=211+5*Math.sin(12*i+31*j+i*j)
     c.fillStyle='rgb('+v+','+(v-14)+','+(v-17)+')'
     c.fillRect(32*i+.8,32*j+1,30.7,30.4)
     c.fillStyle='#ffffff47';c.fillRect(32*i+1,32*j+1,30,1.1)
   }
 })
 enamel.wrapS=enamel.wrapT=T.RepeatWrapping
 enamel.repeat.set(26,2.5)
 const ceramic=new T.MeshStandardMaterial({map:enamel,bumpMap:enamel,bumpScale:.045,roughness:.58})
 function drum(y,r,h,mat){
   const g=new T.CylinderGeometry(r,r,h,128,1,mat===ceramic)
   const m=new T.Mesh(g,mat===ceramic?mat:new T.MeshStandardMaterial({color:mat,roughness:.64}))
   m.position.set(cx,y,cz);m.receiveShadow=m.castShadow=true;scene.add(m)
 }
 const r=13.59
 drum(7.56,r,7.86,ceramic)
 for(const [y,h,extra,col] of [[3.53,.2,.09,0xaea09b],[3.7,.092,.14,band],[6.48,.18,.047,band],
 [6.36,.044,.11,0x857371],[9.17,.172,.044,band],[9.05,.036,.1,0x723f38],[11.53,.16,.11,0x988185]])
   drum(y,r+extra,h,col)
 const point=(ang,rad)=>[cx+Math.sin(ang)*rad,cz+Math.cos(ang)*rad]
 for(const [name,height,arc,size] of [['叶耀珍',7.87,4.64,.99],['学生活动中心',5.12,8.42,.9]]){
   ;[...name].forEach((ch,i)=>{
     const dir=a+arc*(i/(name.length-1)-.5)/r
     const face=front(...point(dir,r),dir)
     word(face,ch,.03,.047,height-.05,size,size,'#77645e')
     word(face,ch,0,.081,height,size,size,'#392f2c')
   })
 }
 const panes=new Surface()
 const inner=arcadeRing(polygon[0])
 shell(11.5,null,(f,i,w,P)=>{
   if(i<6||i>12){
     detail.wall(polygon[0][i-1],polygon[0][i],-.14,3.52,cream)
     if(i===5||i===13)detail.wall(inner[i===5?5:12],polygon[0][i===5?5:12],0,3.5,cream)
     if(i<=2||i>=16){
       detail.wall(polygon[0][i-1],polygon[0][i],3.42,10.72,0xb8a4a0)
       for(const y of [3.6,7,10.73])P(0,0,y,w+.2,.17,.34,band)
       for(const y of [1.82,5.42,8.84])sash(f,0,.09,y,w-.49,1.88,Math.ceil(w/1.6))
     }
     return
   }
   const [x,z]=inner[i-1],[u,v]=inner[i],len=Math.hypot(x-u,z-v)
   const facet=front((x+u)/2,(z+v)/2,f.angle)
   const B=facet.piece
   // Display refrigerators with actual depth, visible through clear shop glazing.
   B(0,-.79,1.77,len+.36,3.54,.18,0x41484a)
   B(0,-.36,2.93,len+.08,.83,.83,0xb9b9b0)
   B(0,-.33,.114,len+.17,.21,.83,0x787c77)
   if(i!==9){
     for(let j=0;j<5;j++){
       const y=.31+j*.39
       B(0,-.31,y,len-.17,.054,.54,cream)
       B(0,-.037,y+.025,len-.16,.059,.044,0xe4e6dc)
       for(let k=0;k<19;k++){
         const h=.286+.056*Math.sin(j*7+(k>>2))
         const offset=(k-9)*(len-.35)/19
         const color=[0xeee6ca,0xc2452c,0xd9b667,0xf4f7ee,0x668f8b,0x4770a5][(Math.floor(k/4)+j+i)%6]
         B(offset,-.24,y+.032+h*.5,.162,h,.22,color)
         B(offset,-.124,y+h*.41,.152,.041,.019,0xf4ebd6)
       }
     }
   }
   panes.wall([x,z],[u,v],.19,2.68,0xaff1ed)
   if(i===9){
     // Depth behind the doors, ceiling strips, shelves and a central aisle.
     for(const s of [-1,1])for(let j=0;j<4;j++){
       B(s*len*.365,-.52,.52+j*.409,len*.231,.057,.27,0xc4b79e)
       for(let k=0;k<6;k++)B(s*(.27+k*.036)*len,-.48,.677+j*.409,.139,.24,.149,[0xb24e35,0x94b1aa,0xe8b351,0xddddd3][(k+j)%4])
     }
     for(const t of [-1,0,1])B(t*1.45,-.613,2.29,1.07,.047,.055,0xffebc0)
     for(const s of [-1,1])B(s*.435,.125,1.697,.34,.246,.02,0xeddfc6)
   }
   for(let k=-2;k<=2;k++)B(len*k*.25,.056,1.385,.069,2.72,.084,metal)
   for(const y of [.2,2.39,2.67])B(0,.058,y,len,.086,.13,metal)
   B(0,.084,1.31,len,.074,.019,0x8a3832)
   if(i===9){
     B(0,.13,3.028,len+1.24,.805,.26,0xf0bc43)
     word(facet,'本部学生超市',0,.272,3.03,3.79,.58,'#473528')
     for(const s of [-1,1])B(s*.165,.159,1.28,.054,.87,.073,0xeee5ca)
   }
 },0x9e9392)
 const glass=panes.build(scene)
 glass.material.dispose()
 glass.material=new T.MeshPhongMaterial({color:0x95bcc7,transparent:true,opacity:.25,side:T.DoubleSide,shininess:96,depthWrite:false})
 glass.castShadow=false
 for(let j=-4;j<4;j++){
   const ang=a+(j+.5)*Math.PI/8,[x,z]=point(ang,12.66)
   for(const [y,r,h,c] of [[1.752,.48,3.52,cream],[.22,.54,.44,0x605952],[3.39,.567,.17,0xb9a99f]])api.add('pier',c,x,y,z,r,h,r)
   api.block(x,z,.92,.92)
 }
 for(let j=-7;j<=7;j++){
   const [x,z]=point(a+j*.184,11.97)
   api.pole(0xfff3cd,x,3.409,z,.149,.045)
 }
 // The taller lift enclosure and parapet along the western return.
 const lift=front(...point(a+1.13,12.97),a+1.13)
 lift.piece(0,0,6.06,2.21,12.12,2.02,0xc7b4b1)
 lift.piece(0,0,12.17,2.35,.14,2.15,0xcfc3b8)
 api.block(...lift.point(0,0),2.1,1.98)
}

// The point in OSM is in the Third Teaching Building courtyard, not
// inside the enclosing teaching block.
export function familyStore(api,front){
 const [x,z]=anchors.store,a=Math.PI/2+.031,f=front(x,z,a),P=settings.hqModels?()=>{}:f.piece
 // Include the projecting display cases, leaving the covered walkway open.
 api.block(...f.point(0,.16),5.95,10.94)
 P(0,0,1.68,10.54,3.37,5.19,0xf1efe8)
 P(0,0,3.481,10.99,.26,5.78,0x687271)
 roofPanel(x,z,a,10.99,5.78,3.611)
 if(settings.hqModels){
  roofPanel(...f.point(0,3.47),a,10.85,1.79,3.546)
  for(const s of [-1,1])api.block(...f.point(s*5.24,3.9),.13,.13)
  return
 }
 for(const s of [-1,1]){
   P(0,2.7*s,2.948,10.75,.73,.258,0xf7f7ed)
   P(0,2.85*s,3.23,10.78,.164,.064,0x2f965e)
   P(0,2.85*s,2.678,10.78,.111,.065,0x1265a5)
   P(5.28*s,0,1.38,.095,2.58,4.68,0x60757c)
 }
 // East entrance, projecting eaves and north/south end windows.
 P(0,3.47,3.456,10.85,.18,1.79,0xf4f0e3)
 roofPanel(...f.point(0,3.47),a,10.85,1.79,3.546)
 for(const s of [-1,1]){
   P(s*5.24,3.9,1.71,.115,3.42,.12,0x7e8787)
   api.block(...f.point(s*5.24,3.9),.13,.13)
   P(s*5.32,0,1.68,.076,1.77,4.46,0x304c5b)
   for(let j=-2;j<=2;j++)P(s*5.38,j*.91,1.68,.073,1.87,.059,0xadb7b5)
   P(s*5.36,.16,2.99,.13,.66,5.98,0xf8f6ed)
   P(s*5.46,.16,3.23,.058,.17,6,0x2f965e)
   P(s*5.46,.16,2.7,.058,.115,6,0x1265a5)
   P(s*1.17,2.81,1.31,.12,2.55,.31,0xd6daca)
   P(s*.98,2.716,1.62,.24,1.74,.08,0x597977)
 }
 const [u,v]=f.point(0,2.9)
 api.sign('全家 FamilyMart',u,2.935,v,3.61,.36,'#145aa3','sans-serif').rotation.y=a
 P(0,2.62,1.3,10.36,2.51,.064,0x39525b)
 P(0,2.69,1.32,.067,2.55,.072,0xe1e5df)
 // The transom stops above the stock. Keep the posts outside both bays.
 for(const s of [-1,1]){
   const mid=3.13*s
   P(5.09*s,2.81,1.31,.12,2.55,.31,0xd6daca)
   P(mid,2.79,1.56,3.8,.065,.25,0xe1e5df)
   for(let i=-1;i<=1;i++)P(mid+i*.95,2.69,2.084,.057,.983,.072,0xe1e5df)
   P(mid,2.8,.175,3.8,.337,.29,0x7a837c)
   for(let j=0;j<3;j++){
     const y=.38+j*.395
     P(mid,2.8,y,3.8,.073,.29,0xebe2cf)
     for(let k=0;k<17;k++){
       const u=mid+s*(k-8)*.2125
       P(u,2.787,y+(.073+.247)/2,.144,.247,.144,[0x5b928e,0xd1b373,0xa9604d,0xf8ebca][(k+j)%4])
     }
   }
   P(s*.13,2.704,1.12,.036,.56,.104,0xb9c2bc)
   P(mid,2.78,2.214,3.8,.064,.083,0xfff4ce)
 }
}
