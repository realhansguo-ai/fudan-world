// Wardrobe, achievement panel and award banner. The rules live in
// achievements.js; this module owns the saved look, the try-on draft and the
// DOM inside #closet, #trophies and #award.
import * as T from './vendor/three.module.min.js'
import {student,CHOICES} from './avatar.js'
import {ITEMS,itemKey,findItem} from './achievements.js'

// Colour rows. Indices are 1-based and saved in fudan.outfit, so new colours
// are only ever appended. The last top colour is Fudan blue.
export const PALETTES=[
 ['发色','#252439','#733924','#d59347','#526882','#c87987'],
 ['上衣颜色','#fff7e7','#2764bd','#df4535','#57967b','#fec554','#173a7c'],
 ['背包颜色','#ff9c19','#243354','#bd3b26','#6e9fc9','#b887ce']
]
const FUDAN_BLUE=6
// Animal hoodies keep their theme colours, so they hide the top colour row.
const themed=outfit=>outfit==='dragon'||outfit==='tuxedoCat'
const validColor=(row,v)=>Number.isInteger(v)&&v>=1&&v<PALETTES[row].length

// fudan.outfit holds the old colour array [hair, top, pack].
export function readColors(raw){
 const list=Array.isArray(raw)?raw:[]
 return [0,1,2].map(i=>validColor(i,list[i])?list[i]:1)
}
// fudan.appearance: character, outfit, hat and the varsity colour, which is
// kept apart from the short-sleeve colour so switching keeps both.
export function readAppearance(raw,owns){
 const a=raw&&typeof raw==='object'&&!Array.isArray(raw)?raw:{}
 const pick=(slot,fallback)=>CHOICES[slot].includes(a[slot])&&owns(slot,a[slot])?a[slot]:fallback
 return {character:pick('character','default'),outfit:pick('outfit','default'),hat:pick('hat','none'),
   varsity:validColor(1,a.varsity)?a.varsity:null}
}
const shirtIndex=look=>look.outfit==='varsity'?look.varsity??FUDAN_BLUE:look.colors[1]
export function applyLook(player,look){
 player.colors[0].color.set(PALETTES[0][look.colors[0]])
 player.colors[1].color.set(PALETTES[1][shirtIndex(look)])
 player.colors[2].color.set(PALETTES[2][look.colors[2]])
 player.setAppearance({character:look.character,outfit:look.outfit,hat:look.hat})
}

// Real model thumbnails, rendered on demand by a small second renderer and
// cached by item, character and colours.
const thumbs=new Map(),waiting=new Map()
let kit=null,pumping=false
function thumbKit(){
 if(kit)return kit
 const size=168,canvas=document.createElement('canvas')
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,preserveDrawingBuffer:true})
 renderer.setPixelRatio(1);renderer.setSize(size,size,false)
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08
 const scene=new T.Scene()
 scene.add(new T.HemisphereLight(0xeef4ff,0xf2d9c7,1.7))
 const sun=new T.DirectionalLight(0xfff3e2,2.3);sun.position.set(1.6,3,4);scene.add(sun)
 const model=student(false,['#252439','#fff7e7','#ff9c19'])
 model.root.removeFromParent();scene.add(model.root)
 model.root.rotation.y=Math.PI-.5
 const camera=new T.PerspectiveCamera(30,1,.05,20)
 kit={renderer,scene,model,camera,canvas}
 return kit
}
// slot hat frames the head, outfit the upper body and character the whole figure.
const framing={hat:[1.33,1.55],outfit:[.98,2.55],character:[.9,3.55]}
function draw(job){
 const {renderer,scene,model,camera,canvas}=thumbKit()
 const [hair,shirt,pack]=job.colors
 model.colors[0].color.set(hair);model.colors[1].color.set(shirt);model.colors[2].color.set(pack)
 model.setAppearance(job.look)
 model.animate(0,0,false,0,0,null)
 const [y,d]=framing[job.slot]
 camera.position.set(0,y+.08,d);camera.lookAt(0,y,0)
 renderer.render(scene,camera)
 return canvas.toDataURL('image/png')
}
function pump(){
 pumping=false
 const started=performance.now()
 for(const [key,job] of waiting){
   waiting.delete(key)
   try{thumbs.set(key,draw(job))}catch{thumbs.set(key,'')}
   for(const img of document.querySelectorAll('img[data-thumb="'+key+'"]'))if(thumbs.get(key))img.src=thumbs.get(key)
   if(performance.now()-started>12)break
 }
 if(waiting.size&&!pumping){pumping=true;requestAnimationFrame(pump)}
}
function thumbFor(item,look){
 const char=item.slot==='character'?item.model:look.character
 const outfit=item.slot==='outfit'?item.model:'default'
 const hat=item.slot==='hat'?item.model:'none'
 const shirt=PALETTES[1][outfit==='varsity'?look.varsity??FUDAN_BLUE:look.colors[1]]
 const colors=[PALETTES[0][look.colors[0]],shirt,PALETTES[2][look.colors[2]]]
 const key=[item.slot,item.model,char,...colors].join('|').replaceAll('#','')
 if(!thumbs.has(key)&&!waiting.has(key)){
   waiting.set(key,{slot:item.slot,look:{character:char,outfit,hat},colors})
   if(!pumping){pumping=true;requestAnimationFrame(pump)}
 }
 return key
}
function thumbImage(item,look){
 const img=document.createElement('img'),key=thumbFor(item,look)
 img.alt='';img.dataset.thumb=key;img.decoding='async'
 if(thumbs.get(key))img.src=thumbs.get(key)
 return img
}

