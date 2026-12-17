import {paintGround} from './paving.js'
import {silhouettes} from './air.js'
import * as T from './vendor/three.module.min.js'
import {branch} from './air.js'
import {terrain} from './relief.js'
import {features,block} from './layout.js'

let state=78129
const random=()=>((state=Math.imul(state,1664525)+1013904223)>>>0)/4294967296
const span=(a,b)=>a+(b-a)*random()
const turn=Math.PI*2
const trees=[],bushes=[],cells=[],planes=[],redwoods=[]
const breeze={value:0}
export function redwood(x,z,s){
 redwoods.push({x,z,s,rise:1.46,angle:random()*turn,tint:span(.91,1.11)})
 block(x,z,.52*s,.52*s)
}
export function planeTree(x,z,s){
 planes.push({x,z,s,angle:random()*turn,tint:span(.93,1.18),rise:span(.96,1.1)})
 block(x,z,.64*s,.64*s)
}
export function tree(x,z,s,rise=1,autumn=false){
 // A smaller, upright crown leaves gaps between older spreading trees.
 const form=Math.sin(x*8.1+z*1.7)
 const spread=.81+.145*form
 trees.push({x,z,s,rise:rise*(.97-.105*form),spread,autumn,angle:random()*turn,tint:span(.71,1.12)})
 block(x,z,.82*s,.82*s)
}
export function hedge(x,z,r){bushes.push({x,z,s:r,angle:random()*turn,tint:span(.74,1.16)})}
function tile(size,fn,linear=false){
 const c=document.createElement('canvas');c.width=c.height=size
 fn(c.getContext('2d'),size)
 const t=new T.CanvasTexture(c)
 if(!linear)t.colorSpace=T.SRGBColorSpace
 t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4
 return t
}
// Seamless multiscale noise for weather, stone aggregate, grass and bark.
function noiseTile(c,n){
 const image=c.createImageData(n,n),d=image.data
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   const i=4*(y*n+x),v=random()*255
   d[i]=v;d[i+1]=random()*255;d[i+2]=random()*255;d[i+3]=255
 }
 c.putImageData(image,0,0)
}
function canopy(c,n){
 const branch=(x,y,tx,ty,w)=>{
   c.strokeStyle='#564834';c.lineWidth=w;c.beginPath();c.moveTo(x,y)
   c.quadraticCurveTo(x*.46+tx*.54+span(-12,12),y*.5+ty*.5,tx,ty);c.stroke()
 }
 const leaves=[]
 for(let j=0;j<14;j++){
   const a=j*2.4,r=span(95,195)
   const x=256+Math.sin(a)*r,y=250+Math.cos(a)*r*.9
   branch(253,286,x,y,3.2)
   for(let k=0;k<11;k++){
    const u=x+span(-54,54),v=y+span(-49,49)
    branch(x,y,u,v,1.6)
    for(let i=0;i<19;i++){
     const a=turn*random(),r=span(2,40)
     leaves.push([u+Math.sin(a)*r,v+Math.cos(a)*r,span(0,1)])
    }
   }
 }
 for(const [x,y,l] of leaves){
   if(x<15||x>497||y<15||y>497)continue
   const dist=Math.hypot(x-256,y-256)/256
   const light=14+dist*13+l*23+(256-y)*.027
   c.fillStyle='hsl('+span(75,119)+', '+span(29,53)+'%, '+light+'%)'
   c.beginPath();c.ellipse(x,y,span(2.8,6.2),span(6.7,13.7),span(-1.5,1.5),0,turn);c.fill()
 }
}
function bark(c,n){
 c.fillStyle='#766657';c.fillRect(0,0,n,n)
 for(let j=0;j<7200;j++){
  const x=span(-10,n+10),y=span(-40,n+40),h=span(4,100)
  c.strokeStyle=random()>.6?'rgba(202,192,150,.25)':'rgba(37,28,26,.31)'
  c.lineWidth=span(.6,5)
  c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+span(-6,6),y+h*.5,x+span(-7,7),y+h);c.stroke()
 }
}
// Author two meshes per tree species. The near version has tapered branches down to twigs.
function oak(detail,shrub=false,plane=false,conifer=false){
 const trunk=[],foliage=[]
 const part=(list,geo,color)=>{
  const rgb=new T.Color(color),data=geo.index?geo.toNonIndexed():geo
  for(let i=0;i<data.attributes.position.count;i++){
   list.push(data.attributes.position.getX(i),data.attributes.position.getY(i),data.attributes.position.getZ(i),
     data.attributes.normal.getX(i),data.attributes.normal.getY(i),data.attributes.normal.getZ(i),
     data.attributes.uv.getX(i),data.attributes.uv.getY(i),rgb.r,rgb.g,rgb.b)
  }
 }
 const vec=(x,y,z)=>new T.Vector3(x,y,z)
 function limb(a,b,r,s){
  const v=b.clone().sub(a),len=v.length(),mid=a.clone().lerp(b,.5)
  const g=new T.CylinderGeometry(s,r,len+.06,detail?9:5)
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(vec(0,1,0),v.normalize()))
  g.translate(...mid.toArray());part(trunk,g,0xffffff)
 }
 function clump(at,r,count){
  for(let i=0;i<count;i++){
   const a=turn*i/count,dx=Math.sin(a)*r*.23,dz=Math.cos(a)*r*.23
   const g=new T.PlaneGeometry(r*span(1.8,2.6),r*span(1.6,2.5))
   g.rotateZ(span(-1.2,1.2));g.rotateX(i===0?1.25:span(-.9,.9));g.rotateY(a)
   g.translate(at.x+dx,at.y+span(-.37,.37)*r,at.z+dz)
   // Light each cluster as a rounded crown, independent of the orientation
   // of its crossed cards, so there is no dark flat stripe at a crossing.
   const {position:pos,normal}=g.attributes
   for(let k=0;k<pos.count;k++){
     const n=vec(pos.getX(k)-at.x*.76,pos.getY(k)-at.y+r*.94,pos.getZ(k)-at.z*.76).normalize()
     normal.setXYZ(k,n.x,n.y,n.z)
   }
   const bright=shrub?.69:Math.min(1.28,.26+at.y*.081)
   part(foliage,g,new T.Color(bright,bright*.98,bright*.91))
  }
 }
 if(conifer){
   // Slender Metasequoia with tiers of drooping secondary boughs.
   limb(vec(0,-.18,0),vec(.07,13.11,.08),.305,.04)
   for(let i=0;i<(detail?38:21);i++){
     const u=i/(detail?38:21),h=2.68+10.36*u,a=i*2.4
     const r=(1.-u)*2.08+.36,x=r*Math.sin(a),z=r*Math.cos(a)
     const end=vec(x,h-.63+u,z)
     limb(vec(0,h,0),end,.059*(1.-u)+.017,.017)
     clump(end,detail?r*.43+.41:r*.47+.73,detail?3:2)
     if(detail)clump(vec(.35*x,h,.35*z),.78,2)
   }
   clump(vec(0,13.15,0),.87,4)
 }else if(plane){
  // Pollarded plane trees. Branches fork low and turn up over the lane.
  const base=vec(0,-.16,0),knee=vec(.08,1.42,0),fork=vec(-.11,3.32,.12)
  limb(base,knee,.41,.305);limb(knee,fork,.32,.284)
  for(let i=0;i<6;i++){
    const angle=i*2.4,dx=Math.cos(angle),dz=Math.sin(angle)
    const elbow=vec(dx*1.23,4.63+.34*(i%3),dz*1.16)
    const knuckle=vec(dx*1.58-dz*.25,6.37+.4*(i%2),dz*1.65+dx*.25)
    limb(fork,elbow,.194,.162);limb(elbow,knuckle,.173,.118)
    for(const s of [-1,1]){
      const bend=vec(dx*3-dz*s*1.2,7.39+span(0,.9),dz*3+dx*s*1.2)
      const tip=vec(dx*4.82-dz*s*1.55,9.05+span(.2,1.5),dz*4.82+dx*s*1.55)
      limb(knuckle,bend,.121,.081);limb(bend,tip,.088,.052)
      if(detail)for(let j=0;j<2;j++){
        const end=tip.clone().add(vec(-dx*j+span(-.94,.94),1.47+j*1.82,-dz*j+span(-.94,.94)))
        limb(bend,end,.069,.021);clump(end,2.26,3)
      }
      clump(tip,detail?2.15:3.21,3)
    }
  }
  clump(vec(0,12.15,0),4,detail?7:4)
 }
 else if(shrub)clump(vec(0,.68,0),1.18,6)
 else{
  const base=vec(0,-.15,0),knee=vec(.1,1.2,-.1),fork=vec(-.13,3.64,0)
  const crown=vec(.25,5.88,.18),leader=vec(-.16,8.53,-.12)
  limb(base,knee,.48,.327);limb(knee,fork,.33,.264)
  limb(fork,crown,.261,.192);limb(crown,leader,.197,.079)
  if(detail)for(let i=0;i<7;i++)limb(knee,vec(Math.sin(i*2.4)*.95,-.08,Math.cos(i*2.4)*.93),.24,.07)
  for(let i=0;i<(detail?10:6);i++){
   const a=i*2.4,r=i<6?span(3.2,5.17):span(1.26,3.45)
   const mid=vec(Math.cos(a)*r*.58,span(5,7.25)+i*.31,Math.sin(a)*r*.58)
   const tip=vec(Math.cos(a)*r,mid.y+span(1.1,3.3),Math.sin(a)*r)
   // Stagger the branch collars up the leader. Each bough turns upwards
   // after its first fork, leaving irregular gaps through the crown.
   const origin=fork.clone().lerp(crown,i<6?i*.133:.85)
   const elbow=origin.clone().lerp(mid,.54)
   elbow.x+=.32*Math.sin(a);elbow.z-=.32*Math.cos(a)
   elbow.y-=.24*Math.cos(a*2)
   if(detail){
    limb(origin,elbow,.147,.119);limb(elbow,mid,.121,.099)
   }else limb(origin,mid,.13,.095)
   if(detail){
    limb(mid,tip,.101,.032)
    for(let j=0;j<3;j++){
     const end=mid.clone().lerp(tip,.65).add(vec(span(-1.8,1.8),span(-.7,1.7),span(-1.8,1.8)))
     limb(mid,end,.063,.018);clump(end,span(1.14,1.93),2)
    }
   }
   clump(tip,detail?2.22:3.03,detail?4:3)
  }
  clump(vec(0,11.74,0),3.26,detail?7:3)
 }
 return [trunk,foliage].map(list=>{
   const geo=new T.BufferGeometry()
   const buf=new T.InterleavedBuffer(new Float32Array(list),11)
   for(const [key,n,o] of [['position',3,0],['normal',3,3],['uv',2,6],['color',3,8]])
    geo.setAttribute(key,new T.InterleavedBufferAttribute(buf,n,o))
   return geo
 })
}
// Thin only the leaves between the chase camera and the airborne rider.
const leafClearance={value:0}
// Detail settings: distance to switch to high-detail trees, and the share
// of grass blades drawn. Blades are in random order, so a prefix thins evenly.
const lawns=[]
let treeDetail=70,grassShare=1
export function setTreeDetail(d){treeDetail=d}
export function setGrass(k){
 grassShare=k
 for(const grass of lawns)grass.count=Math.floor(grass.userData.full*k)
}
// Fine blades for the lawns visible at walking height. All clumps on a
// lawn share one geometry and draw call. Fade into the turf beyond 23 m.
function lawnGrass(scene){
 const p=[],rgb=[]
 for(let i=0;i<16;i++){
   const a=random()*turn,x=span(-.14,.14),z=span(-.14,.14),h=span(.042,.115)
   const u=.011*Math.cos(a),v=.011*Math.sin(a)
   p.push(x+u,0,z+v,x-u,0,z-v,x+v*5,h,z-u*5)
   rgb.push(.16,.23,.073,.16,.23,.073,.48,.63,.21)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 // Tilted blade normals share the illumination of the turf.
 const normals=new Float32Array(p.length)
 for(let j=1;j<p.length;j+=3)normals[j]=1
 g.setAttribute('normal',new T.BufferAttribute(normals,3))
 mat.onBeforeCompile=shader=>{
   shader.uniforms.breeze=breeze
   shader.uniforms.bladeSnow=snow
   shader.vertexShader='uniform float breeze,bladeSnow;\n'+shader.vertexShader.replace('#include <project_vertex>',`
     vec3 base=instanceMatrix[3].xyz;
     transformed.y*=1.-smoothstep(8.,23.,distance(cameraPosition,base));
     // Settling snow buries the blades.
     transformed.y*=1.-.92*smoothstep(.15,.75,bladeSnow);
     float gust=sin(breeze*2.6+dot(base.xz,vec2(.74,.4)));
     transformed.xz+=vec2(.24,.13)*gust*transformed.y;
     #include <project_vertex>
   `)
   shader.fragmentShader='uniform float bladeSnow;\n'+shader.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\n if(!gl_FrontFacing)normal=-normal;\n diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.8,.83,.87),smoothstep(.05,.5,bladeSnow));')
   aerial(shader)
 }
 for(const [cx,cz,w,d,a] of [[-604,127.7,29,17,.22375],[136,-9,36,31,.021],[0,98,52,51,.017],
   [-364,-2,19,20,.01],[-352,6,16,13,.01],[-245,-.05,35,14,.01],
   [-266,-21,13,18,.01],[-225,-21,13,18,.01]]){
   const n=Math.floor(w*d*4.6),grass=new T.InstancedMesh(g,mat,n),o=new T.Object3D()
   // Only generate blades inside lawn pixels, excluding tree pockets
   // and the gaps in each strip left for pedestrian paths.
   const x0=Math.floor((cx+1060-w*.5-4)*2),z0=Math.floor((cz+610-d*.5-4)*2)
   const area=cover.image.getContext('2d').getImageData(x0,z0,Math.ceil(2*(w+8)),Math.ceil(2*(d+8)))
   let count=0
   for(let j=0;j<n;j++){
     const u=span(-w/2,w/2),v=span(-d/2,d/2)
     const x=cx+u*Math.cos(a)+v*Math.sin(a),z=cz-u*Math.sin(a)+v*Math.cos(a)
     const k=(Math.floor(2*(z+610))-z0)*area.width+Math.floor(2*(x+1060))-x0
     if(area.data[k*4+1]<185)continue
     if(Math.abs(cx)<1&&Math.abs(x)<4.3)continue
     if(cx===-245&&Math.abs(x+245.95+Math.max(0,z-2)*.81)<2.18)continue
     if(cx===-352&&z<2.66)continue
     o.position.set(x,terrain(x,z)-.014,z);o.rotation.y=random()*turn
     const fringe=Math.min(w/2-Math.abs(u),d/2-Math.abs(v))
     o.scale.setScalar(span(.44,1.04)*Math.min(1,.3+.37*fringe));o.updateMatrix()
     grass.setMatrixAt(count++,o.matrix)
   }
   grass.count=count;grass.receiveShadow=true
   grass.userData.full=count;lawns.push(grass)
   scene.add(grass)
   cells.push({x:cx,z:cz,meshes:[grass],level:2})
 }
}
export function forest(scene){
 const barkMat=new T.MeshLambertMaterial({map:tile(512,bark),vertexColors:true})
 const planeBark=barkMat.clone()
 planeBark.onBeforeCompile=shader=>{
   shader.vertexShader='varying float trunkY;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n trunkY=position.y;')
   shader.fragmentShader='varying float trunkY;\n'+shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n if(trunkY<1.24)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.73,.70,.61),.74);')
   aerial(shader)
 }
 barkMat.onBeforeCompile=shader=>aerial(shader)
 const leafMat=new T.MeshLambertMaterial({map:tile(512,canopy),vertexColors:true,side:T.DoubleSide,alphaTest:.46,emissive:0x0b1108})
 leafMat.map.anisotropy=2
 // Apply the same deformation in the directional shadow pass.
 const wind=shader=>{
   shader.uniforms.breeze=breeze
   shader.vertexShader='uniform float breeze;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     vec3 treeSite=instanceMatrix[3].xyz;
     float a=breeze+dot(treeSite.xz,vec2(.16,.08));
     float bend=.0044*position.y*sin(a+.31*position.y)+.012*sin(2.61*a+position.x);
     transformed.xz+=vec2(bend,.56*bend);
   `)
 }
 const depth=new T.MeshDepthMaterial({map:leafMat.map,alphaTest:.46,depthPacking:T.RGBADepthPacking,side:T.DoubleSide})
 depth.onBeforeCompile=wind
 leafMat.onBeforeCompile=shader=>{
   wind(shader)
   aerial(shader)
   shader.uniforms.leafClearance=leafClearance
   shader.uniforms.sunVector=solar
   shader.uniforms.leafNight=night
   shader.uniforms.leafWet=wet
   shader.uniforms.leafSnow=snow
   shader.fragmentShader='uniform vec3 sunVector;uniform float leafNight,leafWet,leafSnow;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
     vec3 sunDir=normalize(mat3(viewMatrix)*sunVector);
     // Sunlight through leaves; the moon and an overcast sky barely show it.
     float backlight=pow(max(dot(-normalize(vViewPosition),sunDir),0.),4.)*(1.-.9*leafNight)*(1.-.85*leafWet);
     outgoingLight+=backlight*diffuseColor.rgb*vec3(.83,.67,.24);
     #include <opaque_fragment>
   `)
   shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_begin>',`#include <normal_fragment_begin>
     if(!gl_FrontFacing)normal=-normal;
     // Snow rests on the upper side of the crown, patchy at first.
     float leafUp=dot(normal,normalize(viewMatrix[1].xyz));
     float leafPatch=.5+.25*sin(vMapUv.x*21.+vMapUv.y*7.)+.25*sin(vMapUv.y*17.-vMapUv.x*5.);
     float leafCover=smoothstep(.05,.6,leafUp)*smoothstep(.0,.35,leafSnow*1.3-.3-.25*leafPatch);
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.78,.81,.85),leafCover*.9);`)
   shader.fragmentShader='uniform float leafClearance;\n'+shader.fragmentShader.replace('#include <alphatest_fragment>',`
     #include <alphatest_fragment>
     if(leafClearance>0. && vViewPosition.z<leafClearance+2.){
       float fade=smoothstep(leafClearance-1.,leafClearance+2.,vViewPosition.z);
       float dither=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
       if(dither>fade)discard;
     }`)
 }
 // Each 42 metre cell shares draw calls and changes detail independently.
 const models=[oak(false),oak(true),oak(true,true),oak(false,false,true),oak(true,false,true),null,oak(false,false,false,true),oak(true,false,false,true)]
 for(const group of [trees,bushes,planes,redwoods]){
  const buckets=new Map()
  for(const item of group){
    if(group!==bushes)branch(item.x,item.z,terrain(item.x,item.z)+11.7*item.s*item.rise*(.89+.12*item.tint))
    const key=[Math.floor(item.x/42),Math.floor(item.z/42)].join(',')
    if(!buckets.has(key))buckets.set(key,[])
    buckets.get(key).push(item)
  }
  for(const [k,items] of buckets){
    const [x,z]=k.split(',').map(n=>(Number(n)+.5)*42)
    const variants=group===redwoods?[6,7]:group===planes?[3,4]:group===trees?[0,1]:[2]
    for(const level of variants){
     const meshes=[]
     models[level].forEach((g,i)=>{
       if(!g.attributes.position.count)return
       const mesh=new T.InstancedMesh(g,i?leafMat:group===planes?planeBark:barkMat,items.length)
       mesh.castShadow=level%3!==0;mesh.receiveShadow=true
       if(i)mesh.customDepthMaterial=depth
       const temp=new T.Object3D()
       items.forEach(({x,z,s,angle,tint,rise=1,autumn,spread=group===planes?.88:1},j)=>{
         temp.position.set(x,terrain(x,z),z);temp.rotation.y=angle;temp.scale.set(s*spread*(.94+.14*Math.cos(angle*3)),s*(group===redwoods?1.14:rise)*(.89+.12*tint),s*spread*(.96+.13*Math.sin(angle*5)));temp.updateMatrix()
         mesh.setMatrixAt(j,temp.matrix)
         const hue=new T.Color(tint*(1+.118*Math.sin(angle*3)),tint,tint*(1.05+.167*Math.cos(angle)))
         if(i&&group===trees&&!autumn){
           const warm=.5+.5*Math.sin(x*.21-z*.33+angle)
           hue.multiply(new T.Color(.82+.41*warm,.84-.12*warm,.79-.21*warm))
         }else if(i)hue.multiply(group===redwoods?new T.Color(.61,.72,.86):autumn?new T.Color(3.47,.31,.33):new T.Color(.87,.81,.84))
         mesh.setColorAt(j,hue)
       })
       meshes.push(mesh);scene.add(mesh)
     })
     cells.push({x,z,meshes,level:level%3})
    }
  }
 }
 pavingPlan()
 lawnGrass(scene)
}
export function drawTrees(camera,reach=1){
 breeze.value=performance.now()*.00154
 leafClearance.value=camera.userData.leafClearance||0
 const near=treeDetail,far=330*reach
 for(const {x,z,meshes,level} of cells){
  const d=Math.hypot(camera.position.x-x,camera.position.z-z,camera.position.y*.35)
  const lawn=meshes[0]?.userData.full!==undefined
  const visible=level===0?d>=near&&d<far:level===1?d<near:lawn?grassShare>0&&d<98:d<Math.max(98,near*1.4)
  for(const mesh of meshes)mesh.visible=visible
 }
}
const noise=tile(512,noiseTile,true)
noise.anisotropy=2
// Occlusion is baked once into a local plan, keeping ground contact visible beyond the sun's shadow map.
const shade=tile(3072,(c,n)=>{c.fillStyle='#fff';c.fillRect(0,0,n,n)},true)
// R selects clay brick over neutral paving, G marks grass and B is soil.
// Bake once at two samples per metre. The brick joints themselves are
// in world space, so a close view never magnifies the low resolution plan.
const cover=new T.CanvasTexture(document.createElement('canvas'))
cover.image.width=3328
cover.image.height=3328
cover.anisotropy=4
function pavingPlan(){
 const c=cover.image.getContext('2d',{willReadFrequently:true})
 c.setTransform(2,0,0,2,1060*2,610*2)
 c.fillStyle='#000'
 c.fillRect(-1060,-610,1664,1664)
 paintGround(c,'#f00','#0f0')
 // Put the surveyed lawn polygons in this same material layer. Two
 // overlapping ground meshes at a 12 mm separation flicker in flight.
 c.fillStyle='#0f0'
 for(const f of features)if(f.layer==='green')for(const rings of f.parts){
   c.beginPath()
   for(const r of rings){
     c.moveTo(...r[0])
     for(const p of r)c.lineTo(...p)
     c.closePath()
   }
   c.fill('evenodd')
 }
 c.fillStyle='#00f'
 for(const side of [-1,1]){
   c.save()
   c.rotate(-.025)
   c.fillRect((side<0?-48:9)-3.4,136.52,39,1.48)
   c.fillRect((side<0?-44:4.6)-3.3,130.66,39.4,1.67)
   c.restore()
 }
 for(const {x,z,s} of bushes){
   c.beginPath()
   c.arc(x,z,Math.max(.52,s*.94),0,turn)
   c.fill()
 }
 // Stone-edged soil pockets, kept below the mapped roads and lawns.
 for(const group of [trees,planes,redwoods])for(const {x,z,s} of group){
   const r=Math.min(1.21,Math.max(.78,.91*s))
   c.save()
   c.translate(x,z)
   c.rotate(x< -490&&z>40?-.22375:-.025)
   c.fillStyle='#000'
   c.fillRect(-r-.21,-r-.21,2*r+.42,2*r+.42)
   c.fillStyle='#00f'
   c.fillRect(-r,-r,2*r,2*r)
   c.restore()
 }
 cover.needsUpdate=true
}
export function contactMap(){
 const c=shade.image.getContext('2d')
 c.scale(1.7,1.7);c.translate(1080,665)
 c.fillStyle='#818181';c.strokeStyle='#acacac';c.lineWidth=1.5
 c.shadowColor='#383838';c.shadowBlur=10
 for(const f of features)if(f.layer==='building'&&f.name!=='老校门')for(const p of f.parts){
  c.beginPath()
  for(const ring of p){c.moveTo(...ring[0]);for(const v of ring)c.lineTo(...v)}
  c.fill('evenodd');c.stroke()
 }
 // Near-field shadows under the piers and covered walks.
 c.fillStyle='#8a8a8a'
 for(let side of [-1,1]){
   for(let x of [5.19,8.11,9.7,11.4,13.1,14.8])c.fillRect(-232.77+side*x-.8,288.76,1.6,3.22)
   c.fillRect(-232.77+side*19.2-3.6,289.66,7.2,1.4)
 }
 c.fillStyle='#00000036'
 c.fillRect(-247,288,29,4.7)
 c.fillRect(-425,49,42,3)
 c.shadowBlur=0
 for(const group of [trees,bushes,planes,redwoods])for(const {x,z,s} of group){
   const r=group===bushes?s*1.65:s*6
   const grad=c.createRadialGradient(x,z,0,x,z,r)
   grad.addColorStop(0,'#000000aa');grad.addColorStop(.35,'#14141448');grad.addColorStop(1,'#22222200')
   c.fillStyle=grad;c.fillRect(x-r,z-r,2*r,2*r)
 }
 shade.needsUpdate=true
}
export const solar={value:new T.Vector3()},twilight={value:0}
// Night switches on lit windows, lamp pools and the star field. Wet (0..1)
// darkens and glosses surfaces under rain; ripple time drives the puddles.
export const night={value:0},wet={value:0},ripple={value:0}
// Snowfall (0 or 1) turns the sky to a pale overcast; snow (0..1) is how
// much has settled. It builds up on upward faces while it snows and thaws after.
export const snowfall={value:0},snow={value:0}
// Fire (0..1) sets a broad cloud deck alight from below at sundown.
export const fire={value:0}
// Pools of lamplight on the ground, in the same plan frame as the far shadows.
const pools=tile(2048,(c,n)=>{c.fillStyle='#000';c.fillRect(0,0,n,n)},true)
pools.wrapS=pools.wrapT=T.ClampToEdgeWrapping
export function lampPools(spots){
 const c=pools.image.getContext('2d')
 c.setTransform(1.12,0,0,1.12,1130*1.12,696*1.12)
 c.globalCompositeOperation='lighter'
 for(const [x,z] of spots){
   const grad=c.createRadialGradient(x,z,0,x,z,11)
   grad.addColorStop(0,'#ffffff');grad.addColorStop(.22,'#b4b4b4');grad.addColorStop(.6,'#2e2e2e');grad.addColorStop(1,'#000000')
   c.fillStyle=grad;c.fillRect(x-11,z-11,22,22)
 }
 pools.needsUpdate=true
}
// Forward scattering warms the haze toward the sun. The sky dome and every
// hazed surface use the same function, so the horizon has no visible seam.
export const glow={value:new T.Color()},horizon={value:new T.Color()}
const hazeTint=`
  uniform vec3 fogSun,fogGlow;
  vec3 hazeTint(vec3 ray,vec3 sun,vec3 base){
    float toward=max(dot(ray,sun),0.);
    return base+fogGlow*(.8*pow(toward,5.)+.55*pow(toward,36.));
  }
