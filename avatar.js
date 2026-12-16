/*
 * avatar.js: the campus student, plus outfits the player can change at runtime.
 *
 * Usage:
 *   const player=student()
 *   // Mix and match: female student + tuxedo-cat hoodie + Fudan baseball cap
 *   player.setAppearance({character:'female',outfit:'tuxedoCat',hat:'fudanCap'})
 *   // Change only the hat; the other fields keep their current values
 *   player.setAppearance({hat:'dragon'})
 *   // Restore the default look
 *   player.setAppearance({character:'default',outfit:'default',hat:'none'})
 *   player.getAppearance()   // → {character:'default',outfit:'default',hat:'none'}
 *
 * Fields and allowed values (the first value in each row is the default):
 *   character  'default' | 'female'
 *   outfit     'default' | 'varsity' | 'dragon' | 'tuxedoCat'
 *   hat        'none' | 'dragon' | 'fudanCap' | 'tuxedoCat'
 *
 * Changing an outfit never rebuilds the student. Each piece is built on first
 * use, cached, and then only shown or hidden, so root, the wrist nodes, the
 * colours materials and the animation state all stay as they were.
 * player.colors is still [hair, shirt, pack]. Both hairstyles share the hair
 * material. The default top and the varsity jacket body share the shirt
 * material. The two animal hoodies keep their own theme colours.
 */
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

// ---- Wardrobe helpers ------------------------------------------------------
// Geometry and fixed-colour materials are shared by every student. Materials
// a player can recolour are never put in these caches.
function shape(key,make){
 if(!shapes.has(key))shapes.set(key,make())
 return shapes.get(key)
}
const plush=new Map()
// Matte short-pile fabric for hats and hoodie details.
function felt(color){
 if(!plush.has(color))plush.set(color,new T.MeshStandardMaterial({color,roughness:.93}))
 return plush.get(color)
}
function mesh(parent,geometry,material,x=0,y=0,z=0,sx=1,sy=1,sz=1){
 if(typeof material!=='object'){
   if(!paint.has(material))paint.set(material,new T.MeshStandardMaterial({color:material,roughness:.78}))
   material=paint.get(material)
 }
 const m=new T.Mesh(geometry,material)
 m.position.set(x,y,z);m.scale.set(sx,sy,sz)
 m.castShadow=m.receiveShadow=true;parent.add(m);return m
}
// Upper hemisphere of radius 1. Scale it by the crown radii.
const dome=()=>shape('dome',()=>new T.SphereGeometry(1,36,14,0,pi*2,0,pi/2))
// Horizontal ring of radius 1, for hat brims and rolled edges.
const roll=()=>shape('roll',()=>new T.TorusGeometry(1,.1,10,48).rotateX(pi/2))
// Flat round disc facing -z.
const disc=()=>shape('disc',()=>new T.CylinderGeometry(.5,.5,1,28).rotateX(pi/2))
// Upper half ring facing -z, for the pocket opening.
const arc=()=>shape('arc',()=>new T.TorusGeometry(.5,.07,8,20,pi))
// Half ring behind the neck, for the folded hood.
const hood=()=>shape('hood',()=>new T.TorusGeometry(1,.17,10,30,pi).rotateX(pi/2))
const horn=()=>shape('horn',()=>new T.CapsuleGeometry(.058,.085,4,12))
const tie=()=>shape('tie',()=>new T.TorusGeometry(.066,.027,8,20).rotateX(pi/2))
function roundedPolygon(points,k){
 const s=new T.Shape(),n=points.length
 points.forEach((p,i)=>{
   const a=points[(i+n-1)%n],b=points[(i+1)%n]
   const x0=p[0]+(a[0]-p[0])*k,y0=p[1]+(a[1]-p[1])*k
   if(i)s.lineTo(x0,y0);else s.moveTo(x0,y0)
   s.quadraticCurveTo(p[0],p[1],p[0]+(b[0]-p[0])*k,p[1]+(b[1]-p[1])*k)
 })
 s.closePath();return s
}
// Rounded triangle about one unit across, standing on y=0 and centred in z.
const ear=()=>shape('ear',()=>new T.ExtrudeGeometry(roundedPolygon([[-.5,0],[.5,0],[.04,.9]],.3),
 {depth:.16,bevelEnabled:true,bevelThickness:.07,bevelSize:.06,bevelSegments:3,curveSegments:8}).translate(0,0,-.08))
