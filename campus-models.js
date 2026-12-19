import {sites,detailed} from './model-sites.js'
import {place,fitModel} from './model-geometry.js'
import {facadeMaterial} from './landscape.js'
import {settings} from './settings.js'

let loader
async function createLoader(){
 const [{GLTFLoader},{DRACOLoader}]=await Promise.all([
   import('./vendor/GLTFLoader.js'),import('./vendor/DRACOLoader.js')
 ])
 const draco=new DRACOLoader().setDecoderPath(new URL('./vendor/',import.meta.url).href).setWorkerLimit(2)
 return new GLTFLoader().setDRACOLoader(draco)
}
function dispose(root){
 root.removeFromParent()
 const textures=new Set(),materials=new Set()
 root.traverse(obj=>{
   if(!obj.isMesh)return
   obj.geometry.dispose()
   materials.add(obj.material)
 })
 for(const mat of materials){
   for(const value of Object.values(mat))if(value?.isTexture)textures.add(value)
   mat.dispose()
 }
 for(const t of textures){t.dispose();t.image?.close?.()}
}

export function campusModels(scene,refresh){
 if(import.meta.url.startsWith('blob:'))return ()=>{}
 for(const site of sites)Object.assign(site,place(site))
 let wanted=[],loading=false,previousX=Infinity,previousZ=Infinity,lastMode
 function unload(site){
   for(const toggle of site.fallback)toggle(true)
   detailed.delete(site)
   dispose(site.model)
   site.elevation=site.model=null
 }
 function pump(){
   if(loading)return
   const site=wanted.find(s=>!s.model&&(!s.retry||performance.now()>s.retry))
   if(!site)return
   loading=true
   load(site).finally(()=>{loading=false;pump()})
 }
 async function load(site){
   let root
   try{
     loader??=createLoader()
     const gltf=await (await loader).loadAsync(new URL('./models/'+site.file,import.meta.url).href)
     root=gltf.scene
     if(!wanted.includes(site)){dispose(root);return}
     root.traverse(mesh=>{
       if(!mesh.isMesh)return
       mesh.castShadow=mesh.receiveShadow=true
       facadeMaterial(mesh.material)
     })
     site.elevation=fitModel(root,site)
     scene.add(root)
     site.model=root
     detailed.add(site)
     for(const toggle of site.fallback)toggle(false)
     refresh()
   }catch(error){
     if(site.model)unload(site)
     else if(root)dispose(root)
     site.retry=performance.now()+60000
     console.warn('Using original campus geometry for '+site.file,error)
   }
 }
 return (camera,preview)=>{
   const {x,z}=camera.position,mode=settings.models?(preview?'preview':'play'):'off'
   const limit=mode==='off'?0:preview?1:settings.preset==='high'?6:4
   const state=mode+limit
   if(state===lastMode&&Math.hypot(previousX-x,previousZ-z)<4)return
   previousX=x;previousZ=z;lastMode=state
   const yaw=camera.rotation.y
   for(const s of sites){
     const dist=Math.hypot(x-s.x,z-s.z)
     s.distance=dist-s.radius
     // From the lawn, prefer the facade in view over the one behind us.
     // From a rooftop, keep the building under the player.
     const facing=((x-s.x)*Math.sin(yaw)+(z-s.z)*Math.cos(yaw))/Math.max(1,dist)
     s.score=dist-.55*s.radius-(s.model&&!preview?12:0)
     if(preview&&camera.position.y<5)s.score+=60*(1-facing)
   }
   wanted=sites.filter(s=>s.distance<(s.model?115:90))
     .sort((a,b)=>a.score-b.score).slice(0,limit)
   for(const s of detailed)if(!wanted.includes(s)){
     unload(s)
     refresh()
   }
   pump()
 }
}
