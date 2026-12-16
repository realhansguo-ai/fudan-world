import {features} from './campus-data.js'

// Survey snapshot way IDs. Widths and vertical curves are model assumptions,
// not attributes of the OSM ways. See gis/avenues.md for the photo register.
export const profiles={
 52509361:{width:7.5,walk:3.35,plane:true},
 52509502:{width:9.4,walk:2.32},
 52531142:{width:5.4,walk:1.97},
 52531143:{width:5.4,walk:1.97},
 52531334:{width:6.6,walk:2.94,plane:true},
 71461972:{width:6.6,walk:2.94,plane:true},
 52509503:{width:6.55,walk:2.56},
 52531398:{width:6.55,walk:2.48}
}
export const anchors={
 chair:[-236.88,206.89],fruit:[-149.74,188.2],store:[-175.75,186.35]
}
export const axes=[]
for(const f of features){
 const profile=profiles[f.id]
 if(f.layer!=='road'||!profile)continue
 for(const path of f.parts)for(let j=1;j<path.length;j++){
   const [x,z]=path[j-1],[u,v]=path[j],len=Math.hypot(u-x,v-z)
   const c=(u-x)/len,s=(v-z)/len
   axes.push({...profile,id:f.id,x,z,c,s,len,
     at:(d,t)=>[x+d*c-t*s,z+d*s+t*c]})
 }
}
// Reconstruct low longitudinal transitions, a crown and a gently raised
// footway. Feather the profile into the lawns before the first facade.
// A single surface is used where the two streets cross.
const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
function curve(keys,t){
 for(let i=1;i<keys.length;i++){
   const [a,h]=keys[i-1],[b,k]=keys[i]
   if(t<=b)return h+(k-h)*smooth((t-a)/(b-a))
 }
 return keys.at(-1)[1]
}
const guang=[[-345,0],[-268.5,.25],[-204.3,.34],[-97,.105],[-5,.27],[88,.12],[178,0]]
const east=[[58,0],[103,.16],[150,.34],[203,.13],[245,.23]]
const west=[[60,0],[103,.105],[151.5,.25],[201,.125],[246,.23]]
const entry=[[245,.23],[262,.135],[284,0]]
export const envelopes=[[-358,121,190,171],[-283,47,-252,258],[-219,45,-190,258],[-199,175,-181,188],[-300,232,-172,285]]
// Junction approaches, keyed to the actual nodes of the three access
// roads and the footpath between the second and third teaching halls.
const approaches=[
 [-97.03,147.76,.105,3.2],[-4.82,145.59,.27,3.2],
 [88.31,143.37,.12,3.2],[-204.14,181.58,curve(east,181.58),1.8]
]
export function avenueGrade(x,z){
 let h=0
 const nearest=new Map()
 for(const a of axes){
   if(a.id===52509503||a.id===52531398)continue
   const u=x-a.x,v=z-a.z,d=u*a.c+v*a.s
   if(d< -12||d>a.len+12)continue
   const cross=Math.hypot(u*a.s-v*a.c,Math.max(0,-d,d-a.len)),edge=a.width/2
   if(cross>=11)continue
   if(!nearest.has(a.id)||cross<nearest.get(a.id).cross)nearest.set(a.id,{a,cross,edge})
 }
 for(const {a,cross,edge} of nearest.values()){
   const main=a.id===52509361,arm=a.id===52531334||a.id===71461972
   let level=main?curve(guang,x):curve(arm?(a.id===52531334?east:west):entry,z)
   const blend=main?smooth((x+345)/18)*smooth((178-x)/18):smooth((z-59)/16)*smooth((284-z)/13)
   const shoulder=edge+a.walk
   const taper=smooth((10.3-cross)/(10.3-shoulder))
   const near=main?Math.min(...[-268,-204,-97,-5,88].map(t=>Math.abs(x-t))):
    Math.min(Math.abs(z-150),Math.abs(z-245),Math.abs(z-60),a.id===52531334?Math.abs(z-181.58):100)
   const curb=(main||arm?1:0)*smooth((near-5)/3)*smooth((cross-edge+.24)/.98)
   const crown=.013*Math.max(0,edge-cross)
   h=Math.max(h,(level+crown+.088*curb)*taper*blend)
 }
 // Ease side roads back to grade over 14 metres beyond the paving.
 for(const [cx,cz,level,w] of approaches){
   const foot=w<2,along=foot?x-cx:Math.abs(z-cz),across=foot?Math.abs(z-cz+.026*along):Math.abs(x-cx)
   if(along<0||along>19||across>w+3||(cx===-4.82&&z<cz))continue
   h=Math.max(h,level*smooth((19-along)/14)*smooth((w+3-across)/3))
 }
 // Keep the four junctions on Wangdao at one grade. Blend over a
 // longer distance along the intersecting way than across the verge.
 if(z>234&&z<257&&x>-295&&x< -175){
   const lateral=Math.abs(z-(245.7-(x+235)*.024))
   const join=.266*smooth((x+295)/29)*smooth((-175-x)/29)*smooth((10.8-lateral)/7.1)
   h=Math.max(h,join)
 }
 // Liren's western end is just over eight metres off the centreline.
 if(z>66&&z<126&&x>-200&&x< -190)h*=1-smooth((x+200)/2.45)*smooth((z-66)/6)*smooth((126-z)/6)
 return h
}
