import {gateBoards,noticeboard} from './noticeboard.js'
import {estimatedPlayers} from './visitor-count.js'

const api='https://fudan-world-visitors.brain-plus.workers.dev/api/'
const $=id=>document.getElementById(id)
const dayAt=()=>new Date(Date.now()+8*3600000).toISOString().slice(0,10)
const key='fudan.visitor.v1'

function postcard({number,day}){
 const c=$('postcard'),g=c.getContext('2d')
 const red='#832e38',paper='#fcf5e4'
 const rect=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(x,y,w,h)}
 function label(text,x,y,font,color=red){
  g.font=font;g.fillStyle=color;g.fillText(text,x,y)
 }
 rect(0,0,1080,740,paper)
 g.strokeStyle='#bf9666';g.lineWidth=3;g.strokeRect(21,21,1038,698)
 g.textAlign='left'
 label('Fudan World',76,119,'italic 65px Georgia,serif')
 label('复 旦 世 界    /    邯 郸 校 区',80,179,'32px serif')
 label('正门签到纪念',80,330,'bold 38px serif')
 label('Nº '+String(number).padStart(6,'0'),75,453,'96px Georgia,serif')
 label(day.replaceAll('-',' . '),82,532,'35px Georgia,serif')
 // Three spans of the Handan Road gate.
 for(const [x,y,w] of [[572,386,112],[829,386,112],[670,310,175]]){
  rect(x,y,w,242,'#d4b595');rect(x+19,y+60,w-38,191,paper)
  rect(x-7,y-10,w+14,15,red);rect(x-2,y+14,w+4,6,red)
 }
 g.textAlign='center'
 label('复旦大学',758,360,'bold 28px serif')
 g.save();g.translate(875,156);g.rotate(-.19);g.strokeStyle=red;g.lineWidth=5
 for(const r of [83,94]){g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.stroke()}
 label('到 访',0,5,'bold 44px serif');label('HANDAN',0,44,'21px Georgia,serif');g.restore()
 rect(63,612,954,2,'#bf9666')
 label('上 海    ·    复 旦 正 门',540,676,'31px serif')
 $('downloadStamp').href=c.toDataURL('image/png')
 $('downloadStamp').download='复旦世界-'+number+'.png'
}

export function guestbook({scene,camera,gate,groundHeight,popup,close,go}){
 // The downloadable copy, local development and other hosts never report to production.
 if(location.origin!=='https://realhansguo-ai.github.io'||!['/fudan-world/','/fudan-world/index.html'].includes(location.pathname)||!crypto.randomUUID)return null
 const [,x,z]=gate
 const showBoard=noticeboard(api,popup,close)
 let atGate=false,canSign=false
 const hitBoard=gateBoards(scene,camera,gate,groundHeight,()=>open(atGate),showBoard)
 $('boardButton').onclick=showBoard
 const button=$('guestButton'),counter=$('guestTotal'),action=$('guestAction'),status=$('guestStatus')
 let id,stamp,enabled=true,near=false,busy=false,played=0
 try{
  enabled=localStorage.getItem(key+'.off')!=='yes'
  id=localStorage.getItem(key)
  if(!id){id=crypto.randomUUID();localStorage.setItem(key,id);localStorage.removeItem(key+'.stamp')}
  stamp=JSON.parse(localStorage.getItem(key+'.stamp')||'null')
  if(!Number.isSafeInteger(stamp?.number)||typeof stamp?.day!=='string')stamp=null
 }catch{if(!id)id=crypto.randomUUID()}
 async function request(path){
  const options=path==='total'?{}:{method:'POST',body:JSON.stringify(id),headers:{'Content-Type':'application/json'},keepalive:true}
  const res=await fetch(api+path,{...options,referrerPolicy:'no-referrer',credentials:'omit',redirect:'error',signal:AbortSignal.timeout(8000)})
  if(!res.ok)throw Error()
  return res.json()
 }
 function total(result){
  if(Number.isSafeInteger(result.played))played=Math.max(played,result.played)
  counter.textContent='已有约 '+estimatedPlayers(played).toLocaleString('zh-CN')+' 人玩过'
 }
 function refresh(){request('total').then(total).catch(()=>total({}))}
 total({})
 counter.hidden=false
 refresh()
 function render(){
  $('guestOpt').checked=enabled
  $('postcard').hidden=$('downloadStamp').hidden=!stamp
  action.hidden=!!stamp
  action.disabled=busy
  action.textContent=busy?'正在签到…':canSign?'签到并领取编号':'前往复旦正门'
  status.textContent=stamp?'你是第 '+stamp.number.toLocaleString()+' 位在正门签到的访客。':
   canSign?'已到复旦正门。签到后，这个浏览器会保留你的专属编号。':'面向复旦正门，左侧签到领纪念卡，右侧告示板可以看公告、贴便签。'
  if(stamp){postcard(stamp);button.textContent='纪念卡 · R'}
 }
 function open(allow=near){canSign=allow;render();popup('guestPanel')}
 if(stamp)button.textContent='纪念卡 · R'
 button.onclick=counter.onclick=()=>open()
 $('guestDone').onclick=close
 $('guestOpt').onchange=e=>{
  enabled=e.target.checked
  try{localStorage.setItem(key+'.off',enabled?'no':'yes')}catch{}
 }
 action.onclick=async()=>{
  if(!canSign){go();return}
  if(busy||stamp)return
  busy=true;render()
  try{
   const result=await request('stamp')
   if(!Number.isSafeInteger(result.number)||!/^\d{4}-\d{2}-\d{2}$/.test(result.day))throw Error()
   stamp=result
   try{localStorage.setItem(key+'.stamp',JSON.stringify(stamp))}catch{}
   render()
  }catch{
   status.textContent='暂时连不上访客簿，请稍后重试。地标进度仍保存在本机。'
   action.textContent='重新签到'
  }finally{busy=false;action.disabled=false}
 }
 let previous=0,lastInput=-Infinity,active=0,reported='',pending=false,retry=0
 function input(){lastInput=performance.now()}
 document.addEventListener('visibilitychange',()=>{previous=0;lastInput=-Infinity})
 return {
  input,
  home(){previous=0;lastInput=-Infinity;near=atGate=false;$('gateActions').hidden=true;refresh()},
  openNear(board){if(near)board?showBoard():open()},
  hit(event,preview){return hitBoard(event,atGate||preview)},
  tick(pos,ground,running,moving){
   const d=Math.hypot(pos.x-x,pos.z-z)
   atGate=ground&&d<22
   const inRange=ground&&(d<12||d<19.5&&pos.z>z&&Math.abs(pos.x-x)<7)
   if(near!==inRange){near=inRange;$('gateActions').hidden=!near}
   const now=performance.now(),elapsed=previous?now-previous:0
   previous=now
   if(!running||document.hidden||!enabled){lastInput=-Infinity;return}
   if(moving)input()
   if(now-lastInput>4500||elapsed>3000)return
   if(reported){
    if(now<retry)return
    if(dayAt()===reported){retry=now+30000;return}
    reported='';active=0
   }
   active+=elapsed
   if(active<15000||pending||now<retry)return
   pending=true
   request('play').then(result=>{
    total(result);reported=result.day;retry=performance.now()+30000
   }).catch(()=>{retry=performance.now()+15000}).finally(()=>{pending=false})
  }
 }
}
