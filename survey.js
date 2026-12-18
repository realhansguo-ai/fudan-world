import {districtBuilding,directory as plaques,district} from './residences.js'
import {outerPlans,outerBuilding} from './outer.js'
import {studies,drawStudy} from './studies.js'
import {plans,buildBlock} from './blocks.js'
import * as T from './vendor/three.module.min.js'
import {roof,roofAt,roofPanel} from './air.js'
import {studentMarket} from './courts.js'
import {features,inside} from './layout.js'
import {settings} from './settings.js'
import {hqBuildingIds} from './hq-landmarks.js'

const builders={
 14884527:fifth,729110439:sixth,496441474:east17,19482186:east18,302226353:foreign,
 301674317:danyuan, 52519809:second, 52519829:third,
 301674307:chemistry, 301674316:physics,
 302089574:languages, 1423491903:moyun, 52519921:two,
 301674305:eight, 52519928:threeSeven, 52519929:threeSeven,
}
export const surveyed=id=>Object.hasOwn(builders,id)||Object.hasOwn(plans,id)||districtBuilding(id)||Object.hasOwn(outerPlans,id)
const chalk=0xf1eee6, limestone=0xd2cec1, iron=0x333738, rust=0x904637, bronze=0x694837
const sides=[-1,1]
function row(n,w,fn,x=0){
 for(let i=0;i<n;i++)fn(x+(i+.5-n/2)*w/n,i,w/n)
}
function levels(n,h,fn,y=0){
 for(let i=0;i<n;i++)fn(y+i*h,i)
}

