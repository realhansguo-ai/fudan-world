import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {extname} from 'node:path'
const types={'.glb':'model/gltf-binary','.wasm':'application/wasm','.js':'text/javascript','.html':'text/html','.css':'text/css'}
createServer(async(req,res)=>{
  let path=new URL(req.url,'http://localhost').pathname
  if(path==='/')path='/index.html'
  try{
    const binary=/^\/(?:models\/[\w-]+\.glb|vendor\/draco_decoder\.wasm)$/.test(path)
    if(!binary&&!/^\/(?:vendor\/)?[\w.-]+\.(?:html|css|js)$/.test(path))throw Error()
    const data=await readFile(new URL('.'+path,import.meta.url))
    res.writeHead(200,{'Content-Type':types[extname(path)]+(binary?'':'; charset=utf-8'),'Cache-Control':'no-store'})
    res.end(data)
  }catch{res.writeHead(404);res.end()}
}).listen(5190,'127.0.0.1',()=>console.log('http://127.0.0.1:5190'))