const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e}
const lockIcon='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/></svg>'
function bar(p){
 const b=el('span','bar'),fill=el('span');fill.style.width=Math.round(p.ratio*100)+'%';b.append(fill);return b
}

export function wardrobe({player,ach,load,save,tone,$,onTurn=()=>{},openCloset=()=>{}}){
 // The last saved look. Anything that fails validation falls back to a legal value.
 const saved={colors:readColors(load('outfit',null)),...readAppearance(load('appearance',null),ach.owns)}
 let draft=null
 const look=()=>draft||saved
 const clone=l=>({...l,colors:[...l.colors]})
 const owned=l=>ach.owns('character',l.character)&&ach.owns('outfit',l.outfit)&&ach.owns('hat',l.hat)
 function store(){
   save('outfit',saved.colors)
   save('appearance',{character:saved.character,outfit:saved.outfit,hat:saved.hat,varsity:saved.varsity})
 }
 function wear(){applyLook(player,look())}

 // ---- Closet ----------------------------------------------------------------
 function tile(item){
   const l=look(),on=l[item.slot]===item.model,locked=!ach.owns(item.slot,item.model)
   const b=el('button','tile'+(locked?' locked':'')+(on?' selected':''))
   b.setAttribute('aria-pressed',on)
   b.dataset.key=item.key
   const pic=el('span','thumb');pic.append(thumbImage(item,l))
   if(locked){const lock=el('i','lock');lock.innerHTML=lockIcon;pic.append(lock)}
   const meta=el('span','meta');meta.append(el('b','',item.name))
   if(locked){
     const a=item.award,p=ach.progress(a)
     meta.append(el('span','req',a.name),el('span','cond',a.condition))
     const row=el('span','prog');row.append(bar(p),el('span','num',p.text));meta.append(row)
     b.setAttribute('aria-label',item.name+'，未解锁。成就「'+a.name+'」：'+a.condition+'，进度 '+p.text+'。可以试穿')
   }else if(item.award)meta.append(el('span','req got','限定 · '+item.award.name))
   b.append(pic,meta)
   if(ach.isNew(item.key))b.append(el('span','dot'))
   b.onclick=()=>choose(item)
   return b
 }
 function choose(item){
   if(item.slot==='outfit'&&item.model==='varsity'&&draft.varsity==null)draft.varsity=FUDAN_BLUE
   draft[item.slot]=item.model
   ach.markSeen([item.key])
   wear();render();onTurn('front')
 }
 function swatchRow(row){
   const [label,...palette]=PALETTES[row],l=look()
   const line=el('div','swatches'),name=el('span','',label)
   line.append(name)
   const current=row===1?shirtIndex(l):l.colors[row]
   palette.forEach((c,j)=>{
     const b=el('button')
     b.style.background=c;b.classList.toggle('selected',current===j+1)
     b.setAttribute('aria-label',label+' '+(j+1)+(row===1&&j+1===FUDAN_BLUE?'（复旦蓝）':''))
     b.setAttribute('aria-pressed',current===j+1)
     b.onclick=()=>{
       if(row===1&&draft.outfit==='varsity')draft.varsity=j+1
       else draft.colors[row]=j+1
       wear();render();onTurn(row===2?'back':'front')
     }
     line.append(b)
   })
   return line
 }
 function render(){
   const box=$('options'),l=look()
   box.replaceChildren()
   for(const [slot,title] of [['character','人物'],['outfit','上衣'],['hat','帽子']]){
     const g=el('div','wgroup'),grid=el('div','tiles '+slot)
     g.append(el('h3','',title),grid)
     for(const item of ITEMS)if(item.slot===slot)grid.append(tile(item))
     box.append(g)
   }
   const g=el('div','wgroup');g.append(el('h3','','颜色'),swatchRow(0))
   if(!themed(l.outfit))g.append(swatchRow(1))
   else g.append(el('p','themed','动物卫衣保持主题配色'))
   g.append(swatchRow(2));box.append(g)
   // Saving is blocked while any slot still wears a locked item.
   const blocked=['character','outfit','hat'].map(slot=>findItem(slot,l[slot])).filter(i=>!ach.owns(i.slot,i.model))
   $('save').disabled=blocked.length>0
   $('restoreOwned').hidden=!blocked.length
   const note=$('lockNote');note.hidden=!blocked.length
   note.textContent=blocked.length?'正在试穿未解锁的'+blocked.map(i=>'「'+i.name+'」').join('')+'。完成成就'+
     blocked.map(i=>'「'+i.award.name+'」').join('')+'后才能保存，也可以恢复已拥有的装扮。':''
 }
 function open(focus){
   draft=clone(saved)
   if(focus){const item=ITEMS.find(i=>i.key===focus);if(item)choose(item)}
   wear();render()
 }
 // Put back only the slots that hold a locked item, using the saved choice.
 $('restoreOwned').onclick=()=>{
   for(const slot of ['character','outfit','hat'])if(!ach.owns(slot,draft[slot]))draft[slot]=saved[slot]
   wear();render()
 }
 function seenAll(){ach.markSeen(ITEMS.map(i=>i.key));dots()}
 // Close, Esc and cancel all return to the last saved look.
 function cancel(){
   if(!draft)return
   draft=null;wear();seenAll()
 }
 function commit(){
   if(!draft||!owned(draft))return false
   Object.assign(saved,clone(draft));draft=null
   store();wear();seenAll()
   return true
 }

 // ---- Achievements panel ------------------------------------------------------
 function trophies(atHome){
   const {done,total,rewards,rewardTotal}=ach.counts()
   $('trophyDone').textContent=done+' / '+total
   $('trophyRewards').textContent=rewards+' / '+rewardTotal
   const list=$('trophyList');list.replaceChildren()
   for(const a of ach.list){
     const p=ach.progress(a),card=el('article','trophy'+(p.done?' done':''))
     const badge=el('div','badge');badge.innerHTML=a.icon
     const body=el('div','body'),head=el('h3','',a.name)
     head.append(el('span','state',p.done?'已完成':'进行中'))
     body.append(head,el('p','cond',a.condition))
     if(a.hint&&!p.done)body.append(el('p','hint',a.hint))
     const row=el('div','prog');row.append(bar(p),el('span','num',p.text));body.append(row)
     const item=findItem(a.reward.slot,a.reward.model)
     const reward=el(atHome?'button':'div','reward')
     reward.append(thumbImage(item,look()),el('span','','奖励 · '+a.reward.name),el('em','',p.done?(atHome?'去穿上':'已获得'):(atHome?'试穿':'未解锁')))
     if(atHome){
       reward.title=p.done?'在衣柜里穿上'+a.reward.name:'在衣柜里试穿'+a.reward.name
       reward.onclick=()=>openCloset(item.key)
     }
     if(!p.done)reward.classList.add('locked')
     body.append(reward)
     card.append(badge,body)
     list.append(card)
   }
 }
 // Red dots for rewards not yet looked at in the wardrobe.
 function dots(){
   const any=ach.anyNew()
   for(const id of ['custom','trophyButton'])$(id)?.classList.toggle('fresh',any)
 }

 // ---- Award banner ------------------------------------------------------------
 const queue=[]
 let showing=false
 function next(){
   const a=queue.shift(),box=$('award')
   if(!a){showing=false;box.hidden=true;return}
   showing=true
   box.querySelector('.awardIcon').innerHTML=a.icon
   box.querySelector('strong').textContent=a.name
   box.querySelector('span').textContent='获得限定装扮 · '+a.reward.name
   box.hidden=false
   box.classList.remove('show');void box.offsetWidth;box.classList.add('show')
   ;[[784,0],[988,.11],[1319,.22],[1568,.36]].forEach(([f,t])=>tone(f,t,.7,.045))
   ach.announce(a.id)
   dots()
   setTimeout(next,4200)
 }
 function announce(list){
   for(const a of list)if(!queue.includes(a))queue.push(a)
   if(!showing)next()
 }

 wear();dots()
 return {open,cancel,commit,render,trophies,announce,dots,get saved(){return clone(saved)},get dressing(){return !!draft}}
}
