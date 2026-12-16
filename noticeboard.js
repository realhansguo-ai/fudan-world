import * as T from './vendor/three.module.min.js'
import {block} from './layout.js'

const $=id=>document.getElementById(id)
const colors={lemon:'#ffeba6',mint:'#cde8d4',rose:'#fad2c7',sky:'#cfe4f4'}

function face(isNotice){
 const canvas=document.createElement('canvas')
 canvas.width=1024;canvas.height=640
 const g=canvas.getContext('2d')
 const ink=isNotice?'#17493f':'#822b34',paper='#fff0cb'
 g.fillStyle=ink;g.fillRect(0,0,1024,640)
 g.strokeStyle='#edc48e';g.lineWidth=6;g.strokeRect(18,18,988,604)
 g.fillStyle=paper;g.textAlign='center'
 g.font='bold 149px "Songti SC",serif'
 g.fillText(isNotice?'告 示 板':'访 客 签 到',512,isNotice?199:375)
 if(isNotice){
  g.fillStyle='#bf9160';g.fillRect(48,245,928,345)
  for(const [i,color] of Object.values(colors).entries()){
   g.save();g.translate(184+i*218,417+(i%2?12:-10));g.rotate([-.09,.06,-.04,.1][i])
   g.fillStyle='#5c3d2880';g.fillRect(-90,-109,191,240)
   g.fillStyle=color;g.fillRect(-95,-116,191,240)
   g.fillStyle='#a64138';g.beginPath();g.arc(0,-90,13,0,Math.PI*2);g.fill()
   g.fillStyle='#69472285'
   for(let j=0;j<4;j++)g.fillRect(-67,j*32-42,j===3?75:132,6)
   g.restore()
  }
 }else{
  g.font='52px Georgia,serif';g.fillText('F U D A N    W O R L D',512,515)
  g.fillStyle='#efc489';g.fillRect(252,133,520,4)
  g.translate(512,135);g.rotate(Math.PI/4);g.fillRect(-17,-17,34,34)
 }
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace
 return new T.MeshBasicMaterial({map})
}

// Facing north from Handan Road, negative X is the left gate pier.
export function gateBoards(scene,camera,gate,groundHeight,onSign,onBoard){
 const [,x,z]=gate,boards=[]
 const wood=new T.MeshStandardMaterial({color:0x693e2d})
 const brass=new T.MeshStandardMaterial({color:0xc29456,metalness:.25})
 for(const side of [-1,1]){
  const group=new T.Group(),px=x+side*4.65,pz=z-2.35
  function beam(material,w,h,d,u,v){
   const m=new T.Mesh(new T.BoxGeometry(w,h,d),material)
   m.position.set(u,v,0);group.add(m)
  }
  for(const s of [-1,1]){
   beam(wood,.115,2.06,.14,s*.88,1.03)
   beam(brass,.16,.17,.2,s*.88,.12)
   beam(wood,.34,.08,.56,s*.88,.04)
  }
  beam(wood,2.36,1.51,.15,0,1.42)
  beam(brass,2.46,.04,.23,0,2.18)
  beam(wood,2.55,.09,.28,0,2.24)
  const panel=new T.Mesh(new T.PlaneGeometry(2.24,1.4),face(side>0))
  panel.position.set(0,1.42,.078);group.add(panel)
  group.position.set(px,groundHeight(px,pz),pz);group.rotation.y=-side*.21
  scene.add(group);block(px,pz,2.36,.47)
  boards.push({panel,open:side<0?onSign:onBoard})
 }
 const ray=new T.Raycaster()
 return (event,ground)=>{
  if(!ground||document.pointerLockElement||event.button!==0)return false
  ray.setFromCamera({x:event.clientX/innerWidth*2-1,y:1-event.clientY/innerHeight*2},camera)
  for(const {panel,open} of boards){
   const hit=ray.intersectObject(panel)[0]
   if(hit&&hit.distance<27){open();return true}
  }
  return false
 }
}

// Only the author's letter supports formatting. Never insert supplied HTML.
function renderLetter(target,body){
 const toggle=$('letterToggle')
 target.replaceChildren()
 toggle.hidden=true
 if(!body)return
 const paragraphs=body.split(/\n{2,}/)
 const rest=document.createElement('div')
 rest.id='letterBody'
 const fold=body.length>260&&paragraphs.length>2
 rest.hidden=fold
 toggle.hidden=!fold
 toggle.textContent='展开全文'
 toggle.setAttribute('aria-expanded','false')
 toggle.onclick=()=>{
  rest.hidden=!rest.hidden
  toggle.textContent=rest.hidden?'展开全文':'收起全文'
  toggle.setAttribute('aria-expanded',String(!rest.hidden))
  if(rest.hidden)$('panel').scrollTop=0
 }
 function inline(el,line){
  const pattern=/\*\*([^*\n]+)\*\*|\[([\w.+-]+@[\w.-]+\.[a-zA-Z]+)\]\(mailto:\2\)/g
  let start=0
  for(const match of line.matchAll(pattern)){
   el.append(line.slice(start,match.index))
   const mark=document.createElement(match[1]?'strong':'a')
   if(match[2])mark.href='mailto:'+match[2]
   mark.textContent=match[1]||match[2]
   el.append(mark)
   start=match.index+match[0].length
  }
  el.append(line.slice(start))
 }
 paragraphs.forEach((part,i)=>{
  const parent=fold&&i>=2?rest:target
  if(part==='---'){parent.append(document.createElement('hr'));return}
  const lines=part.split('\n')
  if(lines.every(line=>line.startsWith('- '))){
   const list=document.createElement('ul')
   for(const line of lines){
    const item=document.createElement('li')
    inline(item,line.slice(2));list.append(item)
   }
   parent.append(list)
  }else{
   const p=document.createElement('p')
   inline(p,part.replace(/\\\n/g,'\n'))
   parent.append(p)
  }
 })
 target.append(rest)
}

