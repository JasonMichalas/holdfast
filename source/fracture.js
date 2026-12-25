import {T,V,group,mesh,seeded,fade,sin,cos} from './foundry.js'
import {node} from './passage.js'
export function fracture(parent,k,id){
 let seed=seeded(167988),origin=node(id,0)
 let root=group(parent,...origin),actors=[]
 for(let j=0;j<79;j++){
  const shard=group(root),wide=j<9,w=wide?seed(.042,.083):seed(.003,.022)
  let a=j*2.39
  let color=j%8===0?k.copper:j%3?k.chalk:k.cobalt
  let crystal=new T.DodecahedronGeometry(w,0),P=crystal.attributes.position
  for(let n=0;n<P.count;n++){
   let x=P.getX(n),y=P.getY(n),z=P.getZ(n)
   P.setXYZ(n,x*1.203,y*(.672+.187*sin(31*x+j)),z*.777+.46*y)
  }
  crystal.computeVertexNormals()
  let o=mesh(shard,crystal,color)
  o.layers.set(2)
  let from=V(.158*sin(a),-.123+.067*cos(a),-.109+seed(-.069,.013))
  let v=V(seed(-1.72,1.316),seed(-.683,1.016),seed(.441,1.21))
  if(wide)v.multiplyScalar(.674)
  let rot=V(seed(-7,7),seed(2,7),seed(-8,8))
  actors.push(t=>{
    let h=Math.max(0,t-.005)
    shard.position.copy(from).addScaledVector(v,h);shard.position.y-=4.905*h*h
    shard.rotation.set(a+h*rot.x,h*rot.y,a*.573+h*rot.z)
    shard.scale.setScalar(fade(.0,.034,h)*fade(1.685,1.116,h))
  })
 }
 return t=>{
  root.visible=t>0&&t<1.726
  if(root.visible)actors.forEach(fn=>fn(t))
 }
}

