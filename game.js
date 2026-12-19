import {guestbook} from './guestbook.js'
import {campusModels} from './campus-models.js'
import {movement,roofAt} from './air.js'
import {silk} from './silk.js'
import {radar,mapView} from './navigation.js'
import {tours,start,stops,localName,groundHeight} from './layout.js'
import * as T from './vendor/three.module.min.js'
import {scene,cycleLight,camera,renderer,pi,followSun,atmosphere,clear,setLight,lightIndex,setBrightness,shadowQuality,viewDistance,viewScale,setWeather,weatherKind,weatherMoving,isRaining,fogReach} from './scene.js'
import {setTreeDetail,setGrass} from './landscape.js'
import {student,shuttle} from './avatar.js'
import {isGuanghua} from './architecture.js'
import {achievements} from './achievements.js'
import {wardrobe} from './wardrobe.js'
import {makeRoutes,advance} from './traffic.js'
import {settings,schema,update as change,onSettings,needsReload,reset as resetSettings} from './settings.js'
const $=id=>document.getElementById(id)
const icons={
 sun:'<circle cx="12" cy="12" r="4.2"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
 moon:'<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5Z"/>',
 rain:'<path d="M7 15a4.5 4.5 0 1 1 1.2-8.8A5.5 5.5 0 0 1 18.6 9 3.5 3.5 0 0 1 17.5 15Z"/><path d="m9 18-1 3m5-3-1 3m5-3-1 3"/>',
 snow:'<path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7M9.5 3.5 12 6l2.5-2.5M9.5 20.5 12 18l2.5 2.5"/>',
 wing:'<path d="M21 3 3 10l7 3 3 8zM10 13 21 3"/>',
 web:'<path d="M12 2v20M2 12h20M5 5l14 14M5 19 19 5M12 3l6.4 2.6L21 12l-2.6 6.4L12 21l-6.4-2.6L3 12l2.6-6.4ZM12 7l3.5 1.5L17 12l-1.5 3.5L12 17l-3.5-1.5L7 12l1.5-3.5Z"/>',
 boost:'<path d="m4 5 7 7-7 7m9-14 7 7-7 7"/>',
 sink:'<path d="M12 4v17m-7-7 7 7 7-7"/>',
 eye:'<path d="M2 12Q12-5 22 12Q12 29 2 12Z"/><circle cx="12" cy="12" r="3.3"/>',
 fly:'<path d="M2 12 12 3l10 9M2 19l10-8 10 8"/>',
 play:'<path d="M5 4Q5 1 8 2.5L21 10.5Q23 12 21 13.5L8 21.5Q5 23 5 20Z" fill="currentColor"/>',
 shirt:'<path d="M8 3L2 6l2 5 3-1v11h10V10l3 1 2-5-6-3a4 4 0 0 1-8 0Z"/>',
 pin:'<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.6"/>',
 down:'<path d="m6 9 6 6 6-6"/>',
 up:'<path d="M12 20V3m-7 7 7-7 7 7"/>',
 help:'<circle cx="12" cy="12" r="9.5"/><path d="M9.4 9a2.7 2.7 0 1 1 4 2.5Q12 12.2 12 14M12 17v.1"/>',
 expand:'<path d="M3 9V4h5M16 4h5v5M3 15v5h5M16 20h5v-5"/>',
 mute:'<path d="M3 9h4l5-4v14l-5-4H3ZM16 10l5 5m0-5-5 5"/>',
 sound:'<path d="M3 9h4l5-4v14l-5-4H3ZM16 9q3 3 0 6M19 6q5 6 0 12"/>',
 close:'<path d="M6 6l12 12M6 18 18 6"/>',
 home:'<path d="M3 11l9-8 9 8v10h-7v-7h-4v7H3Z"/>',
 map:'<path d="M2 6l7-3 6 3 7-3v15l-7 3-6-3-7 3ZM9 3v15m6-12v15"/>',
 bike:'<circle cx="5" cy="16" r="4"/><circle cx="19" cy="16" r="4"/><path d="m5 16 4-7h7l-5 7H5m6 0L8 6H6m13 10L15 4h3"/>',
 scooter:'<circle cx="5.5" cy="17.5" r="2.8"/><circle cx="18.5" cy="17.5" r="2.8"/><path d="M8.3 17.5h6.4l1.6-9.5M14 4h3.5M16.6 6.2 18.5 17.5M4 13h6.5l1.5 4.5M13 5l-1 3"/><path d="M15.5 13.5 20 9" stroke-width="1.6"/>',
 flag:'<path d="M5 22V4q3-2 7 0t8 0v10q-4 2-8 0t-7 0"/>',
 trophy:'<path d="M7 3h10v6a5 5 0 0 1-10 0ZM7 5H3.5q0 5 4 5.8M17 5h3.5q0 5-4 5.8M12 14v4M8 21h8l-1-3H9Z"/>',
 gear:'<circle cx="12" cy="12" r="3.2"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/><circle cx="12" cy="12" r="6.6"/>'
}
const svg=name=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2">'+icons[name]+'</svg>'
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=svg(el.dataset.icon))
let aerial=false,altitude=165,playing=false, dressing=false, riding=false, yaw=0, pitch=.17, distance=6.65
const portrait=()=>innerWidth/innerHeight<=.8
const player=student()
const pos=player.root.position
const drawSilk=silk(scene)
const air=movement(pos,airStatus,anchor=>{
 if(!isGuanghua(anchor.building))return
 ach.swing();award()
})
const marker=new T.Group()
const halo=new T.Mesh(new T.RingGeometry(.73,1,40),new T.MeshBasicMaterial({color:0xffffff,side:T.DoubleSide,depthTest:false}))
const core=new T.Mesh(new T.CircleGeometry(.76,40),new T.MeshBasicMaterial({color:0x165ce2,side:T.DoubleSide,depthTest:false}))
halo.renderOrder=20;core.renderOrder=21
halo.rotation.x=core.rotation.x=-pi/2
marker.add(halo,core);marker.visible=false;scene.add(marker)
pos.set(start[0],.04,start[1])
player.root.rotation.y=.22
// Keep the NPC setting as a hard cap on visible actors across the campus.
const routes=makeRoutes()
const actors={walk:[],cycle:[],shuttle:[]}
function streetLife(t,dt){
 const near=[],range=105*viewScale(),population=settings.npcs
 for(const route of routes){
   if(!population)break
   if(Math.abs(route.x-pos.x)>range+route.len/2+4||Math.abs(route.z-pos.z)>range+route.len/2+4)continue
   const q=advance(route,dt,pos)
   const d=Math.hypot(q.x-pos.x,q.z-pos.z,pos.y*.42)
   if(d<range)near.push({route,q,d:d-(route.shown?6:0)})
 }
 near.sort((a,b)=>a.d-b.d)
 const used={walk:0,cycle:0,shuttle:0}
 let total=0
 for(const {route,q} of near){
   if(total>=population)break
   const kind=route.kind,n=used[kind],pool=actors[kind]
   if(kind==='shuttle'&&n>=2||kind==='cycle'&&n>=Math.ceil(population*.38))continue
   // Retain each actor on its own route while in view.
   let actor=pool.find(a=>a.route===route)
   if(!actor)actor=pool.find(a=>!a.route)
   if(!actor){
     const i=pool.length+(kind==='cycle'?3:0)
     const npc=kind==='shuttle'?shuttle():student(kind,[
       ['#312b2b','#412922','#231f2d'][i%3],
       ['#ffb198','#f9ebdb','#689bea','#ffdc62','#57967b','#ae3a31'][i%6],
       ['#485472','#b48758','#943c24','#2a2a33'][i%4]])
     if(kind!=='shuttle')npc.root.scale.setScalar(.94+(i%4)*.031)
     actor={npc};pool.push(actor)
   }
   used[kind]++;total++
   actor.route=route;actor.visible=true
   const npc=actor.npc
   npc.root.visible=true
   npc.root.position.set(q.x,.04+groundHeight(q.x,q.z),q.z)
   npc.root.rotation.y=Math.atan2(-q.dx,-q.dz)
   const grade=groundHeight(q.x+q.dx*.5,q.z+q.dz*.5)-groundHeight(q.x-q.dx*.5,q.z-q.dz*.5)
   npc.root.rotation.order='YXZ'
   npc.root.rotation.x=Math.atan(grade)
   npc.animate(t,route.speed*dt,kind==='cycle'?'bike':false)
 }
 for(const pool of Object.values(actors))for(const actor of pool){
   if(!actor.visible){
     actor.npc.root.visible=false
     if(actor.route)actor.route.shown=false
     actor.route=null
   }else actor.route.shown=true
   actor.visible=false
 }
}
function resize(){
 camera.aspect=innerWidth/innerHeight
 const r=settings.resolution
 renderer.setPixelRatio(r==='auto'?Math.min(devicePixelRatio,1.7,Math.sqrt(3200000/(innerWidth*innerHeight))):devicePixelRatio*r)
 renderer.setSize(innerWidth,innerHeight,false)
}
resize();addEventListener('resize',resize)
// Each preview is rendered at its actual starting point.
const origins=[
 [6,-232.77,315,0,-.116,54],
 [1,0,145.6,0,-.455,82],
 [2,-602.88,131.2,.224,-.112,58],
 [3,-524.7,179,.224,-.13,60],
 [5,-538.5,270.46,.218,-.08,54],
 [7,-398,73.2,.031,-.25,65],
 [8,-155.51,124,.031,-.146,61],
 ...tours.flat().filter(([title,,,,,,source])=>source==='实景参考'&&!/第四|立人/.test(title)),
 ['光华楼屋顶',15.3,11.6,2.34,.52,73,'roof'],
 ['三教屋顶',-155,172,-.735,-.076,76,'roof']
]
let firstPerson=settings.firstPerson,origin=0,zoom=0
function selectOrigin(step){
 origin=(origin+step+origins.length)%origins.length
 const [index,x,z,angle]=origins[origin]
 pos.set(x,.04+(origins[origin][6]==='roof'?roofAt(x,z):groundHeight(x,z)),z);yaw=angle
 $('origin').textContent=typeof index==='string'?index:stops[index][0]
}
selectOrigin(0)
$('prev').onclick=()=>selectOrigin(-1)
$('next').onclick=()=>selectOrigin(1)
function toggleFirst(){
 if(aerial)setAerial(false)
 if(air.mode)restoreView=null
 if(riding){mount(false);firstPerson=false}
 firstPerson=!firstPerson
 pitch=firstPerson?-.06:.09
 $('perspective').classList.toggle('active',!firstPerson)
 notice(firstPerson?'第一人称 · 拖动画面环顾四周':'第三人称 · 滚轮调整距离')
}
$('perspective').onclick=toggleFirst
let swingOffset=0
function view(){
 camera.userData.leafClearance=0
 const speed=air.mode?Math.min(1,air.v.length()/90):0
 const high=aerial?1:T.MathUtils.clamp(pos.y/85,0,1)
 scene.fog.near=(88+172*high)*viewScale()*fogReach();scene.fog.far=(425+180*high)*viewScale()*fogReach()
 if(!dressing&&!aerial&&(!playing||firstPerson&&!riding)){
  const [,,,angle,tilt,fov]=origins[origin]
  marker.visible=player.root.visible=false
  camera.near=.066
  camera.fov=playing?(portrait()?78:Math.max(49,Math.min(64,2*Math.atan(1.055/camera.aspect)*180/pi)))+zoom:portrait()?Math.min(105,fov+36):fov
  camera.position.set(pos.x,pos.y+1.62,pos.z)
  camera.rotation.set(playing?-pitch:-tilt,playing?yaw:angle,0,'YXZ')
  if(air.mode){camera.fov+=speed*11;camera.near=air.anchor?.09:.09+high*.94}
  if(air.mode)camera.userData.leafClearance=1.8
  if(playing)camera.fov+=settings.fov-60
  camera.clearViewOffset()
  followSun(pos.x,pos.z)
  return
 }
 let small=portrait(),shift=playing||small?0:.143
 let angle=playing?yaw:0,tilt=playing?pitch:small?-.295:-.197
 camera.near=aerial?5:.2
 camera.fov=dressing?48:playing?64:small?92:78
 let dist=playing?distance:small?7:5.83
 let y=playing?1.42+Math.sin(tilt)*dist:small?1.22:2.25
 if(dressing){
   dist=small?5.05:3.06
   tilt=small?.207:.085
   y=pos.y+(small?1.25:1.1)
 }
 if(playing&&!aerial&&!dressing){
   if(air.mode){
     dist+=speed*2;camera.fov+=speed*10
     if(air.mode==='flight'||air.mode==='landing')tilt=Math.min(1.47,tilt+.49*high)
     angle+=swingOffset*Math.cos(tilt)
   }
   const limit=dist
   for(let i=.45;i<limit;i+=.23){
    const x=pos.x+i*Math.sin(angle)*Math.cos(tilt),z=pos.z+i*Math.cos(angle)*Math.cos(tilt)
    if((air.mode||air.onRoof||air.falling)?roofAt(x,z,.25)>pos.y+1.35+i*Math.sin(tilt):!clear(x,z,"camera")){
      dist=Math.max(.34,i-.14);break
    }
   }
   y=pos.y+(air.mode?1.54+Math.sin(tilt)*dist:Math.max(.42,Math.min(2.98,1.32+.19*dist)+Math.sin(tilt)*dist))
   if(air.mode){
     camera.near=Math.min(dist*.36,.21+high*1.65)
     camera.userData.leafClearance=dist+.45
   }
   player.root.visible=dist>1.43
   camera.fov+=settings.fov-60
 }else player.root.visible=true
 marker.visible=aerial
 if(aerial){
   marker.position.copy(pos);marker.position.y=pos.y+1.2
   marker.scale.setScalar(altitude*.015)
   tilt=1.11
   dist=altitude
   y=pos.y+dist*Math.sin(tilt)
   player.root.visible=true
 }
 camera.position.set(pos.x+dist*Math.sin(angle)*Math.cos(tilt),y,pos.z+dist*Math.cos(angle)*Math.cos(tilt))
 if(playing&&!aerial)camera.position.y=Math.max(camera.position.y,groundHeight(camera.position.x,camera.position.z)+.38)
 camera.rotation.set(-tilt,angle,0,'YXZ')
 camera.setViewOffset(innerWidth,innerHeight,-innerWidth*shift,playing||dressing?0:-innerHeight*(small?.083:.025),innerWidth,innerHeight)
 followSun(pos.x,pos.z)
}
let last=0,lastRadar=-1
let homeFrame=''
const streamModels=campusModels(scene,()=>{
 homeFrame=''
 if(playing?air.onRoof&&!air.falling:origins[origin][6]==='roof'){
   const y=roofAt(pos.x,pos.z)
   if(y)pos.y=y+.04
 }
})
function frame(ms){
 const t=ms*.001
 // Frame cap: skip refreshes that come sooner than the chosen rate allows.
 if(settings.fps&&t-last<.96/settings.fps){requestAnimationFrame(frame);return}
 const dt=Math.min(.075,t-last);last=t
 const preview=!playing&&!dressing?[origin,innerWidth,innerHeight].join(','):''
 if(preview&&homeFrame===preview&&!weatherMoving()){requestAnimationFrame(frame);return}
 homeFrame=preview
 update(dt,t)
 streetLife(t,playing&&!panel.open?dt:0)
 if(playing&&t-lastRadar>.08){
  radar(pos,yaw,found)
  lastRadar=t
 }
 view();streamModels(camera,!playing);drawSilk(air.anchors,player,camera);atmosphere(t)
 renderer.render(scene,camera)
 $('loading').style.opacity=0
 requestAnimationFrame(frame)
}
const panel=$('panel'),held=new Set()
let dragging=null,stickX=0,stickY=0,walking=0,toastTimer,mouseButtons=0
const grips={left:new Set(),right:new Set()}
function load(key,fallback){
 try{return JSON.parse(localStorage.getItem('fudan.'+key))??fallback}catch{return fallback}
}
function save(key,value){
 try{localStorage.setItem('fudan.'+key,JSON.stringify(value))}catch{}
}
let audio=null,sound=false
function tone(freq,when=0,length=.4,volume=.07){
 if(!sound||!audio||!settings.volume)return
 volume*=settings.volume/.7
 let a=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+when
 a.frequency.value=freq
 g.gain.setValueAtTime(.001,t)
 g.gain.exponentialRampToValueAtTime(volume,t+.015)
 g.gain.exponentialRampToValueAtTime(.0001,t+length)
 a.connect(g).connect(audio.destination)
 a.start(t);a.stop(t+length)
}
function applySound(on){
 sound=on
 // Browsers start audio only after a user gesture; the first one resumes it.
 if(on&&!audio)audio=new AudioContext()
 audio?.resume()
 $('sound').title=sound?'关闭声音':'开启声音'
 $('sound').setAttribute('aria-label',$('sound').title)
 $('sound').innerHTML=svg(sound?'sound':'mute')
 rainSound()
}
// Rain is filtered noise on a loop, faded in and out with the weather.
let shower=null
function rainSound(){
 const on=sound&&isRaining()&&!document.hidden
 if(!audio||!on&&!shower)return
 if(!shower){
  const length=audio.sampleRate*3,buffer=audio.createBuffer(1,length,audio.sampleRate),data=buffer.getChannelData(0)
  let low=0
  for(let i=0;i<length;i++){const white=Math.random()*2-1;low=(low+.05*white)/1.05;data[i]=white*.35+low*2.6}
  const source=audio.createBufferSource(),filter=audio.createBiquadFilter(),gain=audio.createGain()
  source.buffer=buffer;source.loop=true
  filter.type='lowpass';filter.frequency.value=2600
  gain.gain.value=0
  source.connect(filter).connect(gain).connect(audio.destination);source.start()
  shower=gain
 }
 shower.gain.setTargetAtTime(on?.11*settings.volume/.7:0,audio.currentTime,.5)
}
addEventListener('visibilitychange',rainSound)
addEventListener('pointerdown',()=>{if(sound&&audio?.state!=='running')audio?.resume()},{capture:true})
$('sound').onclick=()=>{
 change({sound:!sound})
 tone(660);tone(990,.13)
}
setInterval(()=>{
 if(!document.hidden&&sound){
 const f=1350+Math.random()*650
 tone(f,0,.16,.011);tone(f*1.36,.105,.17,.013);tone(f*1.16,.22,.22,.009)
 }
},5400)
function lightButton(title){
 $('light').title=title+' · 切换光照 (L)'
 $('light').firstElementChild.innerHTML=svg(lightIndex()===3?'moon':'sun')
}
$('light').onclick=()=>{
 const title=cycleLight()
 change({light:lightIndex()})
 lightButton(title)
 homeFrame=''
 notice(title)
}
// Y steps clear, rain, snow and back to clear.
const nextWeather={clear:'rain',rain:'snow',snow:'clear'}
$('weather').onclick=()=>{
 change({weather:nextWeather[weatherKind()]})
 notice({rain:'下雨了 · 按 Y 下雪',snow:'下雪了 · 积雪会慢慢变厚 · 按 Y 放晴',clear:'天晴了 · 按 Y 下雨'}[weatherKind()])
}
if(!document.fullscreenEnabled)$('full').hidden=true
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
function notice(text){
 clearTimeout(toastTimer)
 $('toast').textContent=text;$('toast').style.opacity=1
 toastTimer=setTimeout(()=>$('toast').style.opacity=0,3200)
}
function release(){
 held.clear();dragging=null;stickX=stickY=0
 grips.left.clear();grips.right.clear();mouseButtons=0
 air.release()
 if(document.pointerLockElement)document.exitPointerLock()
 for(const el of document.querySelectorAll('#gear .pressed'))el.classList.remove('pressed')
 $('stick').firstElementChild.style.transform=''
}
function popup(id){
 release()
 for(let el of panel.querySelectorAll('section'))el.hidden=el.id!==id
 panel.classList.toggle('outfit',id==='closet')
 panel.showModal()
}
function close(){
 panel.close()
 if(dressing){dressing=false;turning=null;player.root.rotation.y=.22;closet.cancel()}
}
panel.oncancel=e=>{e.preventDefault();close()}
panel.onclick=e=>{
 // Only clicks on the backdrop land on the dialog itself. Keyboard-activated
 // buttons report (0,0), so the rectangle test alone would close the panel.
 // In the wardrobe the backdrop turns the model instead.
 if(e.target!==panel||dressing)return
 const b=panel.getBoundingClientRect()
 if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)close()
}
panel.querySelector('.close').onclick=close
$('help').onclick=()=>popup('instructions')
// Wardrobe preview: the model turns to its front or back after a choice and
// can be dragged round on the backdrop. A drag leaves it where it was let go.
const FRONT=pi-.39,BACK=.33
let turning=null,spinDrag=null
function turnTo(side){turning=side==='back'?BACK:FRONT}
function openCloset(focus){
 if(playing)return
 if(panel.open)panel.close()
 dressing=true;player.root.rotation.y=FRONT;turning=null
 popup('closet');closet.open(focus)
}
$('custom').onclick=()=>openCloset()
$('save').onclick=()=>{
 if(!closet.commit())return
 dressing=false;turning=null;panel.close();player.root.rotation.y=.22
 firstPerson=false;$('perspective').classList.add('active')
}
panel.addEventListener('pointerdown',e=>{
 if(!dressing||e.target!==panel)return
 const b=panel.getBoundingClientRect()
 if(e.clientX>=b.left&&e.clientX<=b.right&&e.clientY>=b.top&&e.clientY<=b.bottom)return
 e.preventDefault()
 spinDrag={id:e.pointerId,x:e.clientX};turning=null
 try{panel.setPointerCapture(e.pointerId)}catch{}
})
panel.addEventListener('pointermove',e=>{
 if(spinDrag?.id!==e.pointerId)return
 player.root.rotation.y+=(e.clientX-spinDrag.x)*.012;spinDrag.x=e.clientX
})
for(const type of ['lostpointercapture','pointerup','pointercancel'])panel.addEventListener(type,e=>{if(spinDrag?.id===e.pointerId)spinDrag=null})
function trophies(){
 closet.trophies(!playing)
 popup('trophies')
}
$('trophyButton').onclick=$('trophyHome').onclick=trophies
// riding is false, 'bike' or 'ebike'.
function mount(state){
 riding=state||false
 for(const [id,kind,on,off] of [['bike','bike','下车','骑单车 (B)'],['ebike','ebike','下车','骑电动车 (N)']]){
   $(id).classList.toggle('active',riding===kind)
   $(id).title=riding===kind?on:off
   $(id).setAttribute('aria-label',$(id).title)
 }
 $('jump').hidden=!!riding
}
function toggleBike(kind='bike'){
 if(air.mode||air.falling)return
 if(air.onRoof)return notice('请在地面骑车')
 mount(riding===kind?false:kind)
 pitch=riding?.09:firstPerson?-.06:.09
 if(riding==='ebike'){tone(520);tone(780,.07);tone(1170,.14)}
 else tone(980),tone(1360,.08)
 notice(riding==='ebike'?'已骑上电动车 · Shift 加速 · 按 N 下车':riding?'已骑上单车 · 按 B 或点单车图标下车':'已切换为步行')
}
function jump(){
 if(!riding&&air.jump())tone(410,0,.18)
}
function play(on,fromMap=false){
 release()
 air.reset()
 setAerial(false)
 playing=on;selected=null
 if(!on){guests?.home();ach.save()}
 $('home').hidden=$('haze').hidden=on
 $('hud').hidden=!on
 $('toast').style.opacity=0
 mount(false);yaw=0
 distance=6.2;zoom=0
 selectOrigin(0)
 if(on&&!fromMap&&origins[origin][6]==='roof')air.reset(true)
 pitch=firstPerson?origins[origin][4]:air.onRoof?.26:.065
 player.root.rotation.y=on?yaw:.22
 $('place').textContent='邯郸校区'
 if(on){tone(440);tone(554,.12);tone(660,.24)}
}
$('start').onclick=()=>play(true)
$('back').onclick=()=>play(false)
$('bike').onclick=()=>toggleBike('bike')
$('ebike').onclick=()=>toggleBike('ebike')
$('jump').onclick=jump
const gate=stops.findIndex(([name])=>name==='复旦正门')
const guests=guestbook({scene,camera,gate:stops[gate],groundHeight,popup,close,go:()=>travel(gate)})
// Check-ins are read and validated first, then any reward they already earn
// is granted, and only then is the saved look applied.
const visited=load('visited',[])
const found=new Set(Array.isArray(visited)?visited.filter(i=>Number.isInteger(i)&&i>=0&&i<stops.length):[])
const ach=achievements({load,save,landmarks:()=>found.size,landmarkGoal:stops.length})
ach.check()
const closet=wardrobe({player,ach,load,save,tone,$,onTurn:turnTo,openCloset})
// New achievements keep the current outfit; each banner is shown once.
function award(){
 const fresh=ach.check()
 if(fresh.length){closet.dots();closet.announce(fresh)}
}
// Rewards granted earlier but never announced, e.g. backfilled from old check-ins.
closet.announce(ach.pending())
addEventListener('pagehide',()=>ach.save())
document.addEventListener('visibilitychange',()=>{if(document.hidden)ach.save()})
const medals=stops.map(([,x,z])=>{
 const star=new T.Group()
 const gold=new T.MeshStandardMaterial({color:0xffb821,emissive:0xbc5f00,metalness:.2})
 const ring=new T.Mesh(new T.TorusGeometry(.22,.014,8,36),gold)
 star.add(ring,new T.Mesh(new T.OctahedronGeometry(.13),gold))
 star.position.set(x,1.65,z);scene.add(star)
 return star
})
function progress(){$('progress').querySelector('span').textContent='地标  '+found.size+' / '+stops.length}
progress()
let lastPlace=0,locationName='',selected=null
function discover(t){
 if(playing&&t-lastPlace>.22){locationName=localName(pos.x,pos.z);lastPlace=t}
 if(selected&&Math.hypot(pos.x-selected.x,pos.z-selected.z)>4)selected=null
 let place=playing?locationName:'邯郸校区',nearest=24
 stops.forEach(([name,x,z,info],i)=>{
   const m=medals[i]
   m.visible=playing&&!found.has(i)
   m.rotation.y=t*1.75+i
   m.position.y=groundHeight(x,z)+(!firstPerson||riding?2.19:i===1||i===0?1.84:1.16)+Math.sin(t*2.1+i)*.075
   if(!playing)return
   const d=Math.hypot(pos.x-x,pos.z-z)
   if(d<nearest&&!locationName.endsWith(" · 观察点")){nearest=d;place=name}
   if(!air.mode&&!air.onRoof&&!air.falling&&d<2.85&&!found.has(i)){
    found.add(i);save('visited',[...found]);progress();m.visible=false
    award()
    notice((found.size===stops.length?'全部地标已集齐！':'打卡成功 · ')+name+'\n'+info)
    ;[523,659,784,1046].forEach((f,j)=>tone(f,j*.1,.63))
   }
 })
 if(playing&&selected)place=selected.name
 if(air.onRoof&&!air.falling)place+=' · 屋顶 '+Math.round(pos.y)+' m'
 $('hud').classList.toggle('rooftop',air.onRoof)
 if($('place').textContent!==place)$('place').textContent=place
}
function travel(i){
 close();play(true,true)
 const [name,x,z,,angle]=stops[i]
 pitch=firstPerson?([-.32,-.469,-.139,-.17,-.072,-.145,-.164,-.275,-.143][i]??-.1):.065
 yaw=player.root.rotation.y=angle
 const offset=i===gate&&guests?(portrait()?16.8:10.8):i===5?10.4:i===7?10.6:i===2||i===3?12.4:5.4
 pos.set(x+offset*Math.sin(yaw),.04,z+offset*Math.cos(yaw))
 notice(name+(i===gate&&guests?' · 左边签到，右边贴便签':found.has(i)?' · 已打卡':' · 走近金色标记打卡'))
}
function showMap(){
 mapView(pos,yaw,found,travel,([x,z],name,angle,tilt)=>{
   close();play(true,true)
   pitch=firstPerson?(tilt??-.05):.065
   pos.set(x,.04,z)
   yaw=player.root.rotation.y=angle
   if(name)selected={x,z,name}
   notice(name?'已到达 · '+name:'已移动到所选位置附近')
 })
 popup('campus')
}
$('map').onclick=$('minimap').onclick=$('location').onclick=$('progress').onclick=showMap
function setAerial(on){
 aerial=on
 $('fly').classList.toggle('active',on)
 $('fly').title=on?'回到地面 (V)':'俯瞰校园 (V)'
 $('fly').setAttribute('aria-label',$('fly').title)
 scene.fog.near=(on?260:88)*viewScale();scene.fog.far=(on?605:425)*viewScale()
}
function toggleAerial(){
 setAerial(!aerial)
 if(aerial)notice('俯瞰校园 · 拖动旋转，再点双箭头回到地面')
}
$('fly').onclick=toggleAerial
let restoreView=null
const airLabels={flight:'飞行',swing:'摆荡',coast:'滑翔',landing:'降落'}
function airStatus(mode){
 if(mode==='noLanding'){notice('附近没有落脚点，请先飞回校园');return}
 if(mode==='miss'){notice('前方没有合适的挂点，转向楼顶或树冠再试');return}
 if(mode==='edge'){notice('已到校园边缘，请转向');return}
 if(mode&&restoreView===null&&!airUI){
   restoreView=firstPerson
   firstPerson=false
   pitch=.09
 }else if(!mode&&restoreView!==null){
   firstPerson=restoreView;restoreView=null
   pitch=firstPerson?-.06:.09
 }
 if(!mode)swingOffset=0
 if(!mode&&air.onRoof)notice('已落在屋顶 · 跳跃可越过矮墙')
 airUI=!!mode
 const flying=mode==='flight'
 $('hud').classList.toggle('flying',flying)
 $('perspective').classList.toggle('active',!firstPerson)
 $('flight').classList.toggle('active',flying)
 $('web').classList.toggle('active',mode==='swing')
 $('flight').title=flying?'自动降落 (G)':'高速飞行 (G)'
 $('jump').title=flying?'按住上升':'跳跃'
 $('jump').setAttribute('aria-label',$('jump').title)
 $('boost').hidden=$('descend').hidden=!flying
 $('airInfo').hidden=$('airKeys').hidden=!mode
 $('groundKeys').hidden=!!mode
 $('airInfo').firstElementChild.textContent=airLabels[mode]||''
 $('airKeys').innerHTML=flying?'<kbd>W</kbd> 朝视线方向飞 <kbd>空格</kbd>/<kbd>C</kbd> 升降 <kbd>Shift</kbd> 加速 <kbd>G</kbd> 自动降落':
   '<kbd>左键</kbd> 左手 <kbd>右键</kbd> 右手 <kbd>同时按</kbd> 双丝 <kbd>全松</kbd> 抛出'
 if(mode==='swing')tone(730,0,.13,.035)
 if(flying){
   if(!firstPerson)pitch=.32
   tone(440,0,.22);tone(880,.1,.22)}
}
let airUI=false
function prepare(){
 if(aerial)setAerial(false)
 if(riding)mount(false)
}
function flight(){
 prepare()
 air.fly()
}
function spin(hand,on){
 if(on)prepare()
 air.web(hand,on,yaw,pitch)
}
// Each hand holds its strand while any of its inputs is down: the left
// mouse button or Q for the left hand; the right button, E or the touch
// button for the right. Letting go of one input only drops its own strand.
function grip(hand,source,on){
 const set=grips[hand],was=set.size>0
 if(on)set.add(source);else set.delete(source)
 if(set.size&&!was)spin(hand,true)
 else if(!set.size&&was&&air.isHolding(hand))spin(hand,false)
}
$('flight').onclick=flight
function press(id,code){
 const el=$(id)
 let pointer=null
 el.oncontextmenu=e=>e.preventDefault()
 el.onpointerdown=e=>{
   if(pointer!==null)return
   pointer=e.pointerId;el.setPointerCapture(pointer)
   el.classList.add('pressed');held.add(code)
   if(id==='web')grip('right',code,true)
 }
 el.onlostpointercapture=el.onpointercancel=el.onpointerup=e=>{
   if(pointer!==e.pointerId)return
   pointer=null;held.delete(code);el.classList.remove('pressed')
   if(id==='web')grip('right',code,false)
 }
}
press('web','TouchWeb');press('boost','TouchFast')
press('descend','TouchDown');press('jump','TouchUp')
addEventListener('keydown',e=>{
 if(panel.open){
  if(e.code==='KeyM'&&!$('campus').hidden)close()
  return
 }
 if(!e.repeat&&e.code==='KeyL')$('light').click()
 if(!e.repeat&&e.code==='KeyY')$('weather').click()
 if(!playing)return
 if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault()
 if(e.repeat)return
 held.add(e.code)
 if(e.code==='KeyR'||e.code==='KeyT'){guests?.openNear(e.code==='KeyT');return}
 if(['KeyB','KeyN','KeyG','Space','KeyQ','KeyE','KeyF','KeyV'].includes(e.code))guests?.input()
 if(e.code==='KeyG')flight()
 if(e.code==='KeyE')grip('right','KeyE',true)
 if(e.code==='KeyQ')grip('left','KeyQ',true)
 if(e.code==='KeyF')toggleFirst()
 if(e.code==='KeyV')toggleAerial()
 if(e.code==='KeyB')toggleBike('bike')
 if(e.code==='KeyN')toggleBike('ebike')
 if(e.code==='KeyM')showMap()
 if(e.code==='Space')jump()
 if(e.code==='Escape'&&performance.now()-unlockedAt>250)aerial?setAerial(false):play(false)
})
addEventListener('keyup',e=>{
 held.delete(e.code)
 if(e.code==='KeyE')grip('right','KeyE',false)
 if(e.code==='KeyQ')grip('left','KeyQ',false)
})
addEventListener('blur',release)
const world=$('world'),stick=$('stick')
world.oncontextmenu=e=>{if(playing)e.preventDefault()}
// Mouse: the first click locks the pointer, then moving the mouse turns the
// view and the buttons shoot strands. Esc unlocks. Where the browser refuses
// a lock, dragging turns the view and the buttons still shoot strands.
let lockable=!!world.requestPointerLock
const locked=()=>document.pointerLockElement===world
function look(dx,dy,k=1){
 if(dx||dy)guests?.input()
 k*=settings.sensitivity
 yaw-=dx*.005*k
 if(!aerial)pitch=T.MathUtils.clamp(pitch+dy*.004*k*(settings.invertY?-1:1),-1.46,1.46)
}
// Mouse events, unlike pointer events, report every button of a chord.
function syncMouse(buttons){
 const changed=buttons^mouseButtons
 mouseButtons=buttons
 if(changed&1)grip('left','mouse',!!(buttons&1))
 if(changed&2)grip('right','mouse',!!(buttons&2))
}
world.addEventListener('mousedown',e=>{
 if(!playing||panel.open)return
 if(lockable&&!locked()){
   const request=world.requestPointerLock()
   request?.catch?.(()=>{lockable=false})
   return
 }
 syncMouse(e.buttons&3)
})
addEventListener('mouseup',e=>{if(mouseButtons)syncMouse(e.buttons&3)})
addEventListener('mousemove',e=>{if(locked()&&playing)look(e.movementX,e.movementY,.55)})
// Esc only unlocks the mouse. It returns home on a second press.
let unlockedAt=-1e9
document.addEventListener('pointerlockchange',()=>{if(!locked()){syncMouse(0);unlockedAt=performance.now()}})
document.addEventListener('pointerlockerror',()=>{lockable=false})
world.onpointerdown=e=>{
 if(!aerial&&!dressing&&guests?.hit(e,!playing&&origin===0)){e.preventDefault();return}
 if(!playing||e.pointerType==='mouse'&&lockable)return
 dragging={id:e.pointerId,x:e.clientX,y:e.clientY};world.setPointerCapture(e.pointerId)
}
world.onpointermove=e=>{
 if(dragging?.id!==e.pointerId)return
 look(e.clientX-dragging.x,e.clientY-dragging.y)
 dragging.x=e.clientX;dragging.y=e.clientY
}
world.onlostpointercapture=()=>{dragging=null}
world.onwheel=e=>{
 if(aerial)altitude=T.MathUtils.clamp(altitude+e.deltaY*.16,85,280)
 else if(playing&&firstPerson&&!riding)zoom=T.MathUtils.clamp(zoom+e.deltaY*.024,-25,12)
 else if(playing)distance=T.MathUtils.clamp(distance+e.deltaY*.007,3.7,12)
}
stick.onpointerdown=e=>{stick.setPointerCapture(e.pointerId);moveStick(e)}
function moveStick(e){
 const b=stick.getBoundingClientRect(),x=e.clientX-b.left-b.width/2,y=e.clientY-b.top-b.height/2
 let r=Math.max(37,Math.hypot(x,y))
 stickX=x/r;stickY=y/r
 stick.firstElementChild.style.transform='translate('+stickX*36+'px,'+stickY*36+'px)'
}
stick.onpointermove=e=>{if(stick.hasPointerCapture(e.pointerId))moveStick(e)}
stick.onlostpointercapture=()=>{stickX=stickY=0;stick.firstElementChild.style.transform=''}
const down=(a,b)=>Number(held.has(a)||held.has(b))
function update(dt,t){
 let step=0,activeInput=false
 if(playing&&!panel.open){
  let x=down('KeyD','ArrowRight')-down('KeyA','ArrowLeft')+stickX
  let z=down('KeyS','ArrowDown')-down('KeyW','ArrowUp')+stickY
  let len=Math.hypot(x,z)
  activeInput=len>.08||!!down('Space','TouchUp')||!!down('KeyC','TouchDown')||!!mouseButtons||held.has('TouchWeb')
  if(air.mode){
    const lift=down('Space','TouchUp')-down('KeyC','TouchDown')
    const boost=!!down('ShiftLeft','ShiftRight')||held.has('TouchFast')
    const flying=air.mode==='flight',x0=pos.x,y0=pos.y,z0=pos.z
    // The chase camera looks slightly down in level flight.
    air.step(dt,{x,z,yaw,pitch,lift,boost,level:firstPerson?0:.3})
    // Flight distance: whole frames spent in flight mode, not swings, glides or landings.
    if(flying&&air.mode==='flight'){
      const d=Math.hypot(pos.x-x0,pos.y-y0,pos.z-z0)
      if(d<95*dt+.1)ach.flight(d)
    }
    player.root.rotation.y=yaw
    swingOffset+=((air.mode==='swing'||air.mode==='coast'?.29:0)-swingOffset)*(1-Math.exp(-dt*6))
    const labels=$('airInfo').children
    labels[1].textContent=Math.round(air.v.length()*3.6)+' km/h'
    labels[2].textContent=Math.max(0,Math.round(pos.y-groundHeight(pos.x,pos.z)))+' m'
  }else{
  if(len>.08){
    // Metres per second along the surface. Weight uphill travel using
    // the signed grade ahead, with a bounded response at a stair edge.
    const ux=(x*Math.cos(yaw)+z*Math.sin(yaw))/len,uz=(-x*Math.sin(yaw)+z*Math.cos(yaw))/len
    const x0=pos.x,z0=pos.z,y0=groundHeight(x0,z0)
    const rise=air.onRoof?(roofAt(x0+ux*.65,z0+uz*.65)||pos.y)-pos.y:groundHeight(x0+ux*.65,z0+uz*.65)-y0
    const slope=T.MathUtils.clamp(rise/.65,-.35,.42)
    // Metres per second: e-bike 9.5 (13.5 with Shift, about 49 km/h),
    // bicycle 4.6, running 3.95, walking 1.53. Motors barely slow uphill.
    const fast=down('ShiftLeft','ShiftRight')
    const speed=riding==='ebike'?(fast?13.5:9.5):riding?4.6:fast?3.95:1.53
    const pace=T.MathUtils.clamp(1-slope*(riding==='ebike'?.9:riding?2.3:1.42),.42,1.12)
    const scale=dt*speed*pace*Math.min(1,len)/Math.hypot(1,slope)
    const dx=ux*scale,dz=uz*scale
    let dir=Math.atan2(-dx,-dz)-player.root.rotation.y
    player.root.rotation.y+=Math.atan2(Math.sin(dir),Math.cos(dir))*Math.min(1,dt*16)
    step=air.walk(dt,dx,dz)
    // Cycling distance: the bicycle only, never the e-bike.
    if(riding==='bike'&&!air.mode){
      const d=Math.hypot(pos.x-x0,pos.z-z0)
      if(d<8*dt+.05)ach.bike(d)
    }
    walking+=step
    if(!riding&&!air.falling&&walking>.736){tone(104,0,.093,.04);walking%=.736}
  }else air.walk(dt,0,0)
  }
 }
 let grade=0
 if(riding){
   const a=player.root.rotation.y,dx=.57*Math.sin(a),dz=.57*Math.cos(a)
   const front=groundHeight(pos.x-dx,pos.z-dz),rear=groundHeight(pos.x+dx,pos.z+dz)
   grade=T.MathUtils.clamp(Math.atan2(front-rear,1.14),-.4,.4)
   pos.y+=T.MathUtils.clamp(.5*(front+rear)-pos.y+.04,-.055,.08)
 }
 if(dressing&&turning!==null&&!spinDrag){
   const r=player.root.rotation.y,gap=Math.atan2(Math.sin(turning-r),Math.cos(turning-r))
   player.root.rotation.y=Math.abs(gap)<.002?turning:r+gap*Math.min(1,dt*7)
   if(Math.abs(gap)<.002)turning=null
 }
 player.animate(t,step,riding,0,grade,air)
 discover(t)
 award()
 ach.tick()
 guests?.tick(pos,playing&&!air.mode&&!air.falling&&!air.onRoof&&pos.y-groundHeight(pos.x,pos.z)<.5,playing&&!panel.open,activeInput)
}
// Settings page. Controls are generated from the schema; every change is
// saved and applied at once, except the two that need a reload.
function renderPrefs(){
 const box=$('prefList')
 box.replaceChildren()
 let group=''
 for(const item of schema){
   if(item.key==='models'&&import.meta.url.startsWith('blob:'))continue
   if(item.group!==group){
     group=item.group
     const h=document.createElement('h3');h.textContent=group;box.append(h)
   }
   const row=document.createElement('div');row.className='pref'
   const label=document.createElement('label');label.textContent=item.label
   if(item.reload){const tag=document.createElement('em');tag.textContent='重启生效';label.append(tag)}
   row.append(label)
   if(item.choices){
     const seg=document.createElement('div')
     seg.className='seg';seg.setAttribute('role','radiogroup');seg.setAttribute('aria-label',item.label)
     for(const [value,text] of item.choices){
       const b=document.createElement('button'),on=settings[item.key]===value
       b.textContent=text;b.classList.toggle('selected',on)
       b.setAttribute('role','radio');b.setAttribute('aria-checked',on)
       // "Custom" is reached by changing a single option, not chosen directly.
       if(item.key==='preset'&&value==='custom')b.disabled=true
       b.onclick=()=>change({[item.key]:value})
       seg.append(b)
     }
     row.append(seg)
   }else{
     const [min,max,step]=item.range
     const input=document.createElement('input'),out=document.createElement('output')
     Object.assign(input,{type:'range',min,max,step,value:settings[item.key]})
     input.setAttribute('aria-label',item.label)
     const show=v=>item.percent?Math.round(v*100)+'%':v+(item.unit||'')
     out.textContent=show(settings[item.key])
     input.oninput=()=>{out.textContent=show(+input.value);change({[item.key]:+input.value})}
     row.append(input,out)
   }
   box.append(row)
 }
 $('reloadBar').hidden=!needsReload()
}
function showPrefs(){renderPrefs();popup('prefs')}
$('prefsButton').onclick=showPrefs
$('prefsDone').onclick=close
$('prefsReset').onclick=()=>resetSettings()
$('reloadNow').onclick=()=>location.reload()
addEventListener('keydown',e=>{
 if(e.code!=='KeyO'||e.repeat)return
 if(panel.open&&!$('prefs').hidden)close()
 else if(!panel.open)showPrefs()
})
const sliders=new Set(schema.filter(item=>item.range).map(item=>item.key))
onSettings((s,changed)=>{
 const has=key=>!changed||key in changed
 if(has('resolution'))resize()
 if(has('brightness'))setBrightness(s.brightness)
 if(changed&&'shadows' in changed)shadowQuality(s.shadows)
 if(has('light')&&(!changed||s.light!==lightIndex()))lightButton(setLight(s.light))
 if(has('weather')&&s.weather!==weatherKind()){
   // A saved snowy day opens with the snow already settled.
   setWeather(s.weather,!changed)
   const kind=weatherKind()
   $('weather').classList.toggle('active',kind!=='clear')
   $('weather').firstElementChild.innerHTML=svg(kind==='snow'?'snow':'rain')
   $('weather').title={clear:'晴天',rain:'雨天',snow:'雪天'}[kind]+' · 切换天气 (Y)'
   rainSound()
 }
 if(has('distance'))viewDistance(s.distance)
 if(has('trees'))setTreeDetail(s.trees)
 if(has('grass'))setGrass(s.grass)
 if(has('hints'))document.body.classList.toggle('nohints',!s.hints)
 if(has('sound')&&s.sound!==sound)applySound(s.sound)
 if(has('volume'))rainSound()
 if(changed&&'firstPerson' in changed&&s.firstPerson!==firstPerson&&playing)toggleFirst()
 homeFrame=''
 // Rebuilding the list mid-drag would drop the slider being dragged.
 if(changed&&panel.open&&!$('prefs').hidden){
   if(Object.keys(changed).every(key=>sliders.has(key)))$('reloadBar').hidden=!needsReload()
   else renderPrefs()
 }
})

// "Questions welcome" line in the help and settings panels. The address and
// homepage come from the contact meta tags in index.html.
{
 const meta=name=>document.querySelector('meta[name="contact-'+name+'"]')?.content.trim()
 const email=meta('email'),home=meta('home')
 if(email||home)for(const line of document.querySelectorAll('.contact')){
   line.textContent='有问题或建议，欢迎联系：'
   if(email){
     const a=document.createElement('a');a.href='mailto:'+email;a.textContent=email
     line.append(a)
   }
   if(home&&/^https?:\/\//.test(home)){
     const a=document.createElement('a');a.href=home;a.target='_blank';a.rel='noopener'
     a.textContent='个人主页';line.append(a)
   }
   line.hidden=false
 }
}
requestAnimationFrame(frame)
