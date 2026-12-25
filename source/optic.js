import {T,V,mat,mesh,group,box,oval,drum,rod,thread,paint,bake,clamp,sat,mix,pi,tau,cos,sin,fade,noise,seeded} from './foundry.js'
import {grid,tor,coin,spun} from './forms.js'
import {finish,lightTime} from './kiln.js'
import {node,release} from './passage.js'
function silhouette(o,k,h,r,d,color){
 let z=tor(o,color,0,h,0,r,d,72,8)
 z.rotation.x=pi/2;return z
}
function rayVolume(p){
 let shader=new T.ShaderMaterial({transparent:true,side:T.BackSide,depthWrite:false,blending:T.AdditiveBlending,uniforms:{time:lightTime,intensity:{value:0}},vertexShader:`
 varying vec3 pos;
 void main(){pos=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
 `,fragmentShader:`
 varying vec3 pos;
 uniform float time,intensity;
 void main(){
 vec3 toEye=cameraPosition-pos;
 vec3 dir=normalize(toEye);
 vec3 d=pos;
 float sum=0.;
 for(int i=0;i<9;i++){
   vec3 q=mix(d,vec3(0.,0.,.03),float(i)*.089);
   float rays=.7+.22*sin(37.*q.y+q.x*22.+sin(13.*q.x-2.*time))+.087*sin(78.*q.y+6.*q.x-time);
   sum+=rays/9.;
 }
 float fade=1.-smoothstep(.85,5.98,pos.z);
 gl_FragColor=vec4(vec3(.941,.581,.219),intensity*sum*fade*.53);
 }`})
 let g=grid(56,24,(u,v)=>{let r=.43+1.23*v;return V(cos(u*tau)*r,sin(u*tau)*r,v*6)})
 let vol=mesh(p,g,shader,0,0,0,false)
 return a=>{shader.uniforms.intensity.value=a;vol.visible=a>.001}
}
export function lighthouse(world,k){
 let q=node(release,0),root=group(world,q.x,q.y-.12,q.z-.467)
 let bunker=group(root,0,0,-1.827),cast=group(bunker),bracket=group(root),etch=group(root)
 let brass=finish('brass',0xffaf55,.72,.7,.51)
 let enamel=finish('fired',0xa93417,.88,.15,.69,[4,1.2])
 let glass=mat(0xe4c882,.27,.68,{transparent:true,opacity:.35,depthWrite:false})
 // Room with a curved roof and copper wainscot. Sight line to the lamp passes through the parted shutters.
 spun(cast,k.milk,[[-4.71,2.073],[-2.65,2.137],[-1.2,1.917],[-.356,1.884],[.16,1.824]],94,1,7,3)
 for(let y of [-3.61,-2.14,-.875]){
  let radius=y< -2?2.151:1.961
  spun(cast,enamel,[[y-.298,radius],[y+.21,radius]],72)
  silhouette(cast,k,y+.23,radius,.062,k.brass)
 }
 for(let [y,r,d,m] of [[-.063,1.972,.12,k.deep],[.112,1.89,.041,k.gold],[.182,1.953,.045,k.copper],[.233,1.916,.061,k.iron],[2.67,1.924,.094,k.brass],[2.81,2.12,.068,k.gold],[2.91,2.1,.12,k.iron]]){
  silhouette(cast,k,y,r,d,m)
 }
 drum(cast,k.cobalt,0,.139,0,1.91,.094,64)
 drum(cast,k.dark,0,2.765,0,2.08,.12,64)
 for(let j=0;j<20;j++){
  let a=j*tau/20,x=sin(a)*1.901,z=cos(a)*1.901
  if(j>2&&j<18){
   drum(cast,k.brass,x,1.416,z,.065,2.487,12)
   for(let h of [.31,2.427])drum(cast,k.gold,x,h,z,.112,.166,12)
   let facet=box(cast,k.deep,x,1.615,z,.522,2.227,.033)
   facet.rotation.y=a
  }
  let f=box(cast,k.copper,2.048*sin(a),2.779,2.048*cos(a),.177,.22,.346)
  f.rotation.y=a
 }
 let roof=spun(cast,enamel,[[2.91,2.19],[3.22,1.831],[3.75,1.31],[4.12,.878],[4.71,.137],[4.74,.043]],42)
 for(let h=3;h<4.6;h+=.245)silhouette(cast,k,h,2.11-1.11*(h-3),.036,k.copper)
 drum(cast,k.brass,0,4.946,0,.08,1.89)
 oval(cast,k.gold,0,5.97,0,.153,.177,.153)
 // Real hinged doors hold the nesting chamber shut.
 let panels=[]
 for(let side of [-1,1]){
  let panel=group(root,1.38*side,.19,-.34)
  let centre=-side*.688
  box(panel,k.cobalt,centre,1.183,0,1.383,2.398,.1,.036)
  for(let j=0;j<8;j++){
   let x=-side*(.138+j*.156)
   box(panel,j%2?k.deep:k.green,x,1.192,.048,.133,2.172,.023)
   box(panel,k.brass,x+.063,1.192,.066,.013,2.17,.014)
   for(let y of [.109,2.301])coin(panel,k.gold,x,y,.079,.031,.011,10)
  }
  for(let x of [-.035*side,-1.336*side])box(panel,brass,x,1.184,.079,.043,2.38,.05)
  for(let y of [.257,1.822])box(panel,k.copper,centre,y,.07,1.332,.079,.048)
  let rim=mesh(panel,new T.TorusGeometry(.577,.031,7,54,pi),k.gold,-1.383*side,.988,.108)
  rim.rotation.z=side===1?-pi/2:pi/2
  for(let i=0;i<=12;i++){
   let a=pi*(i/12-.5)
   let start=V(side*(-1.383+.184*cos(a)),.985+.184*sin(a),.098)
   let end=V(side*(-1.383+(i%3===0?.518:.4)*cos(a)),.985+(i%3===0?.518:.4)*sin(a),.098)
   rod(panel,k.gold,start,end,.019,.004,6)
  }
  for(let i=0;i<3;i++){
   drum(bracket,k.copper,1.405*side,.64+i*.75,-.307,.087,.48)
   drum(bracket,k.gold,1.405*side,.433+i*.75,-.307,.106,.066)
  }
  bake(panel);panels.push({side,panel})
  box(bracket,k.cobalt,side*1.6,1.237,-.36,.41,2.661,.21)
 }
 let gearing=group(root,0,.449,-.176)
 for(let i=0;i<38;i++){
  let a=i*tau/38
  box(gearing,k.brass,.231*sin(a),.231*cos(a),0,.017,.089,.056).rotation.z=-a
 }
 coin(gearing,k.copper,0,0,0,.213,.041,52)
 coin(gearing,k.iron,0,0,.027,.175,.026,48)
 for(let i=0;i<8;i++){
  let a=i*tau/8
  box(gearing,k.gold,.109*sin(a),.109*cos(a),.047,.017,.076,.02).rotation.z=-a
 }
 coin(gearing,k.gold,0,0,.057,.058,.032,12)
 bake(gearing)
 let lamp=group(root,0,.911,-.957),housing=group(lamp),burn=mat(0xffc079,.34,.1,{emissive:0xffae56,emissiveIntensity:0})
 oval(housing,burn,0,0,0,.332,.378,.281)
 for(let j=0;j<13;j++){
  let r=.069+j*.044
  tor(housing,j%3===0?brass:glass,0,0,.382-r*.169,r,.021,70)
 }
 for(let j=0;j<42;j++){
  let a=tau*j/42
  box(housing,k.copper,.67*sin(a),.67*cos(a),.19,.036,.141,.184).rotation.z=-a
 }
 tor(housing,k.iron,0,0,.24,.63,.079)
 let swing=group(lamp),light=rayVolume(swing)
 let source=new T.PointLight(0xffb057,0,5.61,1.74);lamp.add(source);source.position.z=.631
 bake(housing);bake(cast);bake(bracket)
 return (t,win)=>{
  let open=fade(.38,1.656,win)
  for(let {panel,side} of panels)panel.rotation.y=-side*1.42*open
  gearing.rotation.z=-pi*fade(.086,.79,win);gearing.position.y=.449-.544*fade(.097,.681,win)
  let power=fade(.68,1.91,win)
  swing.rotation.y=.83*sin(1.11*(win-2.23));light(power)
  burn.emissiveIntensity=.08+power*7.6;source.intensity=2.61*power
 }
}

