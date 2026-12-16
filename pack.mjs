// Assemble a local, double-clickable copy with no build dependencies.
import {readFile,writeFile} from 'node:fs/promises'
const read=path=>readFile(new URL(path,import.meta.url),'utf8')
const parts=['vendor/three.module.min.js','vendor/RoundedBoxGeometry.js','settings.js','campus-data.js','precincts.js','network.js','avenues.js','relief.js','layout.js','air.js','traffic.js','fields.js','paving.js','landscape.js','residences.js','courts.js','blocks.js','studies.js','campus-details.js','outer.js','survey.js','landmarks.js','streetscape.js','garden.js','gate-inscription.js','architecture.js','directory.js','navigation.js','scene.js','avatar.js','silk.js','visitor-count.js','guestbook.js','game.js']
const modules={}
for(const file of parts)modules[file]=await read(file)
const license=await read('vendor/three.LICENSE')
const boot=`<script type="module">
/*
${license}
*/
const urls={}
const sources=${JSON.stringify(modules).replaceAll('<','\\u003c')}
for (const [name,source] of Object.entries(sources)){
 const js=source.replace(/from '\\.\\/([^']+)'/g,(_,ref)=>{
   const path=name.startsWith("vendor/")?"vendor/"+ref:ref
   if(!urls[path])throw Error(path)
   return "from '"+urls[path]+"'"
 })
 urls[name]=URL.createObjectURL(new Blob([js],{type:'text/javascript'}))
}
await import(urls["game.js"])
</script>`
const page=(await read('index.html'))
 .replace('<link rel="stylesheet" href="style.css">','<style>'+await read('style.css')+'</style>')
 .replace('<script type="module" src="game.js"></script>',()=>boot)
await writeFile(new URL('Fudan World.html',import.meta.url),page)
