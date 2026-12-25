import {T,V,mat,mesh,group,box,oval,drum,rod,thread,paint,bake,clamp,sat,mix,pi,tau,cos,sin,fade,noise,seeded} from './foundry.js'
import {grid,tor,coin,spun,along} from './forms.js'
// The inspection lantern on the toe reel goes through water. Two pressure fronts
// pass over the camera, with underwater air in 3D between the lens and safety tether.
function lens(parent){
 let uniforms={time:{value:0},seal:{value:0},crop:{value:1.7778}}
 let m=new T.ShaderMaterial({uniforms,transparent:true,depthTest:false,depthWrite:false,
 vertexShader:`
 varying vec2 field;
 void main(){
   field=uv;
   gl_Position=vec4(position.xy,0.,1.);
 }`,fragmentShader:`
 varying vec2 field;
 uniform float time,seal,crop;
 float hash(vec2 p){vec3 a=fract(vec3(p.xy,p.x)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
 float grain(vec2 p){
   vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);
   return mix(mix(hash(i),hash(i+vec2(1.,0.)),u.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),u.x),u.y);
 }
 void main(){
  float t=time;
  vec2 p=field;p.x=(p.x-.5)*crop;
  vec2 q=p+vec2(.24*t,.65*t);
  float surge=.53*grain(q*4.86)+.286*grain(q*11.58)+.13*grain(q*29.12)+.066*grain(q*83.);
  float y=1.73*smoothstep(.424,.877,t)-.26-p.y+.374*(surge-.5)+.113*p.x;
  float foam=1.-smoothstep(.0,.314,abs(y));
  float drowned=smoothstep(-.043,.062,y);
  vec2 l=vec2(p.x-.287,p.y-1.583);float dir=atan(l.y,l.x);
  float shaft=grain(vec2(dir*24.3-t*.613,t*.171))+.28*grain(vec2(dir*84.6-t*1.173,t*.102));
  float glow=pow(max(0.,1.-length(l)*.562),1.81)*(.491+.57*shaft);
  vec3 water=mix(vec3(.006,.029,.074),vec3(.039,.378,.451),glow*1.436);
  float wash=smoothstep(.523,.715,surge)*foam*.924;
  float beam=pow(smoothstep(.56,.85,shaft),2.)*glow;
  water+=vec3(.246,.533,.492)*(beam*.26+.148*surge);
  water=mix(water,vec3(.823,1.012,.924),wash);
  float ring=exp(-92.*abs(y+.004));
  water+=vec3(.393,.662,.557)*ring;
  float recovery=smoothstep(1.33,1.697,t);
  float alpha=mix(.649*drowned+.22*foam+wash,1.,recovery)*seal;
  float v=clamp(1.-.53*length(vec2(p.x,p.y-.5)),0.,1.);
  water*=.49+.51*v;water=mix(water,vec3(.039,.19,.207),recovery*.79);
  gl_FragColor=vec4(water,min(1.,alpha));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`})
 let o=mesh(parent,new T.PlaneGeometry(2,2),m,0,0,0,false)
 o.frustumCulled=false;o.renderOrder=78;o.layers.set(2)
 return (time,opacity,aspect)=>{uniforms.time.value=time;uniforms.seal.value=opacity;uniforms.crop.value=aspect}
}
function hook(parent,k){
 let wire=group(parent),tip=group(parent),piston=group(parent),belay=group(parent)
 drum(belay,k.rope,0,.5,0,.009,1,9)
 for(let s of [-1,1]){
  let line=Array.from({length:14},(_,j)=>V(s*(.012+.036*sin(j*.211)),.019+j*.006,.006*cos(j*.211)))
  thread(tip,k.gold,line,.007,7)
  rod(tip,k.deep,line[11],line[13].clone().add(V(-s*.024,.004,0)),.011,.0036)
 }
 drum(tip,k.copper,0,.017,0,.02,.039,13)
 tor(tip,k.gold,0,-.013,0,.017,.0054,25)
 drum(wire,k.rope,0,.5,0,.0097,1,8)
 for(let j=0;j<15;j++){
  let b=drum(wire,k.base,0,(j+.44)/15,0,.0105,.012,8)
 }
 for(let [m,r,y,h] of [[k.copper,.024,.022,.053],[k.iron,.026,.057,.021],[k.glaze,.017,.113,.087],[k.gold,.027,.169,.034]])drum(piston,m,0,y,0,r,h,18)
 bake(wire);bake(tip);bake(piston)
 return (p,a,camera)=>{
  let origin=p.hip.clone().add(V(.068,.073,.092))
  let arrive=fade(.49,1.08,a)
  let hand=p.hands[1].point
  let anchor=hand.clone().add(V(.172-.123*arrive,-.136+3.46*arrive,-.083-.695*arrive))
  origin.lerp(hand,fade(.58,.814,a));origin.y-=.036
  tip.position.copy(anchor)
  along(wire,origin,anchor)
  along(belay,p.hip.clone().add(V(.076,.03,.044)),origin)
  piston.position.copy(origin);piston.quaternion.copy(wire.quaternion)
 }
}
export function rescueFX(world,k){
 let root=group(world),foam=group(root),belt=group(root)
 let pressure=lens(root),cable=hook(belt,k)
 let rn=seeded(1926),count=138,list=[]
 let bubble=new T.ShaderMaterial({transparent:true,depthWrite:false,
 uniforms:{amt:{value:1}},vertexShader:`
 varying vec3 normalView;
 varying vec3 eye;
 void main(){
  normalView=normalMatrix*mat3(instanceMatrix)*normal;
  vec4 p=modelViewMatrix*instanceMatrix*vec4(position,1.);
  eye=-p.xyz;gl_Position=projectionMatrix*p;
 }`,fragmentShader:`
 varying vec3 normalView,eye;
 uniform float amt;
 void main(){
  vec3 n=normalize(normalView),v=normalize(eye);
  float f=pow(1.-abs(dot(n,v)),1.71);
  float glint=pow(max(0.,dot(n,normalize(vec3(.31,.771,.673)))),17.);
  vec3 colour=mix(vec3(.067,.443,.503),vec3(.763,.976,1.13),f)+vec3(1.,.839,.581)*glint;
  gl_FragColor=vec4(colour,amt*clamp(.056+f*.737+glint*.81,.0,1.));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`})
 let gas=new T.InstancedMesh(new T.SphereGeometry(1,11,8),bubble,count)
 gas.frustumCulled=false;gas.renderOrder=80;foam.add(gas)
 for(let j=0;j<count;j++)list.push([rn(-1.3,1.3),rn(-1.61,.91),rn(.32,1.783),rn(.36,1.42),rn(.004,.033),rn(0,6.28)])
 let obj=new T.Object3D()
 root.traverse(o=>{if(o.isMesh)o.layers.set(2)})
 return (q,p,camera,force=false)=>{
  let a=q.fail?q.fallAge:q.safe?1.725+.49-q.safe:0
  root.visible=force||a>0
  if(!root.visible)return
  pressure(a,force?0:fade(2.124,1.737,a),camera.aspect)
  belt.visible=force||a>.516&&a<1.663
  if(belt.visible)cable(p,a,camera)
  let amt=fade(.58,.805,a)*fade(1.761,1.49,a)
  foam.position.copy(camera.position);foam.quaternion.copy(camera.quaternion)
  bubble.uniforms.amt.value=amt
  for(let i=0;i<count;i++){
   let [x,y,z,speed,size,r]=list[i]
   let f=a-.617,v=y+speed*f*1.893
   obj.position.set((x+.073*sin(f*4+r))*z,v*z,-z)
   obj.scale.set(size*(1.094+.162*sin(14*f+r)),size*.837,size)
   obj.updateMatrix();gas.setMatrixAt(i,obj.matrix)
  }
  gas.instanceMatrix.needsUpdate=true
 }
}

