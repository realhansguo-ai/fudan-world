import {lanes,units,local,north} from './precincts.js'
import {features} from './campus-data.js'
const span=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
const mix=(a,b,t)=>[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])]
const offset=(f,d)=>[f.x+Math.sin(f.angle)*d,f.z+Math.cos(f.angle)*d]
function nearest(p,a,b){
 const x=b[0]-a[0],z=b[1]-a[1]
 return mix(a,b,Math.min(1,Math.max(0,((p[0]-a[0])*x+(p[1]-a[1])*z)/(x*x+z*z||1))))
}
export const fences=[]
export const gatehouses=[
   [-252.8,281.8,.027,4.7],[-87.2,295,.03,3.51],[-551.1,252,.22,3.61],
   [-627.8,-453.2,-2.47,3.6],[-758,-150,.32,4.1],[-769,828.4,-1.24,3.66],
   [298,70.5,.03,3.32],[377,68.2,.03,3.31],[246.7,89.6,-1.43,3.56],[256.6,179,-1.43,3.49],[68.6,511,.16,3.28],
   [223.5,-31,-1.45,3.07],[353.5,-38,3.12,3.1],
   [-244.3,369,3.11,3.65],[-106,363,3.11,3.6],[-178.4,508,1.71,3.08],
   [-353,642,.12,3.3],[-183,638,3,3.36],[59,601,3,3.21],
   [-109,742,-1.47,3.5],[93,684,-1.4,3.08],[-31,766,3.1,3.16],
   [-186,712,1.63,3.21],[-157,843,-2.84,3.27]
 ]

export function extendNetwork({roads,clear,register,campus,inCampus}){
 const add=(path,width,entry=false)=>{
   const r={path,width,extra:true,entry}
   roads.push(r);register([path],'road',width/2)
 }
 // Closed dormitory court behind the East entrance. Leave the two
 // pedestrian portals and the sight lines to dormitories 17 and 18 open.
 function wall(type,...path){
   for(let i=1;i<path.length;i++){
     const u=path[i-1],v=path[i]
     fences.push({u,v,type})
     register([[u,v]],'fence',.18)
   }
 }
 wall('brick',[275.8,69],[299.5,68.2])
 wall('brick',[305.6,67.9],[332,67],[331,20],[342,19.7])
 wall('brick',[353,19.4],[400,18],[404,5],[493,4])
 wall('rail',[331,20],[328,-10],[327,-39.9])
 wall('brick',[332,67],[370,65.8])
 wall('brick',[375,65.6],[464,62.65])
 wall('brick',[471,62.4],[492,61.7])
 // Handan Road pitch (菜地) is a fenced football field, not a second track.
 const [A,B,C,D]=features.find(b=>b.id===1548060213).parts[0][0]
 const [a,b,c,d]=[A,B,C,D].map(([x,z])=>[95.5+1.055*(x-95.5),436+1.042*(z-436)])
 wall('pitch',mix(d,a,.18),a,b,c,mix(c,d,.46))
 wall('pitch',mix(c,d,.53),d,mix(d,a,.1))
 // Clip manual alignments against measured footprints. Compact straight runs
 // again so an 80 m segment does not require a triangle fan every metre.
 for(const {path,width} of lanes){
   let chain=[]
   const flush=()=>{if(chain.length>1&&span(chain[0],chain.at(-1))>2)add(chain,width);chain=[]}
   for(let i=1;i<path.length;i++){
     const a=path[i-1],b=path[i],n=Math.ceil(span(a,b)/.72)
     let run=false
     for(let j=0;j<=n;j++){
       const p=mix(a,b,j/n)
       if(!inCampus(...p)||!clear(...p,'camera',width*.49)){flush();run=false;continue}
       if(run)chain[chain.length-1]=p
       else if(!chain.length)chain.push(p)
       if(!run){chain.push(p);run=true}
     }
     if(chain.length>1&&span(chain.at(-1),chain.at(-2))<.01)chain.pop()
   }
   flush()
 }
 const spines=roads.flatMap(r=>r.path.slice(1).map((v,i)=>[r.path[i],v]))
 for(const u of units.values()){
   const {edges,profile,no}=u
   // Street fronts follow individual surveyed footprints, including turns
   // between adjoining wings. South 30 has its own recessed central bay.
   const preferred=profile==='phase'&&no<=5||profile==='garden'&&[22,23].includes(no)||profile==='east'&&no>=38?1:-1
   const ranked=edges.slice().sort((a,b)=>b.w*(1+b.facing*preferred)-a.w*(1+a.facing*preferred))
   const entry=u.entry=profile==='xide'?edges[6]:ranked[0]
   const p=offset(entry,.22),q=offset(entry,3.1)
   const options=[]
   for(const [a,b] of spines){
     const v=nearest(q,a,b),d=span(q,v)
     if(d>24)continue
     const forward=(v[0]-entry.x)*Math.sin(entry.angle)+(v[1]-entry.z)*Math.cos(entry.angle)
     if(forward<1.9)continue
     options.push({v,score:d+Math.abs(d+3.1-forward)*.6})
   }
   for(const {v} of options.sort((a,b)=>a.score-b.score)){
      let ok=true
      for(let j=0;j<=span(q,v);j+=.7)if(!clear(...mix(q,v,j/(span(q,v)||1)),'walk',1.03)){ok=false;break}
      if(ok){u.approach=[p,q,v];add(u.approach,2.12,true);break}
   }
 }
 // Keep openings at gates and intersections, including the game's
 // pedestrian links across the public streets between parcels.
 const gaps=features.filter(f=>f.layer==='gate').map(f=>[f.parts[0],6])
 gaps.push([[-232.77,296],21],[[-542,255],9],[local(-775,97),11],[local(-469,1036),6])
 const crossings=roads.filter(r=>!r.entry).flatMap(r=>r.path.slice(1).map((v,i)=>[r.path[i],v,r.width*.5+(r.link?3:.95)]))
 for(const [parcel,poly] of campus.entries()){
   const ring=poly[0]
   for(let i=1;i<ring.length;i++){
     const a=ring[i-1],b=ring[i],l=span(a,b)
     if(l<.6)continue
     const near=crossings.filter(([u,v])=>span(a,nearest(a,u,v))<l+11)
     const count=Math.ceil(l/1.25)
     let start
     for(let j=0;j<=count;j++){
        const p=mix(a,b,(j+.5)/count)
        const open=j===count||gaps.some(([v,r])=>span(v,p)<r)
          ||near.some(([u,v,r])=>span(nearest(p,u,v),p)<r)
          ||!clear(...p,'camera',.48)
        if(!open&&start===undefined)start=j
        if(open&&start!==undefined){
          const u=mix(a,b,start/count),v=mix(a,b,j/count)
          if(span(u,v)>1.4){
             const [e,t]=north(mix(u,v,.5))
             const type=parcel===6&&t>277?'brick':parcel===0&&t>954?'plaster':'rail'
             fences.push({u,v,type})
             register([[u,v]],'fence',.18)
          }
          start=undefined
        }
     }
   }
 }
}
