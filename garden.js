import {bridge,deck,terrain,ridge} from './relief.js'
import {features} from './layout.js'

// Local +d points towards the far bank. Take every plank and the two
// handrails from the same function as the walkable deck.
export function xigarden(api,front,ground,roadRibbon){
 const {box,pole,block,add,sign}=api
 const {x,z,a,half,width}=bridge,b=front(x,z,a)
 const wood=0x925536,rail=0x753e2a,cap=0xc39561,stone=0xbdb6a3
 function along(f,u,d1,y1,d2,y2,w,h,c){
   const [px,pz]=f.point(u,(d1+d2)*.5)
   box(c,px,(y1+y2)/2,pz,w,h,Math.hypot(d2-d1,y1-y2)+.006,Math.atan2(y1-y2,d2-d1),f.angle)
 }
 for(let j=0;j<80;j++){
   const s=half*j/40-half,t=s+half/40
   along(b,0,s,deck(s)-.014,t,deck(t)-.014,width,.108,j%3?wood:0xa96e48)
   b.piece(0,s,deck(s)+.041,width,.006,.011,0x442f26)
 }
 for(const side of [-1,1]){
   const u=side*(width*.5-.06)
   for(let i=0;i<=12;i++){
     const d=half*(i/6-1),y=deck(d),e=d+half/6
     b.piece(u,d,y+.45,.125,1.19,.125,rail)
     b.piece(u,d,y+1.065,.158,.068,.158,cap)
     block(...b.point(u,d),.13,.13)
     if(i===12)continue
     for(const h of [.19,.86,.97])along(b,u,d,y+h,e,deck(e)+h,.09,.075,h>.9?cap:rail)
     along(b,u,d,y-.16,e,deck(e)-.16,.18,.25,rail)
     for(let j=1;j<5;j++){
       const v=d+(e-d)*j/5
       b.piece(u,v,deck(v)+.5,.045,.64,.045,rail)
       block(...b.point(u,v),.045,.045)
     }
   }
 }
 // Low coping follows the exact OSM pond outline. Break it where the
 // arch crosses the two banks.
 const bank=features.find(f=>f.id===302089575).parts[0][0]
 for(let i=1;i<bank.length;i++){
   const [x,z]=bank[i-1],[u,v]=bank[i],w=Math.hypot(x-u,z-v),n=Math.ceil(w/1.3)
   const f=front((x+u)*.5,(z+v)*.5,Math.atan2(z-v,u-x))
   for(let j=0;j<n;j++){
     const t=w*((j+.5)/n-.5),[px,pz]=f.point(t,0)
     if(Math.abs((px-bridge.x)*Math.cos(a)-(pz-bridge.z)*Math.sin(a))<1.68)continue
     f.piece(t,0,.065,w/n-.009,.185,.34,j%2?stone:0xb1a996)
   }
 }
 // Two overlapping circular roofs, separate shafts and radial ribs.
 // The summit is level so both columns and the seat sit squarely.
 const [cx,cz]=ridge,h=terrain(cx,cz)
 roadRibbon(ground,[[cx-1.72,cz],[cx+1.72,cz]],4.62,.037,stone)
 for(const side of [-1,1]){
   const x=cx+side*1.87,z=cz-.46*side,top=h+3.04+.18*side
   pole(0xdad2bc,x,(top+h)/2,z,.177,top-h)
   block(x,z,.38,.38)
   pole(0x887e6d,x,h+.19,z,.285,.38)
   add('trunk',0xd7cfb8,x,top-.46,z,.44,.86,.44,Math.PI)
   pole(0xe5dec9,x,top,z,2.25,.16)
   pole(0x645e53,x,top+.083,z,2.28,.084)
   add('cone',0x87968a,x,top+.27,z,2.27,.31,2.27)
   for(let j=0;j<14;j++){
     const ang=j*Math.PI/7
     box(0xb0a994,x+1.15*Math.sin(ang),top-.115,z+1.15*Math.cos(ang),.068,.09,2.05,0,ang)
   }
 }
 for(const s of [-1,1])box(0x988671,cx+1.38*s,h+.23,cz-1.72,.19,.46,.46)
 for(let j=-1;j<=1;j++)box(wood,cx,h+.47,cz-1.72+j*.159,3.43,.09,.145)
 block(cx,cz-1.72,3.42,.46)
 box(0x5e4437,cx,h+2.71,cz+.28,1.55,.51,.13)
 sign('卿 云 亭',cx,h+2.71,cz+.36,1.27,.4,'#efdda4','STKaiti,serif')
 for(const s of [-1,1])pole(0x584432,cx+s*.56,h+2.98,cz+.28,.028,.62)
}
