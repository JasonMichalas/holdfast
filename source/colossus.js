import {T,V,mat,mesh,group,box,oval,drum,rod,thread,paint,bake,clamp,sat,mix,pi,tau,cos,sin,fade,noise,seeded} from './foundry.js'
import {grid,tor,coin,spun} from './forms.js'
import {runPad,turn,node,ear} from './passage.js'
import {finish} from './kiln.js'
// The solver and the running surface share the same centre spline.
// u=0 is the landing in the palm. u=1 is the end of the extended finger.
const origin=runPad(25,0),point=u=>runPad(25,u).sub(origin)
function ridge(a,b,u){return Math.pow(Math.max(0,1-Math.abs(2*(u-a)/(b-a)-1)),.31)}
const closed=(s,t)=>Math.sign(s)*Math.pow(Math.abs(s),t)
function shaft(p,m,a,b,w,h,side=0,curl=0){
 let g=grid(40,23,(u,v)=>{
  let A=tau*u,t=mix(a,b,v)
  let c=point(t),round=ridge(0,1,v),y=closed(cos(A),.69),x=closed(sin(A),.732)
  c.x+=x*w*(.854+.145*round)+side
  c.y+=h*(y-1+.143*y*(round-1))+curl*v*v
  return c
 },false,1.66,1.43)
 let o=mesh(p,g,m)
 return o
}
function stripe(g,k,x,a,b,d,r){
 let v=Array.from({length:18},(_,i)=>{
  let f=i/17,u=mix(a,b,f),p=point(u);return p.add(V(x,.007+d,0))
 })
 return thread(g,k,v,r,6)
}
function finger(p,k,side,length,curl,main){
 const layer=group(p),finish=side<0?k.milk:side===0?k.glaze:k.cobalt
 let width=main?.585:.475,h=main?.537:.447
 for(let j=0;j<3;j++){
  let a=.39+j*length/3,b=.39+(j+1)*length/3
  let joint=point(a);joint.y-=h;joint.x+=side
  oval(layer,k.deep,...joint,width*.986,h*.926,.389)
  shaft(layer,finish,a+.009,b-.006,width,h,side)
  shaft(layer,k.brass,a+.006,a+.021,width*1.028,h*1.024,side)
  shaft(layer,k.gold,b-.048,b-.038,width*1.009,h,side)
  if(main){
   for(let s of [-1,1]){
    stripe(layer,k.gold,s*.342,a+.024,b-.02,-.029,.015)
    stripe(layer,k.cobalt,s*.324,a+.042,b-.024,-.023,.008)
    for(let i=0;i<4;i++){
     let f=point(mix(a+.039,b-.049,i/3))
     f.x+=s*.298;f.y-=.017
     drum(layer,k.copper,...f,.025,.02,8)
    }
   }
  }else{
   stripe(layer,k.gold,side,a+.04,b-.039,-.005,.014)
  }
  for(let s of [-1,1]){
   let f=group(layer,...joint);f.position.x+=s*width*.938
   f.rotation.y=pi/2*s
   coin(f,k.copper,0,0,0,.219,.126,24)
   tor(f,k.gold,0,0,.068,.168,.026,22,6)
   coin(f,k.deep,0,0,.068,.126,.024,10)
   coin(f,k.gold,0,0,.098,.077,.038,6)
   bake(f)
  }
 }
 let end=point(.39+length).add(V(side,-h,0))
 oval(layer,finish,...end,width*.873,h*.968,.42)
 let nail=oval(layer,k.copper,end.x,end.y-h*.217,end.z+.478,width*.885,.427,.864)
 let mark=point(.39+length-.048).add(V(side,.017,0))
 for(let i=0;i<3;i++){
  let r=.08+i*.021
  tor(layer,i===0?k.iron:k.gold,...mark,r,.009,30,6).rotation.x=pi/2
 }
 bake(layer)
 let pivot=point(.39)
 layer.position.sub(pivot)
 let joint=group(p,...pivot);joint.add(layer)
 return a=>joint.rotation.x=a*curl
}
export function cuppedHand(world,k){
 let rig=group(world),p=group(rig),base=group(rig),palm=finish('fired',0xe8c88c,.82,.16,.53,1.4)
 let distances=[-.47,-.39,-.27,-.11,0,.12,.246,.349,.415,.434],widths=[1.08,1.28,1.476,1.918,2.079,2.278,2.316,2.413,2.319,1.742]
 function sample(u,x,y=0){
  let P=point(u),k=clamp(distances.findIndex(d=>d>=u),1,distances.length-1)
  let w=mix(widths[k-1],widths[k],sat((u-distances[k-1])/(distances[k]-distances[k-1])))
  return P.add(V(x*w,y-.48*Math.pow(Math.abs(x),4),0))
 }
 let carapace=grid(66,55,(u,v)=>{let a=u*tau;return sample(mix(-.47,.434,v),closed(sin(a),.73),-.724*(1-closed(cos(a),.27)))},false,5.86,3.8)
 mesh(p,carapace,k.cobalt)
 for(let j=0;j<4;j++)for(let i=0;i<3;i++){
   let l=mix(-.352,.426,j/4),r=mix(-.352,.426,(j+1)/4)
   let a=mix(-.932,.928,i/3),b=mix(-.932,.928,(i+1)/3)
   let shell=grid(23,18,(u,v)=>{
    let x=mix(a+.006,b-.006,u),z=mix(l+.0015,r-.0015,v)+.034*sin(x*3.2)
    let m=sample(z,x,.014-.028*(1-fade(0,.071,Math.min(u,v,1-u,1-v))))
    return m
   },false,1.6,1.62)
   mesh(p,shell,i===1?k.glaze:j%2?palm:k.milk)
 }
 let shape=[]
 for(let i=0;i<=221;i++){
  let a=i/221*tau,r=.179+.295*i/221
  let u=(r*cos(a)*.193)+.077
  shape.push(sample(u,r*sin(a),.003))
 }
 thread(p,k.brass,shape,.013,7)
 for(let j=0;j<5;j++)for(let s of [-1,1]){
  let size=.56+.073*j
  let pts=Array.from({length:38},(_,i)=>{
   let a=-.218+.585*i/37,x=s*(size+.045*sin(a*13+j*.3))
   return sample(a,x,.032)
  })
  thread(p,j%2?k.verdigris:k.gold,pts,j%2?.023:.012,6)
 }
 for(let s of [-1,1])for(let i=0;i<12;i++){
  let v=sample(-.278+.058*i,s*.867,.013)
  drum(p,k.brass,...v,.068,.04,10);drum(p,k.gold,...v,.042,.058,6)
 }
 // An articulated thumb and four different proportions. The middle one forms the runway.
 let fingers=[finger(rig,k,-1.093,.501,.427,false),finger(rig,k,0,.61,0,true),finger(rig,k,1.12,.562,.376,false),finger(rig,k,2.123,.421,.688,false)]
 let thumb=group(rig,1.931,-.644,.742);thumb.scale.setScalar(.91)
 let joint=V(1.46,.65,-1.436)
 oval(thumb,k.cobalt,0,0,0,.865,.786,.997)
 rod(thumb,k.milk,V(),joint,.752,.52,24)
 oval(thumb,k.brass,...joint,.583,.58,.516)
 let tip=V(2.42,1.079,-2.536)
 rod(thumb,k.cobalt,joint,tip,.522,.449,32)
 for(let j=0;j<4;j++){
  const a=joint.clone().lerp(tip,.14+.059*j),b=joint.clone().lerp(tip,.174+.059*j)
  rod(thumb,j%2?k.gold:k.copper,a,b,.546,.54,32)
 }
 oval(thumb,k.deep,...tip,.452,.473,.489)
 let gem=group(thumb,...tip)
 gem.rotation.set(-.19,-.816,0)
 for(let i=0;i<3;i++)tor(gem,[k.brass,k.gold,k.verdigris][i],0,0,.32+i*.042,.38-i*.082,.033,44,7)
 coin(gem,k.copper,0,0,.432,.172,.037,16)
 coin(gem,k.green,0,0,.457,.124,.048,12)
 bake(gem)
 for(let i=0;i<3;i++){
  let f=joint.clone().multiplyScalar(.64+.07*i)
  rod(thumb,i%2?k.gold:k.copper,f,f.clone().addScaledVector(joint,.037),.637,.63,22)
 }
 oval(base,k.cobalt,-.095,-.794,3.45,1.649,1.354,1.661)
 let socket=group(rig,-.095,-.975,3.551)
 socket.rotation.x=.218
 for(let [m,z,d] of [[k.iron,.216,.247],[k.gold,.471,.106],[k.brass,.628,.146],[k.copper,.792,.12],[k.cobalt,1.107,.203]]){
  tor(socket,m,0,0,z,1.43,d,52,9)
 }
 rod(base,k.cobalt,V(-.093,-1.31,4.239),V(3.43,-12.78,15.88),1.53,2.88,36)
 rod(base,k.verdigris,V(3.43,-12.78,15.88),V(15,-60,2),2.88,6.1,36)
 oval(base,k.copper,3.43,-12.78,15.88,3.1,3.03,3.11)
 bake(p);bake(base);bake(socket);bake(thumb)
 return t=>{
  rig.position.copy(runPad(t,0))
  // The hand starts by the hip. Bring it to the jump marker before contact is possible.
  const approach=1-fade(10.98,21.14,t)
  rig.position.add(V(-11.28*approach,-16.2*approach,7.412*approach))
  let settle=fade(38.26,52.92,t)
  rig.rotation.set(.488*settle,.368*settle,.78*settle)
  rig.position.add(V(9.54*settle,-16.21*settle,-1.82*settle))
  let shelter=fade(22,27,t)*fade(34.56,31,t)
  thumb.rotation.set(.21*shelter+.067*sin(t),.27,-.67+.25*shelter)
  for(let f of fingers)f(shelter+1.79*settle+.073*sin(t*.71))
 }
}