// Cap peak: a D shape that reaches 0.62 forward (-z) and curves down at the sides.
const peak=()=>shape('peak',()=>{
 const s=new T.Shape();s.moveTo(-.47,0)
 for(let i=1;i<=24;i++){const t=pi*i/24;s.lineTo(-.47*Math.cos(t),.62*Math.sin(t))}
 s.closePath()
 const g=new T.ExtrudeGeometry(s,{depth:.022,bevelEnabled:true,bevelThickness:.011,bevelSize:.013,bevelSegments:2,curveSegments:4})
 g.rotateX(-pi/2).translate(0,-.011,0)
 const p=g.attributes.position
 for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);p.setY(i,p.getY(i)-.3*x*x-.06*z*z)}
 return g
})
// Crown seam from the rim to the button, on a unit sphere.
const seam=()=>shape('seam',()=>new T.TubeGeometry(new T.CatmullRomCurve3(
 Array.from({length:9},(_,i)=>{const e=pi/2*i/8;return new T.Vector3(0,Math.sin(e)*1.008,-Math.cos(e)*1.008)})),24,.011,5,false))
function outline(path,w,d,r){
 const x=w/2,z=d/2
 path.moveTo(-x+r,-z);path.lineTo(x-r,-z);path.absarc(x-r,-z+r,r,-pi/2,0)
 path.lineTo(x,z-r);path.absarc(x-r,z-r,r,0,pi/2)
 path.lineTo(-x+r,z);path.absarc(-x+r,z-r,r,pi/2,pi)
 path.lineTo(-x,-z+r);path.absarc(-x+r,-z+r,r,pi,pi*1.5)
 return path
}
// Thin stripe that wraps a rounded box of footprint w×d with corner radius r.
function band(parent,material,w,d,r,y,h=.013,t=.007){
 const g=shape(['band',w,d,r,h,t].join(),()=>{
   const s=outline(new T.Shape(),w+2*t,d+2*t,r+t)
   s.holes.push(outline(new T.Path(),w-2*t,d-2*t,Math.max(.002,r-t)))
   return new T.ExtrudeGeometry(s,{depth:h,bevelEnabled:false,curveSegments:5}).rotateX(-pi/2).translate(0,-h/2,0)
 })
 return mesh(parent,g,material,0,y,0)
}
// Tube along a curve, tapering from r0 to r1, for the cat tail.
function tube(key,curve,from,to,r0,r1){
 return shape(key,()=>{
   const segments=18,sides=9
   const span=new T.CatmullRomCurve3(Array.from({length:9},(_,i)=>curve.getPointAt(from+(to-from)*i/8)))
   const g=new T.TubeGeometry(span,segments,1,sides,false),p=g.attributes.position,c=new T.Vector3()
   for(let i=0;i<=segments;i++){
     span.getPointAt(i/segments,c)
     const r=r0+(r1-r0)*i/segments
     for(let j=0;j<=sides;j++){
       const k=i*(sides+1)+j
       p.setXYZ(k,c.x+(p.getX(k)-c.x)*r,c.y+(p.getY(k)-c.y)*r,c.z+(p.getZ(k)-c.z)*r)
     }
   }
   return g
 })
}
// Block letter F with raised strokes, reading correctly from the front (-z side).
function letterF(parent,material,size,depth){
 const g=group(parent),r=Math.min(depth,size*.2)*.4
 part(g,material,.2*size,0,0,.22*size,size,depth,r)
 part(g,material,-.06*size,.4*size,0,.62*size,.2*size,depth,r)
 part(g,material,-.02*size,.02*size,0,.46*size,.19*size,depth,r)
 return g
}
// Point and outward normal on an ellipsoid crown of radii R. a is the azimuth
// from the front (-z) toward +x and e the elevation above the rim.
function surface(R,a,e){
 const p=new T.Vector3(R[0]*Math.cos(e)*Math.sin(a),R[1]*Math.sin(e),-R[2]*Math.cos(e)*Math.cos(a))
 return [p,new T.Vector3(p.x/R[0]**2,p.y/R[1]**2,p.z/R[2]**2).normalize()]
}
const up=new T.Vector3(0,1,0),fore=new T.Vector3(0,0,-1),aft=new T.Vector3(0,0,1)
// Flattened piece lying on the crown, its thin axis along the surface normal.
function decal(frame,c,R,a,e,w,h,d,spin=0,out=0){
 const [p,n]=surface(R,a,e),m=part(frame,c,0,0,0,w,h,d,-1)
 m.position.copy(p).addScaledVector(n,out)
 m.quaternion.setFromUnitVectors(n.z>0?aft:fore,n);m.rotateZ(spin)
 return m
}
// Piece standing out of the crown, its local y along dir (the normal by default).
function sprout(frame,m,R,a,e,lift,bend){
 const [p,n]=surface(R,a,e)
 if(bend)n.add(bend).normalize()
 m.position.copy(p).addScaledVector(n,lift)
 m.quaternion.setFromUnitVectors(up,n)
 return m
}

