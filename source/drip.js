import {T,V,mat,mesh,group,pi,tau,sin,cos,sat,mix,clamp,fade,bump,seeded} from './foundry.js'
import {ledges,turn,rail,contactPoint,eyeCentre,lidPoint,release} from './passage.js'
// Lens-sized drops sit on wet leather, then pull free when the ocean crosses overhead.
// A surface normal gives each bead its bright, narrow sun line and a darker meniscus.
function brine(){
 let lens=new T.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:`
  varying vec3 normV,vPos,normW;
  void main(){
   vec3 scl=vec3(dot(instanceMatrix[0].xyz,instanceMatrix[0].xyz),dot(instanceMatrix[1].xyz,instanceMatrix[1].xyz),dot(instanceMatrix[2].xyz,instanceMatrix[2].xyz));
   vec4 wPosition=modelMatrix*instanceMatrix*vec4(position,1.);
   normW=normalize(mat3(modelMatrix)*mat3(instanceMatrix)*(normal/max(scl,vec3(1e-10))));
   normV=mat3(viewMatrix)*normW;vPos=cameraPosition-wPosition.xyz;
   gl_Position=projectionMatrix*viewMatrix*wPosition;
  }`,fragmentShader:`
   varying vec3 normV,vPos,normW;
   void main(){
    vec3 n=normalize(normW),v=normalize(vPos);
    float fresnel=pow(1.-clamp(dot(n,v),0.,1.),2.67);
    vec3 R=reflect(-v,n);
    float sparkle=pow(clamp(dot(R,normalize(vec3(.672,.56,.47))),0.,1.),69.);
    float h=pow(max(0.,dot(normalize(normV),normalize(vec3(-.25,.62,.86)))),26.);
    float soft=smoothstep(.04,.77,R.y);
    vec3 water=mix(vec3(.008,.027,.039),vec3(.39,.75,.774),fresnel);
    water+=soft*vec3(.22,.38,.43)+vec3(1.,.86,.691)*(sparkle*1.78+h*.94);
    float a=clamp(.24+fresnel*.63+.32*soft+h+sparkle,.0,.978);
    gl_FragColor=vec4(water,a);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`})
 return lens
}
const liquid=brine(),unit=new T.SphereGeometry(1,13,9)
function droplets(p,n,priority=4){
 let inst=new T.InstancedMesh(unit,liquid,n)
 inst.frustumCulled=false;inst.renderOrder=priority;inst.instanceMatrix.setUsage(T.DynamicDrawUsage)
 inst.layers.set(2);p.add(inst)
 const proxy=new T.Object3D()
 let idx=0
 return {
  put:(x,y,z,w,h,d,angle=0)=>{
   if(w<.00008||idx===n)return
   proxy.position.set(x,y,z);proxy.scale.set(w,h,d);proxy.rotation.z=angle
   proxy.updateMatrix()
   inst.setMatrixAt(idx++,proxy.matrix)
  },
  close:()=>{inst.visible=!!idx;inst.count=idx;idx=0;inst.instanceMatrix.needsUpdate=true}
 }
}
export function saltyLeather(pad,sign){
 let drops=droplets(pad,18,8),random=seeded(sign<0?847:199)
 const beads=Array.from({length:18},(_,j)=>[random(-.027,.027),random(-.023,.014),random(.00052,.00164)*(j===2?1.64:1),random(.043,.245),random(0,6.28)])
 return (t,tide,load)=>{
  let w=fade(23.85,27.523,t)*fade(55,46,t)
  for(let i=0;i<beads.length;i++){
    let [x,y,r,s,phi]=beads[i],small=i<4?.81:.23
    let visible=(small+w)*(1-.291*load)
    r*=visible
    let level=y-.00261*sin(phi+s*t)+.0108*tide-.006*(1-load)
    let top=.0091+.00065*cos(phi)
    if(level>.0065)top=.0155
    drops.put(x+.00152*sin(phi+t*s),level,top,r,r*1.19,r*.907,.23*sin(phi))
  }
  drops.close()
 }
}
export function spindrift(world){
 const drops=droplets(world,214)
 let rnd=seeded(2817)
 let fall=Array.from({length:80},(_,i)=>[rnd(.48,2.38),rnd(-.78,.922),rnd(-.38,.38),rnd(.514,1.121),rnd(.0024,.0112),rnd(.134,.63)])
 let hit=Array.from({length:21},(_,i)=>[rnd(-.221,.365),rnd(.084,1.19),rnd(.112,.792),rnd(.0011,.0058),rnd(-.074,.095)])
 return (q,p)=>{
  const t=q.t
  if(t<4.1)for(let [start,u,x,y,size,z] of fall){
    let a=t-start
    if(a<=-.231||a>.848)continue
    let base=lidPoint(Math.min(t,start),u),age=Math.max(0,a)
    let r=size*fade(-.231,-.015,a)*fade(.855,.663,a)
    drops.put(base.x+x*age,base.y-.097-.063*age-4.9*age*age,base.z-.118+z*age,r,r*(1.151+.23*y+1.21*age),r,age*x)
  }
  // Release a short ballistic arc at every wet catch, with the point in the giant's own coordinates.
  let start=q.log.length-1
  for(let j=start;j>=0;j--){
   let e=q.log[j],age=q.age-e.t
   if(age>.51)break
   if(e.type!=='grip'&&e.type!=='land'&&e.type!=='rope')continue
   let id=e.type==='land'?e.at:e.at+1,wet=e.world<9||e.world>23.1&&e.world<43.02
   if(!wet||id>=release||e.at===17||e.at===19)continue
   let side=e.info||1,base=contactPoint(id,e.world,side,q.other)
   for(let i=0;i<(e.type==='land'?21:12);i++){
    let [dx,dy,dz,r,off]=hit[i],a=age-.0073*(i%4)
    if(a<0)continue
    r*=fade(.448,.24,a)*fade(.0,.029,a)
    let grav=1-2*turn(e.world)
    drops.put(base.x+off+dx*a*side,base.y+.003+dy*a-4.905*a*a*grav,base.z+.031+dz*a,r*.847,r*(1.054+.85*a),r,-.571*dx)
   }
  }
  drops.close()
 }
}

