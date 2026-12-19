import {trackAt} from './fields.js'
import {local,shelters,southPool,units} from './precincts.js'
import {axes} from './avenues.js'
import {tree,redwood,planeTree,hedge,forest,contactMap,projectSun,twilight,night,wet,snowfall,snow,fire,ripple,lampPools,finishMaterial,daylight,drawTrees,glow,horizon} from './landscape.js'
import {rainfall} from './rain.js'
import {snowfall as flurries} from './snow.js'
import {clear,block,features,roads,dist2,inCampus,reserved,pond} from './layout.js'
import {terrain,bridge,ridge} from './relief.js'
import {currentSite,recordRange,trackInstances} from './model-sites.js'
import {buildCampus} from './architecture.js'
export {clear}
import * as T from './vendor/three.module.min.js'
import {settings} from './settings.js'
export const scene = new T.Scene()
export const camera = new T.PerspectiveCamera(60,1,.12,660)
export const renderer = new T.WebGLRenderer({canvas:document.querySelector('#world'), antialias:settings.antialias, powerPreference:'high-performance'})
// Filmic highlight roll-off keeps sunlit render and the low sun from clipping.
renderer.toneMapping=T.ACESFilmicToneMapping
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFSoftShadowMap
scene.fog = new T.Fog(0xcfdce3,88,425)
const sun=new T.DirectionalLight(0xffefd6,2.52)
// Higher shadow levels use a sharper map that also reaches farther from the player.
let reach=48,texels=2048
export function shadowQuality(level){
 sun.castShadow=level>0
 if(!level)return
 reach=[0,40,48,64][level]
 texels=Math.min([0,1024,2048,4096][level],renderer.capabilities.maxTextureSize)
 sun.shadow.mapSize.set(texels,texels)
 Object.assign(sun.shadow.camera,{left:-reach,right:reach,top:reach,bottom:-reach,near:1,far:390})
 sun.shadow.camera.updateProjectionMatrix()
 sun.shadow.map?.dispose();sun.shadow.map=null
}
shadowQuality(settings.shadows)
sun.shadow.normalBias=.03
sun.shadow.bias=-.00025
const fill=new T.HemisphereLight(0xe3efff,0xf2d9c7,1.52)
scene.add(sun,sun.target,fill)
// The sky supplies reflections only. Diffuse fill still comes from the
// hemisphere light so PBR stone and Lambert foliage stay in balance.
T.ShaderChunk.lights_fragment_maps=T.ShaderChunk.lights_fragment_maps.replace('iblIrradiance += getIBLIrradiance( geometryNormal );','')
const pmrem=new T.PMREMGenerator(renderer),mirror=new T.Scene()
const ground=new T.Mesh(new T.CircleGeometry(500,24).rotateX(-Math.PI/2),new T.MeshBasicMaterial())
ground.position.y=-2;mirror.add(ground)
// label, sun direction, sun colour, sun power, sky fill, ground fill, fill power,
// haze, warmth, exposure, glow toward the sun, ground colour seen in reflections,
// darkness and burning clouds. At night the moon takes the sun's place.
const skies=[
 ['日光',[-.74,1,.74],0xfff0da,4,0xd5ebff,0xeddfcb,1.05,0xcbdbe5,0,1.2,0xb7a991,0x6d6c62,0,0],
 ['夕照',[-1,.41,.48],0xffbf83,4.9,0xc0d3ff,0xf9c9a8,.86,0xe6bda4,1,1.18,0xff9a52,0x6a5448,0,0],
 ['晨光',[1,.68,.41],0xffe0b0,3.7,0xcbe5ff,0xf5d7b3,1.17,0xd9e3e7,.19,1.2,0xf0c28c,0x6e6a5f,0,0],
 ['夜晚',[.62,.85,-.5],0xa9bce6,.62,0x4a5f94,0x2b2622,.5,0x161d2b,0,1.25,0x1c2232,0x0b0c0f,1,0],
 ['火烧云',[-1,.24,.36],0xff7f4a,4.3,0xd99aae,0xf3a27c,.92,0xe39a80,1,1.14,0xff6a36,0x6b4a40,0,1]
]
// L steps through the day: morning, noon, sunset, burning clouds, night.
const cycle=[2,0,1,4,3]
// Overcast replaces the sun with flat, grey light under the clouds.
const overcast=[0xb9c0c6,0x1a1b1f],drizzle=[[0xa6adb4,0x8e8a84],[0x4b5263,0x2e2b27]]
// Snow clouds are paler, and the settled snow throws light back up.
const whiteout=[0xd2d7dd,0x2a2c33],blizzard=[[0xc9d1db,0xdfe2e6],[0x56607a,0x3b3c44]]
const direction=new T.Vector3()
let clock=-1,reflection=null,exposure=1,brightness=1,raining=false,snowing=false
export function setBrightness(k){brightness=k;renderer.toneMappingExposure=exposure*brightness}
export const lightIndex=()=>clock
export const isRaining=()=>raining
export const isSnowing=()=>snowing
export const weatherKind=()=>raining?'rain':snowing?'snow':'clear'
// Rain, snow and night all pull the haze in closer.
export const fogReach=()=>(raining?.52:snowing?.6:1)*(night.value?.82:1)
export function setRain(on){return setWeather(on?'rain':'clear')}
// Weather is 'clear', 'rain' or 'snow'. Settled snow builds up over time;
// pass settled to start with the ground already white (e.g. on load).
export function setWeather(kind,settled=false){
 raining=kind==='rain';snowing=kind==='snow'
 if(snowing&&settled)snow.value=1
 return applySky()
}
// True while something still moves on screen: rain, snow, or snow thawing.
export const weatherMoving=()=>raining||snowing||snow.value>0
export function setLight(i){clock=i;return applySky()}
export function cycleLight(){
 clock=cycle[(cycle.indexOf(clock)+1)%cycle.length]
 return applySky()
}
function applySky(){
 const [label,vector,color,power,skyColor,groundColor,ambient,haze,warmth,preset,scatter,soil,dark,blaze]=skies[clock]
 exposure=preset
 direction.set(...vector).normalize().multiplyScalar(215)
 sun.color.set(color);sun.intensity=power
 fill.color.set(skyColor);fill.groundColor.set(groundColor);fill.intensity=ambient
 scene.fog.color.set(haze);horizon.value.set(haze);glow.value.set(scatter)
 night.value=dark;wet.value=raining?1:0;snowfall.value=snowing?1:0;fire.value=blaze
 if(raining){
   sun.intensity*=dark?.35:.16
   fill.color.lerp(new T.Color(drizzle[dark][0]),.75);fill.groundColor.lerp(new T.Color(drizzle[dark][1]),.6)
   fill.intensity*=dark?1.05:1.18
   scene.fog.color.set(overcast[dark]);horizon.value.set(overcast[dark]);glow.value.multiplyScalar(.12)
   if(!dark)exposure*=1.08
 }
 if(snowing){
   sun.intensity*=dark?.4:.22
   fill.color.lerp(new T.Color(blizzard[dark][0]),.75);fill.groundColor.lerp(new T.Color(blizzard[dark][1]),.7)
   fill.intensity*=dark?1.1:1.22
   scene.fog.color.set(whiteout[dark]);horizon.value.set(whiteout[dark]);glow.value.multiplyScalar(.15)
   if(!dark)exposure*=.97
 }
 renderer.toneMappingExposure=exposure*brightness
 projectSun(direction,raining||snowing?0:warmth)
 // Lamp glass is the pale cream of the daytime lamp until night falls.
 lampGlow.material.emissiveIntensity=dark?2.4:0;lampHalo.visible=!!dark
 rain.set(raining?1:0,dark)
 flakes.set(snowing?1:0,dark)
 // Bake the current sky into a prefiltered map for glossy reflections.
 ground.material.color.set(soil)
 const dome=sky.clone();dome.position.set(0,0,0);mirror.add(dome)
 reflection?.dispose()
 reflection=pmrem.fromScene(mirror,0,.1,1000)
 mirror.remove(dome)
 scene.environment=reflection.texture
 return label
}
export function followSun(x,z){
  const y=Math.max(0,camera.position.y-24)
  const step=2*reach/texels,snap=t=>Math.round(t/step)*step
  sun.target.position.set(snap(x),snap(y),snap(z))
  sun.position.copy(sun.target.position).add(direction)
}
let seed=1905
export const rand=()=> (seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296
const range=(a,b)=>a+rand()*(b-a)
const pick=arr=>arr[Math.floor(rand()*arr.length)]
export const pi=Math.PI
const shapes = {
  box:new T.BoxGeometry(),ball:new T.DodecahedronGeometry(1,0),leaf:new T.IcosahedronGeometry(1,0),
  sphere:new T.SphereGeometry(1,12,9),pole:new T.CylinderGeometry(1,1,1,10),
  pier:new T.CylinderGeometry(1,1,1,36),
  trunk:new T.CylinderGeometry(.63,1,1,7),cone:new T.ConeGeometry(1,1,8),
  roof:new T.CylinderGeometry(.68,1,1,4,1,false,pi/4),
  ring:new T.TorusGeometry(1,.09,7,26)
}
const chunks=[]
const batches=new Map(),obj=new T.Object3D(),mat=settings.materials==='fine'?new T.MeshStandardMaterial({roughness:.84,metalness:0}):new T.MeshLambertMaterial()
finishMaterial(mat)
let followGrade=false
function add(type,c,x,y,z,w,h,d,rx=0,ry=0,rz=0,shadow=true){
  obj.position.set(x,y+(followGrade?terrain(x,z):0),z)
  obj.scale.set(w,h,d)
  obj.rotation.set(rx,ry,rz)
  obj.updateMatrix()
  const key=type+shadow+":"+Math.floor(x/120)+":"+Math.floor(z/120)
  if(!batches.has(key)) batches.set(key,{type,shadow,items:[],ranges:[]})
  const {items,ranges}=batches.get(key)
  recordRange(ranges,items.length,1)
  items.push([obj.matrix.clone(),new T.Color(c)])
}
const box=(...args)=>add('box',...args)
const pole=(c,x,y,z,r,h)=>add('pole',c,x,y,z,r,h,r)
const ball=(...args)=>add('ball',...args)
const slab=(c,x,y,z,w,d)=>box(c,x,y-.06,z,w,.12,d,0,0,0,false)
function bake(){
 for(let {type,items,shadow,ranges} of batches.values()){
   const mesh=new T.InstancedMesh(shapes[type],mat,items.length)
   items.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)})
   trackInstances(mesh,ranges)
   mesh.receiveShadow=true
   mesh.castShadow=shadow
   scene.add(mesh)
   const {center,radius}=mesh.boundingSphere|| (mesh.computeBoundingSphere(),mesh.boundingSphere)
   chunks.push({mesh,center,radius})
 }
 batches.clear()
}
function canvasTexture(w,h,paint){
 const canvas=document.createElement('canvas')
 canvas.width=w;canvas.height=h
 paint(canvas.getContext('2d'),w,h)
 const tex=new T.CanvasTexture(canvas)
 tex.colorSpace=T.SRGBColorSpace
 tex.anisotropy=8
 return tex
}
function sign(text,x,y,z,w,h,ink='#fffaeb',font='serif',vertical=false){
 const map=canvasTexture(vertical?160:Math.max(160,Math.min(1536,Math.round(w/h*160))),vertical?640:160,(c,a,b)=>{
  c.textAlign='center';c.textBaseline='middle';c.fillStyle=ink;c.font='bold 128px '+font
  if(vertical) [...text].forEach((ch,i)=>c.fillText(ch,a/2,85+154*i))
  else c.fillText(text,a/2,b*.54,a*.97)
 })
 const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true,side:T.DoubleSide}))
 mesh.position.set(x,y+(followGrade?terrain(x,z):0),z);scene.add(mesh);return mesh
}
const sky=daylight(scene)
const rain=rainfall(scene,settings.materials==='fine'?9000:5000)
const flakes=flurries(scene,settings.materials==='fine'?14000:7000)
// View distance scales the far plane, building culling and tree switching
// together. The sky dome shrinks to stay inside the far plane.
let reachOut=1
export function viewDistance(k){
 reachOut=k
 camera.far=660*k;camera.updateProjectionMatrix()
 sky.scale.setScalar(Math.min(1,camera.far*.9/606))
}
export const viewScale=()=>reachOut
// About a minute and a half of snowfall whitens the campus; it thaws in
// about a minute once it stops, faster in rain.
let lastWeather=0
function settle(t){
 const dt=Math.min(.1,Math.max(0,t-lastWeather));lastWeather=t
 snow.value=Math.min(1,Math.max(0,snow.value+(snowing?dt/90:-dt/(raining?25:60))))
}
export function atmosphere(t=0){
 sky.position.copy(camera.position)
 ripple.value=t
 settle(t)
 rain.update(t,camera)
 flakes.update(t,camera,renderer.domElement.height)
 drawTrees(camera,reachOut)
 for(const {mesh,center,radius} of chunks)mesh.visible=Math.hypot(center.x-camera.position.x,center.z-camera.position.z)<radius+295*reachOut
}
// Lamp heads glow after dark. Their positions also paint pools of light
// onto the ground and place soft halos.
const lampSpots=[]
function lamp(x,z,s){
 lampSpots.push([x,5.58+(followGrade?terrain(x,z):0),z])
 let dark=0x303536
 pole(dark,x,2.65,z,.078,5.3);block(x,z,.24,.24)
 for(let [r,y,h] of [[.22,.2,.4],[.145,.67,.78],[.2,1.08,.1],[.19,4.95,.16],[.28,5.2,.13]])pole(dark,x,y,z,r,h)
 for(const y of [.42,1.16,4.81,5.22,5.89])pole(0x756247,x,y,z,y>5?.28:.14,.047)
 for(let j of [-1,1])box(dark,x+.21*j,5.56,z,.034,.76,.045,0,0,-.15*j)
 for(const angle of [0,pi*.5,pi,pi*1.5]){
  box(dark,x+Math.sin(angle)*.228,5.56,z+Math.cos(angle)*.228,.027,.71,.045,.18,angle)
 }
 pole(dark,x,5.91,z,.432,.06)
 add('cone',dark,x,6.05,z,.47,.38,.47)
 pole(dark,x,6.24,z,.07,.23)
 if(s){
 box(dark,x+.54*s,4.83,z,1.26,.05,.05)
 box(0xd2342e,x+.62*s,3.56,z,.96,2.5,.07)
 sign('复旦大学',x+.62*s,3.52,z+.045,.58,2.07,'#fff9e6','STKaiti,serif',true)
 }
}
function bench(x,z,s){
 for(let i of [-1,1]){
  for(let j of [-1,1])box(0x34444c,x+j*.185,.254,z+i*.82,.075,.47,.077)
  box(0x34444c,x+s*.21,.64,z+i*.82,.074,.64,.077,0,0,-.15*s)
 }
 for(let i=-1;i<2;i++){
  box(0xc37234,x+i*.16,.444,z,.149,.064,1.99)
  box(0xbc682e,x+s*(.204+.02*i),.802+.14*i,z,.068,.127,1.99,0,0,-.15*s)
 }
 block(x,z,.53,1.99)
}

