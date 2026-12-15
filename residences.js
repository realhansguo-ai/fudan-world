import {units,north} from './precincts.js'

const ivory=0xe7e5db,trim=0xc8c7bd,metal=0x48535b
const sides=[-1,1]
export function districtBuilding(id){
 return units.has(id)||id===729110410||id===729110411
}

// Atlas of wayfinding plaques. Numbers refer to the 2026 campus plan,
// not the individual room numbers used by the international office.
export function directory(scene,api,Surface){
 const mesh=new Surface()
 const map=api.texture(2048,2048,c=>{
   c.font='bold 56px system-ui';c.textAlign='center';c.textBaseline='middle'
   for(let n=0;n<=140;n++){
     const x=(n%16)*128,y=Math.floor(n/16)*128
     c.fillStyle='#2b4855';c.fillRect(x,y,128,128)
     c.lineWidth=2;c.strokeStyle='#dae0d5';c.strokeRect(x+6,y+10,116,108)
     c.fillStyle='#faf6e9';c.fillText(String(n),x+64,y+64,104)
   }
 })
 function plaque(f,u,d,y,n){
   const p=(x,h)=>{const [a,b]=f.point(u+x,d);return [a,y+h,b]}
   const l=(n%16+.018)/16,r=l+.964/16,v=1-(Math.floor(n/16)+.018)/16,b=v-.964/16
   mesh.triangle(p(-.27,-.28),p(.27,-.28),p(-.27,.28),0xffffff,[l,b,r,b,l,v])
   mesh.triangle(p(-.27,.28),p(.27,-.28),p(.27,.28),0xffffff,[l,v,r,b,r,v])
 }
 return {plaque,finish:()=>mesh.build(scene,map)}
}

function sweep(f,x,d,y,width,rise,depth,h,col){
 const n=12
 for(let i=0;i<n;i++){
   const a=i/n-.5,b=(i+1)/n-.5
   const dy=rise*4*(a*a-b*b),dx=width/n
   f.piece(x+(a+b)*width/2,d,y+rise*(1-2*(a*a+b*b)),Math.hypot(dx,dy)+.014,h,depth,col,Math.atan2(dy,dx))
 }
}

// Three separate banks of international flats and the neighbouring
// Asian Youth Centre. The university describes nine and four connected
// seven-storey units respectively. Only the main block is a tower.
function international({shell,sash,edges,plaque},unit){
 const {entry,no}=unit,f=edges[entry.i],P=f.piece
 const w=f.w,h=22.4,grey=unit.profile==='aux'?0xc4d1d5:0xd8d5c9
 shell(h,grey,(q,i,width,B)=>{
   if(i===entry.i||width<6)return
   const n=Math.round(width/2.79)
   for(let j=0;j<7;j++){
     const y=.16+3.1*j
     for(let k=0;k<n;k++)sash(q,width*((k+.5)/n-.5),.04,y+1.62,1.94,2.49,3)
     if(j){
       B(0,.62,y,width+.14,.21,1.49,ivory)
       B(0,1.25,y+.36,width,.58,.12,trim)
       B(0,1.26,y+1.01,width,.07,.09,metal)
       for(let k=0;k<=n*3;k++)B(width*(k/(n*3)-.5),1.26,y+.8,.046,.4,.058,metal)
     }
   }
   for(const s of sides)B(s*width*.49,.61,h/2,.21,h,1.46,ivory)
 })
 const half=w/2
 P(0,.043,11.25,4.18,21.55,.14,0x65747c)
 P(0,.135,12.52,3.05,18.71,.16,grey)
 for(const s of sides){
   P(s*2.21,.49,11.14,.4,22.3,1.15,ivory)
   P(s*(half-.45),.13,h/2,.24,h,.32,0x8a969d)
   P(s*(half-.77),.24,h/2,.093,h,.13,0x7e9198)
 }
 for(let j=0;j<7;j++){
   const y=.24+j*3.1
   if(j){
     P(0,.38,y+.04,3.86,.23,.6,ivory)
     sash(f,0,.254,y+1.59,1.56,1.51,2)
   }
   for(const s of sides){
     const a=s*(half-2.07),b=s*(half*.47)
     P(s*(half+2.47)*.5,.053,y+.1,half-2.48,.1,.2,ivory)
     sash(f,b,.082,y+1.71,1.55,1.5,2)
     sash(f,a,.087,y+1.71,1.42,1.51,2)
     P(a,.35,y+.69,1.22,.13,.69,trim)
     P(a,.33,y+1.03,.91,.57,.43,0xb9b8ac)
     P(a+.13,.56,y+1.03,.5,.46,.028,0x747773)
   }
 }
 P(0,.51,1.56,2.65,3.12,.2,0x393c3f)
 sash(f,0,.64,1.41,2.24,2.63,3)
 sweep(f,0,1.18,3.19,5.36,.52,2.52,.26,ivory)
 // Close the curved parapet above the flat slab.
 for(let i=-11;i<=11;i++){
   const top=1.18*(1-(i/12)**2)
   P(i*w/24,.04,h+top/2-.16,w/24+.008,top+.14,.4,grey)
 }
 sweep(f,0,.34,h-.25,w,1.18,1.06,.68,ivory)
 sweep(f,0,.34,h+.14,w,1.18,1.12,.14,metal)
 plaque(f,1.59,.93,2.07,no)
}

