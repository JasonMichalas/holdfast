import {T,mat,V,seeded,mix,sat,clamp,sin,cos,pi,tau,fade} from './foundry.js'
import {calcite,fault,iron,fleck} from './exposure.js'
export const fingerL={value:V(0,-100,0)},fingerR={value:V(0,-100,0)}
// Source tiles are toroidal. Albedo is sRGB. Heights, normals and packed AO/roughness are linear.
function tile(bytes,n,rgb){
 let t=new T.DataTexture(bytes,n,n,T.RGBAFormat,T.UnsignedByteType)
 t.wrapS=t.wrapT=T.RepeatWrapping;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.anisotropy=8
 if(rgb)t.colorSpace=T.SRGBColorSpace;t.needsUpdate=true;return t
}
const source=new Map()
function field(type){
 if(source.has(type))return source.get(type)
 let cr=type==='fired',weave=type==='cloth',metal=type==='brass',shell=type==='shell',skin=type==='skin',n=cr?1024:512,nn=n*n
 let h=new Float32Array(nn),a=new Uint8Array(nn*4),d=new Uint8Array(nn*4),norm=new Uint8Array(nn*4),rnd=seeded(91629+type.length)
 let layers=[]
 for(let cells=4;cells<=n/2;cells*=2){
  let arr=new Float32Array(nn),p=Float32Array.from({length:cells*cells},()=>rnd(-1,1))
  let m=cells-1
  for(let y=0;y<n;y++){
   let v=y*cells/n,iy=v|0,fy=v-iy,b0=iy*cells,b1=((iy+1)&m)*cells;fy*=fy*(3-2*fy)
   for(let x=0;x<n;x++){
    let u=x*cells/n,ix=u|0,fx=u-ix,x1=(ix+1)&m;fx*=fx*(3-2*fx)
    arr[y*n+x]=mix(mix(p[b0+ix],p[b0+x1],fx),mix(p[b1+ix],p[b1+x1],fx),fy)
   }
  }
  layers.push(arr)
 }
 let cells=Float32Array.from({length:512},()=>rnd(.07,.93))
 for(let i=0;i<nn;i++){
  const u=(i%n)/n,v=(i/n|0)/n,l=layers[0][i],m=layers[1][i],o=layers[2][i],b=layers[3][i],p=layers[4][i],q=layers[5][i],small=layers[6][i],g=rnd(-1,1)
  let cloud=l*.46+m*.27+o*.15+b*.07+p*.04+q*.02,grain=.4*q+.42*small+.32*g
  let value,high,rough,ao
  if(cr){
   let X=u*16+.61*cloud+.024*q+.011*small,Y=v*16+.44*m+.23*o+.08*b+.025*p+.015*q,first=4,next=4
   for(let r=-1;r<=1;r++)for(let s=-1;s<=1;s++){
    let I=Math.floor(X)+s,J=Math.floor(Y)+r,idx=2*((I&15)+(J&15)*16)
    let dx=I+cells[idx]-X,dy=J+cells[idx+1]-Y,sq=dx*dx+dy*dy
    if(sq<first){next=first;first=sq}else if(sq<next)next=sq
   }
   let dis=Math.sqrt(next)-Math.sqrt(first),cut=(1-fade(.003,.038,dis))*(.21+.79*fade(-.38,.22,m-.3*b)),tide=fade(.38,.75,cloud+.21*grain)
   value=219+21*cloud+8*b+10*grain-84*cut-35*tide
   high=.8*cloud+.19*b+.09*p+.09*grain-cut*.67+.2*tide
   ao=250-cut*81-tide*15
   rough=108+40*cloud+27*b+67*cut+58*tide+21*g
  }else if(skin){
   let pore=fade(.525,.874,.58*p+.45*q+.51*small+.32*g)
   value=235+9*cloud+9*o+6*grain-13*pore
   high=.106*cloud+.026*p+.049*grain-.107*pore;rough=181+17*grain+23*cloud;ao=252-21*pore
  }else if(weave){
   let warp=cos(tau*128*u+.9*cloud)*sin(tau*96*v+.6*o),pile=warp*.42+grain*.58
   value=222+12*cloud+(weave?32:17)*pile+7*g
   high=.22*cloud+(weave?.21:.07)*pile+.07*g;rough=207+31*pile;ao=250+18*pile
  }else if(metal){
   let lathe=cos(158*tau*v+.63*l)*q,oxide=fade(.22,.6,cloud+.26*grain)
   value=225+22*cloud+15*grain+9*lathe-63*oxide
   high=.28*cloud+.03*lathe+.064*grain-.23*oxide
   ao=251-32*oxide;rough=123+42*cloud+55*oxide+38*grain+29*lathe
  }else{
   let pore=fade(.45,.86,grain+.2*p),fan=shell?Math.cos(29*tau*u+o*1.3+b*.28):0
   value=219+25*cloud+17*grain+21*fan-83*pore
   high=.48*cloud+.16*p+.22*grain+.51*fan-.41*pore
   ao=249-75*pore+8*fan;rough=201+32*q+38*g-19*fan
  }
  h[i]=high;let j=i*4
  a[j]=a[j+1]=a[j+2]=clamp(value,0,255);a[j+3]=255
  d[j]=clamp(ao,0,255);d[j+1]=clamp(rough,8,255);d[j+2]=255;d[j+3]=255
 }
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  let i=y*n+x,j=i*4,dx=h[y*n+((x-1)&(n-1))]-h[y*n+((x+1)&(n-1))],dy=h[((y-1)&(n-1))*n+x]-h[((y+1)&(n-1))*n+x]
  let a=127.2/Math.hypot(dx,dy,1)
  norm[j]=128+dx*a;norm[j+1]=128+dy*a;norm[j+2]=128+a;norm[j+3]=255
 }
 let t={map:tile(a,n,true),normalMap:tile(norm,n),roughnessMap:tile(d,n)};source.set(type,t);return t
}
export const lightTime={value:0},wetLine={value:-20}
export function finish(type,col,rough=.85,metal=.01,scale=.65,repeats=1,rim=.037,thin=0){
 let f=field(type),props={}
 for(let k in f){let v=f[k];if(repeats!==1){v=v.clone();v.repeat.set(...(typeof repeats==='number'?[repeats,repeats]:repeats));v.needsUpdate=true}props[k]=v}
 props.normalScale=new T.Vector2(scale,scale);props.aoMap=props.roughnessMap;props.aoMapIntensity=.73
 let material=mat(col,rough,metal,props)
 const sea=type==='fired'||type==='shell'||type==='shoe'
 material.customProgramCacheKey=()=>['f',rim,thin,sea,type].join('/')
 material.onBeforeCompile=s=>{
  s.uniforms.solarTime=lightTime;s.uniforms.tideY=wetLine
  s.vertexShader='varying vec3 saltWorld;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nsaltWorld=(modelMatrix*vec4(transformed,1.)).xyz;')
  s.fragmentShader='varying vec3 saltWorld; uniform float solarTime,tideY;\n'+s.fragmentShader
  const marine=type==='fired'||type==='brass'||type==='shell'||type==='leather'||type==='cloth'
  if(marine){
   const chip=type==='brass',fired=type==='fired',clothing=type==='cloth',leather=type==='leather'
   s.uniforms.silt={value:chip||leather?iron:calcite}
   s.uniforms.erosion={value:chip||leather?fleck:fault}
   s.fragmentShader='uniform sampler2D silt,erosion;\n'+s.fragmentShader
   s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
    vec2 weatherUV=vMapUv*${clothing?'vec2(.356,.417)':fired?'vec2(.62,.55)':chip?'vec2(.625,1.458)':'vec2(.73,.84)'};
    vec3 film=texture2D(silt,weatherUV+.216).rgb;
    float g=dot(film,vec3(.243,.672,.085));
    float luster=smoothstep(.011,.248,g);
    vec3 relief=texture2D(erosion,weatherUV+.216).rgb*2.-1.;
    float corrosion=1.-luster;
    ${fired?`
     float vein=texture2D(silt,weatherUV*2.7+.178).g;
     float joint=1.-smoothstep(.0,.125,min(min(vMapUv.x,vMapUv.y),min(abs(fract(vMapUv.x+.5)-.5),abs(fract(vMapUv.y+.5)-.5)))+.97*vein);
     float stain=smoothstep(.19,.62,corrosion*.579+joint*.39+abs(relief.x)*.328-vein*.18);
     diffuseColor.rgb*=mix(vec3(1.05,1.034,.993), vec3(.408,.552,.518),stain);
     diffuseColor.rgb+=film*.139*stain;
    `:chip?`
     float stain=.57*corrosion+.32*abs(relief.x)+.077;
     float verdigris=smoothstep(.591,.868,stain+.306*(film.g-film.r));
     diffuseColor.rgb=mix(diffuseColor.rgb*(1.025-.58*stain)+.176*film,vec3(.061,.155,.132),.64*verdigris);
    `:clothing?`
     float stain=.71*corrosion+.21*abs(relief.x);
     diffuseColor.rgb*=1.025-.39*stain;
    `:leather?`
     float stain=.73*corrosion+.19*abs(relief.x);
     diffuseColor.rgb=diffuseColor.rgb*(1.2-.46*stain)+.031*pow(film,vec3(.813));
    `:`float stain=corrosion; diffuseColor.rgb*=.71+g*.67;`}
   `).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
   vec3 tangent=normalize(dFdx(-vViewPosition)+vec3(1.e-7));
   vec3 bitan=normalize(cross(normal,tangent)+vec3(1.e-7));
   vec3 wear=relief.x*tangent-relief.y*bitan;
   normal=normalize(normal+wear*(.043+${fired?'.276':chip?'.314':leather?'.19':clothing?'.082':'.28'}*stain));
   `).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
   roughnessFactor=clamp(roughnessFactor*${clothing?'1.01':'.885'}+stain*${clothing?'.13':'.413'},.17,.927);
   `)
  }
  if(type==='brass'||type==='leather'){
   s.uniforms.grabL=fingerL;s.uniforms.grabR=fingerR
   s.fragmentShader='uniform vec3 grabL,grabR;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
   float gap=min(distance(saltWorld,grabL),distance(saltWorld,grabR));
   outgoingLight*=.344+.656*smoothstep(.03,.092,gap);
   #include <opaque_fragment>`)
  }
  if(sea)s.fragmentShader=s.fragmentShader.replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
  float soaked=1.-smoothstep(-.4,.74,saltWorld.y-tideY+.14*sin(16.*saltWorld.x+3.*saltWorld.z));
  roughnessFactor=mix(roughnessFactor,.115,soaked*.89);
  diffuseColor.rgb*=1.-.19*soaked;`)
  s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
  float fr=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
  vec3 worldN=inverseTransformDirection(normal,viewMatrix);
  outgoingLight+=${rim.toFixed(5)}*fr*vec3(.62,.85,1.)*(.46+.54*worldN.y);
  ${thin?'outgoingLight+=vec3(1.,.34,.12)*'+thin.toFixed(4)+'*fr*max(.0,dot(-worldN,normalize(vec3(.8,.33,.32))));':''}
  ${sea?`vec2 st=saltWorld.xz*4.6+saltWorld.y*.87;
  float ca=sin(st.x+solarTime*2.+sin(st.y*2.+solarTime))+.61*sin(st.y-solarTime*1.24+sin(st.x*1.4+solarTime*.83));
  float under=smoothstep(.04,.44,tideY-saltWorld.y)*(1.-smoothstep(.41,5.,tideY-saltWorld.y));
  outgoingLight+=vec3(.44,.9,.81)*under*pow(1.-min(1.,abs(ca)),6.)*.92;`:''}
  #include <opaque_fragment>`)
 }
 return material
}
export function kiln(){
 return {shell:finish('shell',0xc49b76,.96,.04,.74),chalk:finish('leather',0xffebc8,1,.04,.72),
 glaze:finish('fired',0xafbdb0,.72,.035,.56),milk:finish('fired',0xc7bdac,.88,.08,.51),
 cobalt:finish('fired',0x11426b,.72,.17,.73),deep:finish('fired',0x082339,.9,.28,.67),green:finish('fired',0x386058,.8,.24,.89),
 copper:finish('brass',0x965239,.84,.83,.5),gold:finish('brass',0xd0a367,.73,.77,.48),
 brass:finish('brass',0x8d4a2d,.87,.8,.68),verdigris:finish('brass',0x4c9583,.97,.56,.47),iron:finish('brass',0x253544,.92,.72,.52),
 chalkLine:mat(0xe5e6da,.46),dark:mat(0x080f1c,.76),rope:finish('cloth',0xb45930,1,.01,.9),red:finish('fired',0x933727,.91,.15,.68)}
}
