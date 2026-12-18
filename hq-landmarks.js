// Optional high-detail 1:1 Draco GLB landmarks streamed on demand from
// https://github.com/ctf714/fudan-handan-3d (CC BY 4.0).
// Disabled by default so the base game remains lightweight and offline-ready.
import * as T from './vendor/three.module.min.js'
import {terrain} from './relief.js'

const MODEL_BASES=[
 'https://cdn.jsdelivr.net/gh/ctf714/fudan-handan-3d@main/models/',
 'https://raw.githubusercontent.com/ctf714/fudan-handan-3d/main/models/'
]
const DRACO_BASE='https://cdn.jsdelivr.net/gh/ctf714/fudan-handan-3d@main/viewer/public/draco/'
const LOADER_BASES=[
 'https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/loaders/',
 'https://unpkg.com/three@0.170.0/examples/jsm/loaders/'
]

// OSM building IDs whose procedural shells are suppressed when hqModels is enabled.
// Collisions, roof landing volumes, steps and sightlines stay intact.
export const hqBuildingIds=new Set([
 301674304,498705155,498705156,498705157,498705158,498705159, // Guanghua Tower
 20462552,   // Xianghui Hall
 302897747,  // Zibin Court
 301674314,  // Science Library
 52519829    // Third Teaching Building
])

// Rigid 1:1 placement in fudan-world's local tangent-plane coordinates (metres).
export const hqLandmarks=[
 {id:'gate_220',   name:'邯郸路 220 号正校门', file:'gate_220.glb',       x:-232.77, z:290.37, rotY:0.0,     targetHeight:7.28},
 {id:'mao_statue', name:'毛主席像',            file:'mao_statue.glb',     x:-236.88, z:206.89, rotY:0.035,   targetHeight:12.26},
 {id:'guanghua',   name:'光华楼',              file:'guanghua_tower.glb', x:-1.12,   z:-4.03,  rotY:0.017,   targetHeight:142.07},
 {id:'old_gate',   name:'复旦老校门',          file:'old_gate.glb',       x:-542.0,  z:254.66, rotY:0.218,   targetHeight:7.36},
 {id:'zibin',      name:'子彬院',              file:'zibin_court.glb',    x:-536.39, z:121.93, rotY:0.22375, targetHeight:19.45},
 {id:'xianghui',   name:'相辉堂',              file:'xianghui_hall.glb',  x:-616.48, z:71.85,  rotY:0.22375, targetHeight:17.64},
 {id:'scilib',     name:'理科图书馆',          file:'science_library.glb',x:-318.96, z:209.51, rotY:0.025,   targetHeight:19.80},
 {id:'bldg_3',     name:'第三教学楼',          file:'building_3.glb',     x:-153.26, z:179.27, rotY:0.031,   targetHeight:18.20}
]

async function importLoader(file){
 let lastErr=null
 for(const base of LOADER_BASES){
  const url=base+file
  try{
   return await import(/* @vite-ignore */ url)
  }catch(err){
   lastErr=err
   // Offline single-HTML build lacks an importmap for bare 'three'; rewrite on the fly.
   if(globalThis.__fudanThreeUrl){
    try{
     const resp=await fetch(url)
     if(!resp.ok)continue
     const src=(await resp.text()).replace(/from\s+['"]three['"]/g,`from '${globalThis.__fudanThreeUrl}'`)
     const blobUrl=URL.createObjectURL(new Blob([src],{type:'text/javascript'}))
     try{return await import(/* @vite-ignore */ blobUrl)}finally{URL.revokeObjectURL(blobUrl)}
    }catch(e){lastErr=e}
   }
  }
 }
 throw lastErr||new Error('Failed to load '+file)
}

function createStatusBadge(){
 if(typeof document==='undefined')return {update(){},done(){}}
 const el=document.createElement('div')
 el.className='glass'
 Object.assign(el.style,{
  position:'fixed',left:'50%',bottom:'62px',transform:'translateX(-50%)',
  padding:'7px 14px',borderRadius:'999px',fontSize:'12px',zIndex:'18',
  pointerEvents:'none',transition:'opacity .35s ease',opacity:'1'
 })
 document.body.append(el)
 return {
  update(msg){el.textContent=msg},
  done(msg,delay=2200){
   if(msg)el.textContent=msg
   setTimeout(()=>{el.style.opacity='0';setTimeout(()=>el.remove(),400)},delay)
  }
 }
}

async function fetchGlbWithFallback(loader,file){
 let lastErr=null
 for(const base of MODEL_BASES){
  try{
   return await loader.loadAsync(base+file)
  }catch(err){lastErr=err}
 }
 throw lastErr||new Error('Failed to fetch '+file)
}

export async function loadHqLandmarks(scene){
 const badge=createStatusBadge()
 badge.update(`正在加载高精度地标模型 (0/${hqLandmarks.length})…`)
 let gltfLoader,dracoLoader
 try{
  const [{GLTFLoader},{DRACOLoader}]=await Promise.all([
   importLoader('GLTFLoader.js'),
   importLoader('DRACOLoader.js')
  ])
  dracoLoader=new DRACOLoader()
  dracoLoader.setDecoderPath(DRACO_BASE)
  gltfLoader=new GLTFLoader()
  gltfLoader.setDRACOLoader(dracoLoader)
 }catch(err){
  console.warn('[hq-landmarks] loader init failed:',err)
  badge.done('高精度地标加载器初始化失败（请检查网络或在设置中关闭）',4500)
  return null
 }

 const group=new T.Group()
 group.name='hq-landmarks'
 scene.add(group)

 let done=0,failed=0
 const queue=[...hqLandmarks]
 const worker=async()=>{
  while(queue.length){
   const item=queue.shift()
   try{
    const gltf=await fetchGlbWithFallback(gltfLoader,item.file)
    const root=gltf.scene
    root.updateMatrixWorld(true)
    const rawBox=new T.Box3().setFromObject(root)
    const rawSize=rawBox.getSize(new T.Vector3())
    const scale=item.targetHeight/Math.max(rawSize.y,.1)
    root.scale.setScalar(scale)
    root.updateMatrixWorld(true)
    const scaledBox=new T.Box3().setFromObject(root)
    root.position.y=-scaledBox.min.y+.02
    root.traverse(obj=>{
     if(!obj.isMesh)return
     obj.castShadow=true
     obj.receiveShadow=true
     const mats=Array.isArray(obj.material)?obj.material:[obj.material]
     for(const mat of mats){
      if(!mat)continue
      if(mat.name&&mat.name.includes('Planter')){
       mat.alphaTest=.42
       mat.transparent=false
       mat.side=T.DoubleSide
      }
      if('envMapIntensity' in mat)mat.envMapIntensity=.75
     }
    })
    const wrapper=new T.Group()
    wrapper.name=item.id
    wrapper.add(root)
    wrapper.position.set(item.x,terrain(item.x,item.z),item.z)
    wrapper.rotation.y=item.rotY
    group.add(wrapper)
   }catch(err){
    failed++
    console.warn(`[hq-landmarks] failed to load ${item.file}:`,err)
   }
   done++
   badge.update(`正在加载高精度地标模型 (${done}/${hqLandmarks.length})…`)
  }
 }

 await Promise.all([worker(),worker(),worker()])
 dracoLoader.dispose()
 if(failed===0){
  badge.done(`已加载全部 ${hqLandmarks.length} 处 1:1 高精度地标模型`,1800)
 }else{
  badge.done(`高精度地标加载完成（${hqLandmarks.length-failed}/${hqLandmarks.length} 成功）`,3600)
 }
 return group
}