// The two sizes of stepped footprint in the northern courts have quite
// different bay widths. Generate continuous street elevations along their
// surveyed faces, leaving party walls blank. No duplicated building meshes.
function northCourt({shell,sash,edges,plaque},unit){
 const {entry,no,profile}=unit
 const slim=profile==='northwest',steps=slim?3.09:3.13
 const height=steps*7+.47,f=edges[entry.i],P=f.piece,w=f.w
 shell(height,slim?0xe1e5e2:0xe8e4d9,(q,i,width,B)=>{
   if(i===entry.i)return
   // A return facing another unit has no end trim. On the two exposed
   // ends continue the coping around the setback and model the rain pipe.
   if(width<7){
     const [e]=north([Math.sin(q.angle),Math.cos(q.angle)])
     if(Math.abs(e)>.68&&width>3.1&&!(e<0?unit.left:unit.right)){
       B(0,.078,height-.42,width,.28,.2,trim)
       B(0,.048,.57,width,.48,.13,0xa4a69e)
       const edge=Math.sign(e)*(width/2-.31)
       B(edge,.124,height/2,.104,height,.116,0x939ea0)
       for(let j=1;j<7;j++)B(edge,.135,j*steps,.162,.078,.174,metal)
     }
     return
   }
   const n=slim?4:Math.max(4,Math.round(width/2.56))
   for(let j=0;j<7;j++){
     const y=.24+j*steps
     for(let k=0;k<n;k++){
       const x=width*((k+.5)/n-.5)
       sash(q,x,.052,y+1.51,width/n-.52,2.51,3,0xd8dcdc)
       if(j&&k%2===0){
         B(x-.27,1.11,y+.83,.74,.58,.39,0xc3c3b9)
         B(x-.28,1.32,y+.85,.45,.4,.039,0x606870)
       }
     }
     if(!j)continue
     B(0,.72,y,width+.24,.18,1.65,ivory)
     B(0,1.48,y+.44,width,.75,.15,0xdedacc)
     B(0,1.54,y+1.06,width,.067,.083,metal)
     for(let k=0;k<=n*2;k++)B(width*(k/(n*2)-.5),1.54,y+.91,.039,.29,.05,metal)
     if(profile==='fan')B(0,.76,y+1.57,.16,steps,1.51,ivory)
   }
   for(const s of sides)B(s*width*.494,.71,height*.5,.18,height,1.57,ivory)
 })
 const half=w/2
 // Light stair tower, narrow service windows, split crown.
 P(0,.12,11.3,3.35,21.72,.25,0xb1b8b7)
 for(const s of sides){
   P(s*2.58,.36,11.37,1.94,22.74,.82,0xecece5)
   P(s*2.58,.39,22.8,2.32,.29,1.15,ivory)
   P(s*(half-.57),.11,11.05,.097,21.93,.26,0x99a5a5)
 }
 for(let j=0;j<7;j++){
   const y=.32+j*steps
   if(j){
     P(0,.4,y+.16,3.31,.4,.42,ivory)
     sash(f,0,.258,y+1.68,1.64,1.7,2)
   }
   for(const s of sides){
     if(slim)sash(f,s*2.58,.79,y+1.71,.49,1.37,1)
     else for(const dx of [-.22,.22])sash(f,s*2.58+dx,.79,y+1.71,.28,1.56,1)
     P(s*2.58,.82,y+.88,slim?.64:.96,.086,.21,trim)
     const n=slim?2:3,gap=(half-3.77)/n
     for(let k=0;k<n;k++){
       const x=s*(3.64+(k+.5)*gap)
       sash(f,x,.05,y+1.71,Math.min(1.56,gap-.46),1.58,2)
       P(x,.099,y+.87,gap-.23,.107,.25,ivory)
       if(k===n-1&&j>0){
         P(x,.29,y+.47,.84,.54,.47,0xc8c8c1)
         P(x,.536,y+.47,.49,.43,.027,0x787f81)
       }
     }
   }
 }
 P(0,.24,1.53,2.52,3.04,.35,0x444a47)
 sash(f,0,.43,1.48,2.14,2.81,3,0xb8c8bc)
 for(const s of sides){
   P(s*1.29,.48,1.53,.14,3.02,.34,metal)
   P(s*.14,.51,1.38,.047,.62,.074,0xd7d6c8)
 }
 P(0,.49,2.43,2.45,.08,.07,metal)
 sweep(f,0,1,3.03,4.96,.44,2.19,.21,ivory)
 plaque(f,1.97,.8,2.02,no)
}

