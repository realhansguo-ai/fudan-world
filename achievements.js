// Achievements and the wardrobe items they unlock. Pure data and state with
// no DOM, so the rules can be checked on their own. Storage goes through the
// load/save pair from game.js (keys fudan.achievements and fudan.stats).

// Stable ids: saved progress refers to them, so never rename one. Removed ids
// that appear in old saves are dropped when the save is read.
const icon=body=>'<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">'+body+'</svg>'
export const ACHIEVEMENTS=[
 {id:'welcome',name:'欢迎加入！',intro:'第一次在校园里留下足迹。',condition:'首次打卡任意地标',
  goal:()=>1,value:s=>s.landmarks,unit:'个地标',
  icon:icon('<path d="M14 41V9"/><path d="M14 10q7-4 13 0t11 0v15q-5 3-11 0t-13 0"/><circle cx="14" cy="41" r="2.2" fill="currentColor"/>'),
  reward:{slot:'hat',model:'fudanCap',name:'棒球帽'}},
 {id:'good-fit',name:'看上去很合身',intro:'走过的地方多了，也该有件像样的外套。',condition:'累计打卡 5 个不同地标',
  goal:()=>5,value:s=>s.landmarks,unit:'个地标',
  icon:icon('<path d="M17 8 7 13l3 10 5-2v19h18V21l5 2 3-10-10-5q-3 5-7 5t-7-5Z"/><path d="M24 15v25M20 20h1M20 27h1M20 34h1"/>'),
  reward:{slot:'outfit',model:'varsity',name:'复旦棒球服'}},
 {id:'guanghua-swing',name:'我早就想这样做了！',intro:'光华楼高 142 米，总有人想从这里荡出去。',condition:'在光华楼上荡蛛丝',
  hint:'将任意一根蛛丝挂上光华楼，摆荡一次',
  goal:()=>1,value:s=>Math.min(1,s.guanghuaSwings),unit:'次',
  icon:icon('<path d="M10 42V14l7-3v31M31 42V11l7 3v28M17 20h14"/><path d="M31 9 22 30"/><circle cx="21" cy="33" r="3.3"/>'),
  reward:{slot:'hat',model:'tuxedoCat',name:'奶牛猫帽子'}},
 {id:'helmet',name:'记得戴头盔',intro:'单车是校园里最自在的交通工具。',condition:'累计骑自行车 2 公里',
  goal:()=>2000,value:s=>s.bikeMeters,unit:'km',
  icon:icon('<circle cx="11" cy="32" r="7"/><circle cx="37" cy="32" r="7"/><path d="m11 32 7-12h12l-8 12H11m11 0-5-16h-4m24 16-7-20h5"/>'),
  reward:{slot:'outfit',model:'tuxedoCat',name:'奶牛猫卫衣'}},
 {id:'cloud-roam',name:'云端漫游',intro:'从高处看，校园的路都连在了一起。',condition:'累计飞行 3 公里',
  goal:()=>3000,value:s=>s.flightMeters,unit:'km',
  icon:icon('<path d="M13 35h22a7 7 0 0 0 0-14 10 10 0 0 0-19-2 8 8 0 0 0-3 16Z"/><path d="m27 12 9-6-3 9"/>'),
  reward:{slot:'hat',model:'dragon',name:'奶龙帽子'}},
 {id:'grand-slam',name:'大满贯！',intro:'邯郸校区的每一处地标都有你的印记。',condition:'集齐全部 {n} 个地标',
  goal:s=>s.landmarkGoal,value:s=>s.landmarks,unit:'个地标',
  icon:icon('<path d="M15 8h18v9a9 9 0 0 1-18 0Z"/><path d="M15 11H9q0 9 7 10M33 11h6q0 9-7 10M24 26v7M17 40h14l-2-7H19Z"/>'),
  reward:{slot:'outfit',model:'dragon',name:'奶龙卫衣'}}
]
export const byId=new Map(ACHIEVEMENTS.map(a=>[a.id,a]))

// Every wardrobe item, shown from the start. Hats and tops share some model
// names, so an item is always identified by slot and model together.
export const ITEMS=[
 {slot:'character',model:'default',name:'男生'},
 {slot:'character',model:'female',name:'女生'},
 {slot:'outfit',model:'default',name:'短袖'},
 {slot:'outfit',model:'varsity',name:'复旦棒球服'},
 {slot:'outfit',model:'tuxedoCat',name:'奶牛猫卫衣'},
 {slot:'outfit',model:'dragon',name:'奶龙卫衣'},
 {slot:'hat',model:'none',name:'不戴帽子'},
 {slot:'hat',model:'fudanCap',name:'棒球帽'},
 {slot:'hat',model:'tuxedoCat',name:'奶牛猫帽子'},
 {slot:'hat',model:'dragon',name:'奶龙帽子'}
]
export const itemKey=(slot,model)=>slot+':'+model
for(const item of ITEMS){
 item.key=itemKey(item.slot,item.model)
 item.award=ACHIEVEMENTS.find(a=>a.reward.slot===item.slot&&a.reward.model===item.model)||null
}
export const findItem=(slot,model)=>ITEMS.find(i=>i.slot===slot&&i.model===model)

