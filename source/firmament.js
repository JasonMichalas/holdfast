import {T,V,mat,mesh,group,box,oval,drum,rod,thread,paint,bake,clamp,sat,mix,pi,tau,cos,sin,fade,noise,seeded} from './foundry.js'
import {grid,tor,coin,spun} from './forms.js'
import {lightTime} from './kiln.js'
import {domeGL,lightProbe} from './exposure.js'
// The distant sundial remains outside the glass, in a fixed dusk sky.
export function dusk(world,renderer){
 let skyScene=new T.Scene()
 const cloud=paint(768,768,(g,n,h)=>{
  let bytes=g.createImageData(n,h),d=bytes.data
  for(let i=0;i<n*h;i++){
   let x=i%n/n,y=(i/n|0)/h,v=0,w=0
   for(let j=0;j<7;j++){
    let f=4<<j
    v+=(noise(x*f,y*f,f)-.5)*Math.pow(.53,j)
    if(j<5)w+=(noise(x*f+2,y*f+3,f)-.5)*Math.pow(.53,j)
   }
   d[i*4]=(v+.82)*150;d[i*4+1]=(w+.82)*150;d[i*4+2]=168;d[i*4+3]=255
  }
  g.putImageData(bytes,0,0)
 },true)
 const skyMat=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{field:{value:cloud},time:lightTime,measuredRadiance:{value:lightProbe}},vertexShader:`
 varying vec3 ray;
 void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
 `,fragmentShader:`
 ${domeGL}
 uniform sampler2D field;
 uniform float time;
 varying vec3 ray;
 void main(){
  vec3 d=normalize(ray);float up=abs(d.y);
  vec3 vSun=normalize(vec3(.984,.25,-.87));
  float raySun=clamp(dot(d,vSun),0.,1.);float g=pow(raySun,11.);
  vec3 horizon=mix(vec3(1.02,.315,.157),vec3(3.2,1.64,.52),g);
  vec3 sky=mix(horizon,vec3(.143,.267,.432),smoothstep(.0,.54,up));
  sky=mix(sky,vec3(.01,.057,.139),smoothstep(.35,.91,up));
  sky+=g*vec3(.85,.233,.087)+.22*pow(raySun,48.)*vec3(2.,.83,.4);
  vec2 cu=d.xz/(up+.22)*vec2(.16,.27)+vec2(.0016*time,.013);
  vec2 grd=texture2D(field,cu*.55+vec2(.33,.31)).gr;
  vec2 c=cu+.32*(grd-.5)+.055*texture2D(field,cu*1.7).rg;
  float noise=texture2D(field,c).r+.155*texture2D(field,c*3.4+vec2(time*.004,0)).g;
  float strip=texture2D(field,c+vec2(.002,-.010)).r;
  float shape=smoothstep(.43,.745,noise)*smoothstep(.008,.163,up);
  float oc=smoothstep(.53,.82,noise)*smoothstep(.46,.79,strip+.128);
  vec3 low=mix(vec3(.255,.119,.122),vec3(.28,.164,.191),up);
  vec3 vapour=mix(mix(vec3(1.12,.552,.325),vec3(2.45,1.25,.592),g),low,oc);
  vapour+=mix(vec3(.35,.19,.16),vec3(2.4,1.3,.52),g)*smoothstep(.074,.21,noise-strip)*(1.-oc);
  sky=mix(sky,vapour,shape*.90);
  float rad=length(d-vSun);
  sky+=vec3(1.,.634,.285)*(.021/(rad+.009)+1.75*exp(-18.*rad)+16.*(1.-smoothstep(.040,.043,rad)));
  float dust=fract(52.982*fract(dot(vec2(.06711056,.00583715),gl_FragCoord.xy)));
  vec3 polar=seaSky(vec3(d.x+.00041*time*d.z,d.y,d.z-.00041*time*d.x));
  vec3 air=polar*(1.-.084*oc)+.043*vapour*shape;
  float wetHaze=(1.-smoothstep(.002,.085,up))*.562;
  gl_FragColor=vec4(mix(air,vec3(1.25,1.033,.894),wetHaze)+dust*.002,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`})
 let dome=mesh(skyScene,new T.SphereGeometry(640,48,32),skyMat,0,0,0,false)
 const pm=new T.PMREMGenerator(renderer)
 world.environment=pm.fromScene(skyScene,.015,.1,900).texture;world.environmentIntensity=.466
 pm.dispose();world.add(dome)
 let dial=group(world,278,-92,-346),bronze=mat(0x672b1c,.89,.54),copper=mat(0xdb723e,.81,.76)
 dial.rotation.set(.16,-.54,-.185)
 for(let r of [176,187,190,214]){
  let o=tor(dial,bronze,0,0,0,r,r===187?3:1.04,160,6)
  o.castShadow=o.receiveShadow=false
 }
 for(let i=0;i<120;i++){let a=tau*i/120
  let o=box(dial,i%5?bronze:copper,197*sin(a),197*cos(a),0,i%5?.91:2,i%5?12:36,3)
  o.rotation.z=-a
 }
 rod(dial,bronze,V(0,-95,0),V(-44,204,17),51,.42,4)
 bake(dial);dial.children.forEach(o=>o.castShadow=o.receiveShadow=false)
 return cam=>dome.position.copy(cam.position)
}
export function crystal(world,k){
 const frame=group(world,0,7,-4)
 // Bell bent in two lobes, one piece of glass. The wall is thin enough to see the outer gnomon through it.
 let profile=v=>18+128*Math.pow(Math.sin(Math.min(1,Math.abs(v)*1.13)*pi/2),1.52)
 let clear=new T.ShaderMaterial({transparent:true,side:T.DoubleSide,depthWrite:false,uniforms:{t:lightTime},
 vertexShader:`
 varying vec3 n,eye,loc;
 void main(){
 vec4 mv=modelViewMatrix*vec4(position,1.); n=normalMatrix*normal;eye=-mv.xyz;loc=position;
 gl_Position=projectionMatrix*mv;
 }`,fragmentShader:`
 varying vec3 n,eye,loc; uniform float t;
 void main(){
  float a=atan(loc.z,loc.x),b=loc.y;
  vec3 N=normalize(n),V=normalize(eye);
  float warp=(.5+.5*cos(24.*a+sin(b*1.21+sin(b*.49))))*exp(-.051*abs(b));
  float f=pow(1.-abs(dot(N,V)),3.);
  float bevel=smoothstep(.74,.972,f)+.7*smoothstep(.48,.58,f)*(1.-smoothstep(.58,.69,f));
  float glare=pow(.5+.5*sin(a*7.+.015*b+.3*sin(b*.091)+.002*warp),44.);
  float film=.009+f*.182+.091*glare+warp*.074;
  gl_FragColor=vec4(mix(vec3(.34,.754,.929),vec3(2.62,1.92,.963),glare+bevel*.4),film+bevel*.34);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`})
 let glass=mesh(frame,grid(128,96,(s,t)=>{
  let a=s*tau,v=t*2-1,r=profile(v)+.037*cos(29*a+35*v)
  return V(r*sin(a),v*182,r*cos(a))
 }),clear,0,0,0,false)
 glass.renderOrder=1
 const cage=group(frame)
 for(let s of [-1,1]){
  for(let y of [0,2.1,14,147,153,158]){
   let r=profile(y/182)+1.11
   tor(cage,y===2.1||y===153?k.gold:k.copper,0,y*s,0,r,y<10?.49:y<52?.24:1.43,y<32?70:158).rotation.x=pi/2
  }
  for(let j=0;j<16;j++){
   let a=tau*j/16
   let parts=Array.from({length:25},(_,i)=>{let y=i*6.58,b=a+.116*sin(y/62),r=profile(y/172)+1.78
    return V(sin(b)*r,y*s,cos(b)*r)})
   thread(cage,j%4?k.brass:k.gold,parts,j%4?.135:.56,6)
  }
 }
 bake(cage);for(let o of cage.children){o.castShadow=o.receiveShadow=false}
 return frame
}