function zengshou({shell,edges,word,plaque,sash,steps}){
 const f=edges[7],P=f.piece
 shell(18.92,0xe1cbb9,(q,i,w,B)=>{
   if(w<5)return
   const n=Math.max(1,Math.round(w/3.54))
   for(let j=0;j<6;j++){
     const y=j*3.09+.2
     if(!j&&i===7)continue
     for(let k=0;k<n;k++){
       const x=w*((k+.5)/n-.5)
       sash(q,x,.084,y+1.64,1.85,1.85,3)
       B(x,.15,y+.67,2.06,.14,.29,ivory)
       if(!j)for(let m=-5;m<=5;m++)B(x+.16*m,.2,y+1.64,.026,1.85,.045,metal)
     }
     if(i===5||i===9||i===15||i===19)B(0,.17,y+3.01,w+.07,.24,.39,0xf0e4d9)
   }
 })
 P(0,.12,1.91,3.67,3.48,.21,0x534131)
 sash(f,0,.24,1.79,3.42,2.87,4,0xc5bfac)
 P(0,.27,1.71,3.46,.128,.054,0x544174)
 for(const s of sides){
   P(s*.16,.32,1.75,.054,.59,.077,ivory)
   sash(f,s*2.6,.056,2.01,1.1,2.32,2)
   for(let j=-3;j<=3;j++)P(s*2.6+j*.14,.15,2,.03,2.33,.049,metal)
 }
 P(0,1.51,3.93,7.15,.31,3.34,ivory)
 P(0,.48,3.3,3.7,.86,.22,0x542d20)
 word(f,'希 德 书 院',0,.614,3.29,3.15,.69,'#eac680')
 P(0,.62,.19,5.03,.38,1.26,trim)
 steps(f,0,1.25,5.09,2,.35,.16)
 plaque(f,1.94,.25,2.46,30)
}

// Only the entrance court and visible levels of the student centre
// are documented. Keep the angled 28 and recessed 29 footprints.
function centre({id,shell,edges,sash,word}){
 const hall=id===729110411
 shell(hall?11.72:8.04,0xe7e6df,(f,i,w,P)=>{
   if(w<4.85)return
   const n=Math.max(1,Math.floor(w/(hall?3.95:3.36)))
   for(let j=0;j<(hall?3:2);j++){
     for(let k=0;k<n;k++){
       const x=w*((k+.5)/n-.5)
       sash(f,x,.061,j*3.74+2.09,Math.min(w/n-.71,2.47),1.93,3)
     }
     P(0,.14,j*3.74+3.46,w,.18,.32,ivory)
   }
 })
 const f=edges[hall?3:4],P=f.piece
 P(0,.125,1.7,4.51,3.42,.25,0xd5d1bf)
 sash(f,0,.268,1.62,3.33,3.14,4)
 P(0,1,3.51,4.97,.13,2.11,metal)
 P(-2.02,.37,1.81,.6,3.18,.24,0x224c88)
 // The projecting glass hood rests on exposed dark brackets.
 for(const u of [-1.8,-.6,.6,1.8])P(u,.96,3.37,.077,.103,2.03,0x343c46)
 for(const s of sides)P(s*2.28,.37,1.87,.069,3.41,.094,0x606669)
 for(let i=0;i<3;i++)P(0,1.23-i*.33,.07+.123*i,4.79-i*.22,.14,1.55,trim)
 if(hall)P(0,.18,8.19,f.w,.116,.51,trim)
 word(f,hall?'29':'28',-2.02,.51,2.91,.54,.42,'#ffffff')
}

