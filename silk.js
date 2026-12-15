import * as T from './vendor/three.module.min.js'

// Each hand owns a strand of three braided filaments in one dynamic buffer.
// The wrists are animated in third person. In first person each strand starts
// just outside the lower corner of the view on its own side.
function strand(scene){
 const strands=new T.Group(),start=new T.Vector3(),axis=new T.Vector3()
 const a=new T.Vector3(),b=new T.Vector3(),tmp=new T.Vector3()
 const lines=[]
 for(let i=0;i<3;i++){
   const geometry=new T.BufferGeometry()
   const points=new T.BufferAttribute(new Float32Array(33*3),3)
   geometry.setAttribute('position',points)
   const line=new T.Line(geometry,new T.LineBasicMaterial({color:i?0xb3ecff:0xffffff,transparent:true,opacity:i?.83:1}))
   line.frustumCulled=false
   strands.add(line);lines.push(points)
 }
 // A muted continuation shows the pull direction through dense foliage.
 const guide=new T.Line(strands.children[0].geometry,new T.LineBasicMaterial({
   color:0xd7f7ff,transparent:true,opacity:.48,depthTest:false,depthWrite:false
 }))
 guide.frustumCulled=false;guide.renderOrder=5
 strands.add(guide)
 const knot=new T.Mesh(new T.IcosahedronGeometry(.16,1),new T.MeshBasicMaterial({color:0xe3f9ff}))
 strands.add(knot);scene.add(strands);strands.visible=false
 return (anchor,wrist,side,player,camera)=>{
   strands.visible=!!anchor
   if(!anchor)return
   knot.position.copy(anchor)
   if(player.root.visible)wrist.getWorldPosition(start)
   else camera.localToWorld(start.set(.23*side,-.32,-.37))
   axis.subVectors(anchor,start)
   a.set(0,Math.abs(axis.y)<.95*axis.length()?1:0,Math.abs(axis.y)<.95*axis.length()?0:1).cross(axis).normalize()
   b.crossVectors(a,axis).normalize()
   for(let i=0;i<lines.length;i++){
     const points=lines[i]
     for(let j=0;j<=32;j++){
       const t=j/32,r=(i?.034:0)*Math.sin(t*Math.PI),angle=t*15+i*Math.PI
       tmp.copy(start).addScaledVector(axis,t).addScaledVector(a,r*Math.sin(angle)).addScaledVector(b,r*Math.cos(angle))
       points.setXYZ(j,tmp.x,tmp.y,tmp.z)
     }
     points.needsUpdate=true
   }
 }
}
export function silk(scene){
 const left=strand(scene),right=strand(scene)
 return (anchors,player,camera)=>{
   left(anchors.left,player.wrists[0],-1,player,camera)
   right(anchors.right,player.wrists[1],1,player,camera)
 }
}
