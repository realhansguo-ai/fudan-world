// Falling rain as short streaks in a box that travels with the camera.
// The GPU moves every drop, so the CPU only updates time and position.
import * as T from './vendor/three.module.min.js'

const box=new T.Vector3(44,30,44)
export function rainfall(scene,count){
 const seeds=new Float32Array(count*8)
 let s=20251216
 const random=()=>((s=Math.imul(s,1664525)+1013904223)>>>0)/4294967296
 for(let i=0;i<count;i++){
  const x=random(),y=random(),z=random(),k=random()
  // Two ends per streak; w carries the drop's own speed jitter and which end.
  seeds.set([x,y,z,k,x,y,z,k+2],i*8)
 }
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(new Float32Array(count*6),3))
 geometry.setAttribute('seed',new T.Float32BufferAttribute(seeds,4))
 const uniforms={
  time:{value:0},origin:{value:new T.Vector3()},size:{value:box},
  strength:{value:0},tint:{value:new T.Color(0xc4ccd6)}
 }
 const material=new T.ShaderMaterial({
  uniforms,transparent:true,depthWrite:false,
  vertexShader:`
   attribute vec4 seed;
   uniform float time;uniform vec3 origin,size;
   varying float fade;
   void main(){
    float tail=step(2.,seed.w),jitter=fract(seed.w);
    float speed=8.5+3.5*jitter;
    vec3 wind=vec3(1.3,0.,.7);
    vec3 p=seed.xyz*size+(wind-vec3(0.,speed,0.))*time;
    p=mod(p-origin+size*.5,size)-size*.5+origin;
    vec3 fall=normalize(vec3(wind.x,-speed,wind.z));
    p-=fall*tail*(.45+.35*jitter);
    vec4 view=viewMatrix*vec4(p,1.);
    float d=length(view.xyz);
    fade=(1.-tail*.85)*smoothstep(.6,2.5,d)*(1.-smoothstep(size.x*.3,size.x*.5,d));
    gl_Position=projectionMatrix*view;
   }`,
  fragmentShader:`
   uniform float strength;uniform vec3 tint;
   varying float fade;
   void main(){gl_FragColor=vec4(tint,fade*strength*.55);}`
 })
 const streaks=new T.LineSegments(geometry,material)
 streaks.frustumCulled=false
 streaks.renderOrder=2
 streaks.visible=false
 scene.add(streaks)
 return {
  set(amount,dark){
   uniforms.strength.value=amount
   uniforms.tint.value.set(dark?0x8a96a8:0xc4ccd6)
   streaks.visible=amount>0
  },
  update(t,camera){
   if(!streaks.visible)return
   uniforms.time.value=t%600
   uniforms.origin.value.copy(camera.position)
  }
 }
}
