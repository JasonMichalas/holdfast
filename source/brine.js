import {T,V,mat,mesh,group,box,oval,drum,rod,thread,paint,bake,clamp,sat,mix,pi,tau,cos,sin,fade,noise,seeded} from './foundry.js'
import {grid,tor,coin,spun} from './forms.js'
import {Reflector} from 'three/examples/jsm/objects/Reflector.js'
import {turn} from './passage.js'
import {lightTime,wetLine} from './kiln.js'
// The frame turns in the player's stabilized head space. A mirror is only rendered for the sea that is currently in view.
const ocean={
 name:'Brine',uniforms:{color:{value:new T.Color()},textureMatrix:{value:new T.Matrix4()},tDiffuse:{value:null},time:{value:0},probe:{value:0}},
 vertexShader:`
 uniform mat4 textureMatrix;uniform float time;
 varying vec2 xz;varying vec4 proj;varying vec3 eye;varying mat3 spin;
 void main(){
  xz=position.xy;proj=textureMatrix*vec4(position,1.);
  vec3 p=position;
  p.z+=.32*sin(dot(p.xy,vec2(.17,.24))-time*1.41)+.17*sin(dot(p.xy,vec2(.16,-.37))+time*.95)+.045*sin(p.x*1.16+p.y*.47+time*2.39);
  vec4 point=modelMatrix*vec4(p,1.);eye=cameraPosition-point.xyz;spin=mat3(modelMatrix);
  gl_Position=projectionMatrix*viewMatrix*point;
 }`,fragmentShader:`
 uniform sampler2D tDiffuse;
 uniform float time,probe;
 varying vec2 xz;varying vec4 proj;varying vec3 eye;varying mat3 spin;
 float hash(vec2 p){vec3 a=fract(vec3(p.x,p.y,p.x)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
 float fb(vec2 p){vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);return mix(mix(hash(i),hash(i+vec2(1.,0.)),u.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),u.x),u.y);}
 void main(){
  vec2 p=xz;vec2 curl=vec2(fb(p*.048+vec2(time*.03,1.)),fb(p*.089-vec2(0.,time*.024)));
  p+=curl*5.+vec2(12.,9.)*fb(p*.017);
  float t=time;
  vec2 st=p+vec2(t*.57,-t*.47);
  vec2 micro=vec2(fb(st*1.76),fb(st*2.11+vec2(t*1.4,t)));
  vec2 D=vec2(.17,.24),F=vec2(.16,-.37);
  float a=dot(p,D)-t*1.41,b=dot(p,F)+t*.95;
  vec2 slope=.32*cos(a)*D+.17*cos(b)*F+.045*cos(p.x*1.16+p.y*.47+t*2.39)*vec2(1.16,.47);
  slope+=(micro-.5)*.167+.061*vec2(sin(1.52*p.y+t+2.*micro.x),cos(p.x+t*2.+3.7*micro.y));
  vec3 N=normalize(spin*vec3(-slope,1.)),L=normalize(vec3(.984,.25,-.87)),V=normalize(eye);
  float fr=.073+.91*pow(clamp(1.-dot(N,V),0.,1.),4.);
  vec2 uv=proj.xy/proj.w+.041*slope;
  vec3 bounce=texture2D(tDiffuse,clamp(uv,.002,.998)).rgb;
  vec3 refl=reflect(-V,N);
  float hot=max(0.,dot(L,refl));vec3 sky=mix(vec3(.074,.21,.38),vec3(2.2,.693,.331),1.-abs(refl.y));
  float bound=smoothstep(.01,.1,min(min(uv.x,uv.y),min(1.-uv.x,1.-uv.y)));
  vec3 mirror=mix(sky,bounce,bound*.92*probe);
  float shoal=fb(p*.043+1.48*fb(p*.018));
  float beach=smoothstep(.19,.62,fb(p*.12-vec2(.036*t,.019*t)));
  float crest=beach*smoothstep(.55,.79,.24*sin(a)+.131*sin(b)+.318*micro.x+.135*micro.y+.219*curl.y);
  crest=max(crest,smoothstep(.79,.98,fb(p*.21+t*.06))*beach*.98);
  vec3 color=mix(vec3(.019,.094,.155),vec3(.076,.48,.485),shoal);
  color=mix(color,vec3(.491,.14,.118),smoothstep(.41,.86,.39*shoal+.61*fb(p*.021-.7)));
  color=mix(color,mirror,fr+.178);
  color+=vec3(3.1,1.18,.613)*(pow(hot,66.)+2.6*pow(hot,380.));
  color=mix(color,vec3(.93,1.,.937),crest*.471);
  color=mix(color,vec3(.53,.334,.291),smoothstep(100.,310.,length(eye))*.21);
  gl_FragColor=vec4(color,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`
}
export function ports(vessel,k,master){
 const mirrors=[]
 let busy=false
 for(let side of [-1,1]){
  let plane=group(vessel)
  plane.rotation.z=side===1?pi:0
  let oceanMesh=new Reflector(new T.CircleGeometry(144,144),{shader:ocean,textureWidth:master?1024:480,textureHeight:master?576:270,multisample:0,clipBias:.00036})
  oceanMesh.geometry.dispose()
  oceanMesh.geometry=grid(164,74,(u,v)=>V(145*sin(tau*u)*v,145*cos(tau*u)*v,0))
  plane.add(oceanMesh);oceanMesh.rotation.x=-pi/2
  oceanMesh.material.uniforms.time=lightTime
  oceanMesh.name='wharf'+side
  let original=oceanMesh.onBeforeRender
  oceanMesh.onBeforeRender=function(r,world,camera,...args){
   if(busy)return
   const aim=camera.getWorldDirection(V()),n=V(0,0,1).transformDirection(oceanMesh.matrixWorld)
   let k=fade(-.28,-.61,aim.dot(n))
   oceanMesh.material.uniforms.probe.value=k
   if(k>.001){
    busy=true;for(let b of mirrors)if(b!==this)b.visible=false
    original.call(this,r,world,camera,...args)
    for(let b of mirrors)b.visible=true
    busy=false
   }
  }
  mirrors.push(oceanMesh)
  plane.position.y=side*169
 }
 return t=>{
  vessel.rotation.z=turn(t)*pi
  wetLine.value=-161+.46*sin(t*1.27)+168*fade(20.3,28.7,t)*fade(38,30.4,t)
 }
}

