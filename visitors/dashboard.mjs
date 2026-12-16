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
</style>
<main><header><div><small>Fudan World</small><h1>访客统计</h1></div><nav hidden><button id="refresh">刷新</button><button id="exit">退出</button></nav></header>
<form><label for="key">管理员密钥</label><input id="key" type="password" autocomplete="current-password" required><button>查看统计</button></form>
<p id="status" role="status"></p><div id="report" hidden><div id="cards"></div>
<section><h2>近 14 天</h2><p>每日按浏览器去重，日期以北京时间为准。新增为首次达到 15 秒活跃游玩的访客，签到单独统计。</p>
<table><thead><tr><th>日期</th><th>游玩</th><th>新增</th><th>首次签到</th></tr></thead><tbody></tbody></table></section>
<p>更换设备、清除站点数据可能重复计数。离线版和关闭统计的游玩不计入。</p></div></main>
<script nonce="${nonce}">
const $=s=>document.querySelector(s)
let key=''
function logout(){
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
  $('form').hidden=true;$('#report').hidden=$('nav').hidden=false
  $('#status').textContent='首页估计约 '+estimated.toLocaleString('zh-CN')+' 人玩过，含早期估算。下方仅显示实测数据。更新于 '+new Date().toLocaleString('zh-CN',{timeZone:'Asia/Shanghai'})+'（北京时间）'
 }catch{if(current===key)$('#status').textContent='读取失败，请稍后重试。'}
}
$('form').onsubmit=e=>{e.preventDefault();key=$('#key').value.trim().replace(/^ADMIN_KEY=/,'');$('#key').value='';show()}
$('#refresh').onclick=show;$('#exit').onclick=logout
addEventListener('pagehide',logout)
</script></html>`