export function survey(scene,api,front,Surface,parts){
 const signs=plaques(scene,api,Surface)
 const {detail,brick}=parts
 const grey=new Surface(),sashes=new Surface(),drips=new Surface()
 // Reuse joinery, not whole facades. Each glazing unit has a transom,
 // a rubber gasket and a pair of thin reflected edges.
 const windowMap=api.texture(256,256,c=>{
   const g=c.createLinearGradient(0,0,0,256)
   for(const [v,k] of [[0,'#35434b'],[.32,'#8094a0'],[.68,'#52616b'],[.82,'#364241'],[1,'#273433']])g.addColorStop(v,k)
   c.fillStyle=g;c.fillRect(0,0,256,256)
   c.fillStyle='#dfd9bb27';c.fillRect(9,8,63,238)
   for(const x of [12,19,26,37,55,63,70,175]){c.fillStyle='#fff1';c.fillRect(x,0,3,256)}
   c.strokeStyle='#232a2e';c.lineWidth=12;c.strokeRect(4,2,248,252)
   c.fillStyle='#232a2e';c.fillRect(0,62,256,10)
   c.strokeStyle='#b2b4ad';c.lineWidth=5;c.strokeRect(1,1,254,254)
   c.fillStyle='#9ea09c';c.fillRect(0,63,256,4)
 })
 const greyMap=api.texture(512,512,c=>{
   c.fillStyle='#b2afa3';c.fillRect(0,0,512,512)
   for(let j=0;j<48;j++)for(let i=-1;i<16;i++){
     const k=100+((j*97+i*37+i*j)%31)
     c.fillStyle='rgb('+k+','+(k+1)+','+(k+3)+')'
     c.fillRect(i*32+(j%2)*16,j*512/48,31.3,10)
   }
 })
 for(const t of [windowMap,greyMap])t.wrapS=t.wrapT=T.RepeatWrapping
 function sash(f,u,d,y,w,h,count,tint=0xffffff){
   // Subtle differences in reflected light across window units.
   const a=f.point(u-w/2,d),b=f.point(u+w/2,d)
   // Thin, translucent contact wash below projecting sills. A single
   // material and buffer cover the campus. Never project it across voids.
   if(d>.126&&d<.164&&y>2&&h>1.4){
     const base=y-h/2-.123
     drips.wall(f.point(u-w/2-.18,.017),f.point(u+w/2+.18,.017),base-.62,base,0xffffff)
   }
   const light=Math.floor((Math.sin(a[0]*4.7+a[1]*1.4+y*3.19)+1)*1.99)
   const tone=tint===0xffffff?[0xe3e6df,0xcacfd1,0xffffff,0xe8ded1][light]:tint
   sashes.wall(a,b,y-h/2,y+h/2,tone,count)
 }
 function masonry(mesh,f,u,d,y,w,h,c=0xffffff){
   mesh.wall(f.point(u-w/2,d),f.point(u+w/2,d),y-h/2,y+h/2,c,w/3.84,h/3.84)
 }
 function column(f,u,d,w,h,c,depth=w){
   f.piece(u,d,h/2,w,h,depth,c)
   api.block(...f.point(u,d),w,depth)
 }
 const silentSurface={triangle(){},face(){},wall(){},build(){}}
 const noop=()=>{}
 for(const b of features){
   if(b.layer!=='building'||!(surveyed(b.id)||b.id===301674311))continue
   const hq=settings.hqModels&&hqBuildingIds.has(b.id)
   const useFront=hq?(x,z,angle,offset=0)=>{
     const f=front(x,z,angle,offset)
     return {
       point:f.point,angle:f.angle,
       piece(u,d,y,w,h,depth,c,roll=0){
         if(!roll&&y+offset>=6&&w>=.76&&depth>=.76&&w*depth>=1.5){
           const [px,pz]=f.point(u,d)
           roofPanel(px,pz,angle,w,depth,y+offset+h/2)
         }
       }
     }
   }:front
   const useApi=hq?{...api,box:noop,add:noop,pole:noop,sign:noop}:api
   const useDetail=hq?silentSurface:detail,useBrick=hq?silentSurface:brick,useGrey=hq?silentSurface:grey
   const useSash=hq?noop:sash
   const useMasonry=hq?noop:masonry
   const useColumn=(f,u,d,w,h,c,depth=w)=>{
     f.piece(u,d,h/2,w,h,depth,c)
     api.block(...f.point(u,d),w,depth)
   }
   b.parts.forEach((polygon,index)=>{
     const edges=[null]
     for(const ring of polygon){
       const flip=ring.slice(1).reduce((s,[x,z],i)=>s+ring[i][0]*z-x*ring[i][1],0)>0
       for(let i=1;i<ring.length;i++){
         let [x,z]=ring[i-1],[u,v]=ring[i]
         const angle=Math.atan2(z-v,u-x)+(flip?Math.PI:0)
         edges.push({...useFront((x+u)/2,(z+v)/2,angle),w:Math.hypot(x-u,z-v),i})
       }
     }
     function shell(h,finish,face,cap=0x8c8881){
       useDetail.face(polygon,h,cap)
       const rise=plans[b.id]?.[6]??({52519921:3.68,52519928:3.82,52519929:3.82,301674305:3.61}[b.id]||0)
       roof(polygon,h)
       if(!rise&&h>6){
         // Low parapet and a drainage strip along each original edge,
         // including internal courtyards. Stay on the roof side of the wall.
         for(const e of edges.slice(1)){
           if(e.w<1)continue
           e.piece(0,-.053,h+.192,e.w+.11,.4,.21,0xbcb9ac)
           roofPanel(...e.point(0,-.053),e.angle,e.w+.17,.285,h+.43)
           e.piece(0,-.053,h+.401,e.w+.17,.057,.285,0x70716c)
           if(e.w>5)e.piece(0,-.46,h+.016,e.w-.46,.026,.18,0x74756c)
         }
         // Equipment platforms on specific wings. Position, size and
         // count are inferred from the usable span, not surveyed fixtures.
         if(!hq&&h>=10&&b.id!==72259335){
           // Test the completed roof against all wings, existing tanks,
           // skylights and hips before placing inferred service equipment.
           api.plants.push(()=>fitPlant(edges,polygon,h,Math.abs(b.id)+index,api))
         }
         const plant=hq?[]:({
           52519809:[[7,4,3.4],[13,2,4.1]],52519829:[[1,3,4.6]],301674307:[[5,5,3.4],[15,3,3.2]],
           301674316:[[2,4,4],[12,3,3.75]],302089574:[[3,4,4.3]],
            
           301674314:[[2,2,5],[3,2,5]]
         }[b.id]||[])
         for(const [edge,count,depth] of plant){
           const f=edges[edge]
           for(let j=0;j<count;j++){
             const x=(j-(count-1)/2)*3.22
             if(![-1.45,1.45].every(u=>[-1.12,1.12].every(d=>inside(...f.point(x+u,d-depth),polygon))))continue
             f.piece(x,-depth,h+.103,2.98,.21,2.14,0xd0cabc)
             f.piece(x,-depth,h+.52,2.57,.78,1.74,0x9ba19c)
             for(const sign of [-1,1]){
               const [u,v]=f.point(x+.59*sign,-depth)
               useApi.pole(0x484f4e,u,h+.924,v,.48,.052)
               useApi.pole(0x8c9494,u,h+.962,v,.134,.055)
               for(let l=-2;l<=2;l++)f.piece(x,-depth+.877*sign,h+.53+l*.111,2.39,.046,.055,0x555958)
             }
           }
         }
       }
       for(const f of edges.slice(1)){
         const {w,i,piece:P}=f
         if(finish===null){face(f,i,w,P);continue}
         useMasonry(typeof finish==='number'?useDetail:finish,f,0,0,(h+.35)/2,w,h-.35,typeof finish==='number'?finish:0xffffff)
         useMasonry(useDetail,f,0,0,.1,w,.5,0x817e74)
         P(0,.04,h-.11,w+.12,.24,.28,limestone)
         face(f,i,w,P)
       }
     }
     const build=districtBuilding(b.id)?district:outerPlans[b.id]?outerBuilding:b.id===301674311?studentMarket:studies[b.id]?drawStudy:builders[b.id]||buildBlock
     const useParts=hq?{...parts,brick:useBrick,detail:useDetail,tile:silentSurface,patch:noop,word:noop,windowBay:noop}:parts
     build({...useParts,plaque:hq?noop:signs.plaque,Surface,scene,polygon,name:b.name,sash:useSash,masonry:useMasonry,column:useColumn,brick:useBrick,grey:useGrey,front:useFront,shell,edges,index,api:useApi,id:b.id})
   })
 }

 signs.finish()
 const wash=api.texture(256,96,c=>{
   const g=c.createLinearGradient(0,0,0,96)
   for(const [p,a] of [[0,.49],[.18,.19],[.59,.048],[1,0]])g.addColorStop(p,'rgba(48,36,27,'+a+')')
   c.fillStyle=g;c.fillRect(0,0,256,96)
   for(let i=1;i<=24;i++){
     const x=2.11*i
     c.fillStyle='rgba(38,29,23,'+(.033+.028*Math.cos(i*4))+')'
     for(const j of [x,256-x])c.fillRect(j,0,2,25+65*Math.sin(i*53)**2)
   }
 })
 const grime=drips.build(scene,wash)
 if(grime){
   grime.material.dispose()
   grime.material=new T.MeshBasicMaterial({map:wash,transparent:true,depthWrite:false,side:T.DoubleSide})
   grime.castShadow=false
 }
 const glazing=sashes.build(scene,windowMap)
 glazing.material.onBeforeCompile=shader=>{
   shader.uniforms.twilight=api.twilight
   shader.uniforms.nightfall=api.night
   shader.uniforms.panorama={value:parts.reflected}
   shader.vertexShader='varying vec3 panel;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n panel=position;')
   shader.fragmentShader='varying vec3 panel;uniform float twilight,nightfall;uniform sampler2D panorama;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
     float h=normalize(panel-cameraPosition).y;
     float sky=smoothstep(.04,.55,h);
     float bay=floor((panel.x+panel.z)*.21)+floor(panel.y*.26)*67.;
     float lit=step(.68,fract(sin(bay*2.16)*556.91));
     vec3 ray=normalize(panel-cameraPosition);
     vec3 outward=inverseTransformDirection(normal,viewMatrix);
     vec3 reflectedRay=reflect(ray,outward);
     float fresnel=pow(1.-abs(dot(ray,outward)),3.);
     float paneRand=fract(sin(floor((panel.x+panel.z)*.82)+17.*floor(panel.y*.27))*6742.);
     vec2 pCoord=vec2(.5+atan(reflectedRay.x,reflectedRay.z)*.8+paneRand*.005,
       clamp(.355+reflectedRay.y*.86,.04,.93));
     vec3 reflection=texture2D(panorama,pCoord).rgb;
     vec2 uv=fract(vMapUv);
     float glass=smoothstep(.035,.064,min(min(uv.x,1.-uv.x),min(abs(uv.y-.74),min(uv.y,1.-uv.y))));
     float blind=step(.72,paneRand)*smoothstep(.57+.21*sin(bay),.59+.21*sin(bay),uv.y);
     vec3 room=outgoingLight*.44+blind*vec3(.102,.084,.066);
     room+=(reflection+sky*vec3(.031,.067,.096))*(.57+.58*fresnel)*(1.-twilight*.43-nightfall*.5);
     room+=lit*(twilight+nightfall*2.2)*vec3(.55,.284,.079)*smoothstep(.042,.176,diffuseColor.g);
     outgoingLight=mix(outgoingLight,room,glass);
     #include <opaque_fragment>
   `)
 }
 const clinker=grey.build(scene,greyMap)
 clinker.material.dispose()
 clinker.material=new T.MeshStandardMaterial({map:greyMap,bumpMap:greyMap,bumpScale:.036,roughness:.87,vertexColors:true,side:T.DoubleSide})
 api.facadeMaterial(clinker.material)
}

// Second teaching building. The stepped north side encloses the south
// edge of the shared court. End classrooms meet a narrower return wing.
function second({shell,brick,sash,edges,column,word,windowBay}){
 shell(15.55,brick,(f,i,w,P)=>{
   if(w<5)return
   if([11,13,14].includes(i)){
     row(Math.round(w/4.1),w-1,(x,j,t)=>{
       levels(4,3.79,y=>{
         sash(f,x,.05,y+2.06,t-.52,2.35,3)
         if(y)P(x,1.54,y+.47,t-.02,.93,.19,0xddd6c8)
       })
       column(f,x-t/2,1.47,.31,15.32,rust)
     })
     for(let k=1;k<=4;k++)P(0,.86,k*3.79,w,.29,1.8,chalk)
   }else{
     const n=i===7?16:i===2?6:Math.max(1,Math.floor(w/4))
     row(n,w-2,(x,j,t)=>levels(4,3.79,y=>{
        const a=Math.min(3.05,t-.6)
        sash(f,x,.09,y+2.15,a,2.17,3)
        P(x,.11,y+1.01,a+.26,.13,.32,limestone)
        if(y>0)P(x,.018,y+.17,a,1.39,.08,0xded6ca)
     }))
   }
 })
 const f=edges[13]
 windowBay(f,-6,.19,1.72,5.9,3.26,bronze,6)
 f.piece(-6,1.36,3.58,7.8,.38,2.95,limestone)
 f.piece(-6,2.8,3.87,7.8,.67,.25,chalk)
 word(f,'第 二 教 学 楼',-6,2.94,3.87,3.6,.55,'#6b3829')
}

// Third teaching building. Long, open galleries with inset concrete
// panels and brick columns in front of the parapet line.
function third({shell,brick,sash,edges,column,word,windowBay,masonry,api}){
 const porcelain=0xe1ded4,shadow=0x77746e,aluminium=0x524d49
 const h=15.83
 shell(h,brick,(f,i,w,P)=>{
   if(w<2.2)return
   if(i!==3){
     const count=Math.max(1,Math.round((w-.72)/(i===1?3.75:4.02)))
     row(count,w-.72,(x,j,t)=>{
       const width=Math.min(3.24,t-.78)
       if(width<.6)return
       levels(4,3.87,(y,k)=>{
         P(x,.027,y+2.12,width+.24,2.35,.16,0xd7d3ca)
         sash(f,x,.146,y+2.12,width,2.12,3)
         P(x,.197,y+1.02,width+.41,.113,.39,0xbfbdb6)
         P(x,.181,y+3.28,width+.28,.071,.195,0x9d9484)
         if(i===4&&k>0&&j===0){
           P(x,.46,y+.71,1.05,.6,.68,0xaca9a0)
           for(let t=0;t<5;t++)P(x,.819,y+.51+t*.094,.91,.033,.045,iron)
         }
       })
     })
     P(0,.06,.36,w,.69,.19,0x8d8983)
     P(0,.24,15.7,w+.26,.38,.69,porcelain)
     return
   }
   // Recessed light stucco behind the 4-storey gallery. The outside
   // colonnade, inner frames and soffits occupy three separate planes.
   P(0,.018,7.9,w,15.79,.064,0xc7c3b9)
   const bay=(w-.56)/14,rail=0xa59e92
   levels(4,3.87,(y,k)=>{
     P(0,1.185,y+3.735,w+.16,.28,2.71,porcelain)
     P(0,1.14,y+3.522,w,.161,2.31,0xaeaca3)
     P(0,.16,y+.171,w,.326,.23,0x7c766f)
     if(k){
       P(0,2.09,y+.495,w,1.07,.242,porcelain)
       P(0,2.087,y+1.064,w,.067,.302,rail)
       P(0,2.222,y-.017,w,.059,.086,0xa8a39c)
       row(28,w-.54,(x,j,t)=>{
         P(x,2.219,y+.52,t-.086,.761,.037,0xbab6b1)
         P(x,2.247,y+.52,t-.139,.705,.033,0xe8e6dd)
       })
       for(const v of [1.192,1.315])P(0,2.113,y+v,w,.033,.043,aluminium)
       for(let j=0;j<42;j++)P((j/42-.5)*w,2.113,y+1.174,.032,.292,.04,aluminium)
     }
     for(let j=0;j<14;j++){
       const x=(j-6.5)*bay,door=j%3===1
       if(!k&&[6,7].includes(j))continue
       const mid=x+(door?.61:0),length=bay-(door?1.83:.69)
       windowBay(f,mid,.112,y+1.994,length,1.98,aluminium,door?3:4,[.66],true)
       P(mid,.22,y+3.113,length+.14,.083,.165,0x9d9689)
       if(door){
         const u=x-bay/2+.769
         P(u,.109,y+1.409,1.17,2.82,.109,0x544940)
         P(u,.171,y+1.23,1.011,2.4,.058,0x898073)
         sash(f,u,.212,y+1.814,.834,.839,1)
         sash(f,u,.19,y+2.62,.981,.3,1)
         P(u+.338,.232,y+1.095,.144,.034,.104,0xd2c7ae)
         P(u+.85,.128,y+2.07,.393,.221,.067,0x215878)
       }
       if(j%2===0)P(x,1.19,y+3.39,1.64,.053,.17,0xeee9d6)
     }
   })
   for(let j=0;j<=14;j++){
     const x=(j-7)*bay
     // The entry spans two bays, with an uninterrupted brick pier above.
     const base=j===7?4.86:0
     P(x,2.178,(h+base)/2,.52,h-base,.61,0x944434)
     masonry(brick,f,x,2.492,(h+base)/2,.52,h-base)
     if(!base){
       api.block(...f.point(x,2.178),.53,.63)
       P(x,2.194,.27,.56,.53,.69,0x79736e)
     }
     if([0,4,10,14].includes(j)){
       P(x+.32,2.43,7.87,.093,15.75,.124,0x8d877d)
       for(let k=0;k<8;k++)P(x+.32,2.43,k*1.94+.73,.135,.08,.147,0x545555)
     }
   }
   for(const [y,d,b,c] of [[15.65,2.46,.42,0xcac7bf],[15.99,2.511,.32,porcelain],[16.26,2.56,.134,0x726e67]])
     P(0,d,y,w+.75,b,.422,c)
   P(0,2.688,15.797,w+.63,.046,.081,0x898579)
 })
 const f=edges[3],P=f.piece
 windowBay(f,0,.16,1.687,7.82,3.21,bronze,8,[.756,.843],false)
 P(0,2.337,4.262,8.72,1.342,.519,porcelain)
 P(0,2.604,3.617,8.86,.096,.18,0xbdae89)
 word(f,'第 三 教 学 楼',0,2.611,4.227,5.64,.775,'#775431')
 for(const s of [-1,1]){
   P(s*.163,.401,1.346,.05,.669,.06,0xdbc297)
   P(s*4.113,.246,1.788,.311,3.47,.413,aluminium)
   P(s*5.514,.228,1.781,1.596,1.11,.154,0x355f73)
   for(let j=-1;j<=1;j++)P(s*5.514+j*.435,.308,1.745,.389,.776,.025,0xeeeae2)
 }
}

function chemistry({shell,brick,sash,edges,steps,column,word,windowBay}){
 shell(13.88,brick,(f,i,w,P)=>{
   if(w<8)return
   const n=i===15?13:Math.max(1,Math.floor((w-1.25)/3.5))
   row(n,w-1.2,(x,j,t)=>{
     const a=t-1.04
     P(x,.025,7.14,a,12.95,.094,0xdfd5bd)
     levels(3,4.36,(y,k)=>{
       if(i===15&&!k&&Math.abs(x)<5.5)return
       sash(f,x,.093,2.78+y,a,2.95,3,0xd5d8c8)
       P(x,.15,1.23+y,a+.17,.18,.39,chalk)
     })
   })
   P(0,.09,13.65,w+.35,.45,.56,limestone)
 })
 const f=edges[15],P=f.piece
 P(0,.21,2.37,10.9,4.68,.39,0x632927)
 for(const x of [-3.2,0,3.2])windowBay(f,x,.47,2.38,2.96,3.47,0x792e24,2,[.76],false)
 P(0,1.88,.31,12,.61,3.87,limestone)
 steps(f,0,3.78,12,4,.39,.147)
 for(const s of sides){
   column(f,5.46*s,3.18,.96,4.84,0xbfb69e)
   for(let k=1;k<12;k++)P(5.46*s,3.675,k*.39,.94,.017,.025,0x988e7d)
 }
 P(0,1.96,5.27,12.06,1.71,4.03,0xcac3ae)
 P(0,1.96,6.16,12.39,.18,4.21,limestone)
 row(30,12,x=>P(x,3.982,5.26,.015,1.68,.017,0xaba492))
 for(const y of [4.82,5.24,5.66])P(0,3.982,y,12,.016,.018,0xaba492)
 P(0,.37,4.28,7,.95,.49,0x563229)
 word(f,'化  学  楼',0,.648,4.28,4.76,.75,'#f4cc78')
 for(let x=-4;x<=4;x+=2)P(x,3.2,4.405,.22,.05,.22,chalk)
}

function physics({shell,brick,masonry,sash,edges,column,word,steps,windowBay}){
 shell(21.67,brick,(f,i,w,P)=>{
   if(w<6)return
   const center=i===10||i===4
   row(center?4:Math.max(1,Math.floor(w/4.24)),w-.91,(x,j,t)=>{
     P(x,.041,10.85,t-.64,20.96,.115,0xece5d9)
     levels(5,4.22,(y,k)=>{
       if(!k&&i===10)return
       sash(f,x,.144,y+2.55,t-.72,2.75,4)
       P(x,.19,y+1.1,t-.58,.125,.29,chalk)
     })
   })
   P(0,.27,21.5,w+.88,.36,.93,chalk)
   if(i!==8&&i!==12)return
   P(0,1.69,4.04,w,.23,3.45,limestone)
   P(0,3.27,5.19,w,.17,.39,chalk)
   row(10,w,(x,j,t)=>column(f,x,3,.29,4.21,chalk))
   row(60,w,(x,j,t)=>{
      for(const s of sides)P(x,3.29,4.64,Math.hypot(t,.93),.083,.17,chalk,s*Math.atan2(.93,t))
   })
 })
 const f=edges[10],P=f.piece
 P(0,-10.5,22.68,f.w,2.67,20.58,rust)
 masonry(brick,f,0,-.19,22.68,f.w,2.66)
 P(0,-10.5,24.04,f.w+1,.34,21.93,chalk)
 P(0,1.58,.27,15.9,.54,3.15,limestone)
 steps(f,0,3.14,15.9,4,.36,.127)
 windowBay(f,0,.2,2.28,12.87,3.42,iron,10)
 P(0,1.6,4.6,16.75,1.18,3.46,chalk)
 for(const x of [-7.49,-4.99,4.99,7.49])column(f,x,2.79,.42,4.1,limestone)
 word(f,'恒 隆 物 理 楼',0,3.36,4.64,6.15,.87,'#6b3328')
}

function eight({shell,grey,sash,roof,patch,tile,detail,edges,word,steps,windowBay}){
 shell(10.73,grey,(f,i,w,P)=>{
   if(w<7)return
   const n=i===5||i===11?7:w>22?8:4
   row(n,w-.65,(x,j,t)=>{
     const a=t-1.09
     P(x,.033,5.62,a,9.87,.109,0xe2ded3)
     levels(3,3.39,(y,k)=>{
       if(i===5&&j===3&&!k)return
       sash(f,x,.104,y+2.19,a-.18,1.97,2)
       P(x,.157,y+1.12,a+.11,.17,.33,limestone)
       P(x,.14,y+3.23,a+.05,.11,.19,0xece8e0)
     })
   })
   P(0,.21,10.53,w+.45,.36,.62,chalk)
   P(0,.23,10.79,w+.43,.13,.67,0x642f28)
 })
 const f=edges[5],P=f.piece
 roof(f,-22.68,-9.47,10.83,26.01,16.93,2.61,4.8)
 roof(f,23.1,-9.47,10.83,26.91,16.93,2.61,4.8)
 roof(f,0,-9.2,10.85,22.45,19.8,3.61,4.76)
 P(7.4,-6.05,12.48,.91,4.63,1.33,0x676560)
 P(7.4,-6.05,14.82,1.13,.19,1.53,limestone)
 patch(detail,f,[[-4.88,.52,10.74],[4.88,.52,10.74],[0,.52,13.89]],0xe5e1d8)
 for(const s of sides){
   patch(tile,f,[[s*4.88,.55,10.74],[s*4.88,-8,10.74],[0,.55,13.89],[0,-8,13.89]],0xffffff,2.14,1.44)
   P(s*2.51,.52,12.34,6.09,.22,.52,0x4a4746,-s*.575)
   sash(f,s*.66,.59,11.68,.89,1.04,2)
 }
 windowBay(f,0,.14,1.83,2.61,2.83,iron,3,[.78],false)
 P(0,1.14,3.48,5.26,.33,2.4,limestone)
 P(0,1.06,.22,4.29,.44,2.22,limestone)
 steps(f,0,2.14,4.29,3,.36,.13)
 P(1.72,.25,2,.45,.65,.12,0x304653)
 word(f,'8',1.72,.324,2,.32,.51,'#fff')
}

// The 1959 pair is explicitly documented together. Build each from its
// own footprint. On a hip-and-gable roof the end slopes stop at the gables.
function threeSeven({shell,edges,id,grey,sash,windowBay,word,patch,detail,tile,steps}){
 const f=edges[3],P=f.piece,w=f.w+1.21,d=edges[2].w/2
 const h=10.54
 shell(h,grey,(face,i,width,B)=>{
    const count=i%2?23:4
    row(count,width-1.52,(x,j,t)=>{
      const a=t-.87
      levels(3,3.36,(y,k)=>{
        if(i===3&&!k&&j===11)return
        B(x,.05,y+2.12,a+.22,2.22,.14,0xe8e1d3)
        sash(face,x,.141,y+2.1,a-.04,1.92,3)
        B(x,.15,y+1.04,a+.37,.15,.32,limestone)
      })
    })
    for(const y of [.56,3.58,6.94,10.31])B(0,.13,y,width+.28,.22,.34,0xe8e2d7)
 })
 const e=w/2,g=e-3.53,b=d+.68,a=b-3.53
 for(const s of sides){
   patch(tile,f,[[-e,-d+s*b,h],[e,-d+s*b,h],[-g,-d+s*a,h+1.23],[g,-d+s*a,h+1.23]],0xffffff,w/4,1)
   patch(tile,f,[[-g,-d+s*a,h+1.23],[g,-d+s*a,h+1.23],[-g,-d,h+3.82],[g,-d,h+3.82]],0xffffff,g/2,1.42)
   patch(tile,f,[[s*e,-d-b,h],[s*e,-d+b,h],[s*g,-d-a,h+1.23],[s*g,-d+a,h+1.23]],0xf1eeeb,b/2,1)
   patch(detail,f,[[s*g,-d-a,h+1.23],[s*g,-d+a,h+1.23],[s*g,-d,h+3.82]],0xe8e2da)
   P(0,-d+s*b,h,w,.18,.23,0x514741)
   P(0,-d+s*a,h+1.24,2*g,.12,.17,0x575455)
 }
 P(0,-d,h+3.84,g*2+.47,.25,.34,0x46464a)
 windowBay(f,0,.15,1.81,2.62,2.76,bronze,3,[.76],false)
 P(0,.8,.21,4.65,.42,1.6,limestone)
 steps(f,0,1.59,4.65,3,.34,.12)
 P(0,.78,3.45,4.9,.28,1.83,limestone)
 P(1.68,.18,2,.52,.72,.13,0x304653)
 word(f,id===52519928?'3':'7',1.68,.26,2,.4,.57,'#ffffff')
}

function two({shell,edges,sash,grey,windowBay,steps,word,roof,detail,tile,patch}){
 const f=edges[3],P=f.piece
 shell(11.11,grey,(face,i,w,B)=>{
   const narrow=i%2===0
   row(narrow?4:21,w-1.65,(x,j,t)=>{
     if(!narrow&&i===3&&j===10)return
     levels(3,3.52,(y,k)=>{
       const a=narrow?1.71:2.06
       B(x,.04,y+2.26,a+.28,2.45,.12,0xc7bfb0)
       sash(face,x,.15,y+2.26,a,2.23,3,0xbab9ad)
       B(x,.14,y+1.07,a+.38,.14,.31,chalk)
       if(!k)for(let m=0;m<7;m++)B(x,.23,y+1.29+m*.243,a,.029,.052,iron)
     })
   })
   B(0,.09,.99,w,.14,.32,limestone)
   B(0,.21,10.91,w+.5,.33,.61,limestone)
 })
 roof(f,0,-9.25,11.15,f.w+1.21,19.93,3.89,4.05)
 patch(detail,f,[[-4.03,.68,11.04],[4.03,.68,11.04],[0,.68,13.93]],chalk)
 for(const s of sides){
   patch(tile,f,[[s*4.03,.71,11.04],[s*4.03,-7.45,11.04],[0,.71,13.93],[0,-7.45,13.93]],0xffffff,2,1.29)
   P(s*2.01,.69,12.48,5.16,.21,.57,0x6d4239,-s*.62)
   P(s*1.89,.24,2.21,.34,3.59,.51,limestone)
 }
 windowBay(f,0,.74,12.03,1.92,1.17,0x803328,4,[.33,.67],false)
 P(0,.094,7.48,4.04,6.33,.22,limestone)
 for(const y of [5.83,9.23])windowBay(f,0,.23,y,3.24,2.49,bronze,4,[.78])
 P(0,.33,4,4.23,1.08,.71,limestone)
 P(0,.705,4.02,3.83,.73,.08,0xeae2d6)
 word(f,'2',0,.759,4.03,.49,.54,'#593e32')
 windowBay(f,0,.045,1.96,3.29,2.94,0x4d2922,4,[.79],false)
 P(0,.49,.25,4.18,.47,1,limestone)
 steps(f,0,.99,4.18,3,.38,.14)
}

// Foreign languages. Recessed pilotis under the shorter east wing,
// staggered circulation cores and lettering down the south return.
function languages({shell,sash,edges,word,column,steps,windowBay,api}){
 shell(19.62,0xdcdcd7,(f,i,w,P)=>{
   if(i===3)return
   row(i===1?15:3,w-2,(x,j,t)=>levels(5,3.81,y=>{
     sash(f,x,.07,y+2.27,t-.94,1.85,3)
     P(x,.13,y+1.29,t-.8,.12,.29,limestone)
   }))
 })
 const f=edges[3],P=f.piece
 {
   const x=-20.41,width=27.49,n=6
   row(n,width,(u,j,t)=>levels(5,3.81,(y,k)=>{
     P(u,.065,y+2.3,t-1.01,1.99,.16,0xbfbeb9)
     sash(f,u,.16,y+2.29,t-1.27,1.81,3,0xcccfcf)
     P(u,.21,y+1.29,t-.93,.12,.4,chalk)
   }),x)
 }
 P(22.35,1.56,11.95,26.09,15.58,3.34,0xddddd8)
 row(6,24.57,(u,j,t)=>levels(4,3.81,y=>{
   sash(f,u,3.27,y+2.31,t-1.38,1.72,3)
   P(u,3.38,y+1.39,t-1,.14,.43,limestone)
 },3.81),21.8)
 P(22.35,1.59,4.17,26.16,.29,3.58,chalk)
 row(6,25,x=>column(f,x,2.86,.47,4.15,limestone),22.35)
 sash(f,22,.09,2.15,25,3.76,17)
 P(-3.45,-3.51,13.41,6.61,26.82,12.09,0xd7d6d2)
 P(4.54,-2.8,13.97,9.52,27.94,14.36,0xe8e7e3)
 P(4.54,-2.8,27.96,9.84,.23,14.63,limestone)
 levels(7,3.88,(y,k)=>{
   sash(f,-1.72,2.58,y+2.14,1.51,1.7,2)
   if(k)for(const x of [1.68,4.68])sash(f,x,4.43,y+2.29,2.45,1.85,3)
 })
 for(const [i,c] of [...'外文楼'].entries())word(f,c,7.64,4.43,13.2-i*1.37,1.05,1.16,'#345581')
 windowBay(f,3.67,4.45,2.07,6.81,3.32,iron,6,[.78])
 steps(f,3.67,4.83,7.66,3,.37,.12,4.34)
 api.block(...f.point(4.54,2.15),9.52,4.22)
 api.block(...f.point(-3.45,1.26),6.61,2.52)
}

// Moyun. Continuous rounded corner ribbon and projecting balconies.
function moyun({shell,edges,sash,front,word,windowBay,column,api}){
 shell(15.89,0xe4e5e2,(f,i,w,P)=>{
   if(w<5||i===7)return
   row(w>14?3:1,w-2.4,(x,j,t)=>levels(4,3.88,y=>{
      sash(f,x,.07,y+2.23,t-.85,1.76,Math.ceil(t/1.2))
   }))
 })
 const f=edges[7],P=f.piece
 const cx=3.1,r=3.22
 for(let j=0;j<12;j++){
   const a=(j+.5)*Math.PI/24
   const q=front(...f.point(cx+r*Math.sin(a),-.23+r*Math.cos(a)),f.angle+a)
   const w=2*r*Math.tan(Math.PI/48)
   q.piece(0,-.12,9.97,w+.06,12.05,.29,0xe7e8e6)
   levels(3,3.88,y=>sash(q,0,.043,y+2.19,w+.006,1.73,1),3.88)
   q.piece(0,.08,4,w+.12,.55,.87,chalk)
 }
 P(-1.5,1.45,9.98,9.27,12.07,3.06,0xe7e8e6)
 levels(3,3.88,(y,k)=>{
    sash(f,1.55,3.03,y+2.19,3.17,1.73,3)
    sash(f,-4.32,3.045,y+1.55,1.65,2.93,2)
    const [x,z]=f.point(-4.26,3)
    api.pole(chalk,x,y+.11,z,2.03,.25)
    for(let j=0;j<12;j++){
      const a=(j-5.5)*Math.PI/12
      const b=front(...f.point(-4.26+1.94*Math.sin(a),3+1.94*Math.cos(a)),a+f.angle)
      b.piece(0,0,.53+y,.54,.91,.17,0xe9e8e4)
    }
 },3.88)
 P(-1.56,1.54,4.01,9.3,.56,3.69,chalk)
 column(f,4.49,1.59,.46,4,chalk)
 column(f,-5.26,1.73,.46,4,chalk)
 windowBay(f,0,.17,1.86,7.7,3.54,iron,7,[.75],false)
 for(const [i,c] of [...'抹云楼'].entries())word(edges[9],c,7.94,.14,14.15-i*1.03,.82,.94,'#aa8650')
}

// Danyuan. Match the five front facets to the original outline. Only
// the dining rooms reach the arc. The open upper terrace sits behind it.
function danyuan({shell,front,api,detail,patch,sash,word}){
 const f=front(135.76,-58.15,.021),P=f.piece
 const cream=0xe8e1d3,metal=0xbabfbc
 const register=(u,d,w,l,y)=>roof([[[-1,-1],[1,-1],[1,1],[-1,1],[-1,-1]].map(([i,j])=>f.point(u+i*w/2,d+j*l/2))],y)
 shell(10.61,cream,(face,i,w,B)=>{
   const curtain=i>=22||i===1||i===21
   if(curtain){
     const n=Math.round(w/1.37)
     sash(face,0,.067,5.27,w,10.36,n,0x88afb4)
     for(let k=0;k<n;k++)B(w*(k/n-.5),.146,5.29,.089,10.46,.195,metal)
     for(const y of [3.37,5.32,7.42,10.52])B(0,.14,y,w+.08,.074,.18,iron)
     B(0,.182,10.59,w+.07,.55,.52,chalk)
     if(i===22||i===25){
       B(0,.71,3.32,8,.28,1.69,iron)
       B(0,.218,1.67,7.6,3.26,.131,0x282f32)
       sash(face,0,.31,1.54,7.44,2.9,6,0x858d8e)
       for(const x of [-3.84,-1.24,1.24,3.84])B(x,.41,1.62,.168,3.24,.43,metal)
     }
   }else if(w>4.7){
     for(let k=0;k<2;k++)sash(face,0,.142,2.95+k*4.56,w-1.44,2.77,Math.round(w/1.7))
     B(0,.213,5.12,w,.26,.51,chalk)
   }
 })
 P(0,-27.01,13.71,54,6.02,32,cream)
 register(0,-27.01,54,32,16.72)
 for(let k=0;k<2;k++){
   for(const d of [-10.94,-43.1])sash(f,0,d,12.09+3.15*k,51.2,2.06,36)
 }
 for(const x of [-20,-13.4,-7,0,7,13.4,20])P(x,-11.01,15.09,.39,8.83,.54,chalk)
 P(0,-11,19.47,44,.52,.68,cream)
 P(0,-17,18.1,17,2.99,13,cream)
 patch(detail,f,[[-8.52,-10.44,19.4],[8.52,-10.44,19.4],[0,-10.44,21.64]],cream)
 P(0,-10.21,19.65,2.5,5.1,.71,cream)
 P(0,-9.8,20.91,1.03,.86,.135,iron)
 P(0,-10.14,24.75,.105,5.77,.105,metal)
 register(0,-17,17,13,22.24)
 for(const s of sides){
   P(5.58*s,-10.37,18.24,5.16,1.47,.14,iron)
   const u=s*26.8
   P(u,-20.68,14.76,13.87,8.19,34.4,cream)
   register(u,-20.68,13.87,34.4,18.92)
   const end=front(...f.point(s*33.81,-20.68),f.angle+s*Math.PI/2)
   for(const y of [12.88,16.52]){
     sash(f,s*23.35,-3.42,y,5.89,2.29,6)
     sash(end,0,0,y,30,2.24,18)
   }
   P(u,-3.59,18.8,14.29,.37,.79,chalk)
   // The two capped stair towers are independent of the central parapet.
   const x=30.86*s
   P(x,-8.25,10.18,6.43,20.44,9.14,cream)
   sash(f,x,-3.32,10.62,5.87,15.82,3,0xabc4c9)
   for(const t of [-1,1])P(x+t*1.26,-3.261,10.63,.49,15.92,.31,cream)
   for(const t of [-1,1])P(x+t*3,-3.26,10.63,.22,15.98,.36,cream)
   P(x,-8.18,20.44,6.48,3.56,9.08,0x58676b)
   for(const y of [18.78,19.84,20.91,22.11])P(x,-8.18,y,7.31,.29,9.87,chalk)
   for(const t of [-1,0,1])P(x+t*2.4,-3.63,20.26,.29,3.46,.24,cream)
   const [tx,tz]=f.point(x,-8.18)
   api.add('roof',0x406577,tx,23.66,tz,5.17,3.02,6.83,0,f.angle,0)
   P(x,-8.18,25.17,4.98,.27,6.59,iron)
   register(x,-8.18,7.22,9.81,25.31)
   P(x,-2.41,4.63,10.48,.5,4.18,metal)
   P(x,-.18,4.93,9.74,.78,.16,0x365b80)
 }
 for(let i=0;i<4;i++){
   const x=(i-1.5)*4.51
   P(x,.03,11.66,.063,2.34,.073,metal)
   word(f,'旦苑餐厅'[i],x,.187,11.86,1.96,1.97,'#9f302a')
 }
 for(const y of [10.83,12.98])P(0,.074,y,23,.092,.119,metal)
}

function fifth({shell,brick,sash,edges,column,word,api,masonry}){
 shell(16.29,brick,(f,i,w,P)=>{
   if(w<5)return
   const gallery=[7,9,11].includes(i)
   levels(4,4.04,(y,k)=>{
     row(Math.max(1,Math.floor(w/4)),w-1.4,(x,j,t)=>{
       sash(f,x,.062,y+2.16,t-.48,2.38,4)
       P(x,.12,y+.91,t-.38,.16,.32,0xcebfb1)
     })
     if(gallery){
       P(0,.96,y+3.91,w+.26,.3,2.24,chalk)
       if(k)P(0,1.99,y+.56,w+.13,1.18,.26,chalk)
     }else if(i===13)P(0,.15,y+3.79,w,.34,.52,limestone)
   })
   if(gallery){
     P(0,1.95,16.29,w+.32,1.03,.32,chalk)
     row(4,w,x=>column(f,x,1.58,.27,16.21,limestone))
   }
   if(i===7||i===11){
     P(0,-5,17.08,w-6,1.82,7,rust)
     masonry(brick,f,0,-1.48,17.08,w-6,1.82)
     P(0,-5,18.04,w-5.66,.17,7.35,limestone)
   }
 })
 const f=edges[9],P=f.piece,x=8.38
 for(let k=0;k<3;k++){
   const y=k*4.04
   for(const s of sides){
     const low=s===-1,base=y+(low?0:2.02),d=low?4.28:2.58
     for(let j=0;j<12;j++)P(x+s*(1.8-(j+.5)*.3),d,base+.1683*(j+.5),.31,.26,1.69,limestone)
     for(const t of sides)P(x,d+t*.79,base+1.43,4.22,1.24,.18,chalk,-s*.511)
   }
   P(x+2.79,3.42,y+1.91,2.04,.25,3.46,limestone)
   P(x+2.79,5.1,y+2.45,2.15,1.27,.21,chalk)
   P(x+3.76,3.42,y+2.45,.23,1.27,3.51,chalk)
   P(x-2.8,3.34,y+3.93,2.08,.26,3.55,limestone)
   P(x-2.8,5.08,y+4.52,2.16,1.24,.21,chalk)
   P(x-3.78,3.49,y+4.52,.21,1.24,3.39,chalk)
 }
 P(x+2.61,5.21,2.43,3.98,1.25,.2,chalk)
 word(f,'第 五 教 学 楼',x+2.61,5.33,2.43,3.38,.65,'#956626')
 column(f,x+3.4,3.7,.39,6.05,limestone)
 api.block(...f.point(x+.07,3.61),7.64,3.11)
}

// The inner court looks north, towards the exterior stairs of No. 5.
// The aerial only resolves the broad openings and the split rooftop.
function sixth({shell,sash,edges,word,column,windowBay}){
 shell(20.73,0xd3b28a,(f,i,w,P)=>{
   if(w<4.5)return
   const inner=i>=11&&i<=15
   const width=w-(inner?.63:2.5)
   const n=Math.max(1,Math.round(width/5.35))
   levels(5,4.12,(y,k)=>{
     row(n,width,(x,j,t)=>{
       sash(f,x,.09,y+2.2,t-.53,2.17,Math.max(2,Math.round(t/1.21)))
       P(x,.16,y+1.05,t-.28,.15,.39,chalk)
     })
     if(inner){
       P(0,.84,y+3.98,w+.17,.29,1.94,chalk)
       if(k)P(0,1.65,y+.49,w,1,.18,0xe9d9c0)
     }
   })
   if(inner)row(n,width,x=>column(f,x,1.5,.32,20.58,limestone))
   if(i===5||i===8){
     P(0,-6,21.41,w-9,1.22,8,0xd8c4a3)
     P(0,-6,22.04,w-8.6,.16,8.43,0x85847f)
     row(i===5?9:5,w-11,x=>P(x,-5.3,22.35,1.94,.54,1.15,limestone))
   }
 })
 const f=edges[13]
 windowBay(f,6,.18,1.85,7.8,3.48,iron,6)
 f.piece(6,2,3.98,10.4,.41,4.14,0x6b655a)
 f.piece(6,4,4.41,10.44,.84,.25,0xeee4d1)
 word(f,'第 六 教 学 楼',6,4.14,4.41,4.39,.68,'#70412d')
}

// East 17. Four bow windows per floor. The chord normals also
// locate the mullions, so the band follows the curve at street level.
function east17({shell,sash,edges,word,front,windowBay,api}){
 const terra=0xc37550
 shell(22.81,terra,(f,i,w,P)=>{
   if(i===3)return
   const n=i===1?12:5
   row(n,w-4.2,(x,j,t)=>levels(7,3.19,y=>{
     sash(f,x,.05,y+1.86,t-.98,1.82,2)
     P(x,.082,y+.89,t-.76,.12,.31,0xe3d1b5)
   }))
 })
 const f=edges[3],P=f.piece
 P(0,.09,11.36,27.52,22.7,.28,chalk)
 for(const s of sides){
   const x=18.31*s
   P(x,.69,11.61,9.33,23.22,1.52,terra)
   api.block(...f.point(x,.78),9.28,1.55)
   P(x,1.46,11.2,4.09,22.33,.18,0x924e39)
   levels(7,3.19,y=>{
     sash(f,x,1.59,y+1.76,3.82,2.11,3)
     P(x,1.64,y+.62,4.05,.14,.39,0xe3b38b)
   })
   for(const dx of sides)P(x+dx*2.19,1.6,11.63,.49,23.26,.46,terra)
   P(x,.87,23.24,9.43,.15,1.93,limestone)
 }
 for(const x of [-10.34,-3.45,3.45,10.34]){
   const arc=a=>[x+2.71*Math.sin(a),.25+2.71*(Math.cos(a)-Math.cos(1.09))]
   for(let j=0;j<9;j++){
     const a=-1.09+2.18*(j+.5)/9
     const segment=front(...f.point(...arc(a)),f.angle+a)
     const w=2*2.71*Math.tan(1.09/9)
     levels(7,3.19,(y,k)=>{
       const h=y+.3
       sash(segment,0,.012,h+1.79,w+.006,2,1,0xc2c9c8)
       segment.piece(0,.01,h+.34,w+.067,.98,.32,chalk)
       segment.piece(0,.062,h+.83,w+.08,.083,.39,0xc3bfb7)
       if(k===6)segment.piece(0,.02,h+3.06,w+.07,.76,.38,chalk)
     })
   }
   api.block(...f.point(x,.84),4.73,1.88)
 }
 for(const x of [-6.89,0,6.89])levels(7,3.19,(y,k)=>{
   if(!x){
     if(k)sash(f,0,.26,y+2.06,2.21,2.09,2)
     return
   }
   P(x,.26,y+1.98,1.67,2.42,.15,0x34393a)
   for(let j=0;j<12;j++)P(x,.37,y+.91+j*.19,1.68,.074,.23,0x777570)
 })
 windowBay(f,0,.31,1.47,2.14,2.78,iron,2,[.78],false)
 P(0,1.31,3.19,3.7,.32,2.61,chalk)
 word(f,'17',1.53,2.64,3.19,.55,.29,'#70332c')
}

function east18({shell,index,sash,edges,word,windowBay,steps}){
 const ochre=0xd7ac66
 shell(14.28,0xf4e5be,(f,i,w,P)=>{
   const end=i===1||i===3
   if(end){
     P(0,.079,7.07,w,14.12,.22,ochre)
     levels(4,3.25,y=>sash(f,-w*.24,.21,y+2.61,1.16,1.71,2))
     return
   }
   const n=index?16:18
   P(0,.13,.55,w,1.08,.42,limestone)
   row(n,w-1.64,(x,j,t)=>{
     const a=t*.63
     levels(4,3.25,(y,k)=>{
       if(!k&&i===2&&j===(index?11:5))return
       sash(f,x,.058,y+2.68,a,1.97,3)
       for(const s of sides){
         P(x+s*(a+.14)/2,.21,y+2.68,.16,2.25,.46,0xe1d2ae)
         P(x,.23,y+2.68+s*1.042,a+.3,.15,.52,chalk)
       }
     })
   })
   P(0,.16,14.26,w+.4,.19,.59,chalk)
   for(const x of [-w*.43,w*.43])P(x,.31,7,.124,13.91,.14,limestone)
 })
 const f=edges[2],P=f.piece,x=(index?1:-1)*3.5*(f.w-1.64)/(index?16:18)
 windowBay(f,x,.07,2.33,3.41,2.77,iron,4,[.81],false)
 P(x,1.11,3.96,4.58,.4,2.31,chalk)
 P(x,1,.54,4.63,1.06,2.1,limestone)
 steps(f,x,2,4.63,7,.33,.143)
 if(!index)word(f,'18',x,2.29,3.96,.72,.36,'#81522b')
}

function foreign({shell,edges,sash,column,word,api,windowBay,steps}){
 shell(72.21,0xd5d5cf,(f,i,w,P)=>{
   if(i<2||i>4){
     row(Math.round(w/3.7),w-2.1,(x,j,t)=>{
       levels(23,3.1,y=>sash(f,x,.04,y+1.97,t*.56,1.79,2))
     })
     return
   }
   const n=[0,0,6,9,7][i],span=w-6.51
   P(0,.04,37.88,span,67.6,.17,0x848987)
   levels(22,3.08,(y,k)=>{
     P(0,.91,y,span+.21,.21,1.89,chalk)
     P(0,1.75,y+.21,span,.39,.17,chalk)
     P(0,1.76,y+1.06,span,.07,.096,iron)
     row(n,span,(x,j,t)=>{
       if(j%3===1)P(x,1.94,y+.03,t+.15,.34,.47,chalk)
       sash(f,x,.17,y+1.37,t-.34,2.49,3)
       P(x-t/2,.83,y+1.54,.12,3.08,1.53,limestone)
       for(let r=-2;r<=2;r++)P(x+r*t/5,1.75,y+.71,.044,.69,.052,iron)
     })
     for(const s of sides)sash(f,(w*.5-1.56)*s,.128,y+1.53,.9,1.96,1)
   },4.08)
   P(0,.81,71.88,w,.71,1.92,chalk)
   for(const s of sides){
     P(s*(span/2+.18),.98,37.92,.4,68.64,2,chalk)
     P(s*(w/2-.42),.33,36.92,.65,72.84,.72,0xb9bdbb)
   }
   sash(f,0,.09,2.07,w-1.4,3.79,n*3)
 })
 const f=edges[3],P=f.piece
 for(const x of [-16.49,16.49]){
   const [cx,cz]=f.point(x,.81)
   api.pole(0x8b999e,cx,37.92,cz,1.19,69.14)
   api.pole(0xb7bfc2,cx,72.55,cz,1.28,.22)
 }
 P(0,-6,73.79,15.63,3.55,8.9,0xb4b7b3)
 P(0,-6,75.62,16.23,.24,9.37,chalk)
 P(0,2.41,4.44,22,.72,5.17,chalk)
 P(0,2.4,.32,21,.62,4.94,limestone)
 steps(f,0,4.84,21,4,.41,.145)
 for(const x of [-9.44,-6.31,6.31,9.44])column(f,x,4,.58,4.29,limestone)
 windowBay(f,0,.22,2.34,9.45,3.47,iron,8,[.79],false)
 word(f,'复旦大学留学生公寓',0,5.05,4.46,6.76,.59,'#384956')
}


// Roof services are illustrative. Orient each bank to a long facade and
// keep setbacks, courtyards and the maintenance aisle clear.
function fitPlant(edges,polygon,h,id,api){
 const spans=edges.slice(1).filter(f=>f.w>12).sort((a,b)=>b.w-a.w)
 let budget=spans[0]?.w>53?2:1
 for(const f of spans){
   const size=f.w>29?2:1
   for(const along of [0,.24,-.24]){
     const x=f.w*along,d=-3.9-id%4*.39
     const free=()=>{
       for(let u=-size*2;u<=size*2;u++)for(let v=-2;v<=2;v++){
         const p=f.point(x+u,d+v)
         if(!inside(...p,polygon)||Math.abs(roofAt(...p)-h)>.05)return false
       }
       return true
     }
     if(!free())continue
     const P=(u,v,y,w,t,l,c)=>f.piece(x+u,d+v,h+y,w,t,l,c)
     const galvanized=[0xa8aaa6,0x969995,0xc0b9ab,0x909b9d][id%4]
     P(0,0,.073,3.32*size,.146,2.68,0x77736a)
     if(id%3===0){
       // Glazed roof lights on dark upstands, with metal glazing bars.
       P(0,0,.26,3.14*size,.27,1.87,0x65635e)
       P(0,0,.417,3.08*size,.075,1.79,0x51646b)
       for(let i=-2*size;i<=2*size;i++)P(i*.77,0,.478,.057,.065,1.84,0xb4bbb9)
     }else{
       for(let j=0;j<size;j++){
         const u=(j-(size-1)/2)*3.14
         P(u,-.32,.63,2.52,.96,1.42,galvanized)
         for(const s of sides){
           const [px,pz]=f.point(x+u+s*.63,d-.32)
           api.pole(0x525957,px,h+1.124,pz,.498,.045)
           api.pole(0x9a9e98,px,h+1.16,pz,.126,.048)
           for(let k=-2;k<=2;k++)P(u+s*.63+k*.152,-.32,1.155,.026,.023,.91-.074*k*k,0x878d88)
         }
         for(let k=0;k<5;k++)P(u,.408,.38+k*.116,2.31,.056,.04,0x565958)
         P(u,.684,.36,.34,.31,.58,0xb2b0a5)
       }
       P(0,.981,.36,3*size,.31,.42,0xb2b0a5)
       for(let j=-size;j<=size;j++)P(j*1.36,.981,.365,.063,.35,.445,0x6c716e)
     }
     if(!--budget)return
     break
   }
 }
}
