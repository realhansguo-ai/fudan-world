// Local tangent plane in metres. Origin between the Guanghua towers.
// Rotate east/south axes by the alignment of the pair to simplify landmark detailing.
import {readFile,writeFile} from 'node:fs/promises'
const source=JSON.parse(await readFile(new URL('handan.geojson',import.meta.url),'utf8'))
const angle=Math.atan2(14.06,42.84)
const c=Math.cos(angle),s=Math.sin(angle)
function project(p){
 if(Array.isArray(p[0]))return p.map(project)
 const east=(p[0]-121.50085277)*95204,south=(31.30196511-p[1])*110878
 return [east*c-south*s,east*s+south*c].map(v=>Math.round(v*100)/100)
}
const context=JSON.parse(await readFile(new URL('context.geojson',import.meta.url),'utf8'))
const data=[...source.features,...context.features].map(({geometry,properties:p,id})=>{
 const multi=geometry.type.startsWith('Multi')
 return {id:+id.split('/')[1],osm:id,layer:p.layer_id,name:p.name,
  levels:Number(p['building:levels'])||undefined,kind:p.highway||p.leisure||p.building,
  width:parseFloat(p.width)||undefined,parts:project(multi?geometry.coordinates:[geometry.coordinates])}
})
await writeFile(new URL('../campus-data.js',import.meta.url),
 '// © OpenStreetMap contributors · https://www.openstreetmap.org/copyright · ODbL 1.0\n'+
 '// Generated with node gis/build.mjs from gis/handan.geojson\n'+
 'export const alignment='+angle+'\nexport const features='+JSON.stringify(data)+'\n')