// School maintenance records name these roofs specifically. Tank dimensions
// and the inset from the entrance-side wall are conjectural.
function waterTank(f,h){
 const P=f.piece
 P(0,-2.65,h+.14,3.07,.3,2.31,0x898880)
 P(0,-2.65,h+1,2.78,1.46,2.03,0xc0c4be)
 P(0,-2.65,h+1.76,2.9,.11,2.15,0x818883)
 for(const x of [-.94,0,.94])P(x,-1.62,h+1,.052,1.46,.07,0x848d8d)
 P(1.31,-1.24,h+.45,.11,.92,.11,metal)
 P(1.31,-1.46,h+.91,.11,.105,.58,metal)
}

// Ground-floor studies. Layouts follow documented room groups, with
// independent estimates of the openings and no extrapolation upstairs.
function commonRooms({edges,word,sash,plaque},u){
 const f=edges[u.entry.i],P=f.piece,wing=edges[3]
 const glass=(q,x,w,h,n)=>sash(q,x,.074,1.55,w,h,n,0xdadcd0)
 if(u.zone==='P'){
   if(u.no===7){
     for(const i of [3,5,7])glass(edges[i],0,Math.min(3.7,edges[i].w-.94),1.88,4)
     for(const x of [-5.5,-3,3,5.5])glass(f,x,1.95,1.59,3)
   }else{
     for(const i of [7,9,11])glass(edges[i],0,i===9?4.92:2.24,1.77,i===9?6:3)
     for(const x of [-3.36,3.36])glass(f,x,2.27,1.59,3)
     glass(edges[1],0,1.9,1.59,3)
   }
 }else if(u.no===45){
   for(const s of sides){
     for(let k=0;k<3;k++)glass(f,s*(3.11+k*3.05),2.21,1.93,3)
     for(let k=0;k<4;k++)glass(wing,s*(1.36+k*2.72),2.13,2.18,3)
   }
   P(0,.73,3.02,5.37,.16,1.54,0x767c78)
 }else{
   // 101–105 along the long southern face, plus the recessed north return.
   const w=wing.w/5
   for(let k=-2;k<=2;k++){
     glass(wing,k*w,2.16,1.78,3)
     wing.piece(k*w,.145,.63,2.36,.12,.31,ivory)
   }
   for(const s of sides)for(const k of [0,1])glass(f,s*(2.62+k*(f.w-4)/4),1.56,1.53,2)
   glass(edges[u.no===16?1:5],0,2.1,1.53,3)
 }
 P(0,.075,1.43,2.47,2.87,.16,0x555b55)
 sash(f,0,.174,1.37,2.06,2.57,3)
 P(0,.191,2.68,3.05,.5,.085,0x494038)
 word(f,u.common,0,.248,2.68,2.78,.37,'#fff0d2')
 plaque(f,1.38,.17,1.93,u.no)
}

export function district(args){
 const u=units.get(args.id)
 if(!u)return centre(args)
 if(u.profile==='aux'||u.profile==='youth')return international(args,u)
 if(u.zone==='N')return northCourt(args,u)
 if(u.tank)waterTank(args.edges[u.entry.i],u.profile==='xide'?18.92:18.84)
 if(u.profile==='xide')return zengshou(args)
 southResidence(args,u)
}

