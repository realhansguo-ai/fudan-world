export const dashboard = nonce => `<!doctype html>
<html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>复旦世界 · 访客统计</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#f6f4ed;color:#242d2c;font:15px/1.6 system-ui,sans-serif}
main{margin:6vh auto;width:min(910px,92%)}header,nav,form{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}
small{font:italic 21px Georgia,serif;color:#902f3a}h1{font:600 32px "Songti SC",serif;margin:6px 0 18px}
input,button{font:inherit;padding:10px 16px;border-radius:8px;border:1px solid #d9d6ca;background:white}
button{cursor:pointer;color:#fff;background:#832d39;border:0}button+button{background:#535f59}
form{max-width:470px;margin:16vh auto 0;padding:28px;background:white;border-radius:16px}form label{width:100%}input{flex:1;min-width:100px}
p{color:#59625e;font-size:13px}#status{min-height:20px}#cards{display:grid;grid-template-columns:repeat(4,1fr);gap:12px}
article,section{background:#fffefa;border:1px solid #e6e3d8;border-radius:15px;padding:20px}
b{display:block;color:#842d37;font:36px/1.4 Georgia,serif}section{margin-top:18px}h2{margin:0;font-size:18px}
table{font-size:14px;width:100%;text-align:right;border-collapse:collapse;font-variant-numeric:tabular-nums}
th,td{padding:9px 0;border-bottom:1px solid #eeeae0}th:first-child,td:first-child{text-align:left}
td:nth-child(2){background:linear-gradient(to right,#e2ece6 var(--w),transparent var(--w)) center left / 86% 52% no-repeat}
[hidden]{display:none}@media(max-width:640px){#cards{grid-template-columns:1fr 1fr}article,section{padding:12px}td:nth-child(2){background:none}}
textarea{width:100%;resize:vertical;min-height:115px;font:inherit;line-height:1.7;padding:12px;margin:8px 0;border:1px solid #d9d6ca;border-radius:8px;background:#fffcf2}
.tools,#moderation div,#releaseRows div{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
#moderation div,#releaseRows div{border-top:1px solid #e6e3d8;padding:10px 0}
#moderation span,#releaseRows span{flex:1;min-width:100px;white-space:pre-wrap;overflow-wrap:anywhere}
#moderation button,#releaseRows button,#older{padding:6px 12px;font-size:13px;background:#ebe7dc;color:#552e30}
h3{font-size:16px;margin:16px 0 6px}
#releaseEditor{border:0;padding:0;margin:0;min-width:0}
#releaseEditor textarea{min-height:76px}
#releaseEditor select{font:inherit;padding:10px;background:white;border:1px solid #d9d6ca;border-radius:8px}
#releaseRows span{min-width:min(250px,100%)}
</style>
<main><header><div><small>Fudan World</small><h1>访客统计</h1></div><nav hidden><button id="refresh">刷新</button><button id="exit">退出</button></nav></header>
<form><label for="key">管理员密钥</label><input id="key" type="password" autocomplete="current-password" required><button>查看统计</button></form>
<p id="status" role="status"></p><div id="report" hidden><div id="cards"></div>
<section><h2>正门告示板</h2>
<label for="announcement">置顶公告 · 最多 2000 字</label>
<textarea id="announcement" maxlength="2000" placeholder="想对来访者说的话，发布后所有人都能看到"></textarea>
<div class="tools"><button id="publish">发布公告</button><button id="unpin" hidden>撤下公告</button></div>
<p id="boardStatus" role="status"></p>
<h3>版本更新</h3>
<fieldset id="releaseEditor">
<div class="tools"><input type="date" id="releaseDay" aria-label="更新日期">
<select id="releaseKind" aria-label="更新类型"><option value="dev">开发记录</option><option value="live">上线记录</option></select></div>
<textarea id="releaseText" maxlength="200" aria-label="更新内容" placeholder="填写一条更新，最多 200 字"></textarea>
<div class="tools"><button id="releaseSave">发布更新</button><button id="releaseCancel" hidden>取消编辑</button></div>
</fieldset>
<p id="releaseStatus" role="status"></p><div id="releaseRows"></div>
<h3>匿名便签</h3><div id="moderation"></div><button id="older" hidden>更早的便签</button>
</section>
<section><h2>近 14 天</h2><p>每日按浏览器去重，日期以北京时间为准。新增为首次达到 15 秒活跃游玩的访客，签到单独统计。</p>
<table><thead><tr><th>日期</th><th>游玩</th><th>新增</th><th>首次签到</th></tr></thead><tbody></tbody></table></section>
<p>更换设备、清除站点数据可能重复计数。离线版和关闭统计的游玩不计入。</p></div></main>
<script nonce="${nonce}">
const $=s=>document.querySelector(s)
let key='',cursor=null,dirty=false,loading=0
function logout(){
 loading++;dirty=false;$('#announcement').value='';$('#moderation').replaceChildren();$('#boardStatus').textContent=''
 resetRelease();$('#releaseRows').replaceChildren();$('#releaseStatus').textContent=''
 key='';$('#report').hidden=$('nav').hidden=true;$('form').hidden=false
 $('#cards').replaceChildren();$('tbody').replaceChildren();$('#status').textContent=''
}
function add(parent,tag,text){
 const el=document.createElement(tag);el.textContent=text;parent.append(el);return el
}
async function show(){
 const current=key
 $('#status').textContent='正在读取…'
 try{
  const res=await fetch('/api/admin',{headers:{Authorization:'Bearer '+current},redirect:'error'})
  if(current!==key)return
  if(res.status===401){logout();$('#status').textContent='密钥不正确，请重试。';return}
  if(!res.ok)throw Error()
  const {played,estimated,stamps,days}=await res.json()
  if(current!==key)return
  $('#cards').replaceChildren();$('tbody').replaceChildren()
  const peak=Math.max(1,...days.map(d=>d.active))
  for(const [name,value] of [['累计实测游玩',played],['今日游玩',days[0].active],['累计签到',stamps],['今日首次签到',days[0].checks]])
   add(add($('#cards'),'article',name),'b',value.toLocaleString())
  for(const d of days){
   const row=add($('tbody'),'tr','')
   row.style.setProperty('--w',100*d.active/peak+'%')
   for(const v of [d.day.slice(5),d.active,d.first,d.checks])add(row,'td',v)
  }
  loadBoard()
  $('form').hidden=true;$('#report').hidden=$('nav').hidden=false
  $('#status').textContent='首页估计约 '+estimated.toLocaleString('zh-CN')+' 人玩过，含早期估算。下方仅显示实测数据。更新于 '+new Date().toLocaleString('zh-CN',{timeZone:'Asia/Shanghai'})+'（北京时间）'
 }catch{if(current===key)$('#status').textContent='读取失败，请稍后重试。'}
}
let editing
function resetRelease(item){
 editing=item?.id
 $('#releaseDay').value=item?.day||new Date(Date.now()+28800000).toISOString().slice(0,10)
 $('#releaseKind').value=item?.kind||'dev'
 $('#releaseText').value=item?.body||''
 $('#releaseSave').textContent=item?'保存修改':'发布更新'
 $('#releaseCancel').hidden=!item
}
resetRelease()
$('#releaseCancel').onclick=()=>resetRelease()
$('#releaseSave').onclick=()=>{
 const day=$('#releaseDay').value,body=$('#releaseText').value.trim()
 if(!day||!body){$('#releaseStatus').textContent='请填写日期和更新内容。';return}
 edit({action:'release',id:editing,day,body,kind:$('#releaseKind').value})
}
function renderReleases(items){
 $('#releaseRows').replaceChildren()
 for(const item of items){
  const row=add($('#releaseRows'),'div','')
  add(row,'time',item.day)
  add(row,'time',item.kind==='dev'?'开发记录':'上线记录')
  add(row,'span',item.body)
  add(row,'button','编辑').onclick=()=>{
   if(saving)return
   resetRelease(item);$('#releaseStatus').textContent='';$('#releaseText').focus()
  }
  add(row,'button','撤下').onclick=()=>{
   if(confirm('确定撤下这条版本更新吗？'))edit({action:'withdraw',id:item.id})
  }
 }
}
async function loadBoard(before=null){
 const token=++loading
 $('#older').disabled=true
 try{
  const response=await fetch('/api/board'+(before?'?before='+before:''))
  if(!response.ok)throw Error()
  const {announcement,notes,next,releases=[]}=await response.json()
  if(token!==loading||!key)return
  if(!before){
   renderReleases(releases)
   if(!dirty)$('#announcement').value=announcement?.body||''
   $('#publish').textContent=announcement?'更新公告':'发布公告'
   $('#unpin').hidden=!announcement
   $('#moderation').replaceChildren()
   if(!notes.length)add($('#moderation'),'p','暂无便签')
  }
  for(const note of notes){
   const row=add($('#moderation'),'div','')
   add(row,'time',note.day);add(row,'span',note.body)
   add(row,'button','移除').onclick=()=>{if(confirm('确定从告示板移除这张便签吗？'))edit({action:'remove',id:note.id})}
  }
  cursor=next;$('#older').hidden=!next
 }catch{if(token===loading)$('#boardStatus').textContent='读取告示板失败，请刷新重试。'}
 finally{if(token===loading)$('#older').disabled=false}
}
let saving=false
async function edit(data){
 if(saving||!key)return
 const current=key
 saving=true
 const release=data.action==='release'||data.action==='withdraw'
 const status=release?$('#releaseStatus'):$('#boardStatus')
 $('#announcement').disabled=$('#releaseEditor').disabled=true
 status.textContent='保存中…'
 try{
  const r=await fetch('/api/admin/board',{method:'POST',redirect:'error',headers:{'Content-Type':'application/json',Authorization:'Bearer '+current},body:JSON.stringify(data)})
  if(current!==key)return
  if(!r.ok)throw Error()
  if(data.action==='publish'||data.action==='unpin')dirty=false
  if(data.action==='release'||(data.action==='withdraw'&&editing===data.id))resetRelease()
  status.textContent={release:'版本更新已保存。',withdraw:'更新已撤下。',remove:'便签已移除。',publish:'公告已置顶。',unpin:'公告已撤下。'}[data.action]
  await loadBoard()
 }catch{if(current===key)status.textContent='未能保存，请检查是否重复，或稍后重试。'}
 finally{saving=false;$('#announcement').disabled=$('#releaseEditor').disabled=false}
}
$('#older').onclick=()=>loadBoard(cursor)
$('#announcement').oninput=()=>{dirty=true}
$('#publish').onclick=()=>{
 const body=$('#announcement').value.trim()
 if(!body){$('#boardStatus').textContent='请先填写公告。';return}
 edit({action:'publish',body})
}
$('#unpin').onclick=()=>{if(confirm('确定撤下当前公告吗？'))edit({action:'unpin'})}
$('form').onsubmit=e=>{e.preventDefault();key=$('#key').value.trim().replace(/^ADMIN_KEY=/,'');$('#key').value='';show()}
$('#refresh').onclick=show;$('#exit').onclick=logout
addEventListener('pagehide',logout)
</script></html>`