`
export function aerial(shader){
 shader.uniforms.fogSun=solar
 shader.uniforms.fogGlow=glow
 shader.fragmentShader=hazeTint+shader.fragmentShader.replace('#include <fog_fragment>',`
  #ifdef USE_FOG
    float fogFactor=smoothstep(fogNear,fogFar,vFogDepth);
    vec3 hazeSun=normalize(mat3(viewMatrix)*fogSun);
    gl_FragColor.rgb=mix(gl_FragColor.rgb,hazeTint(normalize(-vViewPosition),hazeSun,fogColor),fogFactor);
  #endif`)
}
// Metre-scale lime bloom, rain tracks and damp near the foot of a wall.
// Sample in world coordinates so repeated facade bays age independently.
function weather(shader){
 shader.uniforms.weatherNoise={value:noise}
 shader.uniforms.uWet=wet
 shader.uniforms.uSnow=snow
 shader.uniforms.uNight=night
 shader.vertexShader='varying vec3 siteMetres;\n'+shader.vertexShader.replace('#include <project_vertex>',`
   #ifdef USE_INSTANCING
     siteMetres=(instanceMatrix*vec4(transformed,1.)).xyz;
   #else
     siteMetres=transformed;
   #endif
   #include <project_vertex>
 `)
 shader.fragmentShader='varying vec3 siteMetres;uniform sampler2D weatherNoise;uniform float uWet,uNight,uSnow;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec3 site=siteMetres;
   vec3 axis=abs(normalize(cross(dFdx(site),dFdy(site))));
   float run=site.x+site.z*.87;
   vec2 weatherUV=vec2(run,site.y+site.z*.29);
   vec3 cloud=texture2D(weatherNoise,weatherUV*.00072).rgb;
   float wash=texture2D(weatherNoise,vec2(run*.016,site.y*.00054)).g;
   float bare=1.-smoothstep(.028,.105,diffuseColor.b-diffuseColor.r);
   float damp=(1.-smoothstep(.0,.68+cloud.g*1.13,site.y))*.31;
   float streak=smoothstep(.49,.86,wash)*(.04+.21*cloud.b);
   vec3 rainTint=vec3(1.)-vec3(.93,.97,1.05)*(damp+streak)+vec3(.24,.21,.155)*(cloud.r-.48);
   diffuseColor.rgb*=mix(vec3(1.),rainTint,bare*(1.-axis.y));
   if(axis.y>.985 && site.y>5.5){
     // Expansion joints and unevenly sun-bleached waterproofing.
     vec2 gridUV=site.xz/vec2(3.,4.);
     vec2 edge=abs(fract(gridUV+.5)-.5);
     vec2 aa=max(fwidth(gridUV),vec2(.002));
     vec2 seam=1.-smoothstep(vec2(.001),aa+.002,edge);
     float joint=max(seam.x/(1.+aa.x*65.),seam.y/(1.+aa.y*65.));
     float repair=texture2D(weatherNoise,(floor(gridUV)+.5)/512.).b;
     diffuseColor.rgb*=.91+.17*cloud.g+.094*(repair-.5)-joint*.34;
   }
   // Blue-grey glazing on walls: about half the rooms are lit after dark.
   float glassy=smoothstep(.012,.05,diffuseColor.b-diffuseColor.r)*(1.-smoothstep(.12,.3,diffuseColor.g))*(1.-axis.y);
   vec2 roomCell=floor(vec2(run/3.3,site.y/3.7));
   float roomHash=fract(sin(dot(roomCell,vec2(12.9898,78.233)))*43758.5453);
   vec3 roomLight=step(.58,roomHash)*step(.9,site.y)*mix(vec3(1.,.62,.28),vec3(.8,.86,1.),step(.9,roomHash))*(.5+.5*fract(roomHash*7.3));
   // Rain soaks render and paving darker, more on walls than on roofs.
   diffuseColor.rgb*=1.-uWet*(.13+.12*(1.-axis.y));
 `).replace('#include <emissivemap_fragment>',`
   #include <emissivemap_fragment>
   totalEmissiveRadiance+=glassy*roomLight*uNight*.62;
   #ifdef STANDARD
     roughnessFactor=mix(roughnessFactor,roughnessFactor*.45,uWet);
   #endif
   // Snow settles on roofs, ledges, sills and the tops of walls and posts:
   // anything facing up. Drifts fill in unevenly as it keeps falling.
   if(uSnow>0.){
     float faceUp=dot(normal,normalize(viewMatrix[1].xyz));
     float drift=texture2D(weatherNoise,siteMetres.xz*.0021).g*.7+texture2D(weatherNoise,siteMetres.xz*.019).r*.3;
     float settled=smoothstep(.62,.86,faceUp)*smoothstep(.0,.2,uSnow*1.45-.45*drift-.12);
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.8,.83,.87)*(.95+.1*drift),settled);
     totalEmissiveRadiance*=1.-settled;
     #ifdef STANDARD
       roughnessFactor=mix(roughnessFactor,.88,settled);
     #endif
   }
 `)
}
// Painted facades: glazing in the texture is blue-grey, so it turns glossy
// and picks up the sky; render and stone stay matte.
export function facadeMaterial(mat){
 mat.onBeforeCompile=shader=>{
  aerial(shader)
  weather(shader)
  shader.fragmentShader=shader.fragmentShader.replace('#include <roughnessmap_fragment>',`
    #include <roughnessmap_fragment>
    float pane=smoothstep(.012,.05,diffuseColor.b-diffuseColor.r)*(1.-smoothstep(.12,.3,diffuseColor.g));
    roughnessFactor=mix(roughnessFactor,.16,pane);
  `)
 }
}
const cast=tile(2048,()=>{},true)
// Project roof edges and tree crowns onto the distant ground. Inside the
// local shadow camera's footprint, retain the live per-mesh shadows instead.
export function projectSun(direction,warmth){
 solar.value.copy(direction).normalize()
 twilight.value=warmth
 const canvas=cast.image,c=canvas.getContext('2d')
 const dx=-direction.x/direction.y,dz=-direction.z/direction.y
 c.setTransform(1,0,0,1,0,0);c.fillStyle='#fff';c.fillRect(0,0,2048,2048)
 c.scale(1.12,1.12);c.translate(1130,696)
 c.fillStyle='#757575'
 for(const {polygon,y} of silhouettes){
   const u=dx*y,v=dz*y
   for(const ring of polygon){
     c.beginPath()
     for(const [x,z] of ring)c.lineTo(x+u,z+v)
     c.fill()
     for(let j=1;j<ring.length;j++){
       const [x,z]=ring[j-1],[a,b]=ring[j]
       c.beginPath();c.moveTo(x,z);c.lineTo(a,b);c.lineTo(a+u,b+v);c.lineTo(x+u,z+v);c.fill()
     }
   }
 }
 for(const group of [trees,planes,redwoods])for(const {x,z,s,rise,spread=group===planes?.88:1} of group){
   const t=s*rise*(group===redwoods?6:10)
   c.fillStyle='#252e366e'
   c.beginPath()
   for(let j=0;j<9;j++){
     const a=j*2.4+x,r=s*spread*(1.8+.71*Math.sin(z+j*1.2))
     const u=x+dx*(t+2*s*Math.sin(a))+r*Math.cos(a),v=z+dz*(t+2*s*Math.sin(a))+r*Math.sin(a)
     c.moveTo(u+2.84*s*spread,v);c.arc(u,v,2.84*s*spread,0,turn)
   }
   c.fill()
 }
 c.setTransform(1,0,0,1,0,0)
 c.filter='blur(1.65px)';c.drawImage(canvas,0,0);c.filter='none'
 cast.needsUpdate=true
}
export function terrainMaterial(mat){
 mat.onBeforeCompile=shader=>{
  shader.uniforms.uGrain={value:noise}
  shader.uniforms.uCover={value:cover}
  shader.uniforms.uShade={value:shade}
  shader.uniforms.uCast={value:cast}
  shader.uniforms.uPools={value:pools}
  shader.uniforms.uWet=wet
  shader.uniforms.uNight=night
  shader.uniforms.uRipple=ripple
  shader.uniforms.uSnow=snow
  aerial(shader)
  shader.vertexShader='varying vec3 vSite;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vSite=vec3(position.x,uv.x,position.z);')
  shader.fragmentShader=`
  varying vec3 vSite;
  uniform sampler2D uGrain,uShade,uCast,uCover,uPools;
  uniform float uWet,uNight,uRipple,uSnow;
  // 210 x 105 mm running bond. Retain the broad faded tone in flight
  // but filter the mortar and individual brick variation at grazing angles.
  vec3 pavement(vec2 p,float fired,float court,vec3 grains,float rough,float cloud){
    float a=(p.x< -490. && p.y>40. && p.y<310.)?.22375:(p.y>630. && p.x< -320. || p.y< -210. && p.x< -560.?-.31712:.025);
    vec2 q=mat2(cos(a),sin(a),-sin(a),cos(a))*p;
    vec2 grid=q*mix(vec2(2.5,5.),vec2(4.76,9.52),fired);
    vec2 footprint=fwidth(grid);
    float aa=max(footprint.x,footprint.y);
    float detail=1.-smoothstep(.23,1.14,aa);
    grid.x+=.5*mod(floor(grid.y),2.);
    vec2 cell=floor(grid);
    vec3 hash=fract(cell.xyx*vec3(.1031,.1030,.0973));
    hash+=dot(hash,hash.yzx+33.33);
    float wear=fract((hash.x+hash.y)*hash.z)-.5;
    vec2 edge=abs(fract(grid)-.5);
    vec2 seams=smoothstep(vec2(.488,.476)-footprint*.47,vec2(.496)+footprint*.47,edge);
    float joint=max(seams.x,seams.y);
    vec3 clay=mix(vec3(.324,.128,.089),vec3(.436,.239,.186),.49+rough*.41+cloud*.56+detail*wear*.44);
    vec3 stone=vec3(.38,.352,.306);
    // The pale Third Teaching Building court has inset red bands.
    if(court>.5){
      vec2 lanes=abs(fract((q+vec2(1.47,.85))/vec2(3.36,2.52))-.5);
      vec2 stripe=smoothstep(vec2(.46,.448)-fwidth(lanes),vec2(.474,.464)+fwidth(lanes),lanes);
      clay=mix(vec3(.471,.389,.317),clay,max(stripe.x,stripe.y));
      float band=abs(length((p-vec2(-149.74,188.2))*vec2(.9,1.))-5.05);
      clay=mix(clay,vec3(.52,.33,.106),1.-smoothstep(.056,.09+fwidth(band),band));
    }
    vec3 surface=mix(stone,clay,fired);
    return surface*(1.+grains.b*.54+rough*.22+cloud*.19+detail*(.193*wear-.64*joint));
  }
  `+shader.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec2 p=vSite.xz;
    vec3 grains=texture2D(uGrain,p*.26).rgb-.5;
    float rough=texture2D(uGrain,p*.012).g-.5;
    float cloud=texture2D(uGrain,p*.00043).b-.5;
    vec2 shadeUv=(p+vec2(1080.,665.))*1.7/3072.;
    float occlusion=texture2D(uShade,vec2(shadeUv.x,1.-shadeUv.y)).r;
    // UV.x holds the nominal layer height even where relief lifts a path.
    vec2 planUV=(p+vec2(1060.,610.))/vec2(1664.,1664.);
    vec3 zone=texture2D(uCover,vec2(planUV.x,1.-planUV.y)).rgb;
    bool courtyard=vSite.y>.02 && vSite.y<.04 && p.x> -194. && p.x< -126. && p.y>174. && p.y<200.;
    bool base=vSite.y<-.012 && vSite.y>-.022;
    bool lawn=base && zone.g>.48;
    bool walk=vSite.y>.0305 && vSite.y<.0395;
    bool water=abs(vSite.y-.005)<.0004;
    float surfaceRough=.9+.08*grains.g;
    if(lawn){
      surfaceRough=1.;
      vec2 grassCoord=vec2(p.x*.74-p.y*.37,p.x*.37+p.y*.74);
      float strand=texture2D(uGrain,grassCoord*vec2(.63,.14)).r-.5;
      float tuft=texture2D(uGrain,grassCoord*.024).g-.5;
      float straw=smoothstep(-.33,.45,tuft+rough*.77+grains.g*.51);
      diffuseColor.rgb=mix(vec3(.088,.146,.046),vec3(.217,.274,.092),straw)
        *(1.+.82*grains.r+.24*rough+.31*cloud+.55*strand+.035*sin(1.83*grassCoord.x));
    }else if(base || walk || courtyard){
      // Keep garden paths and the Guanghua tower steps in pale stone.
      bool apron=abs(p.x)<90. && p.y>19. && p.y<58.;
      bool garden=(p.y>245. && p.y<314. && (p.x< -413. || (p.x> -211. && p.x< -100.)));
      bool sidewalk=abs(vSite.y-.032)<.00015 || (walk && (p.y>610. || p.y< -200.) && abs(vSite.y-.031)<.00015);
      float brick=courtyard || (!garden && !apron && (zone.r>.45 || sidewalk)) ? 1. : 0.;
      diffuseColor.rgb=pavement(p,brick,courtyard?1.:0.,grains,rough,cloud);
      surfaceRough=.78+.18*rough+.1*grains.b;
      float soil=smoothstep(.41,.55,zone.b);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.115,.076,.042)*(1.+grains.r*.81+rough*.44),soil);
    }else{
      diffuseColor.rgb*=1.+.5*grains.b+.19*rough+.10*cloud;
      // Still water mirrors the sky; ripples break up the reflection.
      if(water){diffuseColor.rgb*=.62;surfaceRough=.07+.1*grains.r;}
    }
    vec2 shadowUV=(p+vec2(1130.,696.))*1.12/2048.;
    float projected=texture2D(uCast,vec2(shadowUV.x,1.-shadowUV.y)).r;
    float farMask=smoothstep(24.,58.,length(cameraPosition-vSite));
    float softShade=(1.-projected)*farMask*(1.-uWet*.8);
    diffuseColor.rgb*=occlusion*(1.-softShade*vec3(1.02,.91,.74));
    // Rain: paving turns dark and glossy, with standing water in shallow
    // dips where drops ring outward. Lawns only dampen.
    // Smooth value noise on 3 m and 1.4 m cells gives rounded, separate pools.
    vec2 dipGrid=p*.33,dipCell=floor(dipGrid),dipFrac=fract(dipGrid);
    vec2 fineGrid=p*.71+17.,fineCell=floor(fineGrid),fineFrac=fract(fineGrid);
    float hollow=texture2D(uGrain,(dipCell+dipFrac*dipFrac*(3.-2.*dipFrac)+.5)/512.).r*.8
      +texture2D(uGrain,(fineCell+fineFrac*fineFrac*(3.-2.*fineFrac)+.5)/512.).g*.2;
    float puddle=(lawn||water)?0.:smoothstep(.69,.74,hollow)*smoothstep(.35,1.,uWet);
    vec2 dropGrid=p*1.7,dropCell=floor(dropGrid);
    float dropHash=fract(sin(dot(dropCell,vec2(41.3,289.1)))*15731.7);
    float dropAge=fract(uRipple*1.3+dropHash);
    float dropRing=abs(length(fract(dropGrid)-.5-(dropHash-.5)*.4)-dropAge*.48);
    float ripples=(1.-smoothstep(.0,.03,dropRing))*(1.-dropAge);
    diffuseColor.rgb*=1.-uWet*(lawn?.16:.32)-puddle*.22;
    surfaceRough=mix(surfaceRough,lawn?.68:.46,uWet);
    surfaceRough=mix(surfaceRough,.15+ripples*.35,puddle);
    // Snow whitens lawns first; paving holds heat and covers later, and
    // still water stays open. Drifts and footworn patches keep it uneven.
    float drift=texture2D(uGrain,p*.021).r*.55+texture2D(uGrain,p*.17).g*.25+(cloud+.5)*.2;
    float snowCover=water?0.:smoothstep(.0,.22,uSnow*(lawn?1.55:1.3)-(lawn?.18:.4)-.4*drift);
    vec3 snowTone=vec3(.86,.89,.93)*(.94+.12*drift+.05*grains.b)*occlusion*(1.-softShade*vec3(.6,.62,.66));
    diffuseColor.rgb=mix(diffuseColor.rgb,snowTone,snowCover);
    surfaceRough=mix(surfaceRough,.9,snowCover);
    float pool=texture2D(uPools,vec2(shadowUV.x,1.-shadowUV.y)).r;
  `).replace('#include <roughnessmap_fragment>',`
    #include <roughnessmap_fragment>
    roughnessFactor=clamp(surfaceRough,.03,1.);
  `).replace('#include <emissivemap_fragment>',`
    #include <emissivemap_fragment>
    // Street lamps light the ground beneath them, brighter on wet paving.
    totalEmissiveRadiance+=(diffuseColor.rgb*(2.6-1.9*snowCover)+uWet*.05+puddle*.12)*vec3(1.,.68,.38)*pool*uNight;
  `)
 }
}
export function daylight(scene){
 const sky=new T.Mesh(new T.SphereGeometry(606,36,20),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,uniforms:{grain:{value:noise},solar,twilight,night,wet,snowfall,fire,horizon,fogSun:solar,fogGlow:glow},
  vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:hazeTint+`varying vec3 v;uniform sampler2D grain;uniform vec3 solar,horizon;uniform float twilight,night,wet,snowfall,fire;
  float field(vec2 p){
   vec2 k=floor(p),u=fract(p);
   return texture2D(grain,(k+u*u*(3.-2.*u)+.5)/512.).r;
  }
  void main(){
   vec3 d=normalize(v);float y=max(.005,d.y);
   vec3 sky=mix(vec3(.88,.908,.9),vec3(.075,.254,.569),pow(smoothstep(-.02,.84,y),.44));
   vec2 p=d.xz/(y+.15)*2.6;float n=0.,a=.51;
   for(int i=0;i<6;i++){n+=a*field(p);p=mat2(1.81,1.04,-1.04,1.81)*p;a*=.49;}
   sky=mix(sky,vec3(.97,.965,.938),smoothstep(.46,.75,n)*smoothstep(0.,.26,y)*.87);
   float cosine=max(0.,dot(d,solar));
   vec3 sunset=mix(vec3(1.,.59,.34),vec3(.075,.143,.34),smoothstep(.0,.66,y));
   sky=mix(sky,sunset,twilight*.69);
   // Burning clouds: a thicker deck, gold toward the sun, crimson and
   // rose overhead and away from it, with darker cores where it is dense.
   vec2 heading=normalize(d.xz+1e-5),sunHeading=normalize(solar.xz+1e-5);
   float facing=dot(heading,sunHeading)*.5+.5;
   vec3 afterglow=mix(vec3(1.,.5,.22),vec3(.2,.14,.36),pow(smoothstep(0.,.62,y),.7));
   afterglow=mix(afterglow,vec3(.46,.16,.3),(1.-facing)*smoothstep(.05,.4,y)*.45);
   vec3 ember=mix(vec3(.82,.15,.1),vec3(1.,.36,.06),facing);
   ember=mix(ember,vec3(1.,.72,.34),pow(facing,7.)*(1.-smoothstep(.05,.35,y)));
   ember*=1.-.5*smoothstep(.6,.86,n);
   ember+=vec3(1.,.62,.3)*pow(max(dot(d,solar),0.),6.)*.6;
   float deck=smoothstep(.34,.56,n)*smoothstep(.0,.1,y);
   sky=mix(sky,afterglow,fire);
   sky=mix(sky,ember*1.45,deck*fire*.96);
   float clear=1.-max(wet,snowfall);
   sky+=vec3(1.,.69,.38)*(.39+twilight*.59)*pow(cosine,11.)*clear;
   sky+=(vec3(1.,.8,.57)*pow(cosine,145.)+vec3(1.,.93,.76)*smoothstep(.9997,.99992,cosine))*clear;
   // Night: deep blue overhead, the city's sodium glow along the horizon,
   // stars, and a pale moon where the sun would be.
   vec3 dark=mix(vec3(.052,.07,.118),vec3(.006,.012,.034),pow(smoothstep(-.02,.75,y),.55));
   dark+=vec3(.19,.105,.05)*pow(1.-y,7.);
   dark=mix(dark,vec3(.034,.04,.058),smoothstep(.5,.78,n)*smoothstep(0.,.26,y)*.8);
   vec3 starCell=floor(d*310.);
   float star=fract(sin(dot(starCell,vec3(12.99,78.23,37.72)))*43758.55);
   float starLight=smoothstep(.9965,1.,star)*smoothstep(.05,.3,y)*(1.-smoothstep(.45,.7,n));
   dark+=vec3(.9,.92,1.)*starLight*1.6*clear;
   dark+=(vec3(.9,.94,1.)*smoothstep(.99955,.99975,cosine)*3.+vec3(.25,.3,.42)*pow(cosine,90.)*.5)*clear;
   // Rain: a low, even overcast whose underside still holds some texture.
   vec3 overcast=mix(vec3(.66,.69,.71),vec3(.46,.5,.54),smoothstep(0.,.7,y))*(.9+.2*n);
   overcast=mix(overcast,vec3(.06,.055,.06)+vec3(.13,.07,.035)*pow(1.-y,3.),night);
   sky=mix(sky,dark,night);
   sky=mix(sky,overcast,wet*.94);
   // Snow: a brighter, whiter overcast that glows faintly orange at night.
   vec3 snowcloud=mix(vec3(.8,.82,.85),vec3(.64,.68,.73),smoothstep(0.,.7,y))*(.94+.12*n);
   snowcloud=mix(snowcloud,vec3(.085,.08,.09)+vec3(.16,.09,.05)*pow(1.-y,3.),night);
   sky=mix(sky,snowcloud,snowfall*.95);
   gl_FragColor=vec4(sky,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
   // Same haze as distant buildings, so the skyline melts into the sky.
   float low=1.-smoothstep(-.02,.2,d.y);
   gl_FragColor.rgb=mix(gl_FragColor.rgb,hazeTint(d,solar,horizon),low*low*.92);
  }`
 }))
 scene.add(sky);return sky
}

