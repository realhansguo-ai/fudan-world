import assert from 'node:assert/strict'
import {Vector3} from '../vendor/three.module.min.js'
import {movement,roof,roofPanel,roofAt,roofTriangle,branch} from '../air.js'
import {groundHeight} from '../layout.js'
import {pose,makeRoutes,advance} from '../traffic.js'
const close=(a,b,t=.0001)=>assert.ok(Math.abs(a-b)<t,a+' vs '+b)
const ring=(x,z,r)=>[[x-r,z-r],[x+r,z-r],[x+r,z+r],[x-r,z+r],[x-r,z-r]]
roof([ring(0,145,5),ring(-2,145,1)],14)
roofPanel(1.2,145,0,.26,4,14.43)
roofPanel(3,145,0,1,2,16)
roofPanel(8,145,0,5,5,8)
roofPanel(20,145,0,12,8,9,3,2)
roofTriangle([40,12,140],[50,16,140],[40,9,150])
close(roofAt(-2,145),0)
close(roofAt(20,145),12)
close(roofAt(20,143),10.5)
close(roofAt(15,145),10.5)
close(roofAt(42,142),12.2)
const p=new Vector3(),air=movement(p)
const idle={x:0,z:0,lift:0,yaw:0,pitch:.3}
function land(x,z,manual=false){
 air.reset();p.set(x,80,z);air.fly()
 if(!manual)air.fly()
 for(let i=0;i<240&&air.mode;i++)air.step(.05,{...idle,lift:manual?-1:0,boost:true})
 assert.equal(air.mode,'')
 close(p.x,x);close(p.z,z)
 close(p.y,(roofAt(x,z)||groundHeight(x,z))+.04)
}
for(const fps of [15,30,60,144]){
 const walk=(seconds,speed)=>{for(let i=0;i<Math.round(seconds*fps);i++)air.walk(1/fps,speed/fps,0)}
 land(0,145)
 walk(1,0);assert.ok(air.onRoof);close(p.y,14.04)
 walk(1,2);assert.ok(p.x<1.08&&p.x> .9)
 assert.ok(air.jump());assert.ok(!air.jump())
 walk(1,2);assert.ok(p.x<2.501&&p.x>2.15);close(p.y,14.04)
 land(4.5,145,true);walk(.4,2)
 assert.ok(air.falling&&p.y<14.04&&p.y>13.6)
 walk(1,0);assert.ok(air.onRoof&&!air.falling);close(p.y,8.04)
 walk(3,2);assert.ok(!air.onRoof&&!air.falling);close(p.y,groundHeight(p.x,p.z)+.04)
 land(20,143);air.walk(.04,0,.08);close(p.y,10.6)
 air.fly();air.step(.075,idle);assert.ok(p.y>11)
 land(-2,145);assert.ok(!air.onRoof)
}
branch(-6,115,32);branch(6,115,32)
land(0,145);air.web('left',true,0,0);air.web('right',true,0,0)
assert.ok(air.anchors.left&&air.anchors.right&&air.anchors.left!==air.anchors.right)
air.web('left',false);assert.ok(air.anchors.right)
air.web('right',false);assert.equal(air.mode,'coast')
// An unpowered glide crosses a high terrace before reaching the ground.
roofPanel(0,92,0,32,55,12)
for(let i=0;i<360&&air.mode;i++)air.step(1/60,idle)
assert.ok(air.onRoof&&!air.mode)
close(p.y,12.04)
air.jump()
for(let i=0;i<20;i++)air.walk(.01,0,0)
close(p.y,12.04+3.65*.2-.5*9.81*.2**2)
const routes=makeRoutes()
for(const kind of ['walk','cycle','shuttle']){
 const r=routes.find(a=>a.kind===kind)
 assert.ok(r)
 const q=pose(r,0),end=pose(r,2*(r.len+Math.PI*r.r))
 close(q.x,end.x);close(q.z,end.z)
 r.metres=0;r.speed=1
 for(let i=0;i<60;i++)advance(r,1/60,{x:q.x+q.dx*.7,y:groundHeight(q.x,q.z),z:q.z+q.dz*.7})
 close(r.speed,0)
}
console.log('Rooftop landings, slopes, jumping, falls, webs and traffic OK')
