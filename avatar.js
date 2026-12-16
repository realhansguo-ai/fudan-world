import * as T from './vendor/three.module.min.js'
import { RoundedBoxGeometry } from './vendor/RoundedBoxGeometry.js'
import { scene,pi } from './scene.js'
const shapes=new Map()
const paint=new Map()
function group(parent,x=0,y=0,z=0){
 let o=new T.Group();parent.add(o);o.position.set(x,y,z);return o
}
function part(parent,c,x,y,z,w,h,d,r=0){
 let key=r===-1?'sphere':r===-2?'tyre':r===0?'cube':[w,h,d,r].join(',')
 if(!shapes.has(key))shapes.set(key,r===-1?new T.SphereGeometry(.5,22,16):r===-2?new T.TorusGeometry(.39,.044,8,38):r?new RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry())
 if(!paint.has(c))paint.set(c,typeof c==='object'?c:new T.MeshStandardMaterial({color:c,roughness:.78}))
 let m=new T.Mesh(shapes.get(key),paint.get(c));parent.add(m)
 if(r===0||r===-1)m.scale.set(w,h,d)
 m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;return m
}
const ink=0x1d2842,white=0xfffcf0,skin=0xf4ac78,sole=0xf9f3df
export function student(npc=false,colors=['#252439','#fff7e7','#ff9c19']){
 const root=group(scene),rig=group(root),body=group(rig,0,.89),head=group(body,0,1.03)
 const [hair,shirt,pack]=colors.map(color=>new T.MeshStandardMaterial({color}))
 // Hair tip at ~2.75 model units. Keep the original stylised proportions
 // at a standing height of 1.74 m. Wheels are scaled independently.
 rig.scale.setScalar(1.74/2.75)
 const arms=[],legs=[]
 const shade=new T.Mesh(new T.CircleGeometry(1,28),new T.MeshBasicMaterial({color:0x421f11,transparent:true,opacity:.17,depthWrite:false}))
 shade.rotation.x=-pi/2;shade.position.y=.029;shade.scale.set(.365,.27,1);root.add(shade)
 part(body,shirt,0,.37,0,.78,.78,.49,.18)
 part(body,ink,0,.02,0,.72,.26,.46,.086)
 part(body,skin,0,.79,0,.29,.24,.29,-1)
 part(head,skin,0,.055,-.04,.96,.88,.89,.365)
 part(head,hair,0,.22,.059,1.045,.94,1.006,.38)
 part(head,hair,0,.4,-.071,1.07,.74,1,-1)
 for(let s of [-1,1]){
   part(head,skin,.473*s,.01,-.065,.171,.222,.161,-1)
   part(head,hair,.432*s,.21,-.258,.176,.45,.22,-1)
   part(head,ink,.198*s,.01,-.472,.066,.115,.045,-1)
   part(head,0xf58f77,.284*s,-.063,-.43,.116,.06,.039,-1)
   part(body,pack,s*.283,.47,0,.092,.6,.543,.045)
   let a=group(body,s*.46,.596,0);arms.push(a)
   part(a,shirt,0,-.105,0,.235,.36,.34,.089)
   part(a,skin,0,-.402,0,.18,.405,.204,.08)
   part(a,skin,0,-.58,-.027,.204,.22,.227,-1)
   let l=group(rig,s*.19,.91,0);legs.push(l)
   part(l,ink,0,-.144,0,.346,.41,.444,.08)
   part(l,skin,0,-.424,0,.204,.266,.221,.064)
   part(l,white,0,-.61,0,.221,.239,.244,.046)
   part(l,ink,0,-.542,0,.224,.038,.245,.015)
   part(l,white,0,-.771,-.06,.302,.212,.474,.084)
   part(l,ink,0,-.763,.127,.292,.123,.112,.035)
   part(l,sole,0,-.848,-.056,.314,.095,.494,.036)
 }
 for(let i=-2;i<=2;i++)part(head,hair,i*.153,.31,-.428+Math.abs(i)*.032,.275,.4+.09*Math.cos(i*2),.2,-1).rotation.z=-.5
 for(let i=-3;i<=3;i++)part(head,hair,i*.135,.058,.433-i*i*.017,.22,.48,.21,-1).rotation.z=-.2
 part(head,hair,-.06,.757,-.042,.32,.14,.17,-1).rotation.z=.49
 part(head,hair,.076,.74,-.038,.22,.121,.15,-1).rotation.z=-.54
 part(body,pack,0,.349,.326,.644,.76,.326,.126)
 part(body,pack,0,.234,.49,.51,.291,.15,.055)
 part(body,0xb64c17,0,.311,.567,.433,.022,.014)
 part(body,white,0,.568,.496,.19,.11,.035,.015)
 part(body,0x2855a6,0,.566,.518,.113,.033,.012)
 if(!npc){
   part(body,0xffe5ac,0,.698,.32,.291,.211,.102,.045)
   part(body,white,-.346,.319,.31,.132,.294,.141,.044)
   part(body,0x5eced8,-.346,.491,.308,.086,.078,.086,.021)
   part(body,pack,-.342,.239,.321,.172,.244,.201,.052)
   part(body,0xffe2a1,.149,.278,.583,.046,.088,.024,.009)
 }
 const bike=group(root),wheels=[]
 bike.scale.setScalar(.78)
 bike.visible=false
 if(!npc||npc==='cycle'){
  const frame=npc?0xdba62b:0x2799c2
  function bar(y,z,y2,z2,c=frame,t=.056){
    let m=part(bike,c,0,(y+y2)/2,(z+z2)/2,t,Math.hypot(y-y2,z-z2),t)
    m.rotation.x=Math.atan2(z2-z,y2-y)
  }
  for(let s of [-1,1]){
    const wheel=group(bike,0,.433,s*.73);wheels.push(wheel)
    part(wheel,ink,0,0,0,1,1,1,-2).rotation.y=pi/2
    for(let i=0;i<9;i+=npc?3:1)part(wheel,0xd7d9d2,0,0,0,.023,.76,.015).rotation.x=pi*i/9
    bar(.43,s*.73,.54,0)
    bar(.43,s*.73,1.1,s==1?.1:-.54)
  }
  bar(.54,0,1.05,-.54);bar(.54,0,1.1,.1);bar(1,.1,1,-.54)
  bar(1,-.58,1.33,-.49,ink)
  part(bike,ink,0,1.33,-.49,.99,.062,.059)
  part(bike,ink,0,1.09,.1,.29,.118,.39,.052)
 }
 // Step-through electric scooter in the same frame as the bicycle, so the
 // rider's seat and grips line up: small wheels, floor deck, leg shield,
 // seat over the battery box, headlight and a rear tail light.
 const ebike=group(root),hubs=[]
 ebike.scale.setScalar(.78)
 ebike.visible=false
 if(!npc){
  const shell=0xf1f3ef,accent=0x2b86c9,rubber=0x2a2d33
  const lamp=new T.MeshStandardMaterial({color:0xfff3c8,emissive:0xffe7a3,emissiveIntensity:.9})
  const tail=new T.MeshStandardMaterial({color:0xe0352b,emissive:0xa31a12,emissiveIntensity:.6})
  function tube(y,z,y2,z2,c=ink,t=.07){
    const m=part(ebike,c,0,(y+y2)/2,(z+z2)/2,t,Math.hypot(y-y2,z-z2),t)
    m.rotation.x=Math.atan2(z2-z,y2-y)
    return m
  }
  for(const s of [-1,1]){
    const wheel=group(ebike,0,.28,s*.72);wheel.scale.setScalar(.68);hubs.push(wheel)
    part(wheel,ink,0,0,0,1,1,1,-2).rotation.y=pi/2
    part(wheel,0xb9c0c6,0,0,0,.1,.56,.56,-1)
    for(let i=0;i<5;i++)part(wheel,0x8d959c,0,0,0,.05,.6,.05).rotation.x=pi*i/5
  }
  part(ebike,rubber,0,.52,-.02,.38,.08,.86,.035)
  part(ebike,shell,0,.78,.42,.44,.5,.66,.13)
  part(ebike,accent,0,.62,.42,.46,.08,.6,.03)
  part(ebike,rubber,0,1.07,.24,.36,.12,.62,.055)
  const shield=part(ebike,shell,0,.86,-.46,.46,.72,.13,.06);shield.rotation.x=-.22
  part(ebike,accent,0,.86,-.535,.3,.5,.02,.01).rotation.x=-.22
  tube(.28,-.72,1.3,-.52,0x3c434b,.075)
  part(ebike,shell,0,.5,-.72,.15,.07,.4,.03)
  part(ebike,ink,0,1.33,-.5,.96,.06,.06)
  for(const s of [-1,1]){
    part(ebike,rubber,s*.42,1.33,-.5,.13,.085,.085,.03)
    tube(1.33,-.52,1.58,-.56,ink,.03).position.x=s*.3
    part(ebike,0x5f6a75,s*.3,1.6,-.56,.15,.1,.03,.02)
  }
  part(ebike,shell,0,1.24,-.6,.36,.24,.2,.07)
  part(ebike,lamp,0,1.2,-.71,.2,.14,.06,-1)
  part(ebike,tail,0,.93,.77,.26,.07,.04,.015)
  part(ebike,0xd6dbe0,0,1.01,.68,.4,.05,.24,.02)
 }
 let stride=0
 // arms[0] is the left arm and arms[1] the right: the face looks down -z.
 const wrists=arms.map(arm=>group(arm,0,-.61,-.03)),wrist=wrists[1]
 const direction=new T.Vector3(),down=new T.Vector3(0,-1,0)
 function animate(t,speed,riding=false,jump=0,grade=0,air=null){
  const airborne=!!air?.mode,fast=airborne?Math.min(1,air.v.length()/42):0
  shade.visible=!airborne&&!air?.falling
  shade.position.y=air?.onRoof?-.032:.013
  stride+=speed
  bike.visible=riding==='bike'
  ebike.visible=riding==='ebike'
  bike.rotation.x=ebike.rotation.x=grade
  wheels.forEach(m=>m.rotation.x=-stride/(.39*.78))
  hubs.forEach(m=>m.rotation.x=-stride/(.39*.68*.78))
  rig.position.y=riding?.306:jump
  body.rotation.x=airborne?(air.anchor?.25:-.12-.68*fast):riding?-.27:0
  rig.rotation.x=air?.anchor?Math.min(.48,fast*.7):0
  rig.rotation.z=air?.anchor?-.19:0
  if(airborne)rig.position.y=.16
  if(air?.falling)jump=1
  head.rotation.x=airborne?-body.rotation.x*.7:0
  const wave=speed||jump?Math.sin(stride*4.27)*.65:0
  // Lower the hips as the legs swing apart. Use the sole half-length
  // and ankle radius in model units, then apply the rig scale once.
  if(!airborne&&!riding&&!air?.falling){
    const soleReach=.8955*Math.cos(wave)+.303*Math.abs(Math.sin(wave))
    rig.position.y=Math.min(0,soleReach-.91)*rig.scale.y-(air?.onRoof?.04:0)
  }
  body.position.y=.89+(wave?Math.abs(wave)*.049:Math.sin(t*2)*.012)
  head.rotation.y=.09*Math.sin(t*1.32)
  for(let i=0;i<2;i++){
    let phase=i?1:-1
    arms[i].rotation.set(airborne?(air.anchor?-.56:.43+fast*1.87):riding?1.08:-wave*phase+(jump?.65:0),0,airborne?phase*(air.anchor?.49:.97-.63*fast):0)
    // E-bike riders rest their feet on the deck instead of pedalling.
    const scooter=riding==='ebike'
    legs[i].rotation.x=air?.anchor?.29+phase*.53:airborne?-.4-fast*.56+phase*.32:air?.falling?.24+phase*.39:scooter?.62:riding?.34+phase*.37*Math.sin(stride*2):wave*phase
    legs[i].position.y=.91+(scooter?.1:riding?.18+phase*Math.cos(stride*2)*.14:0)
  }
  // Each arm reaches along its own strand.
  if(air?.anchor){
    const {left,right}=air.anchors
    ;[left,right].forEach((anchor,i)=>{
      if(!anchor)return
      direction.copy(anchor)
      body.worldToLocal(direction).sub(arms[i].position).normalize()
      arms[i].quaternion.setFromUnitVectors(down,direction)
    })
  }
 }
 return {root,wrist,wrists,animate,colors:[hair,shirt,pack]}
}

