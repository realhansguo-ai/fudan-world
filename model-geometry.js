import {Box3,Vector3} from './vendor/three.module.min.js'
import {features,bounds,alignment} from './layout.js'
import {terrain} from './relief.js'
import {anchors} from './avenues.js'

// The viewer's origin is the statue. Use the actual game footprints instead
// of accumulating survey offsets across campus. Coordinates are in metres.
export function place(site){
 const id=site.ids[0]
 const pts=features.filter(f=>site.ids.includes(f.id)).flatMap(f=>f.parts.flatMap(p=>p[0]))
 const [l,t,r,b]=pts.length?bounds(pts):[0,0,0,0]
 const [x,z,angle,sx=1,sz=1]=({
   gate:[-232.77,290.37,0,1.025,.83],
   statue:[...anchors.chair,.035],
   1423491906:[-542,254.66,.218],
   301674304:[-.35,0,.017],
   52519829:[-153.2,179.45,.0313],
   20462552:[-617.7,62.5,.22375,1.13,1.38],
   302897747:[-538.3,119,.22375],
   302928372:[-323,413,site.degrees*Math.PI/180-alignment,.78,.78]
 })[id]||[(l+r)/2,(t+b)/2,site.degrees*Math.PI/180-alignment]
 return {x,z,angle,sx,sz,radius:Math.max(10,Math.hypot(r-l,b-t)/2)}
}

// Rasterize the highest solid surface once at load time, so flight substeps
// never raycast entire GLBs. A 25 cm cell also captures narrow roof ridges.
export function elevationMap(root){
 const {min,max}=new Box3().setFromObject(root)
 const w=Math.ceil((max.x-min.x)*4)+1,h=Math.ceil((max.z-min.z)*4)+1
 const heights=new Float32Array(w*h)
 const a=new Vector3(),b=new Vector3(),c=new Vector3()
 root.traverse(mesh=>{
   if(!mesh.isMesh)return
   const {index,attributes:{position}}=mesh.geometry
   function vertex(v,i){
     v.fromBufferAttribute(position,index?index.getX(i):i).applyMatrix4(mesh.matrixWorld)
     v.x=(v.x-min.x)*4;v.z=(v.z-min.z)*4
   }
   for(let k=0;k<(index||position).count;k+=3){
     vertex(a,k);vertex(b,k+1);vertex(c,k+2)
     const dx=b.x-a.x,dz=b.z-a.z,ex=c.x-a.x,ez=c.z-a.z,det=dx*ez-dz*ex
     if(Math.abs(det)<.01)continue
     const right=Math.floor(Math.max(a.x,b.x,c.x)),bottom=Math.floor(Math.max(a.z,b.z,c.z))
     const left=Math.ceil(Math.min(a.x,b.x,c.x))
     for(let j=Math.ceil(Math.min(a.z,b.z,c.z));j<=bottom;j++)for(let i=left;i<=right;i++){
       const u=((i-a.x)*ez-(j-a.z)*ex)/det,v=(dx*(j-a.z)-dz*(i-a.x))/det
       if(u<0||v<0||u+v>1)continue
       const y=a.y+u*(b.y-a.y)+v*(c.y-a.y)
       if(y>heights[j*w+i])heights[j*w+i]=y
     }
   }
 })
 return (x,z,pad=0)=>{
   const i=Math.round((x-min.x)*4),j=Math.round((z-min.z)*4),d=Math.round(pad*4)
   if(i< -d||j< -d||i>=w+d||j>=h+d)return 0
   let y=0
   for(let v=Math.max(0,j-d);v<=Math.min(h-1,j+d);v++)
   for(let u=Math.max(0,i-d);u<=Math.min(w-1,i+d);u++)y=Math.max(y,heights[v*w+u])
   return y
 }
}

export function fitModel(root,site){
 const {x,z,sx,sz,angle}=site
 const {min,max}=new Box3().setFromObject(root)
 if(!(max.y>min.y))throw Error('Empty model: '+site.file)
 const scale=site.height/(max.y-min.y)
 root.rotation.y=angle
 root.scale.set(scale*sx,site.ids[0]==='gate'?9.068/(max.y-min.y):scale,scale*sz)
 root.position.set(x,terrain(x,z)+.035-min.y*root.scale.y,z)
 root.updateMatrixWorld(true)
 return elevationMap(root)
}