const finite=(x,max=1e8)=>Number.isFinite(x)&&x>0?Math.min(x,max):0
export function readStats(raw){
 const s=raw&&typeof raw==='object'?raw:{}
 return {bikeMeters:finite(s.bikeMeters),flightMeters:finite(s.flightMeters),guanghuaSwings:Math.floor(finite(s.guanghuaSwings,1e6))}
}
export function readState(raw){
 const s=raw&&typeof raw==='object'&&!Array.isArray(raw)?raw:{}
 const unlocked={},list=v=>Array.isArray(v)?v.filter(x=>typeof x==='string'):[]
 if(s.unlocked&&typeof s.unlocked==='object')
   for(const [id,at] of Object.entries(s.unlocked))if(byId.has(id))unlocked[id]=Number.isFinite(at)?at:0
 const keys=new Set(ITEMS.map(i=>i.key))
 return {
   unlocked,
   announced:new Set(list(s.announced).filter(id=>byId.has(id))),
   seen:new Set(list(s.seen).filter(k=>keys.has(k)))
 }
}

// landmarks() returns the number of distinct landmarks checked in.
export function achievements({load,save,landmarks,landmarkGoal,now=()=>Date.now()}){
 for(const a of ACHIEVEMENTS)a.condition=a.condition.replace('{n}',landmarkGoal)
 const state=readState(load('achievements',null))
 const stats=readStats(load('stats',null))
 let statsDirty=false,lastSave=0
 const snapshot=()=>({...stats,landmarks:landmarks(),landmarkGoal})
 function progress(a){
   const s=snapshot(),goal=a.goal(s),value=Math.min(goal,a.value(s)),done=a.id in state.unlocked
   const km=a.unit==='km'
   const text=km?(Math.floor((done?goal:value)/10)/100).toFixed(2)+' / '+goal/1000+' 公里':
     (done?goal:Math.floor(value))+' / '+goal+(a.unit==='次'?' 次':'')
   return {value:done?goal:value,goal,ratio:done?1:goal?value/goal:0,done,text}
 }
 const unlocked=id=>id in state.unlocked
 // Characters, the short-sleeve top and no hat are always available.
 function owns(slot,model){
   const item=findItem(slot,model)
   if(!item)return false
   return !item.award||unlocked(item.award.id)
 }
 function persist(){
   save('achievements',{version:1,unlocked:state.unlocked,announced:[...state.announced],seen:[...state.seen]})
 }
 function flush(){
   save('stats',stats);statsDirty=false;lastSave=now()
 }
 // Returns achievements newly completed by this call, in table order.
 function check(){
   const s=snapshot(),fresh=[]
   for(const a of ACHIEVEMENTS){
     if(unlocked(a.id)||a.value(s)<a.goal(s))continue
     state.unlocked[a.id]=now();fresh.push(a)
   }
   if(fresh.length){flush();persist()}
   return fresh
 }
 function add(key,metres){
   if(!(metres>0)||!Number.isFinite(metres))return
   stats[key]=Math.min(1e8,stats[key]+metres);statsDirty=true
 }
 return {
   list:ACHIEVEMENTS,items:ITEMS,stats,progress,unlocked,owns,check,flush,
   bike:m=>add('bikeMeters',m),
   flight:m=>add('flightMeters',m),
   swing(){stats.guanghuaSwings++;statsDirty=true},
   // Throttled save of the distance counters.
   tick(){if(statsDirty&&now()-lastSave>5000)flush()},
   save(){if(statsDirty)flush()},
   // Banners still to show, once each.
   pending:()=>ACHIEVEMENTS.filter(a=>unlocked(a.id)&&!state.announced.has(a.id)),
   announce(id){state.announced.add(id);persist()},
   // Red dots: unlocked rewards not yet looked at in the wardrobe.
   isNew:key=>{const item=ITEMS.find(i=>i.key===key);return !!item?.award&&unlocked(item.award.id)&&!state.seen.has(key)},
   anyNew(){return ITEMS.some(i=>i.award&&unlocked(i.award.id)&&!state.seen.has(i.key))},
   markSeen(keys){
     let changed=false
     for(const key of keys)if(!state.seen.has(key)&&this.isNew(key)){state.seen.add(key);changed=true}
     if(changed)persist()
   },
   counts(){
     const done=ACHIEVEMENTS.filter(a=>unlocked(a.id)).length
     return {done,total:ACHIEVEMENTS.length,rewards:done,rewardTotal:ACHIEVEMENTS.length}
   }
 }
}
