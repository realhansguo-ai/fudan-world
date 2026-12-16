import {paintGround} from './paving.js'
import {anchors} from './avenues.js'
import {directory,approach,areaTour} from './directory.js'
import {units,centres,zones} from './precincts.js'
import {bridge} from './relief.js'
import {fences,gatehouses} from './network.js'
import {doorstep,tours,features,alignment,stops,roads,pond,nearby,inside,streets} from './layout.js'
const $=id=>document.getElementById(id)
const cos=Math.cos(alignment),sin=Math.sin(alignment)
// North-up coordinates in metres, independent of the 3D world's orientation.
function north(x,z){return [x*cos+z*sin,-x*sin+z*cos]}
function local(e,s){return [e*cos-s*sin,e*sin+s*cos]}
const base=document.createElement('canvas')
base.width=base.height=3456
const ctx=base.getContext('2d')
ctx.scale(2,2);ctx.translate(1130,394);ctx.rotate(-alignment)
function path(rings){
 ctx.beginPath()
 for(const points of rings){
  ctx.moveTo(...points[0])
  for(const pair of points.slice(1))ctx.lineTo(...pair)
 }
}
for(const {path:line,width} of streets){
 path([line]);ctx.lineWidth=width;ctx.strokeStyle='#cbd5da';ctx.stroke()
}
for(const layer of ['campus','green','sport','water','road','building','gate']){
 if(layer==='road'){
  ctx.lineCap=ctx.lineJoin='round'
  for(const {path:line,width,link,section} of roads){
    if(section){path([line]);ctx.lineWidth=width+section.walk*2;ctx.strokeStyle='#ece1ce';ctx.stroke()}
    path([line]);ctx.lineWidth=width+1.5;ctx.strokeStyle=link?'#c6baab':'#d9c8ad';ctx.stroke()
  }
  continue
 }
 for(const f of features)if(f.layer===layer)for(const p of f.parts){
  if(layer==='gate'){
   ctx.fillStyle='#854e31';ctx.beginPath();ctx.arc(...p,3,0,2*Math.PI);ctx.fill()
   continue
  }
  path(p)
  ctx.fillStyle=({campus:'#fffdf3',green:'#9eca87',sport:'#ecd0a0',water:'#62c4d6',building:f.levels>8?'#506a9c':'#a4bbd0'})[layer]
  ctx.fill('evenodd')
  if(layer==='campus'){
    ctx.save()
    ctx.clip('evenodd')
    paintGround(ctx,'#efdbcd','#b4cf9a')
    ctx.restore()
    path(p)
  }
  ctx.lineWidth=layer==='campus'?2:1
  ctx.strokeStyle=layer==='building'?'#6983a2':'#9dac9c'
  ctx.stroke()
 }
}
path([[-1,1].map(s=>[bridge.x+s*Math.sin(bridge.a)*bridge.half,bridge.z+s*Math.cos(bridge.a)*bridge.half])])
ctx.lineWidth=bridge.width;ctx.strokeStyle='#8f623c';ctx.stroke()
ctx.strokeStyle='#826d58';ctx.lineWidth=1.15
for(const [x,z,a,w] of gatehouses){
 ctx.save();ctx.translate(x,z);ctx.rotate(-a);ctx.fillStyle='#526576';ctx.fillRect(-w/2,-1.34,w,2.68);ctx.restore()
}
for(const {u,v} of fences){path([[u,v]]);ctx.stroke()}
ctx.fillStyle='#62c4d6';ctx.beginPath();ctx.ellipse(...pond,0,0,Math.PI*2);ctx.fill()
function paint(c,center,scale){
 const {width:w,height:h}=c.canvas
 c.fillStyle='#e8eef0';c.fillRect(0,0,w,h)
 c.drawImage(base,w/2-(center[0]+1130)*scale,h/2-(center[1]+394)*scale,1728*scale,1728*scale)
}
function player(c,x,y,angle,r){
 c.save();c.translate(x,y);c.rotate(-angle-alignment)
 c.lineJoin='round';c.lineWidth=r*.4;c.fillStyle='#155fec';c.strokeStyle='white'
 c.beginPath();c.moveTo(0,-1.42*r);c.lineTo(r,r);c.lineTo(0,.65*r);c.lineTo(-r,r);c.closePath()
 c.stroke();c.fill();c.restore()
}
function dot(c,x,y,done,r){
 c.fillStyle=done?'#13775e':'#f49116';c.strokeStyle='white';c.lineWidth=3
 c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();c.stroke()
}
function label(c,text,x,y,size){
 c.font='bold '+size+'px system-ui';c.textAlign='center';c.lineWidth=6
 c.strokeStyle='#fffff9';c.strokeText(text,x,y)
 c.fillStyle='#203f59';c.fillText(text,x,y)
}
const targets=stops.map(([,x,z])=>north(x,z))
const mini=$('radar').getContext('2d')
export function radar(pos,angle,found){
 const center=north(pos.x,pos.z)
 paint(mini,center,1.38)
 targets.forEach(([e,s],i)=>{
  const x=142+(e-center[0])*1.38,y=142+(s-center[1])*1.38
  if(Math.hypot(x-142,y-142)<140)dot(mini,x,y,found.has(i),10)
 })
 player(mini,142,142,angle,16)
 label(mini,'N',142,27,20)
}
// Opposite entrances share the same walkable courtyard. Keep map pins
// on their respective buildings, independently of the viewer positions.
const pins={
 '本部学生超市':[-78,258],'主席像':[-236.88,206.89],'硕果':[-149.74,188.2],'三教全家':anchors.store,
 '校训墙':[-363.76,154],'望道园':[-311,260.4],
 '第二教学楼':[-151,222],'第三教学楼':[-160,170],
 '第五教学楼':[-241,450],'第六教学楼':[-245,505],
 '抹云楼':[-471,10],'第四教学楼':[-404,37],
 '本部2号楼':[39,214],'本部3号楼':[-45,213],'本部7号楼':[-46,170],
 '本部8号楼':[135,118],'东区17号楼':[301,45],'东区18号楼':[383,59]
}
const residential=k=>k===3||k===4
let route=0
export function mapView(pos,yaw,found,travel,warp){
 const canvas=$('plan'),c=canvas.getContext('2d')
 const w=canvas.width,h=canvas.height
 const self=north(pos.x,pos.z)
 let group,points
 const list=$('directory')
 const jump=b=>{
   const v=approach(b)
   if(v)warp(v,b.label,v[2],v[3])
 }
 list.onchange=()=>{if(list.value)jump(directory.find(b=>b.id===+list.value))}
 const buttons=[...$('routes').children]
 const visit=i=>{
   if(!route)return travel(i)
   const [name,x,z,angle,tilt]=group[i]
   const dest=nearby(x,z)
   if(dest)warp(dest,name,angle,tilt)
 }
 let center=[-278,437],scale=.54,labels=[],drag
 function project([e,s]){return [w/2+(e-center[0])*scale,h/2+(s-center[1])*scale]}
 function draw(){
  paint(c,center,scale)
  labels=[]
  if(scale>1.25){
   const placed=[]
   if(residential(route)&&scale>=2.9)for(const unit of units.values()){
     const [x,y]=project(north(...unit.centre))
     if(x<12||x>w-12||y<12||y>h-12||group.some(t=>t[0]===unit.name))continue
     label(c,(unit.zone==='P'?'Ⅰ·':'')+unit.no,x,y+7,20)
   }
   for(const f of features){
    if(f.layer!=='building'||!f.name||f.name.includes('#')||group.some(a=>a[0]===f.name))continue
    const ring=f.parts[0][0],n=ring.length-1
    const [x,y]=project(north(...ring.slice(1).reduce(([u,v],[a,b])=>[u+a/n,v+b/n],[0,0])))
    if(x<15||x>w-15||y<18||y>h-10||placed.some(([u,v])=>Math.abs(u-x)<150&&Math.abs(v-y)<39))continue
    if(points.some(t=>{const [u,v]=project(t);return Math.abs(x-u)<202&&Math.abs(y-v)<84}))continue
    placed.push([x,y]);label(c,f.name.split('（')[0],x,y,21)
   }
  }
  points.forEach((point,i)=>{
   const [x,y]=project(point)
   dot(c,x,y,!route&&found.has(i),12)
   const [dx,dy]=(route===7?[[-73,25],[-90,45],[114,51],[-65,-36],[80,-46],[20,-30],[-94,-7],[84,-9]][i]
      :route===8?[[57,9],[87,-9],[-99,-18],[74,6],[-124,-4],[-136,-19],[110,28],[94,6],[-109,21],[87,32],[0,-35]][i]
      :route===6?[[74,-19],[59,22],[70,17],[-82,-24],[102,14],[-30,-42],[55,17],[-69,18],[-54,36],[-15,-36]][i]
      :route===5?[[4,-39],[20,-72],[82,-15],[93,44],[-72,32],[-80,-22],[-84,22],[61,34]][i]
      :route===3?[[-76,-21],[-32,-43],[98,-28],[-67,-16],[87,25],[93,24]][i]
      :route===4?[[-69,-15],[77,-10],[-83,-17],[-85,-6],[82,31],[76,35],[79,-8]][i]
      :route===1?[[103,38],[114,-5],[-121,9],[-85,-16],[85,36],[-72,33],[-40,-44],[-81,-56],[-82,-16],[109,-17]][i]
      :route===2?[[88,48],[-88,32],[-94,-17],[79,28],[-88,-13],[18,-38],[89,-12]][i]
      :[[-62,-15],[99,21],[-64,-16],[66,-11],[52,40],[-66,38],[68,35],[-82,-12],[4,40]][i])??[68,-22]
   const tx=x+dx,ty=y+dy
   if(route>=7){
     c.strokeStyle='#394c63';c.lineWidth=2;c.beginPath()
     c.moveTo(x,y);c.lineTo(tx,ty-8);c.stroke()
   }
   label(c,group[i][0],tx,ty,26)
   labels.push({x,y,tx,ty})
  })
  player(c,...project(self),yaw,14)
  label(c,'▲ N',w-65,49,26)
  const meters=scale<1?200:scale<3?100:25
  c.fillStyle='#233f5d';c.fillRect(36,h-34,meters*scale,5)
  label(c,meters+' m',36+meters*scale/2,h-47,21)
 }
 function zoom(factor){
   scale=Math.min(7,Math.max(.54,scale*factor));draw()
 }
 $('closer').onclick=()=>zoom(1.6)
 $('farther').onclick=()=>zoom(.625)
 $('recenter').onclick=()=>{center=self;scale=1.65;draw()}
 $('all').onclick=()=>{center=[-278,437];scale=.54;draw()}
 canvas.onwheel=e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.002))}
 canvas.onpointerdown=e=>{
  drag={x:e.clientX,y:e.clientY,center}
  canvas.setPointerCapture(e.pointerId)
 }
 canvas.onpointermove=e=>{
  if(!drag)return
  const unit=w/canvas.clientWidth/scale
  center=[drag.center[0]+(drag.x-e.clientX)*unit,drag.center[1]+(drag.y-e.clientY)*unit]
  draw()
 }
 canvas.onpointercancel=()=>drag=null
 canvas.onpointerup=e=>{
  if(!drag)return
  const move=Math.hypot(e.clientX-drag.x,e.clientY-drag.y)
  drag=null
  if(move>5)return
  const rect=canvas.getBoundingClientRect()
  const x=(e.clientX-rect.left)*w/rect.width,y=(e.clientY-rect.top)*h/rect.height
  let index=-1,distance=24
  labels.forEach((l,i)=>{
    const d=Math.hypot(l.x-x,l.y-y)
    if(d<distance){index=i;distance=d}
  })
  if(index<0)index=labels.findIndex((l,i)=>Math.abs(l.tx-x)<group[i][0].length*14&&Math.abs(l.ty-y-10)<18)
  if(index>=0){visit(index);return}
  const [u,v]=local(center[0]+(x-w/2)/scale,center[1]+(y-h/2)/scale)
  const hit=directory.find(b=>b.parts.some(p=>inside(u,v,p)))
  if(hit){jump(hit);return}
  const dest=nearby(u,v)
  if(!dest||Math.hypot(dest[0]-u,dest[1]-v)>52){
   $('mapHint').textContent='这里离校园较远，请点击校界内的位置。'
   return
  }
  const name=features.find(f=>f.layer==='building'&&f.name&&f.parts.some(p=>inside(u,v,p)))?.name
  warp(dest,name,Math.atan2(dest[0]-u,dest[1]-v))
 }
 function choose(k){
   if(k===7){center=north(354,66);scale=2.14}
   else if(k===8){center=north(-258,549);scale=1.21}
   else if(k===6){center=north(-208,184);scale=2.27}
   else if(k===5){center=north(-318,161);scale=1.16}
   else if(k===3){center=[-389,920];scale=1.65}
   else if(k===4){center=[-789,-106];scale=1.8}
   else {center=[-278,437];scale=.54}
   route=k
   list.replaceChildren(new Option('按建筑前往 · 全校 '+directory.length+' 处',''))
   const areas=['本部','邯郸路南侧','东区','南区','南区一期','北区']
   const focus=({3:'南区',4:'北区',7:'东区',8:'邯郸路南侧'})[k]
   if(focus)areas.unshift(...areas.splice(areas.indexOf(focus),1))
   for(const area of areas){
     const section=document.createElement('optgroup')
     section.label=area
     for(const item of directory.filter(b=>b.area===area))section.append(new Option(item.label,String(item.id)))
     list.append(section)
   }
   group=k===7?areaTour([496441476,369193891,369193921,1423500431,369193956,369194005,496440257,19482187]):
     k===8?areaTour([14884526,729116299,302928372,641471721,1423500413,1423500414,1423500412,296012277,72259335,-286]):
     k?tours[k-1]:stops
   if(k===8)group.push(['菜地足球场',54,441,-1.55,-.059,65,'围墙与球场',[95.5,436]])
   points=group.map(([name,x,z,,,,,pin])=>north(...((k>=7&&pin)||centres.get(name)||k&&pins[name]||[x,z])))
   buttons.forEach((b,i)=>b.setAttribute('aria-pressed',i===k))
   $('spots').replaceChildren()
   group.forEach(([name,,,,,,source],i)=>{
     const button=document.createElement('button'),done=!k&&found.has(i)
     button.classList.toggle('done',done)
     button.textContent=(done?'✓ ':'')+name+(k?'':' ↗')
     if(k){
       const note=document.createElement('span')
       note.textContent=source;button.append(note)
     }
     button.onclick=()=>visit(i)
     $('spots').append(button)
   })
   $('mapHint').textContent=k?'选择楼名，直接前往楼前观察点。':'拖动或缩放地图，点校内任意位置前往。'
   $('mapKey').textContent=k?'实景参考主要覆盖可见立面。门窗尺寸、背面和未拍到的部分为推定。':'金色标记为待打卡地标，绿色为已完成。校区间的连接路仅供游戏通行。'
   if(k===6){
     $('mapHint').textContent='选一个起点，沿本部街道漫游。'
     $('mapKey').textContent='车道沿地图中心线铺设。路宽、坡度、店面细节及部分雕塑位置为估算。'
   }
   if(k===5){
     $('mapHint').textContent='选一处起点，沿小径步行或骑行。'
     $('mapKey').textContent='本部按米建模。博物馆场地参考规划标高，园内坡高与坡道尺寸为估算。'
   }
   if(residential(k)){
     $('mapHint').textContent='按楼号前往，或放大地图点选楼栋。'
     $('mapKey').textContent=k===3?'宿舍按组团和各自轮廓建模。楼高、门窗和入口多为推定。':'组团实景参考同组宿舍照片。其余立面按分区推定，楼号来自校图。'
   }
   draw()
 }
 buttons.forEach((b,i)=>b.onclick=()=>choose(i))
 choose(route)
}
