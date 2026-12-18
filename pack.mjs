// Assemble a local, double-clickable copy with no build dependencies.
import {readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
const read=path=>readFile(new URL(path,import.meta.url),'utf8')
const parts=['vendor/three.module.min.js','vendor/RoundedBoxGeometry.js','settings.js','campus-data.js','precincts.js','network.js','avenues.js','relief.js','layout.js','air.js','traffic.js','fields.js','paving.js','landscape.js','residences.js','courts.js','blocks.js','studies.js','campus-details.js','outer.js','hq-landmarks.js','survey.js','landmarks.js','streetscape.js','garden.js','gate-inscription.js','architecture.js','directory.js','navigation.js','rain.js','snow.js','scene.js','avatar.js','achievements.js','wardrobe.js','silk.js','visitor-count.js','noticeboard.js','guestbook.js','game.js']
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
globalThis.__fudanThreeUrl=urls["vendor/three.module.min.js"]
await import(urls["game.js"])
</script>`
// GitHub Pages caches each ES module independently. Update the complete
// dependency map in the entry page, leaving the offline copy self-contained.
const source=await read('index.html'),css=await read('style.css')
const version=(file,body)=>file+'?v='+createHash('sha256').update(body).digest('hex').slice(0,12)
const stylesheet=/<link rel="stylesheet" href="style\.css(?:\?v=[\da-f]+)?">/
const scripts=/(?:<script type="importmap">.*?<\/script>\n)?<script type="module" src="game\.js(?:\?v=[\da-f]+)?"><\/script>/s
if(!scripts.test(source)||!stylesheet.test(source))throw Error('Missing game entry or stylesheet')
const imports={}
for(const file of parts)if(file!=='game.js')imports['./'+file]=version('./'+file,modules[file])
imports.three=imports['./vendor/three.module.min.js']
const online=source
 .replace(stylesheet,'<link rel="stylesheet" href="'+version('style.css',css)+'">')
 .replace(scripts,'<script type="importmap">'+JSON.stringify({imports},null,2)+'</script>\n'+
   '<script type="module" src="'+version('game.js',modules['game.js'])+'"></script>')
if(online!==source)await writeFile(new URL('index.html',import.meta.url),online)
const page=source.replace(stylesheet,()=>'<style>'+css+'</style>').replace(scripts,()=>boot)
await writeFile(new URL('Fudan World.html',import.meta.url),page)