function renderReleases(items){
 const list=$('releaseList'),toggle=$('allReleases')
 $('releaseLog').hidden=!items.length
 function draw(expanded){
  list.replaceChildren()
  let last,group
  for(const item of expanded?items:items.slice(0,3)){
   const key=item.day+item.kind
   if(key!==last){
    const row=document.createElement('div'),label=document.createElement('div')
    const date=document.createElement('time'),kind=document.createElement('span')
    date.dateTime=item.day
    date.textContent=item.day.slice(5).replace('-','.')
    date.title=item.day
    kind.textContent=item.kind==='live'?'上线记录':'开发记录'
    label.append(date,kind)
    group=document.createElement('ul')
    row.className='releaseDay '+item.kind
    row.append(label,group);list.append(row)
    last=key
   }
   const li=document.createElement('li')
   li.textContent=item.body;group.append(li)
  }
  toggle.hidden=items.length<=3
  toggle.setAttribute('aria-expanded',String(expanded))
  toggle.textContent=expanded?'收起更新':'查看全部更新（'+items.length+'）'
 }
 toggle.onclick=()=>draw(toggle.getAttribute('aria-expanded')!=='true')
 draw(false)
}

export function noticeboard(api,popup,close){
 const form=$('noteForm'),text=$('noteText'),wall=$('paperWall'),pin=$('pinnedText')
 const state=$('noteState'),feedback=$('sendState'),send=$('sendNote'),older=$('olderNotes')
 let generation=0,cursor=null,writer
 async function read(before=null){
  const token=++generation
  state.textContent='正在读取便签…';older.disabled=true
  try{
   const res=await fetch(api+'board'+(before?'?before='+before:''),{
    credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(8000)})
   if(!res.ok)throw Error()
   const {announcement,notes,next,releases=[]}=await res.json()
   if(token!==generation)return
   if(!before){
    wall.replaceChildren()
    $('pinnedNote').hidden=!announcement
    renderLetter(pin,announcement?.body)
    renderReleases(releases)
    $('pinnedDate').textContent=announcement?.day||''
   }
   for(const note of notes){
    const paper=document.createElement('article'),body=document.createElement('div'),date=document.createElement('time')
    paper.style.backgroundColor=colors[note.color]
    body.textContent=note.body;date.textContent=note.day
    paper.append(body,date);wall.append(paper)
   }
   cursor=next;older.hidden=!next
   state.textContent=wall.childElementCount?'':'还没有便签。写下你在复旦最想记住的一刻吧。'
  }catch{if(token===generation)state.textContent='暂时读不到新便签，请稍后刷新。'}
  finally{if(token===generation)older.disabled=false}
 }
 function update(){
  $('noteLength').textContent=text.value.length+' / 80'
  text.style.backgroundColor=colors[form.elements.color.value]
 }
 form.oninput=update;update()
 $('writeNote').onclick=()=>{
  form.hidden=!form.hidden
  $('writeNote').textContent=form.hidden?'＋ 写便签':'收起'
  if(!form.hidden)text.focus()
 }
 $('boardRefresh').onclick=()=>read()
 $('boardDone').onclick=close
 older.onclick=()=>read(cursor)
 form.onsubmit=async e=>{
  e.preventDefault()
  const body=text.value.trim()
  if(!body||send.disabled)return
  send.disabled=true;text.disabled=true;feedback.textContent='正在贴上…'
  try{
   if(!writer){
    const key='fudan.board.writer'
    try{writer=localStorage.getItem(key)||crypto.randomUUID();localStorage.setItem(key,writer)}
    catch{writer=writer||crypto.randomUUID()}
   }
   const res=await fetch(api+'notes',{method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({id:writer,body,color:form.elements.color.value}),
    credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',signal:AbortSignal.timeout(10000)})
   if(!res.ok){
    feedback.textContent=({400:'请写下 1 到 80 字的便签。',422:'请去掉链接和联系方式。',429:'每分钟限一张，每天限三张。请稍后再试。'})[res.status]||'没有贴上，请稍后重试。'
    return
   }
   text.value='';update();form.hidden=true;$('writeNote').textContent='＋ 写便签'
   feedback.textContent='便签已贴上。'
   await read()
  }catch{feedback.textContent='暂时无法确认是否贴上，请刷新查看。草稿已保留。'}
  finally{send.disabled=false;text.disabled=false}
 }
 return ()=>{
  feedback.textContent=''
  popup('boardPanel');$('panel').scrollTop=0
  read()
 }
}