slab(0x91977c,-200,-.095,200,3600,3600)
// Free-standing signs and meshes do not go through the shared buffers.
function trackObject({child}){
 currentSite?.fallback.push(show=>{child.visible=show})
}
scene.addEventListener('childadded',trackObject)
buildCampus(scene,{twilight,night,box,add,sign,texture:canvasTexture,pole,block})
scene.removeEventListener('childadded',trackObject)
followGrade=true
// City context is only a distant backdrop, outside the mapped campus.
for(let i=0;i<140;i++){
 let angle=i*.79,r=range(1100,1270),h=range(18,69)
 box(0xa6c7d5,-210+Math.cos(angle)*r,h/2,205+Math.sin(angle)*r,range(12,44),h,28)
}
for(const s of [-1,1]){
 for(const z of [132,99,67]){
  tree(s*53,z,range(1.03,1.31))
  lamp(s*46.3,z,s)
 }
 for(const x of [13,28,40]){
   tree(x*s,136.7-x*s*.023,range(.93,1.24))
   bench(x*s-1,135.69-x*s*.023,s)
 }
 lamp(s*8.6,137.6,s)
 for(let i=0;i<96;i++)hedge(s*range(51,54),range(67,130),range(.63,1.18))
 for(let i=0;i<1100;i++){
   let x=s*range(4.6,44),z=range(130.7,132.3)-x*.025
   if(i<500){x=s*range(9,48);z=range(136.5,137.93)-x*.025}
   const h=range(.1,.39)
   add('leaf',pick([0x5f9c29,0x9ada42,0xbbda45,0x579932]),x,h*.38,z,.068,h,.044,0,z,range(-.6,.6),false)
   if(rand()<.24)ball(pick([0xffce30,0xfff6e7,0xff9f5c]),x,h*1.23,z,.048,.04,.05)
 }
}
// Curbs, planted strips and low-detail trees are distributed along mapped streets.
function canPlant(x,z){
 if(trackAt(x,z))return false
 if(x>111&&x<163&&z> -62&&z<1)return false
 if(Math.hypot(x-ridge[0],z-ridge[1])<6.2||Math.hypot(x-bridge.x,z-bridge.z)<9.5)return false
 if(shelters.some(([e,v,w,axis])=>{
   const [a,b]=local(e,v),[c,d]=local(axis?0:1,axis?1:0)
   return dist2(x,z,[a-w*c/2,b-w*d/2],[a+w*c/2,b+w*d/2])<9
 }))return false
 if(x>-673&&x<-638&&z>26&&z<54)return false
 if(x>-182&&x<-128&&z>177&&z<214||x>-100&&x<-63&&z>231&&z<275)return false
 if(Math.abs(x+235)<13&&z>193&&z<282)return false
 if(Math.abs(x+365)<9&&Math.abs(z-154)<8)return false
 if(Math.abs(x+399)<13&&z>48&&z<68)return false
 if(Math.abs(x+156)<10&&z>101&&z<130)return false
 if(Math.abs(x+233)<29&&z>270&&z<324)return false
 if(Math.abs(x)<65&&z>11&&z<154)return false
 if(x>-653&&x<-506&&z>45&&z<186)return false
 return !reserved(x,z)&&clear(x,z,'plant',2.1)&&inCampus(x,z)
}
const groves=new Map()
function plant(x,z){
 if(!canPlant(x,z))return
 const scale=range(.78,1.2)
 // Leave the auditorium steps and the clinic ambulance entrance clear.
 if((Math.abs(x+471.7)<6.8&&z>65&&z<78)||(Math.abs(x-139)<4.8&&z>222&&z<233))return
 // Thin only inferred trees, preserving mapped avenues and gardens.
 const i=Math.floor(x/9),j=Math.floor(z/9)
 for(let a=i-1;a<=i+1;a++)for(let b=j-1;b<=j+1;b++){
   const q=groves.get(a*8192+b)
   if(q&&Math.hypot(q.x-x,q.z-z)<8.8)return
 }
 groves.set(i*8192+j,{x,z})
 tree(x,z,scale)
}
for(const {path,width,link,section} of roads){
 if(width<4||link||section)continue
 for(let i=1;i<path.length;i++){
  const [x,z]=path[i-1],[u,v]=path[i],d=Math.hypot(x-u,z-v)
  for(let k=5;k<d;k+=13){
   for(const s of [-1,1]){
    const l=s*(width/2+3)
    const px=x+((u-x)*k+(v-z)*l)/d,pz=z+((v-z)*k-(u-x)*l)/d
    if(k%52===31&&canPlant(px,pz))lamp(px,pz,0)
    else plant(px,pz)
   }
  }
 }
}
for(let j=0;j<1700;j++)plant(range(-1000,492),range(-570,1010))
for(const [x,z] of [[-633,111],[-581,96],[-627,139],[-568,128],[-558,171],[-551,201],[-627,184],[-555,266],[-534,270],[-469,282],[-439,249],[-441,296],[-509,280],[-553,164]]){
 if(!reserved(x,z)&&clear(x,z,'walk',1))tree(x,z,range(.83,1.25))
}
const [gx,gz,gw,gd]=pond
for(let j=0;j<64;j++){
 const a=j*Math.PI/32
 ball(pick([0x84796b,0x7e7f74,0x787368]),gx+(gw+range(-.35,.33))*Math.sin(a),range(.03,.25),gz+(gd+range(-.3,.35))*Math.cos(a),range(.56,1.11),range(.29,.51),range(.67,1.13),.11,a,.33)
 if(j%4){
   const u=gx+gw*Math.sin(a),v=gz+gd*Math.cos(a)
   for(let k=0;k<13;k++)add('leaf',pick([0x748e49,0x5e763b,0xa99555]),u+range(-1,1),.32,v+range(-1,1),.042,range(.25,.76),.034,0,k,range(-.45,.45),false)
 }
 const x=gx+range(-5,5),z=gz+range(-7,7)
 if(j%3)slab(0xabe7e5,x,.055,z,range(.25,1.25),.064)
 else{
   add('pole',0x50a565,x,.069,z,.45,.03,.41)
   if(j%2)ball(0xff9eaa,x,.23,z,.18,.21,.2)
 }
}
for(let i of [-1,1])for(let j of [-1,1]){
 pole(0x984328,gx-11+i*2,2,gz+j*2,.16,4);block(gx-11+i*2,gz+j*2,.27,.27)
}
for(const s of [-1,1]){
 for(const y of [.54,3.86,4.16]){
  box(0x743c27,gx-11,y,gz+s*2,4.68,.17,.21)
  if(s===-1||y>.6)box(0x743c27,gx-11+s*2,y,gz,.21,.17,4.68)
 }
 for(let j=0;j<8;j++){
  box(0x874933,gx-12.75+j*.5,.31,gz+s*2,.053,.62,.054)
  box(0x76402b,gx-12.75+j*.5,4.03,gz+s*2,.08,.32,.08)
 }
}
add('cone',0x314849,gx-11,5.1,gz,4.8,2.4,4.8)
add('cone',0x243337,gx-11,4.06,gz,4.99,.48,4.99)
add('cone',0x3b4e4c,gx-11,5.88,gz,2.42,1.43,2.42)
pole(0x8c632d,gx-11,6.5,gz,.12,.93)
for(const f of features.filter(f=>f.layer==='sport')){
 const ring=f.parts[0][0]
 for(let i=1;i<ring.length;i++){
   const [x,z]=ring[i-1],[u,v]=ring[i]
   box(0xf8f2de,(x+u)/2,.015,(z+v)/2,Math.hypot(x-u,z-v),.02,.24,0,Math.atan2(z-v,u-x),0,false)
 }
}
// Tree lines along the perimeter soften the transition to the surrounding city.
for(let i=0;i<90;i++){
 const x=-650+i*10
 if(Math.abs(x+233)<12||Math.abs(x+95)<12)continue
 const z=x< -300?312+(x+370)*.054:304-(x+200)*.022
 if(clear(x,z,'plant',2)&&!reserved(x,z))tree(x,z,range(.86,1.29))
}
for(let i=0;i<20;i++){
 const z=i*19-97,x=182+z*.15
 if(canPlant(x,z))plant(x,z)
}
// Low hedges and flowering borders frame the garden and the two historic facades.
for(let x=-521;x<-415;x+=6.7)tree(x,303+range(-1,2),range(.85,1.24))
for(let [x,z] of [[-438,279],[-464,294],[-473,275],[-435,267],[-501,157],[-555,158],[-628,108],[-591,105],[-535,263],[-546,264],[-547,249],[-537,245]]){
 if(clear(x,z,'walk',1)&&!reserved(x,z))tree(x,z,range(.77,1.08))
}
function shrubs(x,z){hedge(x,z,range(.49,.92))}
for(let j=0;j<123;j++){
 const a=j*2.4,r=range(1.19,1.61)
 if(Math.cos(a)>-.47)shrubs(gx+gw*r*Math.sin(a),gz+gd*r*Math.cos(a))
 for(let [x,z,w] of [[-611,94,22],[-533,142,25],[-542,254,6]]){
  const u=range(-w,w),d=range(2,4.5)
  if(Math.abs(u)<(w===6?3.1:w===22?14.3:6.1))continue
  shrubs(x+u*.975+d*.22,z-u*.22+d*.975)
 }
}
for(let i=0;i<120;i++){
 for(let s of [-1,1]){
  const x=s*range(17,47)
  shrubs(x,range(56,58)-x*.025)
 }
}
for(let j=0;j<160;j++)add('leaf',pick([0xc48533,0xdaa34e,0xd6b245]),range(-15,15),.037,range(142,149),.051,.012,.105,0,j,0,false)
// Keep new furniture off the forks of Riyue Road.
function inRoad(x,z,pad){
 return roads.some(({path,width})=>path.some((v,i)=>i&&dist2(x,z,path[i-1],v)<(width*.5+pad)**2))
}
function streetSign(x,z,label,latin,angle){
 pole(0x363c3b,x,1.67,z,.057,3.34)
 pole(0x4b4941,x,.235,z,.143,.47)
 box(0xe2ddd0,x,2.91,z,2.12,.69,.096,0,angle)
 box(0x245291,x,3.01,z,2.07,.45,.112,0,angle)
 for(let side of [-1,1]){
   const [u,v]=[x+Math.sin(angle)*side*.066,z+Math.cos(angle)*side*.066]
   sign(label,u,3,v,1.43,.36).rotation.y=angle+(side<0?pi:0)
   sign(latin,u,2.693,v,1.31,.143,'#204884').rotation.y=angle+(side<0?pi:0)
 }
 block(x,z,.24,.24)
}
streetSign(-239.71,273.22,'日 月 路','RIYUE ROAD',.18)
streetSign(-216.92,239.81,'望 道 路','WANGDAO ROAD',-.27)
streetSign(37,137.52,'光 华 大 道','GUANGHUA AVENUE',-.18)
streetSign(-275.91,160.8,'日 月 西 路','WEST RIYUE RD.',.12)
streetSign(-197.31,138.9,'日 月 东 路','EAST RIYUE RD.',-.1)
streetSign(-106.86,155.1,'光 华 大 道','GUANGHUA AVE.',1.51)
// Low posts and slack wire follow the mapped lawns, with openings for foot traffic.
function lawnEdge(a,b){
 const [x,z]=a,dx=b[0]-x,dz=b[1]-z,length=Math.hypot(dx,dz)
 const count=Math.ceil(length/3.6),w=length/count,angle=Math.atan2(-dz,dx)
 for(let j=0;j<=count;j++){
   const u=x+dx*j/count,v=z+dz*j/count
   if(inRoad(u,v,.13))continue
   pole(0x575447,u,.29,v,.043,.58)
   pole(0xb1a37b,u,.58,v,.056,.044)
   if(j===count)continue
   for(let k=0;k<4;k++){
    const t=(k+.5)/4
    box(0x5b5142,u+dx*t/count,.34+.58*(t-.5)**2,v+dz*t/count,w*.255,.023,.023,0,angle,1.16*(t-.5)/w,false)
   }
 }
}
for(const side of [-1,1]){
 lawnEdge([-233.4+side*3.9,238.4],[-233.4+side*21,238.4])
 lawnEdge([-233.4+side*21,238.4],[-234.4+side*21,155.8])
 lawnEdge([side*5,131-side*.1],[side*44,131-side*.97])
 for(let i=0;i<8;i++){
   const v=157+i*10.9,u=-234+.011*(v-190)+side*23
   if(clear(u,v,'walk',2)&&!inRoad(u,v,3.6))tree(u,v,range(.9,1.28))
 }
 for(let i=0;i<41;i++){
  const u=-233.25+side*range(5.6,20.4),v=range(235,237)
  hedge(u,v,range(.3,.64))
 }
}
// A shaded approach to the main gate. Keep all three openings clear.
for(const s of [-1,1]){
 for(const [u,z,r] of [[11,312,1.3],[16,301,1.18],[23,296,1.38],[14,283,1.17],[20,280,1.47],[10,274,1.12],[10,264,1.22],[14,252,1.18],[7,242,1.04]]){
   const x=-232.77+s*u
   if(clear(x,z,'walk',.95)&&!inRoad(x,z,1))tree(x,z,r)
 }
 for(let j=0;j<7;j++){
   const x=-232.77+s*(7.5+.23*Math.sin(j)),z=285.5-j*4.36
   if(!inRoad(x,z,1.35)&&clear(x,z,'walk',1.38))tree(x,z,.54+.048*Math.cos(j),2.62+.35*Math.sin(j*4))
 }
 for(let i=0;i<53;i++)hedge(-232.77+s*range(15,24),range(292.4,294.3),range(.48,1.04))
 lamp(-232.77+s*11.25,297,0)
 for(const [dx,v] of [[6.85,282],[7.78,265],[13.2,255],[12.44,239]]){
   const u=-232.77+s*dx
   if(!inRoad(u,v,.74)&&clear(u,v,'walk',1))lamp(u,v,0)
 }
 for(const offset of [5.05,8.1]){
   const x=-232.77+s*offset
   pole(0x484641,x,.39,294,.103,.78)
   pole(0xb8b5aa,x,.62,294,.107,.06)
   pole(0xc2b29c,x,.78,294,.111,.055)
   block(x,294,.2,.2)
 }
}
// Campus bicycles, built at walking scale with spokes, cranks and front baskets.
function parked(x,z,a,paint){
 const dark=0x26292b,alloy=0xa5a9a8
 function part(shape,c,u,y,d,w,h,l,roll=0){
   add(shape,c,x+u*Math.cos(a)+d*Math.sin(a),y,z-u*Math.sin(a)+d*Math.cos(a),w,h,l,0,a,roll)
 }
 function rail(c,x0,y0,x1,y1,width=.038,d=0){
   part('box',c,(x0+x1)/2,(y0+y1)/2,d,Math.hypot(x1-x0,y1-y0),width,width,Math.atan2(y1-y0,x1-x0))
 }
 for(const u of [-.54,.54]){
   part('ring',dark,u,.386,0,.318,.318,.318)
   part('ring',alloy,u,.386,0,.29,.29,.115)
   for(let j=0;j<10;j++)part('box',alloy,u,.386,0,.587,.006,.009,j*pi/10)
   part('box',dark,u,.386,0,.08,.08,.13)
 }
 rail(paint,-.54,.386,-.18,.79)
 rail(paint,-.54,.386,0,.34)
 rail(paint,-.23,.88,0,.34)
 rail(paint,-.18,.79,.38,.74)
 rail(paint,0,.34,.38,.74)
 rail(paint,.54,.386,.31,1.04)
 part('box',dark,-.232,.91,0,.27,.082,.23)
 part('ring',dark,0,.34,.059,.103,.103,.11)
 rail(alloy,-.076,.24,.076,.44,.031,.091)
 part('box',dark,.076,.44,.142,.066,.036,.12)
 part('box',dark,-.076,.24,-.142,.066,.036,.12)
 part('box',dark,.31,1.05,0,.037,.037,.58)
 for(const s of [-1,1]){
   part('box',dark,.25,1.04,s*.267,.16,.044,.047)
   for(let i=0;i<5;i++)part('box',dark,.43+i*.066,.899,s*.164,.012,.243,.015)
 }
 for(let y of [.79,.91,1.015]){
   for(let d of [-.164,.164])part('box',dark,.556,y,d,.286,.017,.015)
   for(let u of [.422,.69])part('box',dark,u,y,0,.015,.017,.33)
 }
 block(x,z,1.2,.88)
}
for(const side of [-1,1]){
 for(let i=0;i<4;i++){
   const x=-232.77+side*(12.8+i*.86)
   parked(x,298+range(-.14,.14),side*1.08+range(-.12,.1),[0x3d7c83,0xc69832,0x303945,0x9f3d2b][i])
 }
 for(let i=0;i<5;i++){
  const x=-411+side*(1+i*1.05)
  if(x< -415.24&&clear(x,54,'walk',1.12))parked(x,54,1.12+range(-.12,.1),i%2?0x303945:0x549292)
 }
}
// Hedges and low edging along the lawn outside Main 8.
for(const s of [-1,1]){
 for(let i=0;i<56;i++){
   const u=s*(3.13+i*.536)
   hedge(135.58+u,129.21-u*.025,.6+.08*Math.sin(i))
 }
 for(let i=0;i<18;i++){
   const a=i*.082,x=135.8+s*(12.65-9.03*Math.cos(a)),z=129.54+7.39*Math.sin(a)
   box(0xa98d72,x,.15,z,.84,.23,.21,0,-s*(Math.PI/2-a))
   hedge(x+s*.51,z-.46,.48)
 }
}
// Bicycles flank the older stone doorway without narrowing its approach.
for(const s of [-1,1])for(let j=0;j<5;j++){
 const x=38.94+s*(3.3+j*.92),z=225.8-.025*(x-39)
 if(clear(x,z,'walk',.6))parked(x,z,s*(1.23+j*.06),[0x485963,0x622e2a,0x797970][j%3])
}
// The biology courtyard is shaded by mature trees set back from the entrance.
for(let s of [-1,1]){
 for(const [u,v,r] of [[6.6,112.4,.91],[11.3,110.2,1.16],[8.4,120,1.07],[16.1,107.7,.83]]){
   const x=-156+s*u
   if(clear(x,v,'walk',1.07)){
     tree(x,v,r)
     add('trunk',0xd9dac7,x, .59,v,.591*r,1.235,.591*r)
   }
 }
 for(let j=0;j<36;j++)hedge(-156+s*range(4.46,16.3),range(104.2,106.1),range(.46,.78))
 for(let i=0;i<4;i++){
   const x=-155.9+s*(5.18+i*1.37)
   if(clear(x,115,'walk',.94))parked(x,115,s*.66+range(-.33,.22),i%2?0x343b3d:0x6d4548)
 }
}
// Locations from the university bicycle charging guide. Footprint and
// structure are estimates. Leave the walking side open along the full run.
for(const [e,v,w,axis] of shelters){
 const yaw=Math.atan2(-local(1,0)[1],local(1,0)[0])-axis*pi/2
 const at=(u,d)=>local(e+(axis?-d:u),v+(axis?u:d))
 function beam(u,d,y,l,h,t,c){
   const [x,z]=at(u,d)
   box(c,x,y,z,l,h,t,0,yaw)
 }
 beam(0,0,.017,w+.24,.082,2.38,0xb3b0a3)
 beam(0,0,2.39,w+.24,.13,2.42,0x6a888d)
 beam(0,0,2.48,w+.18,.074,2.26,0x9cb3af)
 const n=Math.ceil(w/3.8)
 for(let i=0;i<=n;i++){
   const u=w*(i/n-.5)
   beam(u,-.94,1.18,.094,2.38,.11,0x3b494d)
   beam(u,0,2.26,.1,.15,2.28,0x465457)
   block(...at(u,-.94),.1,.11)
 }
 beam(0,-.94,.82,w,.25,.14,0x535f62)
 for(let u=-w/2+.69;u<w/2-.32;u+=1.08){
   beam(u,-.866,.82,.17,.19,.042,0xe4e1d3)
   const [x,z]=at(u,0)
   if(clear(x,z,'walk',.47)&&!inRoad(x,z,.79)&&rand()>.21)parked(x,z,yaw+1.34+range(-.14,.12),pick([0xb99845,0x487979,0x434850,0x6b3931]))
 }
}
for(let e=-494;e<=-477;e+=1.16){
 if(Math.abs(e+482)<3)continue
 const p=local(e,860.4)
 if(clear(...p,'walk',.52)&&!inRoad(...p,.68))parked(...p,1.12+range(-.15,.14),pick([0x3a565d,0x464949,0xa3492e]))
}
for(const u of units.values()){
 if(u.zone!=='N')continue
 const {x,z,angle}=u.entry,co=Math.cos(angle),si=Math.sin(angle)
 for(const s of [-1,1])for(const d of [1.14,1.79,2.1]){
   hedge(x+s*1.68*co+d*si,z-s*1.68*si+d*co,.54)
 }
}
for(let j=0;j<southPool.length-1;j++){
 const [x,z]=southPool[j]
 if(j%3===0)continue
 for(let k=0;k<5;k++)hedge(x+range(-.7,.7),z+range(-.76,.76),range(.39,.75))
}
for(const [e,v] of [[-447,1003],[-404,1014],[-441,995],[-421,1022],[-410,995],[-441,860],[-405,858]]){
 const [x,z]=local(e,v)
 if(clear(x,z,'walk',1.2)&&!inRoad(x,z,.73))lamp(x,z,0)
}
// Tree pits occupy the kerbside band, preserving a continuous clear strip
// on the building side. Use staggered cycle stands between the trees.
for(const a of axes){
 if(!a.plane&&a.id!==52509503&&a.id!==52531398||a.len<25)continue
 const count=Math.max(1,Math.round((a.len-14)/9.7))
 const angle=Math.atan2(-a.s,a.c)
 for(const side of [-1,1])for(let i=0;i<count;i++){
   const along=7+(i+.5)*(a.len-14)/count
   const d=side*(a.width/2+.92),[x,z]=a.at(along,d)
   if(!clear(x,z,'walk',1.14)||inRoad(x,z,.72)||Math.abs(x+235)<14&&z>234&&z<266)continue
   const scale=range(.88,1.075)
   if(a.plane)planeTree(x,z,scale)
   else tree(x,z,scale)
   box(0x6b5d4d,x,.044,z,1.63,.023,1.24,0,angle)
   for(const s of [-1,1]){
     const [u,v]=a.at(along+.84*s,d)
     box(0x8a877d,u,.061,v,.08,.075,1.38,0,angle)
     const [p,q]=a.at(along,d+.65*s)
     box(0x99948a,p,.061,q,1.75,.075,.073,0,angle)
   }

   const [u,v]=a.at(along+3.32,d)
   if(a.plane&&i%4===1&&clear(u,v,'walk',.92)&&!inRoad(u,v,.66))lamp(u,v,0)
   if(a.id===52509361&&i%3!==1&&along<a.len-10){
     for(let j=0;j<3;j++){
       const [px,pz]=a.at(along+1.78+j*1.12,d+side*.067)
       if(clear(px,pz,'walk',.47)&&!inRoad(px,pz,.75))
         parked(px,pz,angle+side*range(.87,1.1),pick([0x65533e,0x38434f,0x247981,0xcda438]))
     }
   }
 }
}
// Principal lawn, flower border, evergreen screen and central monument.
// Keep both lines of sight from the gate free of trunks.
for(let i=0;i<90;i++){
 const a=2*pi*i/90
 for(const [r,z,h] of [[6.92,4.84,.78],[5.86,4.01,.84]])hedge(-236.88+r*Math.cos(a),206.89+z*Math.sin(a),h)
}
for(let i=0;i<26;i++){
 const x=-249+i*1.12
 if(i===12||i===13)continue
 hedge(x,199.18+Math.cos(i*.5),1.32)
}
for(let i=0;i<3;i++)for(const side of [-1,1])tree(-236.88+side*(6.1+i*4.35),192+2.41*i,1.04+i*.1)
for(let i=0;i<108;i++){
 const x=-248.2+i*.26,z=236.04-(x+234)*.023+.21*Math.sin(i*2.73)
 hedge(x,z,.59)
 for(let j=0;j<4;j++){
   const y=.55+.33*Math.sin(i*.029)
   add('ball',pick([0x8f282c,0xad3a39,0xb93536,0x81282f]),x,y-.126,z+j*.21,.226,.31,.228,.05,i,.02)
   add('leaf',0xf28132,x,.27,z+1.13+j*.125,.099,.19,.094,0,i,.1)
 }
}
for(const [x,z] of [[-367.4,154],[-252,218],[-217,218],[-224,183],[-246,179]]){
 if(clear(x,z,'walk',1.25))tree(x,z,x< -300?1.46:1.17)
}
for(let i=0;i<41;i++){
 const z=149.32+i*.229
 hedge(-362.55,z,.461)
 for(let j=0;j<3;j++)ball(j===0?0xda664e:0xd9a84d,-362.15+.073*j,.38+rand()*.162,z,.074,.07,.096)
}
for(let i=0;i<60;i++){
 const a=2*pi*i/60,c=Math.cos(a),s=Math.sin(a)
 hedge(-149.74+2.27*c,188.2+2.27*s,.47)
 for(let j=0;j<3;j++){
   const r=range(1.87,2.67)
   ball(j%2?0xfad23b:0xe4941f,-149.74+r*c,range(.476,.711),188.2+r*s,.085,.057,.085)
 }
 hedge(-311+1.05*c,260.4+1.03*s,.39)
}
// Flag lawn, stone podium with the pole north of the avenue.
for(let j=0;j<3;j++)box(j===2?0xb4a496:0xafa99c,-235.8,.086+j*.137,102,5.1-j*.52,.169,4.6-j*.52)
pole(0xbec4c1,-235.8,8.98,102,.081,17.45)
ball(0xb29b4e,-235.8,17.72,102,.128,.128,.128)
block(-235.8,102,5.1,4.6)
// Keep the hill trails clear. Only the grove, not the path, receives
// groundcover. A band of bamboo screens the south boundary of Xi Garden.
for(const [x,z,s] of [[-140,252,.84],[-121,252,.79],[-124,265,.68],[-139,264,.76],[-158,254,.82],[-162,270,.88],[-160,280,.96],[-168,250,.88],[-181,269,.86],[-112,282,1.05],[-122,289,.9],[-154,299,.86],[-165,295,.86],[-119,295,.8],[-133,297,.86],[-421,280,.9],[-433,276,.89],[-423,288,.96],[-432,293,.72],[-437,290,.83]]){
 if(clear(x,z,'walk',1.12)&&!inRoad(x,z,1.05))tree(x,z,s)
}
for(let j=0;j<95;j++){
 const x=range(-135,-107),z=range(296.8,298.6),h=range(2.7,5.4)
 if(inRoad(x,z,.46))continue
 pole(j%2?0x76803c:0x627538,x,h/2,z,.037,h)
 for(let k=0;k<6;k++){
   const a=range(0,2*pi),l=range(.31,.68)
   add('leaf',pick([0x516a2c,0x698338,0x526d25,0x799645]),x+l*.7*Math.cos(a),h*range(.65,1.03),z+l*.7*Math.sin(a),l,.13,.24,0,-a,.38)
 }
}
for(const [cx,cz,w,d] of [[-132,264,18,13],[-164,266,17,16],[-125,288,15,11],[-428,282,12,17]]){
 for(let i=0;i<140;i++){
   const x=cx+range(-w,w),z=cz+range(-d,d)
   if(inRoad(x,z,.83)||!clear(x,z,'walk',.8)||Math.hypot(x-ridge[0],z-ridge[1])<5||
      Math.hypot(x-bridge.x,z-bridge.z)<8.7)continue
   const size=range(.31,.81)
   if(i%4===0&&cx===-428)ball(0x888076,x,.12,z,size,.72*size,.87*size,.23,i,.21)
   else hedge(x,z,size)
   if(i%5===0)for(let j=0;j<9;j++)ball(j%2?0xffdae2:0xd96183,x+range(-.27,.27),size*.84+range(-.06,.11),z+range(-.27,.27),.053,.045,.054)
 }
}
// Details within the four photographed approaches. All dimensions are metres.
function cycleBay(x,z,count,angle=1.21){
 for(let i=0;i<count;i++){
   const px=x+i*.897,pz=z+range(-.19,.19)
   if(clear(px,pz,'walk',.49))parked(px,pz,angle+range(-.16,.16),pick([0x414643,0x286979,0xdaaa36,0x666765,0x92372c]))
 }
}
cycleBay(-132,179.93,5)
cycleBay(-91.8,246.1,7)
cycleBay(-72.2,245.48,8,-1.24)
cycleBay(-89.7,240.64,7,-1.43)
cycleBay(-73.7,240.44,8)
cycleBay(116.3,-52.38,9)
cycleBay(145.4,-53.76,9,-1.2)
// Low oval island with stone edging, a spreading maple and a mixed understory.
{
 const x=-138.64,z=184.71
 add('pole',0x665446,x,.126,z,3.41,.19,1.61)
 for(let i=0;i<52;i++){
   const a=2*pi*i/52,u=3.51*Math.cos(a),v=1.67*Math.sin(a)
   ball(pick([0x8e8177,0x827766,0x736b60]),x+u,range(.133,.179),z+v,range(.22,.38),range(.12,.29),.26,.13,a,.06)
   hedge(x+u*.81,z+v*.81,range(.25,.56))
 }
 for(let i=0;i<34;i++)hedge(x+range(-2.62,2.62),z+range(-.81,.81),range(.29,.69))
 block(x,z,5.95,2.61)
 tree(x+.39,z,.347,.68,true)
 for(const [px,pz,s] of [[-158.6,193.1,.89],[-129.47,189.13,1.04],[-167.3,180.4,.68]]){
   if(clear(px,pz,'walk',.81))tree(px,pz,s)
 }
}
// The trimmed lawn edge and two flowering borders of Xianghui Hall.
for(const s of [-1,1]){
 const point=(u,d)=>[-611.49+s*u*.97507+d*.22189,93.785-s*u*.22189+d*.97507]
 for(let i=0;i<44;i++){
   const u=2.62+i*.424,d=17.2+.15*Math.sin(i*.21)
   hedge(...point(u,d),range(.584,.672))
   hedge(...point(u,d-.48),range(.55,.67))
 }
 for(const [u,d] of [[19,-30],[19,-60],[26,-22],[27,-16],[26,-3]]){
   const [x,z]=point(u,d)
   if(clear(x,z,'plant',.89))tree(x,z,.58)
   for(let i=0;i<13;i++){
     const [a,b]=point(u+range(-1.26,1.26),d+range(-1.56,1.56))
     if(clear(a,b,'plant',.43))hedge(a,b,range(.31,.84))
   }
 }
 for(let j=0;j<31;j++){
   const [x,z]=point(range(11,20),range(2.25,3.9)),k=range(.45,1.16)
   hedge(x,z,k)
   for(let i=0;i<6;i++)ball(pick([0xef8e81,0xf6bd9d,0xc76366]),x+range(-.32,.32),1.31*k+rand()*.14,z+range(-.31,.33),.061,.045,.052)
 }
 for(const [x,z] of [point(15.85,2.8),point(21,2.75)])if(clear(x,z,'walk',.78))tree(x,z,.43,.89)
}
// Timber deck and notice board next to the market's northeast corner.
{
 const x=-61.03,z=246.52
 for(let i=0;i<38;i++)box(i%4===0?0x956541:0x986c4b,x,.09,z+i*.147,6.25,.11,.142)
 for(let i=0;i<3;i++){
   const px=x+(i-1)*1.93
   for(let j=0;j<6;j++)box(0xb58150,px,.871,z+2.46+j*.14,1.61,.074,.13)
   for(const a of [-1,1]){
     const pz=z+2.82+a*.89
     for(let j=0;j<3;j++)box(0xb18760,px,.553,pz+j*.126,1.63,.066,.12)
     for(const s of [-1,1])box(0x384044,px+s*.58,.363,pz+.128,.085,.43,.35)
     box(0x414549,px+.58*a,.48,z+2.82,.082,.77,.69)
   }
   block(px,z+2.91,1.57,2.17)
 }
 for(let j=0;j<6;j++){
   const px=x-3+j*1.2
   pole(0x3c3b36,px,.715,z+5.4,.044,1.15)
   if(j%2===1)pole(0x333a3d,px,1.69,z+5.4,.052,3.15)
 }
 for(let i=0;i<4;i++)box(0x4c4842,x,.51+i*.23,z+5.4,6.21,.053,.076)
 box(0x36413f,x+.6,2.16,z+5.37,3.78,1.88,.14)
 box(0xe9e4d5,x+.6,2.17,z+5.26,3.61,1.66,.08)
 sign('青年沙龙',x+.6,2.69,z+5.19,1.88,.42,'#714835').rotation.y=pi
 for(let j=0;j<6;j++){
   const px=x-.76+j*.55
   box([0x406d74,0x93462d,0x988050][j%3],px,1.9,z+5.183,.437,.764,.031)
   for(let i=0;i<4;i++)box(0xe3d9c0,px,1.69+.116*i,z+5.16,.29,.022,.023)
 }
 block(x,z+5.38,6.2,.148)
 for(let i=0;i<13;i++){
   const px=x-1.8+i*.4,h=3.21-.21*Math.abs(Math.sin(pi*i/6))
   box(0x392f24,px,h,z+5.35,.412,.023,.037)
   ball(0xffda82,px,h-.073,z+5.33,.063,.078,.063)
 }
 for(const px of [-92.4,-66.8,-56.52])if(clear(px,242.25,'walk',1.03))tree(px,242.25,1.23)
}
// Feather palms in raised beds outside Danyuan. The leaves arch out from
// a short scaly trunk. Each pinna is a tapering pair of triangles.
{
 const blades=[],colors=[]
 const tri=(a,b,c,rgb)=>{
   blades.push(...a,...b,...c)
   for(let i=0;i<3;i++)colors.push(...rgb)
 }
 for(let i=0;i<5;i++){
   const x=135.87+(i-2)*3.65,z=-55.02-.021*(x-135.87)-.023*(x-135.87)**2,h=range(2.8,3.28)
   box(0xc8bdab,x,.245,z,3.58,.442,1.43)
   box(0x594637,x,.475,z,3.39,.051,1.26)
   block(x,z,3.58,1.43)
   pole(0x644833,x,h/2,z,.268,h)
   for(let j=0;j<63;j++){
     const a=j*2.4
     add('leaf',pick([0x825b35,0x815334,0x553d2c]),x+.257*Math.cos(a),.531+j*(h-.46)/63,z+.257*Math.sin(a),.18,.224,.151,0,-a,.42)
   }
   for(let j=0;j<32;j++){
     const a=j*2.4+i,l=range(1.87,2.58),rise=1.37+j*.064
     const c=Math.cos(a),s=Math.sin(a)
     const leaf=(t,d=0,b=0)=>[x+t*c*l-d*s,h+rise*t-2.61*t*t-b,z+t*s*l+d*c]
     const rgb=new T.Color(pick([0x405e34,0x637737,0x617535,0x384f2c,0x758644])).toArray()
     for(let k=0;k<32;k++){
       const t=k/32,w=.382*Math.sin(pi*t)**.58
       for(const sign of [-1,1]){
         const v=sign*(.014+w)
         const tip=leaf(t+.109,v,w*.55)
         tri(leaf(t),leaf(t+.039),tip,rgb)
         tri(leaf(t),leaf(t,-sign*.017),tip,rgb)
       }
     }
   }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(blades,3))
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 g.computeVertexNormals()
 const fronds=new T.Mesh(g,new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}))
 fronds.castShadow=fronds.receiveShadow=true
 scene.add(fronds)
}
// Planted forecourts and short lines of dawn redwoods around the northern labs.
for(const [x,z,s] of [[-347,-66,.89],[-340,-66,.79],[-334,-66,.94],[-311,-66,.84],[-304,-66,.97],
 [-362,-6,.91],[-337.8,-13,1.06],[-385,-21,.87],[-291,-25,.97],[-207,-33,1.08],
 [-204,-32,.99],[-202,-33,1.05],[-437,-38,.82],[-432,-39,.85],[-493,8,.94],
 [104.4,78.9,.71],[161.1,79.4,.88],[7.81,184.27,.86],[66.94,183.01,.95]]){
 if(clear(x,z,'walk',.82)&&!inRoad(x,z,.63))redwood(x,z,s)
}
for(const [x,z,s] of [[-351,-53,.67],[-344,-50,.64],[-369,-12,.84],[-206,-18,.71],
 [-263,-15,.82],[-230,-7,.83],[-516.8,244,.46],[-498.31,238,.43],[-146,49,.61],
 [-124.64,47,.58],[124.56,224.14,.71],[153.9,221.21,.84],[-434,86.14,.57]]){
 if(clear(x,z,'plant',.96))tree(x,z,s)
}
// Small-leaf evergreen borders and tiered groundcover, leaving openings at doors.
for(const [cx,cz,dx,dz,count] of [
 [-352,-15.23,-.6,.013,23],[-336,-16,.61,-.01,17],[-266,-34,.56,-.009,15],[-233,-34,.55,-.04,21],
 [-297,-66,-.63,.007,24],[-175,-68,.58,-.012,29],[-134,-68,.63,-.015,14],
 [-123,6,-.64,.01,14],[-522,248,.66,-.14,12],[-101,-53,.6,-.014,15],
 [-557,95,.57,-.13,15],[-536,90.75,.64,-.15,13],[129.4,221,-.63,.016,23],[147,220,.64,-.017,31],
 [40,154,.64,-.016,29],[20,185,-.63,.012,19],[119,77,-.65,.02,18],[149,76,.66,-.016,18]
]){
 for(let i=0;i<count;i++){
   const x=cx+i*dx,z=cz+i*dz
   if(!clear(x,z,'plant',.5)||inRoad(x,z,.51))continue
   hedge(x,z,range(.4,.76))
   for(let k=0;k<6;k++){
     const a=range(-.74,.74)
     add('leaf',pick([0x497034,0x728233,0x637f2a]),x+range(-.29,.29),.18,z+.48,.047,range(.19,.39),.033,0,k,a,false)
   }
   if(i%3===0)for(let j=0;j<6;j++)ball(pick([0xe6928b,0xe6c3ae,0xfbebd5]),x+range(-.37,.37),range(.53,.81),z+range(-.27,.26),.069,.066,.061)
 }
}
cycleBay(-373.21,-13.79,8)
cycleBay(-271.05,-36.31,7)
cycleBay(-228.97,-37.11,8,-1.22)
cycleBay(109.38,223.42,7)
cycleBay(25.87,184.08,7)
cycleBay(153.24,74,5)
cycleBay(-154,442.4,9,-1.23)
cycleBay(-119,442,8)
cycleBay(293,35,7)
cycleBay(365,189,9,-1.32)
// The bookshop and the art centre each have a planted forecourt.
for(const [x,z,s] of [
 [282,64,.66],[293,63,.57],[315,63,.65],[327,61,.67],
 [340,61,.7],[352,62,.78],[390,60,.6],[403,60,.68],[418,59,.52],
 [428,58,.64],[450,64,.71],[482,65,.6],
 [-149.3,457,1.21],[-144.3,486.7,.97],[-138,497,1.22],[-128,495,.91],
 [-120,467,1.08],[-115,485,.84],[-254,483,.76],[-238,479,.72],
 [334,6,.9],[361,9,.97],[291,22,.81],[316,18,.75],
 [342,43,.89],[360,44,.92],[399,43,.94],[418,42,.81],[456,36,.77],[471,35,.9]
])if(clear(x,z,'walk',.81))tree(x,z,s)
for(const [x,z,n,dx,dz] of [[-143,494,20,.95,-.13],[-121,456,20,.13,1.64],[-146,493,8,.94,-.14],
 [332.9,-4,15,.04,1.08],[361,-4,15,.04,1.09],[284,20,16,1.21,-.11],[345,46,16,1.23,-.04],
 [-263,488,9,1,0],[-237,479,6,.1,1]]){
 for(let i=0;i<n;i++)hedge(x+dx*i,z+dz*i,.46+.093*Math.cos(i))
}
forest(scene)
contactMap()
const lampGlow=new T.InstancedMesh(shapes.trunk,new T.MeshStandardMaterial({color:0xfff1cf,emissive:0xffcf8c,emissiveIntensity:0,roughness:.5}),lampSpots.length)
const lampHalo=new T.Points(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(lampSpots.flat(),3)),
 new T.PointsMaterial({size:3.4,color:0xffb768,transparent:true,opacity:.55,depthWrite:false,blending:T.AdditiveBlending,
  map:canvasTexture(64,64,(c,w)=>{
   const g=c.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2)
   g.addColorStop(0,'#ffffff');g.addColorStop(.18,'#ffffffaa');g.addColorStop(.5,'#ffffff22');g.addColorStop(1,'#ffffff00')
   c.fillStyle=g;c.fillRect(0,0,w,w)
  })}))
lampSpots.forEach(([x,y,z],i)=>{
 obj.position.set(x,y,z);obj.scale.set(.34,.69,.34);obj.rotation.set(pi,0,0);obj.updateMatrix()
 lampGlow.setMatrixAt(i,obj.matrix)
})
lampGlow.castShadow=false;lampGlow.receiveShadow=false
lampHalo.renderOrder=1
scene.add(lampGlow,lampHalo)
lampPools(lampSpots.map(([x,,z])=>[x,z]))
setLight(settings.light)
bake()