// Theme colours.
const ivory=0xf6efdc,red=0xc8323c,pearl=0xe8e3d4
const butter=0xffd45c,cream=0xf7e2b0,deepButter=0xf0be45,mint=0x9fe3c4,ember=0xff9440
const cat=0x242428,snow=0xf7f4ec,rose=0xf4a3b6,amber=0xf2bf3f
const fudanBlue=0x173a7c,fudanDeep=0x0f2a5e
export const CHOICES={
 character:['default','female'],
 outfit:['default','varsity','dragon','tuxedoCat'],
 hat:['none','dragon','fudanCap','tuxedoCat']
}

export function student(npc=false,colors=['#252439','#fff7e7','#ff9c19']){
 const root=group(scene),rig=group(root),body=group(rig,0,.89),head=group(body,0,1.03)
 const [hair,shirt,pack]=colors.map(color=>new T.MeshStandardMaterial({color}))
 // Hair tip at ~2.75 model units. Keep the original stylised proportions
 // at a standing height of 1.74 m. Wheels are scaled independently.
 rig.scale.setScalar(1.74/2.75)
 const arms=[],legs=[],sleeves=[],forearms=[]
 // The default hair sits in its own group so a hat can swap it for a lower cut.
 const hairCrown=group(head)
 const shade=new T.Mesh(new T.CircleGeometry(1,28),new T.MeshBasicMaterial({color:0x421f11,transparent:true,opacity:.17,depthWrite:false}))
 shade.rotation.x=-pi/2;shade.position.y=.029;shade.scale.set(.365,.27,1);root.add(shade)
 const torso=part(body,shirt,0,.37,0,.78,.78,.49,.18)
 part(body,ink,0,.02,0,.72,.26,.46,.086)
 part(body,skin,0,.79,0,.29,.24,.29,-1)
 part(head,skin,0,.055,-.04,.96,.88,.89,.365)
 part(hairCrown,hair,0,.22,.059,1.045,.94,1.006,.38)
 part(hairCrown,hair,0,.4,-.071,1.07,.74,1,-1)
 for(let s of [-1,1]){
   part(head,skin,.473*s,.01,-.065,.171,.222,.161,-1)
   part(hairCrown,hair,.432*s,.21,-.258,.176,.45,.22,-1)
   part(head,ink,.198*s,.01,-.472,.066,.115,.045,-1)
   part(head,0xf58f77,.284*s,-.063,-.43,.116,.06,.039,-1)
   part(body,pack,s*.283,.47,0,.092,.6,.543,.045)
   let a=group(body,s*.46,.596,0);arms.push(a)
   sleeves.push(part(a,shirt,0,-.105,0,.235,.36,.34,.089))
   forearms.push(part(a,skin,0,-.402,0,.18,.405,.204,.08))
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
 for(let i=-2;i<=2;i++)part(hairCrown,hair,i*.153,.31,-.428+Math.abs(i)*.032,.275,.4+.09*Math.cos(i*2),.2,-1).rotation.z=-.5
 for(let i=-3;i<=3;i++)part(hairCrown,hair,i*.135,.058,.433-i*i*.017,.22,.48,.21,-1).rotation.z=-.2
 part(hairCrown,hair,-.06,.757,-.042,.32,.14,.17,-1).rotation.z=.49
 part(hairCrown,hair,.076,.74,-.038,.22,.121,.15,-1).rotation.z=-.54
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

 // ---- Wardrobe ------------------------------------------------------------
 // Pieces are built the first time they are worn, then only shown or hidden.
 // NPCs never call setAppearance, so they build none of this.
 const look={character:'default',outfit:'default',hat:'none'}
 const built=new Map([
   ['hair:default:crown',[hairCrown]],
   ['outfit:default',[torso,...sleeves,...forearms]]
 ])
 let trim=null,trimLight=null,tail=null,ponytail=null
 // The varsity stripes, piping and badge ring use a contrast colour taken
 // from the jacket body: cream on dark colours, navy on light colours.
 const navyTrim=new T.Color(0x1f2d55),creamTrim=new T.Color(0xfff3dc)
 function syncTrim(){
   if(!trim)return
   const c=shirt.color,light=.2126*c.r+.7152*c.g+.0722*c.b>.42
   if(light===trimLight)return
   trimLight=light;trim.color.copy(light?navyTrim:creamTrim)
 }
 // Long sleeve on one arm: upper sleeve, forearm and a ribbed cuff above the hand.
 function sleeve(arm,c,cuff,wide=0){
   part(arm,c,0,-.12,0,.255+wide,.4,.345+wide*.6,.1)
   part(arm,c,0,-.36,0,.225+wide,.3,.25+wide,.09)
   part(arm,cuff,0,-.5,0,.215+wide,.085+wide*.3,.24+wide,.035)
 }

 // Hair worn under a hat: the crown volume, sideburns and nape are cut
 // lower so they stay inside every crown, and a short fringe shows below
 // the front rim. Hats are never scaled up to hide hair.
 function lowCap(g){part(g,hair,0,0,.045,.98,.5,.94,.24)}
 function defaultLow(){
   const g=group(head);lowCap(g)
   for(let i=-2;i<=2;i++)part(g,hair,i*.15,.165,-.435+Math.abs(i)*.03,.3,.22,.13,-1).rotation.z=-.35
   for(const s of [-1,1])part(g,hair,.44*s,.1,-.258,.17,.32,.2,-1)
   for(let i=-3;i<=3;i++)part(g,hair,i*.13,.0,.425-i*i*.017,.21,.4,.2,-1).rotation.z=-.2
   return [g]
 }
 // Female hair: a side-swept fringe that parts on her left, strands by the
 // cheeks that flick outward, and a short low ponytail with a hair tie.
 function femaleCommon(){
   const g=group(head)
   for(const s of [-1,1]){
     part(g,hair,s*.462,.04,-.275,.12,.42,.13,-1).rotation.z=s*.1
     part(g,hair,s*.5,-.17,-.262,.075,.15,.085,-1).rotation.z=s*.75
   }
   ponytail=group(g,0,.01,.535)
   ponytail.rotation.x=-.35
   mesh(ponytail,tie(),0xe5554e,0,0,.025)
   part(ponytail,hair,0,-.02,.03,.15,.11,.15,-1)
   part(ponytail,hair,0,-.14,.07,.19,.29,.17,-1)
   part(ponytail,hair,-.055,-.27,.1,.085,.15,.085,-1).rotation.z=-.55
   part(ponytail,hair,.055,-.27,.1,.085,.15,.085,-1).rotation.z=.55
   part(ponytail,hair,0,-.29,.13,.08,.14,.08,-1).rotation.x=-.6
   return [g]
 }
 // Nape hair gathered toward the hair tie.
 function nape(g,y,h){
   for(const s of [-1,1])part(g,hair,s*.29,y,.42,.28,h,.21,-1).rotation.z=s*.45
   part(g,hair,0,y-.03,.49,.34,h*.8,.18,-1)
 }
 function femaleCrown(){
   const g=group(head)
   part(g,hair,0,.22,.062,1.04,.93,1,.38)
   part(g,hair,0,.45,-.01,1.05,.66,.95,-1)
   // The fringe sweeps from the parting down to the opposite temple; the
   // short side falls away from the parting and leaves more forehead showing.
   const fringe=[[-.12,.45,-.47,.3,.2,-.25],[.06,.39,-.49,.36,.21,-.42],[.24,.31,-.47,.32,.2,-.62],[.37,.2,-.43,.22,.2,-.95]]
   for(const [x,y,z,w,h,r] of fringe)part(g,hair,x,y,z,w,h,.2,-1).rotation.z=r
   part(g,hair,.42,.07,-.38,.13,.25,.15,-1).rotation.z=.35
   part(g,hair,-.33,.37,-.43,.2,.25,.18,-1).rotation.z=-.4
   part(g,hair,-.43,.22,-.37,.12,.22,.14,-1).rotation.z=-.2
   part(g,hair,-.2,.7,-.1,.16,.08,.38,-1).rotation.z=.25
   nape(g,.06,.42)
   return [g]
 }
 function femaleLow(){
   const g=group(head);lowCap(g)
   const fringe=[[-.2,.21,-.425,.3,.15,-.3],[0,.215,-.45,.32,.15,-.4],[.18,.18,-.445,.3,.15,-.55],[.33,.13,-.41,.2,.16,-.85]]
   for(const [x,y,z,w,h,r] of fringe)part(g,hair,x,y,z,w,h,.12,-1).rotation.z=r
   part(g,hair,.39,.08,-.39,.12,.24,.13,-1).rotation.z=.35
   part(g,hair,-.37,.15,-.4,.14,.22,.13,-1).rotation.z=-.22
   nape(g,-.01,.34)
   return [g]
 }

 // Fudan varsity jacket: snap front, ivory long sleeves, striped rib collar,
 // cuffs and hem, and a raised F badge on the left chest.
 function varsity(){
   if(!trim){trim=new T.MeshStandardMaterial({color:creamTrim,roughness:.8});syncTrim()}
   const b=group(body),parts=[b]
   part(b,shirt,0,.41,0,.8,.74,.515,.14)
   part(b,shirt,0,.005,0,.77,.11,.5,.05)
   band(b,trim,.77,.5,.05,-.012);band(b,trim,.77,.5,.05,.022)
   part(b,0x121a30,0,.41,-.259,.012,.6,.01)
   for(const s of [-1,1]){
     part(b,trim,s*.019,.41,-.261,.011,.62,.012)
     // V of the rib collar under the chin, with two stripes on each side.
     const v=part(b,shirt,s*.058,.6,-.262,.075,.2,.03,.012);v.rotation.z=s*.48;v.rotation.x=-.12
     part(v,trim,-.015,0,-.016,.008,.2,.006)
     part(v,trim,.015,0,-.016,.008,.2,.006)
     // Slanted welt pockets with contrast piping.
     part(b,trim,s*.17,.22,-.26,.12,.026,.014,.006).rotation.z=-s*.55
   }
   for(const y of [.55,.43,.31,.19])part(b,pearl,0,y,-.264,.048,.048,.022,-1)
   const badge=group(b,-.15,.48,-.2575)
   mesh(badge,disc(),red,0,0,-.006,.155,.155,.016)
   mesh(badge,disc(),trim,0,0,-.012,.128,.128,.016)
   letterF(badge,shirt,.078,.016).position.z=-.022
   arms.forEach((a,i)=>{
     const s=i?1:-1,g=group(a);parts.push(g)
     sleeve(g,ivory,shirt)
     band(g,trim,.215,.24,.035,-.482,.011,.006);band(g,trim,.215,.24,.035,-.516,.011,.006)
     // Sleeve patch on the outside of the left upper arm, seen from behind.
     if(s<0){
       part(g,red,-.13,-.1,.02,.02,.13,.12,.008)
       part(g,trim,-.137,-.1,.02,.012,.09,.08,.005)
     }
   })
   return parts
 }
 // Butter-yellow dragon hoodie: loose fit, cream oval belly with a curved
 // pocket, small orange fins on the shoulders and a hood folded behind the neck.
 function dragon(){
   const b=group(body),parts=[b]
   part(b,butter,0,.35,0,.84,.82,.515,.16)
   part(b,deepButter,0,-.07,0,.8,.1,.5,.045)
   part(b,cream,0,.31,-.232,.44,.5,.1,-1)
   // Kangaroo pocket: a shallow arched opening across the lower belly.
   mesh(b,arc(),0xd9b26a,0,.12,-.276,.36,.13,.4)
   for(const s of [-1,1])part(b,0xd9b26a,s*.18,.07,-.27,.016,.1,.016)
   mesh(b,hood(),felt(butter),0,.775,.02,.43,.7,.44)
   part(b,felt(ember),0,.86,.47,.045,.13,.15,-1)
   arms.forEach((a,i)=>{
     const s=i?1:-1,g=group(a);parts.push(g)
     sleeve(g,butter,deepButter,.02)
     part(g,felt(ember),s*.02,.105,.0,.045,.16,.19,-1)
     part(g,felt(ember),s*.02,.07,.12,.04,.1,.12,-1)
   })
   return parts
 }
 // Tuxedo-cat hoodie: black body with a white bib, one black and one white
 // sleeve, pink paw prints and a short tail curling out from under the pack.
 function paw(parent,x,y,z,side){
   const g=group(parent,x,y,z)
   if(side)g.rotation.y=side*pi/2
   part(g,rose,0,0,0,.07,.058,.02,-1)
   for(const [dx,dy] of [[-.038,.045],[0,.06],[.038,.045]])part(g,rose,dx,dy,0,.028,.03,.018,-1)
   return g
 }
 function tuxedoCat(){
   const b=group(body),parts=[b]
   part(b,cat,0,.36,0,.82,.8,.515,.16)
   part(b,cat,0,-.04,0,.78,.1,.5,.045)
   part(b,snow,.045,.46,-.236,.38,.42,.08,-1)
   part(b,snow,.27,.71,.0,.3,.16,.46,-1)
   paw(b,-.16,.13,-.262)
   paw(b,-.1,.24,-.262).rotation.z=.3
   arms.forEach((a,i)=>{
     const s=i?1:-1,g=group(a);parts.push(g)
     if(s<0)sleeve(g,cat,snow,.01)
     else{
       sleeve(g,snow,cat,.01)
       paw(g,.139,-.14,.03,1)
     }
   })
   // The tail leaves the hem under the pack on the student's right and curls up.
   tail=group(b,.2,-.02,.24)
   const path=new T.CatmullRomCurve3([[0,0,0],[.15,-.045,.12],[.28,.0,.28],[.36,.14,.32],[.34,.28,.27]].map(p=>new T.Vector3(...p)))
   mesh(tail,tube('tail:fur',path,0,.76,.052,.042),cat)
   mesh(tail,tube('tail:tip',path,.75,1,.042,.034),snow)
   part(tail,snow,...path.getPointAt(1).toArray(),.068,.068,.068,-1)
   parts.push(tail)
   return parts
 }

 // Hats hang from the head on a frame tipped back by `tilt`: the front rim
 // sits above the brows and the back rim drops toward the nape.
 function frame(tilt){const f=group(head,0,.2,.03);f.rotation.x=tilt;return f}
 function crown(f,R,material){
   const m=mesh(f,dome(),material,0,0,0,...R);m.userData.crown=R;return m
 }
 // Soft butter-yellow dragon hat with mint horns, three orange fins from the
 // top to the nape, ear flaps and small eyes above the brim.
 function dragonHat(){
   const f=frame(.2),R=[.575,.64,.585]
   crown(f,R,felt(butter))
   mesh(f,roll(),felt(cream),0,.012,0,R[0]+.006,.7,R[2]+.006)
   for(const [e,s] of [[1.28,.32],[.9,.25],[.52,.18]])
     sprout(f,part(f,felt(ember),0,0,0,.065,s,s*1.05,-1),R,pi,e,0)
   for(const s of [-1,1]){
     sprout(f,mesh(f,horn(),felt(mint)),R,s*.5,1.02,.055,new T.Vector3(s*.25,.35,.2))
     const flap=sprout(f,part(f,felt(butter),0,0,0,.15,.25,.065,-1),R,s*pi/2,.25,.07,new T.Vector3(s*.9,.6,0))
     part(flap,felt(cream),0,.02,-.35,.62,.62,.5,-1)
     decal(f,0x2a2230,R,s*.24,.33,.07,.08,.05)
     decal(f,white,R,s*.23,.37,.022,.022,.02,0,.018)
   }
   return [f]
 }
 // Six-panel Fudan cap: deep blue crown with stitched seams, a button on
 // top, a gently curved peak toward -z, a raised white F on the front, and a
 // strap across the back opening so the ponytail can pass beneath it.
 function fudanCap(){
   const f=frame(.17),R=[.555,.5,.57],blue=felt(fudanBlue)
   const shell=group(f);shell.scale.set(...R)
   mesh(shell,dome(),blue).userData.crown=[1,1,1]
   for(let k=0;k<6;k++)mesh(shell,seam(),felt(fudanDeep)).rotation.y=pi/6+k*pi/3
   part(f,blue,0,R[1]-.006,0,.075,.04,.075,-1)
   mesh(f,peak(),blue,0,0,-.28).rotation.x=-.3
   const [p,n]=surface(R,0,.5)
   const F=letterF(f,felt(0xfdfbf3),.2,.034)
   F.position.copy(p).addScaledVector(n,.006);F.rotation.x=Math.atan2(n.y,-n.z)
   // Back opening: dark lining above the rim, crossed by the adjuster strap.
   decal(f,0x0b1a3a,R,pi,0,.27,.3,.02)
   decal(f,blue,R,pi,.1,.32,.06,.032,0,.006)
   decal(f,0xc3c7ce,R,pi+.12,.1,.065,.05,.04,0,.016)
   return [f]
 }
 // Tuxedo-cat beanie: black short pile, rounded ears with pink insides, an
 // uneven white blaze, pink nose, short whiskers and a white patch behind
 // the right ear that shows from the back.
 function catHat(){
   const f=frame(.2),R=[.565,.6,.575]
   crown(f,R,felt(cat))
   mesh(f,roll(),felt(0x2e2e33),0,.012,0,R[0]+.006,.65,R[2]+.006)
   for(const s of [-1,1]){
     const [p]=surface(R,s*.78,.98),g=group(f)
     g.position.copy(p);g.position.y-=.035
     g.rotation.set(.18,-s*.55,-s*.3)
     mesh(g,ear(),felt(cat),0,0,0,.3,.3,.3)
     mesh(g,ear(),felt(rose),0,.035,-.03,.18,.18,.12)
     if(s>0)part(g,felt(snow),0,.06,.035,.17,.1,.04,-1)
   }
   // White patch behind the right ear, seen from the back.
   decal(f,felt(snow),R,1.45,.86,.24,.2,.06,.4)
   // Uneven blaze: white muzzle wider on the right, a stripe between the
   // eyes leaning left, and a splash over the right eye.
   decal(f,felt(snow),R,-.07,.16,.15,.12,.05)
   decal(f,felt(snow),R,.11,.17,.22,.15,.05,.2)
   decal(f,felt(snow),R,.02,.42,.09,.3,.05,.18)
   decal(f,felt(snow),R,.3,.56,.17,.13,.05,-.5)
   decal(f,felt(rose),R,0,.2,.075,.052,.05,0,.012)
   for(const s of [-1,1]){
     decal(f,amber,R,s*.22,.37,.072,.088,.04,0,.004)
     decal(f,0x1c1c20,R,s*.22,.37,.022,.062,.03,0,.016)
     const [p,n]=surface(R,s*.12,.18)
     for(const k of [-1,1]){
       const w=part(f,0x9a9aa2,0,0,0,.16,.011,.011)
       w.position.copy(p).addScaledVector(n,.016);w.position.x+=s*.07;w.position.y+=k*.013
       w.rotation.set(0,-s*.3,s*k*.16)
     }
   }
   return [f]
 }

 const pieces={
   'hair:default:low':defaultLow,'hair:female':femaleCommon,
   'hair:female:crown':femaleCrown,'hair:female:low':femaleLow,
   'outfit:varsity':varsity,'outfit:dragon':dragon,'outfit:tuxedoCat':tuxedoCat,
   'hat:dragon':dragonHat,'hat:fudanCap':fudanCap,'hat:tuxedoCat':catHat
 }
 function wanted(key){
   const [kind,name,layer]=key.split(':'),capped=look.hat!=='none'
   if(kind==='hair')return look.character===name&&(!layer||(layer==='crown')!==capped)
   return look[kind]===name
 }
 function refresh(){
   for(const key of Object.keys(pieces))if(!built.has(key)&&wanted(key))built.set(key,pieces[key]())
   for(const [key,nodes] of built){const on=wanted(key);for(const n of nodes)n.visible=on}
   syncTrim()
 }
 function setAppearance(patch={}){
   for(const field in CHOICES)if(patch&&CHOICES[field].includes(patch[field]))look[field]=patch[field]
   refresh()
   return {...look}
 }
 function getAppearance(){return {...look}}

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
  // Wardrobe motion only turns existing nodes; nothing is allocated here.
  syncTrim()
  if(ponytail){
    // Hang against the head's pitch, swing with the stride and stream back in flight.
    ponytail.rotation.x=-.35-head.rotation.x-fast*.7
    ponytail.rotation.z=wave*.16+.04*Math.sin(t*1.7)
  }
  if(tail){
    // Tuck the tail away on the bike and the scooter so the seat and wheel stay clear.
    tail.visible=look.outfit==='tuxedoCat'&&!riding
    tail.rotation.y=.12*Math.sin(t*1.9)+wave*.12
    tail.rotation.z=.06*Math.sin(t*1.3)
  }
 }
 return {root,wrist,wrists,animate,colors:[hair,shirt,pack],setAppearance,getAppearance}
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