// Small campus electric cart. Front faces local -Z like the player.
export function shuttle(){
 const root=group(scene),wheels=[],blue=0x245b88,glass=0x516975
 const box=(...a)=>part(root,...a)
 box(ink,0,.34,0,1.29,.19,2.68,.075)
 box(white,0,.59,.04,1.41,.49,2.76,.14)
 box(blue,0,.62,.04,1.43,.14,2.78,.044)
 box(white,0,1.91,0,1.55,.13,2.97,.061)
 box(blue,0,1.82,0,1.48,.08,2.9)
 box(glass,0,1.3,-1.18,1.29,.99,.055).rotation.x=.19
 box(white,0,.86,-1.28,1.39,.18,.27,.07)
 for(const s of [-1,1]){
   for(const z of [-1.18,.05,1.23])box(ink,s*.65,1.31,z,.062,1.08,.074).rotation.x=z<0?.19:0
   box(0xfff4cc,s*.47,.71,-1.348,.32,.133,.052,.022)
   box(0xb63327,s*.54,.66,1.434,.19,.18,.047)
   for(const z of [-.91,.91]){
     const wheel=group(root,s*.642,.257,z)
     wheels.push(wheel)
     part(wheel,0x27292b,0,0,0,.215,.52,.52,-1)
     part(wheel,0xb6c0bb,s*.093,0,0,.064,.306,.306,-1)
     part(wheel,ink,s*.125,0,0,.018,.19,.033)
   }
 }
 for(const z of [-.12,.99]){
   box(blue,0,1.07,z,1.2,.54,.16,.06)
   box(ink,0,.86,z-.25,1.22,.14,.52,.049)
   box(z>0?0xb86542:0x49658a,.31,1.19,z-.22,.41,.52,.27,.09)
   box(skin,.31,1.57,z-.25,.33,.35,.34,.11)
   box(ink,.31,1.71,z-.21,.35,.16,.36,.074)
 }
 return {root,animate(t,step){for(const wheel of wheels)wheel.rotation.x-=step/.257}}
}
