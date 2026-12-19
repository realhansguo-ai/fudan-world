// Decode every shipped mesh with the browser's exact WASM binary, without
// installing the asset build tools or starting a WebGL context.
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {createRequire} from 'node:module'
import * as T from '../vendor/three.module.min.js'
import {features,groundHeight} from '../layout.js'
import {roofAt} from '../air.js'
import {sites,detailed,recordRange,trackSurface,trackInstances} from '../model-sites.js'
import {place,fitModel} from '../model-geometry.js'

const read=file=>readFile(new URL('../'+file,import.meta.url))
const init=createRequire(import.meta.url)('../vendor/draco_wasm_wrapper.js')
const D=await init({wasmBinary:await read('vendor/draco_decoder.wasm')})
const decoder=new D.Decoder()
function copy(length,Type,fill){
 const bytes=length*Type.BYTES_PER_ELEMENT,ptr=D._malloc(bytes)
 try{
   assert.ok(fill(bytes,ptr))
   return new T.BufferAttribute(new Type(D.HEAPU8.buffer,ptr,length).slice(),Type===Float32Array?3:1)
 }finally{D._free(ptr)}
}
function geometry(data,position){
 const mesh=new D.Mesh(),g=new T.BufferGeometry()
 try{
   const status=decoder.DecodeArrayToMesh(data,data.length,mesh)
   assert.ok(status.ok(),status.error_msg())
   const p=decoder.GetAttributeByUniqueId(mesh,position)
   g.setAttribute('position',copy(mesh.num_points()*3,Float32Array,(size,ptr)=>
     decoder.GetAttributeDataArrayForAllPoints(mesh,p,D.DT_FLOAT32,size,ptr)))
   g.setIndex(copy(mesh.num_faces()*3,Uint32Array,(size,ptr)=>decoder.GetTrianglesUInt32Array(mesh,size,ptr)))
   return g
 }finally{D.destroy(mesh)}
}
assert.equal(sites.length,61)
const seen=new Set()
let size=0,count=0
for(const site of sites){
 for(const id of site.ids){
   assert.ok(!seen.has(id)&&(['gate','statue'].includes(id)||features.some(f=>f.id===id)),site.file)
   seen.add(id)
 }
 const data=await read('models/'+site.file),offset=20+data.readUInt32LE(12)
 size+=data.length
 assert.equal(data.readUInt32LE(8),data.length)
 const gltf=JSON.parse(data.subarray(20,offset)),root=new T.Group()
 assert.match(gltf.asset.copyright,/ctf714/)
 for(const n of gltf.nodes){
   assert.ok(!n.translation&&!n.rotation&&!n.scale&&!n.matrix)
   for(const p of gltf.meshes[n.mesh].primitives){
     const ext=p.extensions.KHR_draco_mesh_compression
     const v=gltf.bufferViews[ext.bufferView],start=offset+8+(v.byteOffset||0)
     const g=geometry(data.subarray(start,start+v.byteLength),ext.attributes.POSITION)
     count+=g.index.count/3
     root.add(new T.Mesh(g))
   }
 }
 Object.assign(site,place(site))
 site.elevation=fitModel(root,site)
 site.model=root;detailed.add(site)
 assert.ok(new T.Box3().setFromObject(root).max.y>5,site.file)
 if(site.file==='guanghua_tower.glb'){
   assert.ok(Math.abs(roofAt(15.3,11.6)-135.3)<.2)
   for(let z=49;z>24;z-=.25)assert.ok(Math.abs(groundHeight(0,z)-groundHeight(0,z-.25))<.15)
   assert.ok(groundHeight(0,25)>3.4)
 }
 if(site.file==='building_3.glb')assert.ok(Math.abs(roofAt(-155,172)-17)<.2)
 if(site.file==='gate_220.glb')assert.ok(roofAt(-232.77,290.37)>8.8)
 detailed.delete(site);site.model=site.elevation=null
}
D.destroy(decoder)
// A swap must leave neighbouring triangles and instances untouched.
const site={fallback:[]},ranges=[],g=new T.PlaneGeometry()
g.setAttribute('position',new T.BufferAttribute(new Float32Array(18),3))
recordRange(ranges,3,3,site)
trackSurface(g,ranges)
const mesh=new T.InstancedMesh(g,new T.MeshBasicMaterial(),2)
trackInstances(mesh,[{site,start:1,end:2}])
for(const show of [false,true]){
 for(const toggle of site.fallback)toggle(show)
 assert.deepEqual([...g.index.array],show?[0,1,2,3,4,5]:[0,1,2,3,3,3])
 assert.equal(mesh.instanceMatrix.array[0],1)
 assert.equal(mesh.instanceMatrix.array[16],Number(show))
}
console.log(sites.length,'models,',count,'triangles,',size,'bytes. Roofs, stairs and fallback OK.')
