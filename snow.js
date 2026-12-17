// Falling snow as soft round flakes in a box that travels with the camera.
// Like the rain, the GPU moves every flake; each drifts and sways on its own.
import * as T from './vendor/three.module.min.js'

const box=new T.Vector3(46,26,46)
export function snowfall(scene,count){
 const seeds=new Float32Array(count*4)
 let s=20261217
 const random=()=>((s=Math.imul(s,1664525)+1013904223)>>>0)/4294967296
 for(let i=0;i<count;i++)seeds.set([random(),random(),random(),random()],i*4)
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(new Float32Array(count*3),3))
 geometry.setAttribute('seed',new T.Float32BufferAttribute(seeds,4))
 const uniforms={
  time:{value:0},origin:{value:new T.Vector3()},size:{value:box},
  strength:{value:0},tint:{value:new T.Color(0xf4f6fa)},scale:{value:500}
 }
 const material=new T.ShaderMaterial({
  uniforms,transparent:true,depthWrite:false,
  vertexShader:`
   attribute vec4 seed;
   uniform float time,scale;uniform vec3 origin,size;
   varying float fade;
   void main(){
    float k=seed.w;
    float speed=.85+.75*k;
    vec3 wind=vec3(.55,0.,.3);
    vec3 p=seed.xyz*size+(wind-vec3(0.,speed,0.))*time;
    // Each flake flutters on its own slow loop.
    float phase=k*61.+time*(.7+.9*fract(k*7.3));
    p.x+=.45*sin(phase)+.2*sin(phase*2.3+k*9.);
    p.z+=.45*cos(phase*.83+k*4.);
    p=mod(p-origin+size*.5,size)-size*.5+origin;
    vec4 view=viewMatrix*vec4(p,1.);
    float d=-view.z;
    fade=smoothstep(.35,1.6,d)*(1.-smoothstep(size.x*.3,size.x*.5,length(view.xyz)));
    gl_PointSize=clamp((.045+.04*fract(k*13.7))*scale/max(d,.1),1.,24.);
    gl_Position=projectionMatrix*view;
   }`,
  fragmentShader:`
   uniform float strength;uniform vec3 tint;
   varying float fade;
   void main(){
    float r=length(gl_PointCoord-.5)*2.;
    float a=1.-smoothstep(.35,1.,r);
    gl_FragColor=vec4(tint,a*fade*strength*.9);
   }`
 })
 const flakes=new T.Points(geometry,material)
 flakes.frustumCulled=false
 flakes.renderOrder=2
 flakes.visible=false
 scene.add(flakes)
 return {
  set(amount,dark){
   uniforms.strength.value=amount
   uniforms.tint.value.set(dark?0x9aa4b6:0xf4f6fa)
   flakes.visible=amount>0
  },
  update(t,camera,height){
   if(!flakes.visible)return
   uniforms.time.value=t%600
   uniforms.origin.value.copy(camera.position)
   // Pixels per metre at unit depth, so flakes keep their size on any screen.
   uniforms.scale.value=height*.5*camera.projectionMatrix.elements[5]
  }
 }
}
