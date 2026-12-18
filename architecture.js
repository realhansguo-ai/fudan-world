import {gateInscription} from './gate-inscription.js'
import {athletics} from './fields.js'
import {forecourts} from './studies.js'
import {roof,roofPanel} from './air.js'
import {courts,familyStore} from './courts.js'
import {xigarden} from './garden.js'
import {drape,museum} from './relief.js'
import {streetscape} from './streetscape.js'
import {surveyed} from './survey.js'
import {landmarks,detailedEdges} from './landmarks.js'
import {terrainMaterial,finishMaterial,facadeMaterial} from './landscape.js'
import * as T from './vendor/three.module.min.js'
import {settings} from './settings.js'
import {hqBuildingIds} from './hq-landmarks.js'
import {features,roads,bounds,pond,streets,registerSteps} from './layout.js'

// Guanghua Tower: the twin towers and the five podium parts in gis/world-buildings.csv.
export const guanghuaParts=new Set([301674304,498705155,498705156,498705157,498705158,498705159])
export const isGuanghua=id=>guanghuaParts.has(id)
// Shared vertex buffers for facades, roofs, pavements and ground surfaces.
class Surface{
 constructor(){this.vertices=[];this.colours=[];this.uv=[]}
 triangle(a,b,c,colour,uv=[0,0,0,0,0,0]){
  this.vertices.push(...a,...b,...c)
  const {r,g,b:blue}=new T.Color(colour)
  for(let i=0;i<3;i++)this.colours.push(r,g,blue)
  this.uv.push(...uv)
 }
 face(p,y,col){
  const loops=p.map(r=>r.slice(0,-1).map(([x,z])=>new T.Vector2(x,z)))
  const indices=T.ShapeUtils.triangulateShape(loops[0],loops.slice(1))
  const points=loops.flat().map(q=>[q.x,y,q.y])
  for(const [a,b,c] of indices)this.triangle(points[a],points[c],points[b],col)
 }
 wall(a,b,y,h,col,u=1,v=1){
  const l=[a[0],y,a[1]],r=[b[0],y,b[1]],top=[a[0],h,a[1]],end=[b[0],h,b[1]]
  this.triangle(l,r,top,col,[0,0,u,0,0,v])
  this.triangle(top,r,end,col,[0,v,u,0,u,v])
 }
 build(scene,map=null,shadow=true){
  if(!this.vertices.length)return
  const geo=new T.BufferGeometry()
  for(const [name,items,size] of [['position',this.vertices,3],['color',this.colours,3],['uv',this.uv,2]])
   geo.setAttribute(name,new T.Float32BufferAttribute(items,size))
  geo.computeVertexNormals()
  const options={map,side:T.DoubleSide,vertexColors:true}
  const mesh=new T.Mesh(geo,settings.materials==='fine'?new T.MeshStandardMaterial({...options,roughness:.88,metalness:0}):new T.MeshLambertMaterial(options))
  if(!shadow)terrainMaterial(mesh.material)
  else if(!map)finishMaterial(mesh.material)
  else facadeMaterial(mesh.material)
  mesh.receiveShadow=true;mesh.castShadow=shadow
  scene.add(mesh)
  return mesh
 }
}
class Ground extends Surface{
 triangle(a,b,c,colour){
   drape({triangle:(...args)=>super.triangle(...args)},a,b,c,colour)
 }
}
function grain(c,n,amount){
 const img=c.getImageData(0,0,n,n),p=img.data
 let seed=593
 for(let i=0;i<p.length;i+=4){
  seed=Math.imul(seed,1664525)+1013904223>>>0
  const k=(seed/4294967296-.5)*amount
  p[i]+=k;p[i+1]+=k;p[i+2]+=k
 }
 c.putImageData(img,0,0)
}
function facade(style,texture){
 const tower=style==='tower',brick=style==='brick',old=style==='legacy',glass=style==='glass'
 const map=texture(1024,1024,c=>{
   function paint(color,x,y,w,h){c.fillStyle=color;c.fillRect(x,y,w,h)}
   const base=({tower:'#ddc5a6',brick:'#99513e',sand:'#d7c6a9',pearl:'#e4dfd4',rose:'#c2967e',blue:'#c1c8c9',legacy:'#eeeae0',glass:'#40505b'})[style]
   paint(base,0,0,1024,1024)
   if(brick)for(let j=0;j<180;j++)for(let i=-1;i<60;i++){
     paint((i+j)%5?'#f3b89951':'#38100044',(i+j%2*.5)*17.07,j*5.69,16.1,4.8)
   }
   for(let j=0;j<4;j++)for(let i=0;i<4;i++){
     c.save();c.translate(i*256,j*256)
     const k=(i*3+j*5)%7
     const x=glass?1:tower?16:brick?49:34,y=glass?2:tower?19:37,w=256-2*x,h=glass?252:tower?189:153
     const casing=tower?'#c3c4bb':old?'#6a4d3c':glass?'#263742':'#e1e0d7'
     if(!glass){
       paint('#31292444',x-10,y-5,w+21,h+29)
       paint('#eae5d8',x-8,y-8,w+16,h+14)
       paint('#655952',x-3,y-3,w+6,h+6)
       paint('#30221444',0,235,256,6)
       paint('#fff6e577',0,231,256,4)
     }
     const grad=c.createLinearGradient(0,y,35,y+h)
     grad.addColorStop(0,'#26313a');grad.addColorStop(.16,k%2?'#3e5566':'#506474')
     grad.addColorStop(.63,tower||glass?'#52718b':k%3?'#647880':'#879499');grad.addColorStop(1,'#242e31')
     paint(grad,x,y,w,h)
     for(let q=0;q<w;q+=6)paint('#13201b38',x+q,y+h*(.71+.16*Math.sin(q*.055+k)+.07*Math.sin(q+k)),6,h*.05)
     if(k<4&&!glass&&!tower){
       const hh=h*(.08+.15*k)
       paint('#d4c9b687',x,y,w,hh)
       for(let v=0;v<hh;v+=4)paint('#23313b44',x,y+v,w,1)
     }
     const columns=old?4:tower?2:glass?3:3
     for(let a=0;a<=columns;a++){
       const u=x+a*w/columns
       paint('#14222b88',u-2,y,7,h)
       paint(casing,u-2,y,4,h)
       if(a<columns&&(k+a)%3===1)paint('#ffffff1a',u+3,y+1,w/columns-6,h-4)
     }
     for(let v of old?[0,.22,.47,.73,1]:glass?[0,.49,1]:[0,.26,1]){
       paint('#18232a88',x,y+v*h,w,6);paint(casing,x,y+v*h-2,w,4)
     }
     if(tower)paint('#f5dbb9',0,213,256,28)
     if(!glass){
       paint('#50484066',x-12,y+h+11,w+26,7)
       paint('#f8f3e7',x-12,y+h+4,w+24,7)
     }
     if(tower||old){paint('#fff8e6',0,0,12,256);paint('#866c5740',12,0,6,256)}
     c.restore()
   }
   grain(c,1024,style==='brick'?25:13)
 })
 map.wrapS=map.wrapT=T.RepeatWrapping
 map.repeat.set(.25,.25)
 return map
}
function roadRibbon(mesh,path,width,h,color){
 const r=width/2
 for(let i=1;i<path.length;i++){
   const [x,z]=path[i-1],[u,v]=path[i],len=Math.hypot(u-x,v-z)
   if(!len)continue
   const a=(v-z)*r/len,b=(x-u)*r/len
   const l=[x-a,h,z-b],m=[x+a,h,z+b],n=[u-a,h,v-b],o=[u+a,h,v+b]
   mesh.triangle(l,m,n,color);mesh.triangle(n,m,o,color)
 }
 for(const [x,z] of path)for(let i=0;i<12;i++){
   const p=j=>[x+r*Math.sin(j*Math.PI/6),h,z+r*Math.cos(j*Math.PI/6)]
   mesh.triangle([x,h,z],p(i),p(i+1),color)
 }
}
export function buildCampus(scene,api){
 Object.assign(api,{facadeMaterial,plants:[]})
 const {box,add,texture,pole}=api
 const ground=new Ground(),solid=new Surface(),facades={}
 const amber=0xecd3ae,ivory=0xffefd4
 let seed=0
 for(const f of features){
  for(const p of f.parts){
   const colors={campus:[-.018,0xffffff],sport:[.002,0x70af80],water:[.005,0x577d79]}
   if(colors[f.layer])ground.face(p,...colors[f.layer])
   if(f.layer==='background'){
     const h=(f.levels||4+f.id%7)*3.22
     const walls=facades.blue??=new Surface()
     for(const ring of p)for(let i=1;i<ring.length;i++){
       const [x,z]=ring[i-1],[u,v]=ring[i]
       walls.wall(ring[i-1],ring[i],-.2,h,0xd7e0e4,Math.max(1,Math.round(Math.hypot(x-u,z-v)/4)),Math.round(h/3.22))
     }
     solid.face(p,h,0xa1a3a3)
     roof(p,h,false)
     continue
   }
   if(f.layer!=='building'||f.name==='老校门'||surveyed(f.id)||f.id===301674311)continue
   const [l,t,r,b]=bounds(p[0])
   const gh=isGuanghua(f.id)
   const old=f.name==='相辉堂'||f.name==='子彬院'
   const record=museum[f.id],grade=record?record.grade-2.89:0
   const levels=record?record.storeys:[302532394,302532395,1423491900].includes(f.id)?1:f.levels||(old?2:Math.max(b-t,r-l)<13?1:/体育馆|游泳馆/.test(f.name)?4:
      /食堂/.test(f.name)?3:3+f.id%4)
   const tall=gh&&levels===31
   const h=record?grade+record.height-.47:tall?134:gh?levels*4.35:old?9.6:f.id===244262924?18.87:levels*3.55
   if(settings.hqModels&&hqBuildingIds.has(f.id)){
    roof(p,f.id===20462552?10.12:h+.47,true,null,gh?f.id:undefined)
    if(tall){
     const x=f.id===498705155?21.9:-22.4,z=x>0?-.1:.15
     roofPanel(x,z,0,21,37,139.485)
     roofPanel(x,z,0,15.7,24.8,140.795)
    }
    continue
   }
   const style=[301674319,302532394,302532395].includes(f.id)?'brick':f.id===244262924?'pearl':gh?(tall?'tower':'glass'):old?'legacy':['pearl','sand','rose','pearl','blue','brick'][f.id%6]
   const walls=facades[style]??=new Surface()
   const top=old?0x4b4e52:gh?0x9a887c:style==='brick'?0xac5942:0x9d9c92
   // A tiny offset keeps coincident parts of compound buildings from flickering.
   const base=grade+.43+(seed++%11)*.007
   for(const ring of p)for(let i=1;i<ring.length;i++){
    const a=ring[i-1],b=ring[i],len=Math.hypot(a[0]-b[0],a[1]-b[1])
    if(detailedEdges[f.id]?.includes(i)){
      solid.wall(a,b,-.15,h+.47,0xe7e5df)
      continue
    }
    solid.wall(a,b,-.15,base,0x8d837d)
    if(len<1.7)solid.wall(a,b,base,h,gh?amber:old?0xb56446:0xe2caaa)
    else walls.wall(a,b,base,h,0xffffff,Math.max(1,Math.round(len/(gh?2.68:3.54))),levels)
    if(!gh&&len>6&&(old||f.name&&len>12)){
      const angle=Math.atan2(a[1]-b[1],b[0]-a[0])
      const x=(a[0]+b[0])/2,z=(a[1]+b[1])/2
      box(old?0x645d55:0xcac5bb,x,h+.23,z,len+.3,.24,.79,0,angle)
      for(let j=0;j<levels;j++){
        box(old?0xeee9d9:0xd7d3c7,x,base+(j+.23)*(h-base)/levels,z,len+.1,.102,.39,0,angle)
      }
    }
    solid.wall(a,b,h,h+.47,old?ivory:0xeddfc9)
   }
   solid.face(p,h+.47,top)
   // Hook points on the Guanghua roofs keep the id of their part.
   roof(p,f.id===20462552?10.12:h+.47,true,null,gh?f.id:undefined)
   if(gh&&!tall){
    for(const ring of p)for(let i=1;i<ring.length;i++){
     const [ax,az]=ring[i-1],[bx,bz]=ring[i],len=Math.hypot(bx-ax,bz-az)
     if(len<4)continue
     const span=Math.max(1,Math.round(len/(levels===16?4.2:8)))
     const angle=Math.atan2(az-bz,bx-ax)
     for(let j=0;j<=span;j++)box(amber,ax+(bx-ax)*j/span,h/2,az+(bz-az)*j/span,.9,h,1,0,angle)
     for(let y of [h-10.5,h-.6,h+.32])box(amber,(ax+bx)/2,y,(az+bz)/2,len+.5,1,1.5,0,angle)
    }
   }
   if(tall){
    const x=f.id===498705155?21.9:-22.4,z=x>0?-.1:.15
    for(const s of [-1,1]){
      // Projecting fins follow the front and back planes of the towers.
      const line=x>0?(s>0?22.02:-22.31):(s>0?19.33:-19.91)
      for(let j=-4;j<=4;j++){
        const dx=j*(x>0?2.74:2.55)
        box(ivory,x+dx,68.2,line-dx*(s>0&&x<0?.038:.017)+s*.19,
         j===4||j===-4?.9:.29,135,.64,0,.017)
      }
      for(const y of [22,65,102,131,134])box(ivory,x,y,line+s*.24,22.1,.76,1.3,0,.017)
    }
    for(let side of [-1,1]){
      const edge=x>0?(side===1?35.1:9.45):(side===1?-10.3:-35.1)
      const front=x>0?21.4:18.92
      box(0xd5b48e,edge,67,front-4.9,3.85,133.8,10.4,0,.017)
      for(let y=4;y<133;y+=4.38)box(0xb09473,edge,y,front+.32,3.9,.105,.15,0,.017)
    }
    const face=x>0?22.62:20.25
    for(const [y,h] of [[23,17],[134.1,10.03]]){
     box(0x344f61,x,y,face,21,h,1)
     for(let j=-2;j<=2;j++){
       for(let dx of [-.59,.59])box(ivory,x+j*4.66+dx,y,face+.99,.53,h,1.35)
     }
     for(const s of [-1,1])box(amber,x,y+s*h/2,face,22.6,.85,3.48)
    }
    box(amber,x,136.49,z,19.3,5.02,35)
    box(ivory,x,139.21,z,21,.55,37)
    box(0xa99781,x,140.12,z,15.7,1.35,24.8)
    roofPanel(x,z,0,21,37,139.485)
    roofPanel(x,z,0,15.7,24.8,140.795)
    pole(0xacaa96,x,141.36,z+12,.127,1.28)
   }
  }
 }
 // Entrance plaza and gravel paths around the two lawns.
 for(const [path,width] of [
  [[[-156,175.9],[-156,194],[-151,201],[-151,214]],3.45],
  [[[-259,458],[-258.6,463.3],[-232,462.6],[-232.2,455.2]],5.7],
  [[[-235,462],[-235,470],[-245,470],[-245,496]],4.86],
  [[[302,55.6],[305,80]],3.42],[[[368.5,63],[369.2,80]],4.48],[[[391,41],[392,54]],3.83],
  [[[-788,-544],[-790,-530]],10],
  [[[-473,18],[-472,26],[-446,25]],4.51],
  [[[38.85,223],[39.09,234]],3.63],[[[-666.8,35],[-663.4,49]],6.47],
  [[[135.4,126],[135.9,145]],3.84],[[[-45,221],[-44.7,235]],3.54],
  [[[-46.5,178],[-46.1,193]],3.54],
  [[[136,217],[136,230]],3.35],[[[40,179],[40,195]],3.55],[[[135,71],[135,86]],3.28],
  [[[-409,179],[-407,190]],6.4],[[[134,-58],[134,-44]],5.1],
  [[[-46,135],[49,133],[49,57]],3],[[[-48,135],[-49,57]],3],
  [[[-48,60],[-32,59],[-16,67],[0,69],[17,66],[34,58],[49,57]],3],
  [[[-48,37],[47,36]],30],[[[-31,50],[32,49]],14],
  [[[-548,223],[-542,255],[-535,285]],4],[[[-502,253],[-472,262],[-451,266],[-442,273]],2.8],
  [[[-556,166],[-540,150],[-532,146]],3.5]
 ])roadRibbon(ground,path,width,.035,0xc1b7a6)
 ground.face([[[-257,283],[-209,283],[-209,315],[-257,315],[-257,283]]],.037,0xb3aea4)
 roadRibbon(ground,[[-232.77,278],[-232.77,319]],10.65,.041,0x898a88)
 for(const x of [-238.24,-227.3])roadRibbon(ground,[[x,282],[x,315]],.23,.044,0x6d6963)
 roadRibbon(ground,[[-423,52.7],[-384,51.5]],7.3,.036,0xb9b3a7)
 roadRibbon(ground,[[-398.6,51],[-398.18,64]],9.3,.037,0xbdb9b1)
 roadRibbon(ground,[[-611.45,94],[-609.66,102]],8.1,.038,0xb9b1a4)
 for(const [[x,z],d] of [[[ -321.94,106.8],29],[[-238.18,45.94],8],[[-318.37,235.32],7]]){
   roadRibbon(ground,[[x,z],[x+.2,z+d]],7,.036,0xbfb8ac)
 }
 roadRibbon(ground,[[-156.16,103.2],[-155.3,126]],4.36,.037,0xb6b3a8)
 roadRibbon(ground,[[-533,142],[-530.9,151]],9.55,.039,0xc7c5b9)
 solid.build(scene)
 for(const [style,mesh] of Object.entries(facades))mesh.build(scene,facade(style,texture))
 // Local coordinates follow each measured front wall. Positive depth faces the lawn.
 function front(x,z,angle,offset=0){
  function point(u,d){return [x+u*Math.cos(angle)+d*Math.sin(angle),z-u*Math.sin(angle)+d*Math.cos(angle)]}
  function piece(u,d,y,w,h,depth,c,roll=0){
   const [px,pz]=point(u,d)
   box(c,px,y+offset,pz,w,h,depth,0,angle,roll)
   // Include support slabs and equipment, excluding trim and windows.
   if(!roll&&y+offset>=6&&w>=.76&&depth>=.76&&w*depth>=1.5)
     roofPanel(px,pz,angle,w,depth,y+offset+h/2)
  }
  return {point,piece,angle}
 }
 // The mapped point anchors the arch. Pier widths and lintel heights are visual estimates.
 const [cx,cz]=features.find(f=>f.layer==='gate'&&Math.abs(f.parts[0][0]+233)<1).parts[0]
 const hq=settings.hqModels
 const brickwork=new Surface(),cream=0xece6d7,trim=0xcac5b9,iron=0x303231
 const gate=(u,y,d,w,h,depth,color)=>{if(!hq)box(color,cx+u,y,cz+d,w,h,depth)}
 function pier(u,w,h,d){
  if(!hq){
   const ring=[[-w/2,d/2],[w/2,d/2],[w/2,-d/2],[-w/2,-d/2],[-w/2,d/2]]
   for(let i=1;i<=4;i++){
    const pair=ring.slice(i-1,i+1).map(([x,z])=>[cx+u+x,cz+z])
    brickwork.wall(...pair,.25,h,0xffffff,(i%2?w:d)/3.84,(h-.25)/3.84)
   }
   gate(u,.235,0,w+.16,.47,d+.16,trim)
   gate(u,.51,0,w+.09,.102,d+.09,cream)
   gate(u,h,0,w+.06,.16,d+.06,trim)
  }
  api.block(cx+u,cz,w,d)
 }
 let brickSeed=57
 const variation=()=>((brickSeed=Math.imul(brickSeed,1664525)+1013904223>>>0)/4294967296)
 const bricks=texture(1024,1024,c=>{
  c.fillStyle='#aa8573';c.fillRect(0,0,1024,1024)
  for(let j=0;j<48;j++)for(let i=-1;i<16;i++){
   const x=i*64+(j%2)*32,y=j*1024/48
   c.fillStyle='hsl('+(6+variation()*6)+' 46% '+(34+variation()*10)+'%)'
   c.fillRect(x+1,y+1,62.6,20)
   c.fillStyle='#3e180f55';c.fillRect(x+1,y+19,63,2)
   c.fillStyle='#ec906d40';c.fillRect(x+1,y+1,63,1)
  }
  grain(c,1024,29)
 })
 bricks.wrapS=bricks.wrapT=T.RepeatWrapping
 streetscape(scene,api,Surface,ground,roadRibbon,front,bricks)
 xigarden(api,front,ground,roadRibbon)
 courts(scene,api,front,Surface,ground,roadRibbon)
 forecourts(api,front,ground,roadRibbon,features)
 familyStore(api,front)
 athletics(ground,front,api)
 ground.build(scene,null,false)
 for(const s of [-1,1]){
  // Dimensions scaled from the relative widths of the piers, side lanes and wings.
  pier(s*5.19,.96,8.49,3.66)
  pier(s*8.11,.96,8.49,3.66)
  pier(s*12.09,7.04,7.72,3.07)
  pier(s*19.2,7.12,2.7,1.36)
  gate(s*12.09,8.057,0,7.04,.741,3.07,cream)
  // Glazed booth facing each side lane.
  for(let j=-1;j<2;j++){
    gate(s*8.558,2.05,j*.846,.095,2.2,.816,0x60727d)
    gate(s*8.494,2.05,j*.846-.41,.071,2.24,.065,ivory)
  }
  for(let y of [.91,2.57,3.17])gate(s*8.498,y,0,.129,.078,2.61,ivory)
  for(let side of [-1,1]){
   const x=s*11.71
   gate(s*6.65,7.49,side*1.314,2,1.79,.453,cream)
   gate(s*6.65,6.62,side*1.314,2,.094,.5,trim)
   gate(x,4.91,side*1.563,1.64,5.64,.1,0x48463f)
   for(let j=0;j<=3;j++)gate(x+(j-1.5)*.49,4.91,side*1.691,.097,5.42,.236,cream)
   for(let j=0;j<=12;j++)gate(x,2.253+j*.443,side*1.691,1.55,.09,.236,cream)
   for(let j=0;j<12;j++)for(let k=-1;k<=1;k++){
     gate(x+k*.49,2.47+j*.443,side*1.673,.271,.299,.148,ivory)
     gate(x+k*.49,2.47+j*.443,side*1.75,.153,.194,.026,0x6f716e)
   }
   for(let j=0;j<(s<0?6:3);j++){
     const px=s*9.76+(j===0||j>4?0:(j%2?-.465:.465))
     const py=4.1-(j===0?0:j>4?1.84:Math.ceil(j/2)*.61)
     gate(px,py,side*1.58,.936,.622,.115,0x584529)
     gate(px,py,side*1.649,.884,.571,.033,j===3?0xd4c7ac:0xc2974f)
     for(let i=0;i<3;i++)gate(px,py+.11-i*.132,side*1.675,i===0?.42:.657,.026,.012,0x806232)
   }
  }
  for(let i=0;i<16;i++){
   gate(s*4.57,1.53,i*.198-1.5,.062,2.99,.066,iron)
  }
  for(let y of [.32,2.77])gate(s*4.57,y,0,.091,.093,3.18,iron)
  gate(s*19.23,2.85,0,7.32,.24,1.65,cream)
  for(let j=0;j<86;j++){
   const u=s*(22.8+j*.158)
   gate(u,1.37,0,.038,2.56,.04,iron)
   if(!hq)add('cone',iron,cx+u,2.72,cz,.061,.2,.06)
  }
  for(let y of [.43,2.14,2.43])gate(s*29.6,y,0,13.65,.071,.08,iron)
  api.block(cx+s*29.6,cz,13.62,.1)
  for(let j=0;j<7;j++)gate(s*(22.85+j*2.23),1.42,0,.121,2.84,.12,iron)
 }
 brickwork.build(scene,bricks)
 gate(0,7.49,0,9.46,1.81,3.07,cream)
 gate(0,6.588,0,9.46,.091,3.18,trim)
 gate(0,8.43,0,31.76,.26,4.32,trim)
 gate(0,8.72,0,32.06,.38,4.43,cream)
 roofPanel(cx,cz,0,32.19,4.52,9.068)
 gate(0,8.99,0,32.19,.156,4.52,0xa7a9a4)
 for(const s of [-1,1])gate(0,7.44,s*1.548,9.38,1.61,.062,0xf6f5ef)
 if(!hq)gateInscription(scene,cx,7.44,cz,1.581)
 landmarks(scene,api,front,Surface,bricks)
 for(const fit of api.plants)fit()
 api.plants.length=0
 // Guanghua: raised forecourt, separate central glazed bays and paired limestone fins.
 const gh=front(-.35,22.15,.017)
 const G=hq?(u,d,y,w,h,depth,c,roll=0)=>{
   if(!roll&&y>=6&&w>=.76&&depth>=.76&&w*depth>=1.5){
     const [px,pz]=gh.point(u,d)
     roofPanel(px,pz,gh.angle,w,depth,y+h/2)
   }
 }:gh.piece
 const ghBox=hq?()=>{}:box,ghAdd=hq?()=>{}:add,ghPole=hq?()=>{}:pole
 const pane=0x38546a,metal=0x87949b
 function glazing(u,d,y,w,h,n,m){
   G(u,d,y,w,h,.28,pane)
   for(let i=0;i<n;i++){
     const x=u-w/2+(i+.5)*w/n
     for(let j=0;j<m;j++){
       const v=y-h/2+(j+.5)*h/m
       G(x,d+.157,v,w/n-.082,h/m-.09,.037,[0x4c6678,0x3a5266,0x455e74,0x526a7c][(i*5+j*7+i*j)%4])
     }
     G(x-w/(2*n),d+.24,y,.085,h,.115,metal)
   }
   for(let j=0;j<=m;j++)G(u,d+.24,y-h/2+j*h/m,w,.089,.132,metal)
 }
 glazing(0,.93,9.12,67,10.84,38,4)
 glazing(0,.96,40.95,17.91,49.1,12,18)
 for(let i=-2;i<=2;i++)G(i*4.42,1.49,40.95,.65,49.1,1.23,amber)
 G(0,1.68,66.39,19,1.61,3.23,amber)
 G(0,1.71,67.22,19,.28,3.81,ivory)
 for(let i=-2;i<=2;i++)for(let dx of [-.57,.57])G(i*3.97+dx,1.89,61.8,.46,8.56,1.76,ivory)
 G(0,1.61,57.39,18.8,.68,3.25,amber)
 for(let a of [-1,1]){
   for(let u of [6.1,12.21,18.41,24.61,30.81]){
    for(let dx of [-.76,.76]){
     G(u*a+dx,4.91,9.24,.78,10.79,.91,amber)
     for(let y of [4.05,14.23])G(u*a+dx,4.91,y,1.03,.61,1.21,ivory)
    }
    api.block(...gh.point(u*a,4.91),2.37,1.28)
   }
   // The four lower wings have shallow dark glazed roof lanterns.
   for(let [x,z,h] of a>0?[[71,14,22.22],[48,1,35.27]]:[[-81,16,22.22],[-55,1,35.27]]){
     ghBox(amber,x,h+.43,z,9.8,.83,9.8)
     ghAdd('roof',0x4e6978,x,h+2.38,z,6.72,3.23,6.72,0,.017)
     roofPanel(x,z,0,6.53,6.53,h+4.18)
     ghBox(0x5f5954,x,h+4.06,z,6.53,.24,6.53)
     for(let j=-3;j<=3;j++)ghBox(0x40484b,x+j*1.04,h+2.43,z+4.005,.085,3.57,.13,-.44,0,0)
   }
 }
 G(0,2.79,14.92,70.5,1.02,7.86,amber)
 G(0,2.8,15.56,71.85,.34,8.41,ivory)
 G(0,2.87,14.31,69.6,.27,7.51,0x987957)
 for(let j=-3;j<=3;j++){
   G(j*1.34,1.36,5.6,1.28,3.59,.112,0x26353a)
   G(j*1.34+.62,1.457,5.61,.082,3.63,.12,0xd6cbb9)
   G(j*1.34+.43,1.55,5.29,.046,.86,.064,0xc4b892)
 }
 for(let i=-3;i<=3;i++){
   G(i*1.34,1.46,6.97,1.14,.72,.056,0x435764)
   G(i*1.34,1.49,5.06,1.19,.056,.058,0xa89976)
 }
 G(0,1.58,7.49,9.65,.165,.43,0xe6d5c0)
 const risers=21,depth=.431,rise=.176,landing=risers*rise+.04
 G(0,2.94,landing/2,66.1,landing,6.62,0xc8ab8c)
 registerSteps(gh,0,6.25,66.1,risers,depth,rise,-.38)
 for(let j=0;j<risers;j++){
   const h=landing-j*rise,d=6.25+(j+.5)*depth
   G(0,d,h/2,66.1,h,depth+.001,0xc09b79)
   G(0,d,h-.009,66.13,.035,depth+.064,0xe5c8a7)
 }
 for(const a of [-1,1])for(const u of [7.46,19.99,32.56]){
   for(let i=0;i<=7;i++){
    const d=6.25+3*depth*i,h=landing-3*i*rise
    const [x,z]=gh.point(a*u,d)
    ghPole(0x756656,x,h+.469,z,.046,1.031)
    api.block(x,z,.11,.11)
   }
   for(let y of [.58,.98]){
     const [x,z]=gh.point(a*u,6.25+risers*depth/2)
     ghBox(0x706452,x,landing*.5+y,z,.082,.079,Math.hypot(depth,rise)*risers+.26,Math.atan2(rise,depth),.017)
   }
 }
 api.block(-.34,22.88,66.51,1.47)
 const [x,z,w,d]=pond
 add('pole',0x66c7c0,x,.012,z,w,.07,d)
}
