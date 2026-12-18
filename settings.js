// Player settings. Pure data with no imports, so the renderer can read the
// saved values before anything is created.
const KEY='fudan.settings'
const coarse=typeof matchMedia==='function'&&matchMedia('(pointer:coarse)').matches

// Each entry: key, label, group, choices [value,label] or a range, default,
// and whether it needs a reload to take effect.
export const schema=[
 {key:'preset',label:'画质预设',group:'画质',choices:[['low','低'],['medium','中'],['high','高'],['custom','自定义']]},
 {key:'resolution',label:'渲染分辨率',group:'显示',choices:[['auto','自动'],[.5,'50%'],[.75,'75%'],[1,'100%']]},
 {key:'fps',label:'帧率上限',group:'显示',choices:[[30,'30'],[60,'60'],[0,'不限']]},
 {key:'antialias',label:'抗锯齿',group:'显示',choices:[[true,'开'],[false,'关']],reload:true},
 {key:'fov',label:'视野',group:'显示',range:[50,90,1],unit:'°'},
 {key:'brightness',label:'亮度',group:'显示',range:[.8,1.4,.05],percent:true},
 {key:'shadows',label:'阴影质量',group:'光影与材质',choices:[[0,'关'],[1,'低'],[2,'中'],[3,'高']]},
 {key:'materials',label:'材质质量',group:'光影与材质',choices:[['simple','简易'],['fine','精细']],reload:true},
 {key:'light',label:'光照',group:'光影与材质',choices:[[2,'晨光'],[0,'日光'],[1,'夕照'],[4,'火烧云'],[3,'夜晚']]},
 {key:'weather',label:'天气',group:'光影与材质',choices:[['clear','晴'],['rain','雨'],['snow','雪']]},
 {key:'distance',label:'视距',group:'世界',choices:[[.72,'近'],[1,'中'],[1.3,'远']]},
 {key:'trees',label:'树木细节',group:'世界',choices:[[40,'低'],[70,'中'],[115,'高']]},
 {key:'grass',label:'草地密度',group:'世界',choices:[[0,'关'],[.4,'低'],[1,'高']]},
 {key:'npcs',label:'NPC 数量',group:'世界',choices:[[0,'0'],[8,'8'],[16,'16'],[32,'32']]},
 {key:'hqModels',label:'高精度地标模型',group:'世界',choices:[[false,'关'],[true,'开']],reload:true},
 {key:'sensitivity',label:'鼠标灵敏度',group:'操作',range:[.3,2,.05],percent:true},
 {key:'invertY',label:'反转 Y 轴',group:'操作',choices:[[false,'关'],[true,'开']]},
 {key:'firstPerson',label:'默认视角',group:'操作',choices:[[true,'第一人称'],[false,'第三人称']]},
 {key:'hints',label:'按键提示',group:'操作',choices:[[true,'显示'],[false,'隐藏']]},
 {key:'sound',label:'声音',group:'声音',choices:[[false,'关'],[true,'开']]},
 {key:'volume',label:'音量',group:'声音',range:[0,1,.05],percent:true}
]
// The preset only drives rendering cost. NPCs and controls stay as chosen.
export const presets={
 low:{resolution:.75,antialias:false,shadows:1,materials:'simple',distance:.72,trees:40,grass:0},
 medium:{resolution:'auto',antialias:true,shadows:2,materials:'fine',distance:1,trees:70,grass:.4},
 high:{resolution:'auto',antialias:true,shadows:3,materials:'fine',distance:1.3,trees:115,grass:1}
}
const base={fps:0,fov:60,brightness:1,light:0,weather:'clear',npcs:16,hqModels:false,sensitivity:1,invertY:false,firstPerson:true,hints:true,sound:false,volume:.7}
export const defaults={preset:coarse?'medium':'high',...base,...presets[coarse?'medium':'high']}

function read(){
 try{
  const saved=JSON.parse(localStorage.getItem(KEY))||{}
  const out={...defaults}
  for(const {key,choices,range} of schema){
   if(!(key in saved))continue
   const v=saved[key]
   if(choices?choices.some(([c])=>c===v):typeof v==='number'&&v>=range[0]&&v<=range[1])out[key]=v
  }
  return out
 }catch{return {...defaults}}
}
export const settings=read()
// Values the renderer was created with, to tell when a reload is pending.
export const booted={antialias:settings.antialias,materials:settings.materials,hqModels:settings.hqModels}
const listeners=new Set()
export function onSettings(fn){listeners.add(fn);fn(settings,null)}
export function presetOf(values){
 for(const [name,p] of Object.entries(presets))if(Object.entries(p).every(([k,v])=>values[k]===v))return name
 return 'custom'
}
export function update(changes){
 if(changes.preset&&changes.preset!=='custom')Object.assign(changes,presets[changes.preset])
 Object.assign(settings,changes)
 settings.preset=presetOf(settings)
 try{localStorage.setItem(KEY,JSON.stringify(settings))}catch{}
 for(const fn of listeners)fn(settings,changes)
}
export function reset(){
 update({...defaults})
}
export const needsReload=()=>settings.antialias!==booted.antialias||settings.materials!==booted.materials||settings.hqModels!==booted.hqModels