// Use the same physical grain scale on long and short sections of the stonework.
export function finishMaterial(mat){
 mat.onBeforeCompile=shader=>{
  shader.uniforms.uGrain={value:noise}
  aerial(shader)
  weather(shader)
  // Dark neutral paint (lamp posts, railings, frames) reads as enamelled
  // metal; blue-grey panels read as glass. Everything else stays matte.
  shader.fragmentShader=shader.fragmentShader.replace('#include <roughnessmap_fragment>',`
    #include <roughnessmap_fragment>
    float paint=dot(diffuseColor.rgb,vec3(.3,.59,.11));
    float chroma=max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b))-min(diffuseColor.r,min(diffuseColor.g,diffuseColor.b));
    float enamel=(1.-smoothstep(.02,.07,paint))*(1.-smoothstep(.015,.05,chroma));
    float glazed=smoothstep(.03,.09,diffuseColor.b-diffuseColor.r)*(1.-smoothstep(.25,.5,paint));
    roughnessFactor=clamp(roughnessFactor+fine*.16-.44*enamel-.6*glazed,.18,1.);
  `)
  shader.vertexShader='varying vec3 vSite;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    #ifdef USE_INSTANCING
      vSite=(instanceMatrix*vec4(position,1.)).xyz;
    #else
      vSite=position;
    #endif
  `)
  shader.fragmentShader='varying vec3 vSite;uniform sampler2D uGrain;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec2 p=vec2(vSite.x+vSite.z*.67,vSite.y+vSite.z*.23);
    float fine=texture2D(uGrain,p*.29).g-.5;
    float patina=texture2D(uGrain,p*.009).r-.5;
    float stain=texture2D(uGrain,vec2((vSite.x+vSite.z)*.058,vSite.y*.0038)).b-.5;
    float soil=exp(-max(0.,vSite.y)*(1.87+stain));
    diffuseColor.rgb*=1.+fine*.36+patina*.157+stain*.068-soil*(.41+patina*.45+stain*.19);
    // Recesses receive less diffuse skylight. The shadow camera supplies
    // the direct sun component, including light that reaches through bays.
    vec2 plan=vSite.xz;
    float depth=plan.y-175.865+.03131*(plan.x+160.48);
    if(plan.x> -193.3 && plan.x< -127.65 && depth>=0. && depth<2.45 && vSite.y<15.47){
      float inset=1.-smoothstep(.14,2.29,depth);
      float above=mod(3.65-vSite.y,3.87);
      diffuseColor.rgb*=1.-inset*(.19+.47*exp(-1.58*above));
    }
    if(plan.x> -622. && plan.x< -602. && vSite.y<3.39){
      vec2 door=plan-vec2(-611.49,93.785);
      float u=dot(door,vec2(.97507,-.22189)),d=dot(door,vec2(.22189,.97507));
      if(abs(u)<1.94 && d>0. && d<3.)diffuseColor.rgb*=.3+.7*smoothstep(.37,3.,d);
    }
  `)
 }
}
