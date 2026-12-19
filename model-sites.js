import {BufferAttribute} from './vendor/three.module.min.js'
import {catalog} from './model-catalog.js'

// Keep the original city batches intact. Each replacement owns just the
// triangle and instance ranges contributed by its procedural counterpart.
export const sites=catalog.map(([file,ids,degrees,height])=>({
 file,ids,degrees,height,fallback:[],model:null
}))
const byId=new Map(sites.flatMap(site=>site.ids.map(id=>[id,site])))
export const siteFor=id=>byId.get(id)
export let currentSite
export function building(id){
 if(!import.meta.url.startsWith('blob:'))currentSite=byId.get(id)
}

export function recordRange(ranges,start,count,site=currentSite){
 if(!site)return
 const last=ranges.at(-1)
 if(last?.site===site&&last.end===start)last.end+=count
 else ranges.push({site,start,end:start+count})
}

export function trackSurface(geometry,ranges){
 if(!ranges.length)return
 const n=geometry.attributes.position.count
 const indices=n>65535?new Uint32Array(n):new Uint16Array(n)
 for(let i=0;i<n;i++)indices[i]=i
 geometry.setIndex(new BufferAttribute(indices,1))
 const index=geometry.index
 for(const {site,start,end} of ranges)site.fallback.push(show=>{
   // Collapse hidden triangles to one vertex, preserving the other buildings.
   for(let i=start;i<end;i++)index.array[i]=show?i:start
   index.addUpdateRange(start,end-start)
   index.needsUpdate=true
 })
}

export function trackInstances(mesh,ranges){
 const attr=mesh.instanceMatrix
 for(const {site,start,end} of ranges){
   const offset=start*16,saved=attr.array.slice(offset,end*16)
   site.fallback.push(show=>{
     if(show)attr.array.set(saved,offset)
     else for(let i=offset;i<end*16;i+=16)attr.array.fill(0,i,i+12)
     attr.addUpdateRange(offset,saved.length)
     attr.needsUpdate=true
   })
 }
}

export const detailed=new Set()
export function modelRoof(x,z,pad){
 let top=0
 for(const site of detailed){
   if(site.ids[0]==='statue')continue
   const y=site.elevation(x,z,pad)
   if(y>=5)top=Math.max(top,y)
 }
 return top
}
