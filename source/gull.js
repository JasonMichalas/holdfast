import {T,V,mat,mesh,group,box,oval,drum,rod,thread,paint,bake,clamp,sat,mix,pi,tau,cos,sin,fade,noise,seeded} from './foundry.js'
import {grid,tor,coin,spun} from './forms.js'
import {finish} from './kiln.js'
// The flock shares geometry. Distinct elbow, wrist and primary fan hinges give the outside primaries real follow-through.
function feather(root,m,x,y,z,w,l,skew,tip=0){
 let g=grid(4,7,(u,v)=>{
  let w0=(.12+.89*Math.pow(sin(pi*v),.58))*w
  return V(x+(u-.5)*w0+skew*v,y+.019*sin(v*pi)-.012*Math.abs(u-.5)+.003*cos(u*tau),z+l*v)
 },true)
 let o=mesh(root,g,m)
 return o
}
function tern(k){
 const g=group(),wing=finish('skin',0xfff9e1,.76,0,.137,1,.047,.55)
 wing.side=T.DoubleSide
 let bone=mat(0xe4ddca,.79,.02,{side:T.DoubleSide}),tip=mat(0x26373e,.82,.02,{side:T.DoubleSide}),saddle=mat(0xb9c7ce,.75,.03,{side:T.DoubleSide})
 let bill=mat(0xff9439,.63)
 let body=group(g)
 oval(body,bone,0,0,-.021,.067,.067,.201)
 oval(body,saddle,0,.027,.014,.072,.036,.142)
 oval(body,bone,0,.04,-.195,.049,.048,.077)
 oval(body,bone,0,.068,-.236,.051,.05,.058)
 rod(body,bill,V(0,.062,-.275),V(0,.054,-.346),.017,.0031,10)
 rod(body,bill,V(0,.05,-.275),V(0,.052,-.334),.011,.0021,8)
 for(let s of [-1,1]){
  oval(body,k.dark,.041*s,.076,-.26,.009,.009,.01)
  oval(body,bone,.046*s,.081,-.265,.0024,.0024,.0025)
  rod(body,bill,V(.025*s,-.029,.066),V(.034*s,-.032,.175),.0035,.003,6)
 }
 for(let i=0;i<9;i++)feather(body,i===4?wing:bone,(i-4)*.009,-.007+i*.00048,.094,.035,.178+.009*Math.abs(4-i),(i-4)*.011)
 bake(body)
 for(let s of [-1,1]){
  let shoulder=group(g,s*.032,.021,-.078);shoulder.scale.x=s
  let elbow=group(shoulder,.189,.009,.031),wrist=group(elbow,.184,0,-.064)
  let root=oval(shoulder,saddle,.098,.007,.066,.132,.029,.094)
  for(let i=0;i<8;i++){
   feather(shoulder,i%3?wing:bone,i*.026,.008-.001*i,.035,.057,.168-.006*i,.018+i*.0021)
   feather(elbow,i%3?wing:bone,i*.023,-.001+i*.001,-i*.006,.048,.134-.003*i,.037)
  }
  rod(elbow,saddle,V(-.014,.01,.006),V(.186,.012,-.066),.025,.014,9)
  for(let i=0;i<9;i++){
   let f=i/8
   feather(wrist,i<3?tip:i%2?bone:wing,0,.009-.002*i,.008+.005*i,.064,.043+.105*f,.239-.151*f)
  }
  rod(wrist,tip,V(-.005,.014,0),V(.212,.023,.039),.013,.0029,8)
  for(let o of [shoulder,elbow,wrist])bake(o)
 }
 return g
}
function flight(g,phase){
 let r=0
 for(let shoulder of g.children.slice(1)){
  let elbow=shoulder.children[0],wrist=elbow.children[0]
  shoulder.rotation.z=(r++===0?-1:1)*(.175+.606*sin(phase))
  elbow.rotation.z=-.109-.43*sin(phase-.73)
  wrist.rotation.z=-.028+.39*sin(phase-1.42)
  wrist.rotation.y=-.192-.306*cos(phase)
 }
}
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
// One instance buffer per joint. Wings keep independent flexion in every member of the flock.
function assembleFlock(model,world){
 let pivots=[],birds=[],xflip=new T.Matrix4().makeScale(-1,1,1),matrix=new T.Matrix4()
 const ivory=finish('skin',0xffffff,.84,0,.088,1,.041,.51)
 ivory.vertexColors=true;ivory.side=T.DoubleSide
 model.updateMatrixWorld(true)
 model.traverse(o=>{
  if(!o.isGroup)return
  let pieces=[],left=o.matrixWorld.determinant()<0
  for(let m of o.children)if(m.isMesh){
   let g=m.geometry.clone(),n=g.attributes.position.count
   let colors=new Float32Array(3*n),ink=m.material.color
   for(let j=0;j<n;j++)ink.toArray(colors,3*j)
   g.setAttribute('color',new T.BufferAttribute(colors,3))
   if(left){
    g.scale(-1,1,1)
    for(let attr of Object.values(g.attributes)){
     let stride=attr.itemSize,a=attr.array
     for(let j=0;j<n;j+=3)for(let k=j*stride;k<(j+1)*stride;k++){
      let tmp=a[k];a[k]=a[k+stride];a[k+stride]=tmp
     }
    }
   }
   pieces.push(g)
  }
  if(!pieces.length)return
  let inst=new T.InstancedMesh(mergeGeometries(pieces,false),ivory,23)
  inst.castShadow=true;inst.receiveShadow=true;inst.frustumCulled=false
  inst.instanceMatrix.setUsage(T.DynamicDrawUsage);inst.layers.set(2);world.add(inst)
  pivots.push({inst,left})
  for(let p of pieces)p.dispose()
 })
 let frustum=new T.Frustum(),sphere=new T.Sphere()
 function register(){
  let g=model.clone(),bones=[]
  g.traverse(o=>{if(o.isGroup&&o.children.some(m=>m.isMesh))bones.push(o)})
  birds.push({g,bones})
  return g
 }
 function stamp(c){
  c.updateMatrixWorld(true)
  frustum.setFromProjectionMatrix(matrix.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse))
  let count=0
  for(let {g,bones} of birds){
   if(!g.visible)continue
   sphere.center.copy(g.position);sphere.radius=.789*g.scale.x
   if(!frustum.intersectsSphere(sphere)&&g.position.distanceToSquared(c.position)>18)continue
   g.updateMatrixWorld(true)
   for(let i=0;i<pivots.length;i++){
    let {inst,left}=pivots[i],m=bones[i].matrixWorld
    inst.setMatrixAt(count,left?matrix.multiplyMatrices(m,xflip):m)
   }
   count++
  }
  for(let {inst} of pivots){
   inst.visible=count>0;inst.count=count
   if(count)inst.instanceMatrix.needsUpdate=true
  }
 }
 return {register,stamp}
}
export function birds(world,k){
 let model=tern(k),actors=[],bank=assembleFlock(model,world),rn=seeded(2003)
 for(let i=0;i<16;i++){
  let g=bank.register(),a=i*2.39
  let start=1.09+i*.122+rn(0,.096),phi=rn(-3,3),go=rn(4.25,5.86),b=rn(.68,1.08)
  g.traverse(o=>{if(o.isMesh)o.layers.set(2)})
  g.scale.setScalar(i<2?.83:b*.82)
  const path=t=>{
   let x=Math.max(0,t-start),u=1-Math.exp(-x*x*2.39)
   let off=i%2?1:-1
   let dx=off*(.185+.034*i+u*(1.71+Math.abs(phi)))-1.927*Math.max(x-.871,0)**1.38
   let y=14.515+.311*sin(a)+(.67+.76*sin(a))*u+sin(phi+x*1.9)*.26-(.786+.47*sin(a))*x-.825*x*x
   return V(1.86+dx,y,-4.47+x*go-.946*Math.max(x-1.245,0)**2)
  }
  actors.push((t,age)=>{
   g.visible=age>start&&age<start+4.4
   if(!g.visible)return
   g.position.copy(path(age));let dir=path(age-.018)
   g.lookAt(dir);g.rotateZ(.18*cos(phi+1.53*age));flight(g,age*(12+.31*i)+phi)
  })
 }
 for(let i=0;i<7;i++){
  let g=bank.register(),p=i*2.6
  g.traverse(o=>{if(o.isMesh)o.layers.set(2)})
  g.scale.setScalar(rn(.81,1.6))
  actors.push(t=>{
   let a=t*.22+i*1.67,x=12*cos(a)+6,y=4+sin(.73*t+p)*1.3+i*1.86,z=11*sin(a)-6
   g.position.set(x,y,z);g.lookAt(V(x+sin(a),y-.123*cos(t*.73+p),z-cos(a)));g.rotateZ(-.32)
   g.visible=x>1.1||z>2
   flight(g,t*(11+i*.26)+p)
  })
 }
 return (t,a,c)=>{actors.forEach(fn=>fn(t,a));bank.stamp(c)}
}
export function lookBack(c,p,q){
 let age=q.winAge
 if(age<=1.656)return
 let u=fade(1.656,5.17,age),a=fade(1.656,4.082,age)
 let base=c.position.clone(),point=c.getWorldDirection(V()).multiplyScalar(2.42).add(base)
 let offset=V(-8.28*u,.91*sin(pi*a)-10.53*fade(2.35,5.17,age),12.19*a+5.88*u)
 c.position.add(offset)
 point.lerp(V(-3.083,3.26,-3.29),fade(2.09,5.17,age))
 point.x+=.486*sin(a*pi);point.y+=.301*sin(pi*u)
 c.lookAt(point);c.rotateZ(.04*sin(u*2*pi))
 c.fov+=6.29*fade(2.61,5.18,age)
}

