import {readFileSync,writeFileSync} from 'node:fs'
const dir=new URL('./',import.meta.url)
const json=readFileSync(new URL('handan.geojson',dir),'utf8')
writeFileSync(new URL('handan.html',dir),`<!doctype html><html lang="zh-CN">
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>邯郸校区 · 公开地图核对</title>
<style>
*{box-sizing:border-box}body{margin:0;display:flex;height:100dvh;color:#152f45;background:#f0f4f6;font:15px/1.55 system-ui}
aside{width:320px;padding:30px 24px;background:white;overflow:auto;z-index:1}h1{font-size:26px;margin:0 0 5px}
p{margin:4px 0 16px;color:#536b78}small{color:#177464;font-weight:bold;letter-spacing:.1em}
button,input{border-radius:8px;background:#edf3f6;border:0;padding:9px 12px;font:inherit;color:inherit}
button{cursor:pointer;font-size:14px}button:hover{background:#d6e8ef}input{display:block;width:100%;margin:17px 0 10px}
#list{display:flex;flex-wrap:wrap;gap:7px;max-height:145px;overflow:auto}
article{border-block:1px solid #d7e0e5;padding:16px 0;margin:19px 0}h2{margin:0 0 6px;font-size:20px}a{color:#1665a5}
main{position:relative;flex:1;min-width:0;overflow:hidden}
svg{width:100%;height:100%;touch-action:none;cursor:grab;display:block}
path{stroke-linejoin:round;stroke-linecap:round;stroke-width:1.3;cursor:pointer}
.campus{fill:#fffdf4;stroke:#708a8d;stroke-width:2;stroke-dasharray:7 4}
.green{fill:#badfae;stroke:#90c194}.water{fill:#63bbdc;stroke:#3095c1}.sport{fill:#eed4ad;stroke:#c4a372}
.building{fill:#92acc8;stroke:#5e80a5}.road{fill:none;stroke:#c3bcb5;stroke-width:6}
.plaza{fill:#e5dbca;stroke:#cec3b4}.gate{stroke:#47586b;stroke-width:9}
path:not(.campus):hover,.chosen:not(.campus){fill:#ffb879;stroke:#cd5114}.road:hover,.road.chosen{fill:none!important;stroke:#dd622a!important}
nav,footer,#north{position:absolute;right:16px;bottom:42px}#north{top:16px;bottom:auto;text-align:center;font-weight:bold}
nav button,footer{background:white;box-shadow:0 1px 5px #32445812}footer{bottom:8px;font-size:12px;padding:3px 8px;border-radius:6px}
text{font:bold 14px system-ui;paint-order:stroke;stroke:#fff;stroke-width:4px;fill:#173652;text-anchor:middle;cursor:pointer}
@media(max-width:750px){body{flex-direction:column}aside{width:auto;max-height:37dvh;padding:12px}aside>p,aside>small,aside>footer,aside>div:last-child{display:none}article{margin:8px 0 0;padding:4px 0;font-size:13px}h2,h1{font-size:17px}input{margin:4px 0}#list{flex-wrap:nowrap}#list button{white-space:nowrap}}
</style>
<aside><small>FUDAN WORLD　/　GIS</small><h1>邯郸校区</h1>
<p id="count"></p>
<input type="search" id="query" placeholder="查找楼宇、道路或园林" aria-label="查找楼宇、道路或园林">
<div id="list"></div><article id="info"></article>
<div><p>滚轮缩放，拖动平移。点击地图要素可查看 OSM 原始标注。</p>
<p>蓝灰色为建筑，浅绿为绿地，橙色为运动场地。道路按中心线示意。楼层未经核实，未标注的高度留空。</p>
<a href="https://jijian.fudan.edu.cn/c9/cd/c43607a641485/page.htm">复旦大学官方校区图 ↗</a></div></aside>
<main><svg id="map" xmlns="http://www.w3.org/2000/svg"></svg><div id="north">▲<br>N</div>
<nav><button id="minus">−</button> <button id="plus">＋</button> <button id="reset">全校</button></nav>
<footer><a href="https://www.openstreetmap.org/copyright">© OpenStreetMap contributors · ODbL</a></footer></main>
<script>
const data=${json.replaceAll('<','\\u003c')}
const $=id=>document.getElementById(id), map=$('map')
const order=['campus','green','sport','plaza','water','road','building','gate']
const layers=['校界','绿地','运动场地','广场','水域','道路 / 步道','建筑','门']
const spots=['光华楼','光华楼前草坪','相辉堂','子彬院','燕园','老校门']
const fs=data.features.sort((a,b)=>order.indexOf(a.properties.layer_id)-order.indexOf(b.properties.layer_id))
const count=name=>fs.filter(f=>f.properties.layer_id===name).length
$('count').textContent=count('building')+' 个建筑要素 · '+count('road')+' 条道路与步道'
const el=name=>document.createElementNS(map.namespaceURI,name)
const xy=([x,y])=>[(x-121.498)*95200,(31.298-y)*110878]
function path(g){
 if(g.type==='Point')return 'M'+xy(g.coordinates)+'l.01 0'
 if(g.type==='LineString')return 'M'+g.coordinates.map(xy).join('L')
 if(g.type==='Polygon')return g.coordinates.map(r=>'M'+r.map(xy).join('L')+'Z').join('')
 return g.coordinates.map(coordinates=>path({type:g.type.slice(5),coordinates})).join('')
}
let cx=0,cy=0,k=1,drag=null,last
function draw(){
 const w=map.clientWidth,h=map.clientHeight,s=Math.min(w/1710,h/1600)*k
 map.setAttribute('viewBox',[cx-w/(2*s),cy-h/(2*s),w/s,h/s].join(' '))
 for(const t of map.querySelectorAll('text'))t.style.fontSize=13/s+'px'
 for(const t of map.querySelectorAll('text'))t.style.strokeWidth=4/s
}
function select(f,focus=true){
 last?.classList.remove('chosen');last=f.element;last.classList.add('chosen')
 const p=f.properties,b=last.getBBox(),x=b.x+b.width/2,y=b.y+b.height/2
 if(focus){cx=x;cy=y;k=Math.min(7,Math.max(2,1000/Math.max(b.width,b.height)));draw()}
 const h=document.createElement('h2'),a=document.createElement('a')
 const gh={'way/498705155':'光华楼 · 东塔','way/498705156':'光华楼 · 西塔','way/498705157':'光华楼 · 中部','way/498705158':'光华楼 · 东侧','way/498705159':'光华楼 · 西侧'}
 h.textContent=p.name||gh[f.id]||'未命名'+layers[order.indexOf(p.layer_id)]
 a.href='https://www.openstreetmap.org/'+p.osm;a.textContent=p.osm+' ↗';a.target='_blank'
 const meta=layers[order.indexOf(p.layer_id)]+' · '+(p.building||p.highway||p.leisure||p.landuse||p.natural||p.barrier||'')
 const levels=p.layer_id==='building'?'原标楼层 '+(p['building:levels']||'缺失')+'　高度 '+(p.height||'缺失'):''
 $('info').replaceChildren(h,meta,document.createElement('br'),levels,document.createElement('br'),a)
 if(p.name==='光华楼')$('info').append(document.createElement('br'),'5 层为主轮廓。另有两个 31 层、一个 16 层和两个 8 层的重叠轮廓。')
}
for(const f of fs){
 const p=f.properties,n=el('path');f.element=n
 n.setAttribute('d',path(f.geometry));n.setAttribute('class',p.layer_id);n.setAttribute('fill-rule','evenodd')
 if(p.highway==='footway')n.style.strokeWidth=2.5
 if(p['building:levels']&&!p.name)n.style.fill=Number(p['building:levels'])>20?'#325486':Number(p['building:levels'])>10?'#597fb4':'#7599bf'
 const title=el('title');title.textContent=p.name||p.osm;n.append(title);map.append(n)
}
const offsets=[[0,-28],[12,21],[-32,-14],[53,3],[30,23],[-34,20]]
spots.forEach((name,i)=>{
 const f=fs.find(f=>f.properties.name===name),b=f.element.getBBox(),n=el('text')
 n.setAttribute('x',b.x+b.width/2+offsets[i][0]);n.setAttribute('y',b.y+b.height/2+offsets[i][1])
 n.textContent=name;n.onclick=()=>select(f);map.append(n)
})
function search(){
 const q=$('query').value.trim().toLowerCase()
 $('list').replaceChildren()
 const matches=q?fs.filter(f=>f.properties.layer_id!=='campus'&&f.properties.name?.toLowerCase().includes(q)):spots.map(name=>fs.find(f=>f.properties.name===name))
 for(const f of matches){
 const b=document.createElement('button');b.textContent=f.properties.name;b.onclick=()=>select(f);$('list').append(b)
 }
 if(!matches.length)$('list').textContent='未找到对应标注'
}
$('query').oninput=search
function zoom(m){k=Math.min(22,Math.max(.85,k*m));draw()}
$('plus').onclick=()=>zoom(1.55);$('minus').onclick=()=>zoom(1/1.55)
$('reset').onclick=()=>{cx=cy=0;k=1;draw()}
map.onwheel=e=>{e.preventDefault();zoom(Math.exp(-.002*e.deltaY))}
map.onpointerdown=e=>{drag=[e.clientX,e.clientY,cx,cy,e.target];map.setPointerCapture(e.pointerId)}
map.onpointermove=e=>{
 if(!drag)return
 const s=map.getScreenCTM().a
 cx=drag[2]-(e.clientX-drag[0])/s;cy=drag[3]-(e.clientY-drag[1])/s;draw()
}
map.onpointerup=e=>{
 if(!drag)return
 const f=fs.find(f=>f.element===drag[4])
 if(Math.hypot(drag[0]-e.clientX,drag[1]-e.clientY)<5){
 if(f&&f.properties.layer_id!=='campus')select(f,false)
 else if(drag[4].tagName==='text')drag[4].onclick()
 }
 drag=null
}
map.onpointercancel=()=>drag=null
onresize=draw;search();draw();select(fs.find(f=>f.properties.name==='光华楼'),false)
</script></html>`)
