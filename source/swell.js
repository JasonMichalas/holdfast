import {T,V,mat,mesh,group,box,oval,drum,rod,thread,paint,bake,clamp,sat,mix,pi,tau,cos,sin,fade,noise,seeded} from './foundry.js'
import {grid,tor,coin,spun} from './forms.js'
import {lightTime} from './kiln.js'
import {turn} from './passage.js'
import {felucca} from './harbour.js'

// A curled wall of brine rides on a gravity frame. Its top edge is a shared
// parametric surface used by the spray, tumbling dinghy and suspended debris.
const phi=(t,z)=>Math.sin(1.37*z-t*2.7+.66*Math.cos(2.7*z+t))
const rim=(t,z)=>-.36*Math.cos(.91*z-1.6*t)+.104*phi(t,z)+.251*sin(z*1.877-1.677*t)
function slope(z,t,v){
 let bend=fade(.55,.98,v),a=bend*2.31,c=cos(a),s=sin(a)
 let u=turn(t)
 let x=15.09-.507*sin(.87*t+z*.44)+ .773*sin(.124*z+1.2*t)+1.95*(1-v)-1.892*(1-c)
 let y=-15.24+18.28*fade(23.69,26.99,t)+1.85*fade(26.77,29.54,t)+1.418*fade(27.29,28.234,t)*fade(30.05,29.237,t)+30.4*fade(28.74,32.96,t)-.597*sin(z*.44+t*1.67)
 y+=1.685*sin(.383*z+.791*t)+2.57*s-23*(1-v)**1.73
 let ripple=rim(t,z)
 x+=ripple*.607-.412*sin(.413*y+.58*z-1.844*t)+.196*phi(t,z+.069*y)
 y+=ripple*.728+.129*sin(.743*y+3.47*z-t)
 x+=fade(28.126,31.72,t)*3.977
 y-=1.958*fade(28.112,31.29,t)*sin(z*.42)
 return V(x,y,z)
}
function glaze(field){
 const uniforms={t:lightTime,salt:{value:field},alpha:{value:0}}
 let m=new T.ShaderMaterial({side:T.DoubleSide,transparent:true,depthWrite:true,uniforms,
 vertexShader:`
 varying vec2 tex;
 varying vec3 eye,P,n;
 
 void main(){
  tex=uv;
  vec4 w=modelMatrix*vec4(position,1.);
  n=mat3(modelMatrix)*normal;P=w.xyz; eye=cameraPosition-P;
  gl_Position=projectionMatrix*viewMatrix*w;
 }`,fragmentShader:`
 uniform float t,alpha;
 uniform sampler2D salt;
 varying vec3 eye,P,n;
 varying vec2 tex;
 void main(){
  vec3 N=normalize(n);
  vec3 E=normalize(eye);
  vec2 s=vec2(tex.x*6.92,tex.y*3.79-t*.377);
  vec2 bed=texture2D(salt,s*.34).rg;
  vec2 bubbles=texture2D(salt,s*.628+.229*bed+vec2(.021*t,-.029*t)).gr;
  vec2 ripple=texture2D(salt,s*1.71+bubbles*.153+vec2(.0,.27*t)).gr;
  vec2 grain=texture2D(salt,s*4.77+.142*ripple+vec2(.06*t,-.08*t)).rg;
  vec3 T=normalize(dFdx(P)),B=normalize(cross(T,N));
  vec2 amp=(ripple-.5)*.436+(grain-.5)*.266+(bubbles-.5)*.35;
  N=normalize(N+T*amp.x+B*amp.y);
  if(dot(E,N)<.0)N=-N;
  float fr=.034+.96*pow(1.-clamp(dot(E,N),0.,1.),4.);
  vec3 R=reflect(-E,N);
  vec3 L=normalize(vec3(.984,.25,-.87));
  float sun=clamp(dot(L,R),.0,1.);
  vec3 sky=mix(vec3(.13,.21,.36),vec3(2.94,1.301,.59),pow(1.-abs(R.y),2.3));
  vec3 deep=mix(vec3(.011,.059,.093),vec3(.025,.163,.189),smoothstep(.231,.813,bed.r*.6+bubbles.g*.4));
  float lip=smoothstep(.57,.991,tex.y);
  float veil=smoothstep(.61,.917,bed.g*.35+bubbles.g*.65);
  vec3 tint=mix(deep,vec3(.031,.297,.271),lip*bed.r*1.22);
  tint=mix(tint,vec3(.74,.188,.128),veil*.10);
  vec3 col=mix(tint,sky,fr*.774+.081);
  float rayleigh=pow(max(0.,dot(-E,L)),3.)*.8+.185;
  col+=vec3(.06,.201,.172)*smoothstep(.4,.886,tex.y)*rayleigh;
  col*=.77+.47*bed.r;
  float shimmer=pow(max(0.,1.-abs(ripple.g*.53+bubbles.r*.47-.32)),16.);
  col+=vec3(.35,.68,.728)*shimmer*.308;
  col+=vec3(1.,.693,.441)*(1.79*pow(sun,28.)+4.183*pow(sun,127.));
  float froth=.387*ripple.r+.28*bubbles.g+.21*grain.r+.123*bed.r;
  float folds=texture2D(salt,s*vec2(4.1,1.49)+bubbles*.24+vec2(.31,-.157*t)).g;
  float foam=clamp(smoothstep(.531,.69,froth+.171*(folds-.51))+smoothstep(.701,.982,tex.y)*smoothstep(.26,.55,froth+.269*(grain.r-.42)),.0,1.);
  col=mix(col,vec3(1.22,1.18,1.006)*(.5+grain.r),foam*.859);
  float edge=smoothstep(0.,.07,min(min(tex.x,1.-tex.x),tex.y));
  vec2 arc=vec2(P.z*.466+.04*t,P.y*.473-t*.421+P.x*.266);
  vec2 foamField=texture2D(salt,arc*.539+grain*.061).gr;
  float sideFroth=texture2D(salt,arc+foamField*.177).r;
  float fins=texture2D(salt,arc*2.11+vec2(.01,t*.191)).r;
  float wash=smoothstep(.71,.951,tex.y+.147*(foamField.g-.48));
  vec3 frothTint=mix(vec3(.032,.163,.174),vec3(1.05,1.17,1.18),smoothstep(.206,.739,sideFroth*.42+fins*.26+foamField.r*.4));
  col=mix(col,frothTint,wash*.923);
  float a=alpha*edge*clamp(.963-.128*lip+fr*.179+foam*.411,0.,1.)*(1.-smoothstep(.861,1.016,tex.y-.097*(sideFroth+fins-1.)));
  if(a<.006)discard;
  gl_FragColor=vec4(col,a);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`})
 m.forceSinglePass=true
 return m
}
function froth(){
 let w=256
 return paint(w,w,(g,n,h)=>{
  let u=g.createImageData(n,h),d=u.data
  for(let i=0;i<n*h;i++){
   let x=i%n/n,y=(i/n|0)/h
   for(let j=0;j<2;j++){
    let f=0
    for(let k=0;k<6;k++){
     let r=4<<k
     f+=(noise((x+.38*j)*r,(y+.51*j)*r,r)-.5)*Math.pow(.581,k)
    }
    d[i*4+j]=125+185*f
   }
   d[i*4+3]=255
  }g.putImageData(u,0,0)
 },true)
}
function crest(root,k){
 let v=group(root),fabric=glaze(froth()),M=363,N=88
 let sheet=mesh(v,grid(M,N,()=>V()),fabric,0,0,0,false)
 sheet.renderOrder=1;sheet.frustumCulled=false
 let P=sheet.geometry.attributes.position
 return (t,a)=>{
  let s=0
  fabric.uniforms.alpha.value=a
  for(let j=0;j<=N;j++){
   let u=1-(1-j/N)**1.235
   for(let i=0;i<=M;i++){
    let z=-22+37*i/M
    let pt=slope(z,t,u)
    const v=fade(.38,1,u)
    pt.x+=v*(.071*sin(2.94*z+11*u+t*3.74)+.043*sin(6.43*z+17*u-t*2.83))
    pt.y+=v*(.109*sin(2.94*z+3.71*t+u*5)+.047*sin(5.78*z-t*3.87+u*9.2)+.029*sin(11.45*z+t*6.48))
    P.setXYZ(s++,pt.x,pt.y,pt.z)
   }
  }
  P.needsUpdate=true;sheet.geometry.computeVertexNormals()
 }
}
// Ballistic foam flecks at the curling edge. Seeds follow the same lip as the hull.
function comb(parent){
 const n=4800,ri=seeded(901)
 const icing=mat(0xe4f5f2,.81,0,{transparent:true,opacity:.813,depthWrite:false,emissive:0x325759,emissiveIntensity:.31})
 const grains=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),icing,n)
 grains.frustumCulled=false;grains.renderOrder=2
 parent.add(grains)
 let m=new T.Object3D(),r=Array.from({length:n},()=>[ri(.13,.96),ri(-13.7,7.8),ri(.002,.035),ri(0,1),ri(.731,1.77),ri(-1,1)])
 return (t,a)=>{
  const P=grains.instanceMatrix
  for(let i=0;i<n;i++){
   let [u,z,d,off,s,k]=r[i]
   let f=(off+t*s)%1,l=1-.097*u
   let c=slope(z,t-.29*f,l)
   c.x+=-.541*f+.252*k+.057*sin(z*53+t)
   c.y+=.21*k+.773*f*u+.392*sin(pi*f)*u-1.026*f*f
   c.z+=.124*k*f
   m.position.copy(c)
   let w=d*(1.-f*.919)*fade(0,.084,f)*a
   m.scale.set(w*.91,w*.88,w*1.12)
   m.rotation.set(u+t,f,z)
   m.updateMatrix();grains.setMatrixAt(i,m.matrix)
  }
  icing.opacity=.54*a;P.needsUpdate=true
 }
}
function spray(p,k){
 let count=1688,r=seeded(70091)
 let bubbles=new T.InstancedMesh(new T.SphereGeometry(1,6,5),mat(0x9fe0df,.127,.21,{transparent:true,opacity:.61,depthWrite:false,envMapIntensity:2.41}),count)
 let shells=new T.InstancedMesh(new T.OctahedronGeometry(1,1),k.shell,67)
 for(let m of [bubbles,shells]){p.add(m);m.layers.set(2);m.frustumCulled=false;m.renderOrder=3}
 let data=Array.from({length:count},(_,i)=>[r(0,1),r(-14.34,6.51),r(.00125,.0156),r(.24,.91),r(.53,1.16),r(.92,3.126),r(.1,2.4)])
 let o=new T.Object3D()
 return (t,a)=>{
  bubbles.material.opacity=a*.859
  for(let i=0;i<count;i++){
   let [offset,z,size,speed,rate,jump,phase]=data[i]
   let f=(t*speed+offset)%1
   let point=slope(z,t-f*rate*.619,1)
   o.position.copy(point)
   o.position.x+=(-2.797+.16*jump)*f+.71*f*f
   o.position.y+=4*jump*f*(1-f)-2.91*f*f
   o.position.z+=f*sin(phase*t)*1.023
   o.rotation.set(2.23*phase+f,.914*t+phase,-.989*f+phase)
   let r=size*Math.sqrt(sin(pi*f))*a*.819
   o.scale.set(r,r*(1.58+.91*f),r);o.updateMatrix()
   bubbles.setMatrixAt(i,o.matrix)
   if(i<67){
    o.position.y+=1.11*sin(t*5+phase)
    o.position.z+=.45
    o.scale.set(1.72*r,2.334*r,.73*r);o.updateMatrix()
    shells.setMatrixAt(i,o.matrix)
   }
  }
  bubbles.instanceMatrix.needsUpdate=shells.instanceMatrix.needsUpdate=true
 }
}
function trawler(boat,k,matte){
 // An exposed oak gunwale, outriggers, split ribs behind the lifelines and a brass compass on the mainsail.
 let deck=group(boat)
 let warm=mat(0xff9842,.31,.2,{emissive:0xffa731,emissiveIntensity:2.156})
 let g=Array.from({length:65},(_,i)=>{let a=tau*i/64
 return V(3.43*sin(a),.75+.31*sin(a)**4,1.173*cos(a))})
 for(let [m,r,y,w] of [[k.iron,.065,-.145,1.036],[k.copper,.044,-.174,1.039],[k.milk,.042,.022,1.053],[k.brass,.064,.11,1.068],[k.gold,.019,.118,1.083],[k.iron,.025,.461,.984]])thread(deck,m,g.map(pt=>V(pt.x*w,pt.y+y,pt.z*w)),r,6)
 for(let i=0;i<32;i++){
  let a=g[i*2].clone().multiply(V(.991,1,.998)),end=a.clone().add(V(0,.485,0))
  rod(deck,k.gold,a,end,.024)
  if(i%3===0)oval(deck,k.copper,...end,.054,.054,.054)
 }
 for(let sign of [-1,1]){
  let x=-1.173,z=.669*sign
  for(let j=0;j<=3;j++)box(deck,k.copper,-1.69+.367*j,1.49,z,.029,.511,.047)
  for(let y of [1.32,1.79,1.927])box(deck,k.brass,x,y,z,1.229,.036,.078)
  for(let j=0;j<2;j++)box(deck,k.warm||warm,-1.513+.703*j,1.533,z,.203,.229,.046)
  for(let j=0;j<6;j++)box(deck,k.green,x,1.189-j*.066,z,1.169,.047,.046)
  rod(deck,k.iron,V(-2.127,1.031,.277*sign),V(-2.262,2.91,.355*sign),.057)
  oval(deck,sign>0?warm:k.green,-2.262,2.91,.355*sign,.102,.127,.118)
  let a=V(-2.897,1.257,sign*.67),b=V(-.02,5.627,.037*sign)
  let run=[a,V(-2.172,1.714,sign*.734),V(-1.217,3.012,.394*sign),b]
  thread(deck,k.rope,run,.028,5)
  for(let j=0;j<5;j++){
   let c=new T.CatmullRomCurve3(run).getPoint(.17+.134*j)
   oval(deck,j%3===1?k.red:k.gold,...c,.074,.098,.077)
  }
  for(let i=0;i<3;i++){
   let b=V(2.722+i*.151,.431,.55*sign)
   rod(deck,k.amber,b,b.clone().add(V(.016,.192,0)),.033,.036)
  }
 }
 drum(deck,k.green,-1.354,2.218,.085,.202,.403)
 drum(deck,k.copper,-1.354,2.402,.085,.258,.108)
 drum(deck,k.iron,-1.354,2.464,.085,.215,.014)
 let uv=(u,v)=>V(.087+u*v*3.1,.94+v*4.43-(1-v)*.039*u,.57*sin(u*pi)*v+.06+.12*v)
 for(let i=0;i<=6;i++){
  let a=i/6,points=Array.from({length:22},(_,j)=>uv(a,j/21))
  thread(deck,i===0||i===6?k.brass:k.label,points,i===0||i===6?.026:.012,5)
 }
 for(let v of [.218,.527,.902,.93,.966,1]){
  let points=Array.from({length:29},(_,j)=>uv(j/28,v))
  thread(deck,v>.91?k.red:k.tan,points,v>.91?.026:.011,6)
 }
 // Both surfaces follow the camber of the sail to avoid floating emblems.
 for(let s of [-1,1]){
  let emblem=(a,r)=>uv(.455+.205*r*cos(a),.723+.114*r*sin(a)).add(V(0,0,.033*s))
  for(let r of [.88,1])thread(deck,k.red,Array.from({length:49},(_,j)=>emblem(tau*j/48,r)),.024,6)
  for(let j=0;j<8;j++){
    let a=tau*j/8
    rod(deck,k.deep,emblem(a,.24),emblem(a,j%2?.631:.936),.056,.009,7)
  }
  oval(deck,k.amber,...emblem(0,0),.128,.128,.045)
 }
 bake(deck)
}
function sloop(root,k){
 let sail=k.label.clone(),red=k.rope.clone()
 sail.side=red.side=T.DoubleSide;sail.color.set(0xffe3af);red.color.set(0xbd3819)
 let boat=felucca(root,{hull:k.red,pitch:k.deep,oak:k.brass,canvas:sail,clay:red,foam:k.chalk},false)
 trawler(boat,k,sail)
 let o=group(boat)
 for(let i=0;i<8;i++){
  let h=(i-3.5)*.583
  for(let s of [-1,1]){
   let z=s*1.241*Math.sqrt(.967-(h/3.6)**2)
   oval(o,k.cobalt,h,.36,z*.86,.123,.36,.176)
   rod(o,k.copper,V(h,.77,z*.874),V(h,1.076,z*.861),.023)
   tor(o,k.shell,h,.437,z*.891,.142,.032,17,6)
  }
 }
 for(let s of [-1,1]){
  rod(o,k.brass,V(-3.17,.77,0),V(3.2,5.46,.133*s),.024)
  rod(o,k.brass,V(s*2.46,.77,.55),V(0,6.33,0),.02)
  rod(o,k.copper,V(.25,2.99,0),V(.63,1.38,s*.81),.04)
  let ring=tor(o,k.shell,.81,1.131,.817*s,.381,.097,24,7)
  tor(o,k.red,.81,1.13,.804*s,.384,.063,21,6)
 }
 for(let i=0;i<4;i++)drum(o,k.iron,1.299+.474*i,.837,0,.187,.589,16)
 box(o,k.milk,-1.132,1.311,.018,1.173,1.316,1.231)
 box(o,k.green,-1.132,1.947,.018,1.34,.19,1.38)
 for(let j=0;j<3;j++)for(let s of [-1,1])box(o,k.deep,-1.132+.359*(j-1),1.517,.641*s,.29,.315,.079)
 bake(o);boat.scale.setScalar(.416)
 boat.traverse(o=>{if(o.isMesh)o.layers.set(2)})
 return t=>{
  let u=fade(25.14,31.599,t),z=mix(-8.387,4.958,u)
  let pt=slope(z,t,.961)
  let h=fade(27.45,30.48,t)
  pt.x+=.026+.131*h
  pt.y-=.318-.121*sin(h*pi)
  boat.position.copy(pt)
  boat.rotation.set(.197*sin(t*2.17),-1.37+.372*cos(.979*t),-.192*sin(2.613*t)+.797*fade(28.27,30.714,t))
 }
}
export function breakers(world,k){
 let root=group(world)
 let fizz=comb(root),foam=spray(root,k),fill=crest(root,k),skiff=sloop(root,k)
 return (t)=>{
  let a=fade(23.982,25.623,t)*fade(33.945,31.763,t)
  root.visible=a>0
  if(!root.visible)return
  foam(t,a);fill(t,a);fizz(t,a);skiff(t)
 }
}

