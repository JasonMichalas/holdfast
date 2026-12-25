import {T,V,mat,mesh,group,box,oval,drum,rod,thread,paint,bake,clamp,sat,mix,pi,tau,cos,sin,fade,noise,seeded} from './foundry.js'
import {grid,tor,coin,spun} from './forms.js'
// Merge small static details in the coordinates of the island, not across the whole harbour.
function collect(g){
 let meshes=[]
 g.updateWorldMatrix(true,true)
 let inv=g.matrixWorld.clone().invert()
 g.traverse(o=>{if(o.isMesh)meshes.push(o)})
 for(let o of meshes){
  if(o.parent===g)continue
  let m=inv.clone().multiply(o.matrixWorld)
  g.add(o);m.decompose(o.position,o.quaternion,o.scale)
 }
 bake(g)
 g.traverse(o=>{o.receiveShadow=o.castShadow=false})
}
export function felucca(parent,k,red=false){
 let p=group(parent),h=red?k.hull:k.pitch
 let body=mesh(p,grid(18,5,(u,v)=>{
  let a=u*tau;return V(3.43*sin(a)*(.65+.4*v),mix(-.58,.72,v)+.31*Math.pow(Math.abs(sin(a)),4),1.109*cos(a)*(.36+.77*v))
 }),h)
 oval(p,k.oak,0,.628,0,3.349,.227,1.008)
 box(p,k.foam,.04,3.22,0,.118,5.74,.116)
 rod(p,k.pitch,V(-.31,.87,0),V(3.18,5.425,.21),.071,.056,6)
 let cloth=mesh(p,grid(9,7,(a,v)=>V(.087+a*v*3.1,.94+v*4.43-(1.-v)*.039*a,.57*sin(a*pi)*v+.06+.12*v),true),k.canvas)
 let j=mesh(p,grid(7,6,(a,v)=>V(-.093-a*(1.-v)*2.617,.96+4.4*v,.43*sin(a*pi)*(1.-v)+.03),true),red?k.canvas:k.clay)
 box(p,k.clay,.48,5.86,0,1.06,.312,.066)
 collect(p)
 return p
}
function quay(parent,k,r,mirrored){
 let g=group(parent)
 for(let j=0;j<20;j++){
  let a=tau*j/20,w=r(5,12),o=mesh(g,new T.DodecahedronGeometry(1,0),j%3?k.stone:k.mist,17*sin(a),-1.6,14*cos(a))
  o.scale.set(w,r(2.2,5.6),w);o.rotation.y=a*.92
 }
 oval(g,k.stone,0,-1.7,0,22,6,19.5)
 drum(g,k.pier,0,1.8,0,18.55,3.54,16)
 drum(g,k.oak,0,3.672,0,18.73,.417,16)
 let n=0
 for(let u=-2;u<=2;u++)for(let v=-2;v<=2;v++){
  if(Math.abs(u)+Math.abs(v)>3||(!u&&!v))continue
  let posts=group(g,5.317*u+r(-.53,.39),3.7,5.667*v+r(-.28,.6))
  posts.rotation.y=r(-.195,.214)
  let w=r(3.36,4.91),h=r(3.84,8.35)+1.4*(3-Math.abs(u)-Math.abs(v)),d=r(3.8,5.2)
  let top=n%5===1?k.pitch:mirrored&&n%3!==0?k.sage:k.clay
  box(posts,n%3===0?k.pier:n%3===1?k.cream:k.plaster,0,h*.5,0,w,h,d)
  let peak=mesh(posts,new T.ConeGeometry(1,1,4),top,0,h+1.01,0);peak.scale.set(w*.792,2.1,d*.802);peak.rotation.y=pi/4
  box(posts,k.pitch,0,h,0,w+.353,.34,d+.278)
  if(n%2)box(posts,k.plaster,w*.263,h+1.35,d*.256,.591,2.49,.762)
  for(let j=0;j<3;j++){
   let f=j%2===0?k.warm:k.pitch
   box(posts,f,(j-1)*1.13,h-.962,d/2+.03,.56,.905,.06)
   box(posts,f,w/2+.03,h-.962,(j-1)*1.13,.061,.9,.51)
  }
  n++
 }
 let beacon=group(g)
 drum(beacon,k.cream,0,11.8,0,2.8,19.4,12)
 for(let j=0;j<4;j++)drum(beacon,j%2?k.pitch:k.clay,0,5+j*4.46,0,2.9,1.39,12)
 drum(beacon,k.pitch,0,20.72,0,3.84,.846,16)
 drum(beacon,k.warm,0,22.58,0,2.57,3.385,12)
 mesh(beacon,new T.ConeGeometry(3.48,3.71,12),k.clay,0,25.81,0)
 for(let j=0;j<8;j++){
  let a=j*tau/8
  box(beacon,k.pitch,2.6*sin(a),22.58,2.6*cos(a),.313,3.483,.318)
 }
 for(let x of [-7,6,12]){
  let size=r(8,19)
  box(g,k.oak,x,1.096,18+size*.5,2.36,.562,size)
  for(let i=0;i<5;i++)for(let s of [-1,1])box(g,k.pitch,x+1.21*s,.39,18+.245*i*size,.315,3.8,.31)
 }
 for(let j=0;j<12;j++){
  let a=j*.114+2.6
  let pier=box(g,k.pier,36*sin(a),.4,36*cos(a),4.384,2.916,3.241)
  pier.rotation.y=a
 }
 collect(g);return g
}
export function bayTowns(vessel){
 const make=(c,props)=>mat(c,.72,.07,props)
 const k={hull:make(0xc34118),pitch:make(0x121f32),oak:make(0x824528),foam:make(0xf6e6c1),canvas:make(0xffefd8,{side:T.DoubleSide}),clay:make(0xa73217,{side:T.DoubleSide}),stone:make(0x273342),mist:make(0x505c5b),plaster:make(0xf7dda6),sage:make(0x095861),cream:make(0xd4a17c),pier:make(0x7d695b),warm:mat(0xffdea2,.47,0,{emissive:0xffae51,emissiveIntensity:2.22})}
 let skiffs=[]
 for(let side of [-1,1]){
  let base=group(vessel,0,side*169,0),r=seeded(side>0?814:152)
  base.rotation.z=side>0?pi:0
  let lock=quay(base,k,r,side>0)
  lock.position.set(71,0,-22);lock.rotation.y=.471
  let next=lock.clone();base.add(next);next.position.set(-35,0,80);next.rotation.y=1.927;next.scale.setScalar(.743)
  let towns=group(base)
  function land(a,b){
   let u=sin(a)*2.1,v=cos(a)*2.1+side*2.7
   let amp=noise(u,v),jag=noise(u*2.84+3,v*2.84-.5)
   let r=mix(85+28*amp+6*jag,144,b)
   let x=r*sin(a),z=r*cos(a)
   let hills=5+23*noise(x*.047,z*.045)+7.7*noise(x*.084,z*.133)+4*noise(x*.32,z*.221)
   let h=-3+hills*Math.pow(Math.sin(Math.PI*b),.59)*fade(.18,.63,amp+.259*jag)
   return V(x,h,z)
  }
  let ridge=grid(360,31,(u,v)=>land(u*tau,v),true)
  let P=ridge.attributes.position,cols=[]
  for(let i=0;i<P.count;i++){
   let x=P.getX(i),y=P.getY(i),z=P.getZ(i)
   let sea=new T.Color(0x9dbc98),top=new T.Color(0x473238),mid=new T.Color(0x46534a),mineral=new T.Color(0xb9855c)
   let v=sea.lerp(mid,fade(.1,4.7,y)).lerp(top,fade(5,18,y)).lerp(mineral,.63*fade(.33,.86,noise(x*.096,z*.127)))
   cols.push(v.r,v.g,v.b)
  }
  ridge.setAttribute('color',new T.Float32BufferAttribute(cols,3))
  mesh(base,ridge,mat(0xffffff,.93,.01,{vertexColors:true,side:T.DoubleSide}),0,0,0,false)
  for(let i=0;i<257;i++){
   let a=tau*r(),b=r(.04,.44),o=land(a,b)
   if(o.y<.85)continue
   let size=r(.62,2.4),h=r(1.71,5.75)*size
   let d=group(towns,...o)
   d.rotation.y=a+r(-.48,.62)
   if(i%7!==0&&o.y<14){
    box(d,r()>.36?k.plaster:k.cream,0,h*.22,0,size*2.02,h*1.04,size*1.9)
    box(d,k.pitch,0,h*.76,0,size*2.24,.232,size*2.2)
    let top=mesh(d,new T.ConeGeometry(size*1.71,size*1.41,4),i%4?side>0?k.sage:k.clay:k.pitch,0,h*.75+.7*size,0)
    top.rotation.y=.25*pi
    for(let w of [-.61,0,.61])box(d,i%4?k.warm:k.pitch,w*size,h*.542,-size*.973,.35*size,.84,.127)
   }else{
    for(let j=0;j<4;j++){
     let c=mesh(d,new T.ConeGeometry(r(.9,2.8),r(4.5,9),6),j%3?k.pitch:k.sage,r(-3,3),1.69,r(-2,2))
     c.rotation.z=r(-.16,.19)
    }
   }
  }
  collect(towns)
  for(let i=0;i<12;i++){
   let pos=[r(23,69),r(-62,90)]
   if(i<5)pos=[49+i*5,10+i*7]
   if(Math.hypot(pos[0]-71,pos[1]+22)<31)pos[0]-=30
   let craft=felucca(base,k,i%2)
   let angle=r(-.7,.74)
   skiffs.push(t=>{
    craft.position.set(pos[0]+5.2*sin(.069*t+3*i),.145*sin(t*.959+i)+.087*cos(t*1.77+i*3),pos[1]+2.7*sin(t*.075+i))
    craft.rotation.set(.086*sin(t*.98+i),angle+.112*sin(.083*t+i),.049*sin(t*.687+i*1.81))
   })
  }
 }
 return t=>skiffs.forEach(fn=>fn(t))
}