// The north and south elevations are resolved separately. Adjacent
// footprints often share a short end, so only open windows on free walls.
function southResidence(args,u){
 const {shell,edges,sash,plaque}=args
 const {entry,profile,common,no}=u
 const [paint,belt,bay,projection]={
   songhua:[0xd9d2c3,0x936154,3.62,.81],
   garden:[0xe3ded0,0x9eaaac,3.36,.96],
   courts:[0xe0cec0,0xae7660,3.18,.74],
   bath:[0xdbded8,0x607e87,3.56,.64],
   phase:[0xcdbfaa,0x8a705b,3.13,.53]
 }[profile]
 const n=u.b.levels||6,h=3.14*n
 shell(h,paint,(e,i,w,P)=>{
   const front=e.i===entry.i
   const facing=Math.cos(e.angle+.31712),back=facing>.6
   const end=Math.abs(facing)<.54
   if(w<2.08||(!front&&end&&((u.left&&Math.sin(e.angle+.31712)<0)||(u.right&&Math.sin(e.angle+.31712)>0))))return
   if(end&&!front){
     if(w<6)return
     for(let j=0;j<n;j++)sash(e,0,.084,1.96+j*3.14,1.24,1.52,2)
     P(0,.023,h*.5,1.88,h,.069,belt)
     return
   }
   const bays=Math.max(1,Math.round((w-.46)/bay)),step=(w-.46)/bays
   const stairs=front&&w>3.1
   if(stairs&&profile==='garden'){
     for(const s of sides)P(s*1.43,.16,h/2,.153,h,.43,ivory)
     P(0,.26,h+.58,3.33,1.18,1.42,trim)
     P(0,.18,h+1.19,3.58,.152,1.69,ivory)
   }
   if(stairs&&profile==='songhua'){
     for(const s of sides)P(s*1.38,.171,h*.5,.19,h,.44,0x934731)
     for(let j=1;j<n;j++)P(0,.18,j*3.14+.06,2.82,.25,.5,trim)
   }
   if(stairs)P(0,.012,h*.5,Math.min(2.83,w-.21),h,.115,belt)
   for(let j=0;j<n;j++){
     if(!j&&common)continue
     const y=j*3.14
     if(stairs&&j)sash(e,0,.084,y+1.43,1.91,2.43,3)
     for(let k=0;k<bays;k++){
       const x=(k+.5-bays/2)*step
       if(front&&Math.abs(x)<1.52+step*.32)continue
       const size=Math.min(step-.43,2.34)
       sash(e,x,.093,y+(back?1.44:1.84),size,back?2.48:1.68,3)
       if(back&&j){
         P(x,projection/2,y+.06,step,.15,projection+.22,trim)
         P(x,projection,y+.42,step,.61,.09,ivory)
         P(x,projection,y+1.11,step,.066,.083,metal)
         for(const s of [-.46,0,.46])P(x+s*step,projection,y+.85,.042,.5,.05,metal)
         if(k%2===0)P(x-step*.49,projection*.5,y+1.58,.113,3.13,projection,ivory)
       }else{
         P(x,.115,y+.94,size+.14,.106,.37,ivory)
         if(j&&k%2===0)P(x+size*.31,.234,y+.57,.74,.45,.43,trim)
       }
     }
   }
   P(0,.11,h-.39,w,.51,.46,belt)
   P(0,.25,h+.05,w+.18,.15,.92,ivory)
   if(w>6)P(w*.5-.22,.1,h*.5,.081,h,.083,metal)
 },0x918b81)
 if(common)return commonRooms(args,u)
 const f=edges[entry.i],P=f.piece
 P(0,.14,1.47,2.52,2.91,.23,metal)
 sash(f,0,.27,1.43,2.27,2.7,3)
 P(0,.87,3,Math.min(f.w+.54,4.32),.23,2.01,ivory)
 if(profile==='phase'||profile==='courts'){
   for(const s of sides)P(s*1.39,.43,1.45,.14,2.9,.86,belt)
   P(0,1.62,2.84,2.81,.086,.14,metal)
 }else if(profile==='garden'||profile==='bath'){
   for(const s of sides)P(s*1.21,1.04,2.89,.07,.12,1.71,metal)
   P(0,.24,2.42,2.27,.073,.1,trim)
 }
 P(0,1.87,3,.71,.71,.105,0x394f55)
 plaque(f,0,1.94,3,no)
}
