import {T,V,mat,mesh,group,box,oval,drum,rod,thread,paint,bake,clamp,sat,mix,pi,tau,cos,sin,fade,noise,seeded} from './foundry.js'
import {grid,tor,coin,spun,along} from './forms.js'
import {finish} from './kiln.js'
// Exterior view and inspection rig use the same head, with a soft silhouette proxy for first person.
import {faceCast} from './anatomy.js'
export function mechanic(parent,k){
 let root=group(parent),body=group(root),head=group(root),fittings=group(head)
 const animateFace=faceCast(head,k)
 let random=seeded(167),hair=mat(0x211c1b,.682),wire=mat(0x402719,.699),lock=mat(0x201c1b,.503)
  // Braided nape, edge hairs and short flyaways emerging from the helmet.
 for(let i=0;i<129;i++){
  const a=random(-1.85,1.85),sg=Math.sign(a)||1
  let stem=random(.023,.055),drop=random(-.047,-.017)
  let strands=Array.from({length:9},(_,j)=>{
   let v=j/8
   return V(.0808*sin(a)*(1-.77*v*v)+.0023*sin(v*8+a*5),stem+(drop-stem)*v+.0019*sin(2.4*a+v*5),.016+.088*cos(a)*(1-v)+v*.117+.0031*cos(2*pi*v+i))
  })
  thread(fittings,[hair,wire,lock,hair][i%4],strands,random(.00041,.00148),4)
 }
 for(let s of [-1,1])for(let i=0;i<22;i++){
  let h=random(.021,.080),w=random(.001,.012)
  let a=Array.from({length:9},(_,j)=>{
   let v=j/8
   return V(s*(.063+.007*sin(pi*v)+w*.494),.036-v*h,-.053+w+.013*v+.0024*sin(4.2*v+i))
  })
  thread(fittings,i%3?lock:wire,a,random(.00022,.00074),4)
 }
 
 oval(fittings,hair,0,.019,.039,.077,.081,.072)
 for(let i=0;i<33;i++){
   let a=tau*i/33,steps=[]
   if(cos(a)<-.14)continue
   for(let j=0;j<5;j++){
    let u=j/4
    steps.push(V(.074*sin(a)*(1-.68*u)+sin(a*6+j)*.005,.047-.11*u+.008*cos(a*3+u*5),.03+.067*cos(a)*(1-u)+.094*u))
   }
   thread(fittings,[hair,wire,lock][i%3],steps,random(.007,.012),7)
 }
 for(let i=0;i<13;i++){
  let a=tau*i/13
  oval(fittings,i%2?wire:hair,.024*sin(a),-.054+.029*cos(a),.118,.016,.02,.025)
 }
 spun(fittings,k.suit,[[.031,.09,.107,0,.002],[.042,.095,.113,0,.001],[.064,.093,.106,0,.004],[.086,.081,.099,0,.009],[.11,.062,.078,0,.011],[.126,.031,.048,0,.011],[.132,0,.001]],52)
 spun(fittings,k.base,[[.025,.092,.107],[.033,.097,.117],[.043,.096,.117],[.046,.094,.113]],52)
 spun(fittings,k.label,[[.044,.096,.116],[.049,.096,.115]],52)
 for(let s of [-1,1]){
  for(let j=0;j<4;j++)oval(fittings,k.dark,s*(.0915-.00111*(j-1)**2),.067,.014*j-.025,.00342,.00944,.00432)
  box(fittings,k.iron,s*.094,.035,0,.013,.028,.038,.003)
  box(fittings,k.copper,s*.1004,.035,0,.00161,.015,.029,.0008)
  for(let offset of [-1,1])rod(fittings,k.gold,V(s*.101,.035,offset*.007),V(s*.102,.035,offset*.007),.0026,.00246,8)
  let stripe=[V(s*.026,.057,-.103),V(s*.025,.077,-.096),V(s*.024,.098,-.084),V(s*.021,.115,-.064),V(s*.017,.127,-.031),V(s*.017,.129,.001)]
  thread(fittings,k.amber,stripe,.00219,5)
  thread(fittings,k.label,stripe.map(a=>a.clone().add(V(s*.00313,0,.001))),.0017,5)
  for(let j=0;j<3;j++){
   let x=s*(.038+.0116*j),z=-.094+.008*j
   let patch=box(fittings,k.label,x,.0668,z,.0054,.018,.002,.001)
   patch.rotation.set(-.164,-s*.55,s*.167)
  }
 }
 box(fittings,k.iron,0,.056,-.109,.076,.037,.029,.007)
 for(let s of [-1,1]){
  for(let j=0;j<4;j++)box(fittings,k.base,s*(.021+.0034*j),.056,-.123,.00163,.019,.0029,.0006)
  for(let a of [-1,1])coin(fittings,k.gold,s*.03,.056+a*.0127,-.124,.00163,.002,8)
 }
 coin(fittings,k.brass,0,.056,-.127,.016,.018,24)
 coin(fittings,k.light,0,.056,-.137,.012,.0042,24)
 tor(fittings,k.iron,0,.056,-.139,.013,.0011,24,6)
 tor(fittings,k.gold,0,.056,-.14,.01076,.00071,22,6)
 for(let s of [-1,1]){
   for(let j=0;j<3;j++)box(fittings,k.deep,s*(.021+.0047*j),.056,-.123,.00153,.014,.003)
   thread(fittings,k.gold,[V(.076*s,.046,-.063),V(.059*s,.082,-.071),V(.034*s,.111,-.051),V(.012*s,.127,-.044)],.00163,6)
   for(let j=0;j<5;j++){
    let x=(.0696+.0007*j)*s
    thread(fittings,j%2?hair:wire,[V(x,.034,-.047+.004*j),V(x+.001*s,-.002,-.04+.004*j),V(x-.002*s,-.024-.002*j,-.036+.0034*j)],.00164,6)
   }
 }
 bake(fittings)
 spun(body,k.skin,[[0,.068,.071],[.31,.055,.061],[.65,.042,.05],[1.04,.04,.043]],28)
 let shadow=oval(root,new T.MeshBasicMaterial({colorWrite:false,depthWrite:false}),0,0,0,.088,.123,.096)
 shadow.frustumCulled=false
 let scarf=group(parent)
 spun(scarf,k.rope,[[-.018,.104,.11],[.038,.094,.1],[.056,.084,.085],[.085,.067,.068],[.088,.055,.057]],39,.918)
 for(let i=0;i<5;i++){
  const y=-.015+i*.021,r=.12-.009*i
  const p=Array.from({length:42},(_,j)=>{let a=tau*j/41
   return V((r+.005*cos(7*a))*sin(a),y+.008*cos(4*a+i*.6)+.012*sin(a+i*.33),r*cos(a)+.0022*sin(7*a+i*.5))
  })
  thread(scarf,i===4?k.amber:k.rope,p,.016,8)
  thread(scarf,k.tan,p.map(a=>a.clone().multiplyScalar(1.13)),.0016,5)
 }
 bake(scarf)
 return (p,q,visible)=>{
  head.visible=visible
  head.scale.y=1.006
  let a=p.shoulder.clone().add(V(0,.026,.008)),pos=p.head.clone().add(V(0,-.022,-.008))
  shadow.visible=!visible;shadow.position.copy(pos);head.position.copy(pos);let ship=fade(26.65,27.78,q.t)*fade(31.48,30.23,q.t)
  let focus=fade(24.77,25.15,q.t)*fade(26.39,25.73,q.t)
  let shoulderCheck=p.attention||0
  head.rotation.set(.59*p.pitch+.226*ship-.104*focus+.23*shoulderCheck,-.58*p.yaw-.132*ship+1.694*shoulderCheck,p.roll*.8-.042*sin(q.age*2),'YXZ')
  let b=pos.clone().add(V(0,-.051,.011))
  along(body,a,b);scarf.position.copy(a).lerp(b,.294);scarf.position.y-=.014;scarf.rotation.z=p.roll-.247*shoulderCheck;scarf.rotation.x=-.19-.192*shoulderCheck
  let shock=fade(24.11,24.49,q.t)*(1-fade(25.02,25.79,q.t))+.91*fade(26.75,27.56,q.t)*(1-fade(28.43,29.52,q.t))
  let exert=fade(31.95,33.48,q.t)*(1-fade(35.23,36.64,q.t))
  let strain=fade(.027,.541,q.tired)+.721*sin(pi*q.u)**2+.827*fade(.041,.463,q.fallAge)
  let blink=Math.pow(Math.max(0,cos(q.age*2.503+2)),112);let glance=.076*Math.tanh(5*sin(q.age*2.78))
  animateFace(blink,.076+1.071*shoulderCheck+1.18*strain+1.93*shock+.93*(1+sin(q.age*3.76+.346*sin(q.age*2))),glance+.142*shoulderCheck-.092*p.yaw-.047*sin(q.t*2.1),.093*ship+.059*shoulderCheck-.08*q.glance,.36+1.67*shock-1.11*strain)
 }
}

