import {T,V,mat,mesh,group,box,oval,drum,rod,thread,paint,bake,clamp,sat,mix,pi,tau,cos,sin,fade,noise,seeded} from './foundry.js'
import {grid,tor,coin,spun} from './forms.js'
import {ledges,toe,node,faceZ,lidPoint,rail,lid,ear,brow,jump,palm,takeoff,cross,release,isRest} from './passage.js'
import {reef} from './coast.js'
import {fracture} from './fracture.js'
export function perch(parent,k,id,branch){
 let origin=node(id,22,branch),kind=ledges[id][3]
 let p=group(parent,...origin),parts=group(p)
 let depth=clamp(origin.z-faceZ(origin.x,origin.y)+.124,.21,2.1),w=isRest(id)?.45:id===1||id===2?.205:.157
 if(id===lid)depth=.236
 if(id===1)depth=.87
 if(id===2)depth=.46
 if(id===7||id===6||id===12)depth+=.04
 if(kind==='line'){depth=.094;w=.128}
 let smoothLip=kind==='shell'||kind==='crack'||kind==='fracture'
 let m=kind==='rest'?k.gold:kind==='line'?k.rope:kind==='shell'?k.shell:kind==='lid'?k.copper:k.gold
 if(kind==='rest'){
  box(parts,k.cobalt,0,-.353,-depth*.51-.069,w*2.15,.571,depth,.065)
  box(parts,k.glaze,0,-.103,-depth*.51-.064,w*2.024,.117,depth,.029)
  box(parts,k.gold,0,-.162,-.069,w*2.031,.016,.028,.004)
  box(parts,k.verdigris,0,-.349,-.081,w*1.98,.327,.055,.017)
  for(let i=0;i<5;i++){
   let x=(i-2)*.164
   tor(parts,k.brass,x,-.348,-.051,.077,.006,24,5)
   for(let j=0;j<4;j++)box(parts,k.deep,x,-.348,-.055,.019,.132,.007).rotation.z=j*pi/4
   coin(parts,k.gold,x,-.348,-.043,.022,.012,8)
  }
  for(let side of [-1,1])reef(parts,k,side*.4,-.54,-.055,.191,id*128+7)
 }else if(kind==='shell'){
  let fan=group(parts,0,-.26,-.072)
  let g=grid(44,14,(u,v)=>{
   let a=(u-.5)*1.334,w=.033+.24*v
   return V(w*sin(a),w*cos(a),.058*v+.012*sin(22*pi*u)*Math.sqrt(v)-.018*v*v)
  })
  mesh(fan,g,k.shell)
  for(let i=0;i<13;i++){
   let a=(i/12-.5)*1.26
   rod(fan,k.milk,V(.046*sin(a),.046*cos(a),.01),V(.245*sin(a),.245*cos(a),.038),.002,.007,7)
  }
  let conch=mesh(parts,grid(32,12,(u,v)=>{
   let a=tau*u,scale=.51+.52*v
   return V(.15*scale*sin(a),-.147+.091*scale*cos(a),mix(-depth-.075,-.077,v))
  },true),k.green)
  box(parts,k.glaze,0,-.093,-.117,.236,.065,.096,.014)
  reef(parts,k,.043,-.19,-.036,.075,id+7)
 }else if(kind==='lid'){
  for(let s of [-1,1]){
   rod(parts,k.copper,V(s*.134,-.026,-.036),V(s*.123,.014,-.23),.019,.031)
   tor(parts,k.gold,s*.141,-.024,-.027,.023,.006,24).rotation.y=pi/2
  }
 }else if(kind==='crack'||kind==='fracture'){
  let fracture=kind==='fracture'&&!branch,seed=id*8+(branch?12:0)
  let r=seeded(seed)
  let grain=Array.from({length:25},()=>r(-1,1))
  let m=fracture?k.chalk:k.milk
  for(let i=0;i<2;i++){
   let height=i===0?.139:.038,z0=i===0?-.048:-.038
   let slab=mesh(parts,grid(26,12,(u,v)=>{
    let a=u*tau,pres=(1.-v),r=height*(.84+.06*sin(8*a+id)+.122*cos(3*a+id)+.03*cos(7*v+3*a))
    let xx=(.207+.064*pres)*Math.sign(sin(a))*Math.pow(Math.abs(sin(a)),.52),yy=r*Math.sign(cos(a))*Math.pow(Math.abs(cos(a)),.48)
    return V(xx,-height-.048+yy,z0-.046*grain[Math.min(24,Math.round(u*24))]-.017*sin(a*8+id)-depth*pres)
   },true),i===0?m:k.cobalt)
   slab.geometry.computeBoundingSphere()
  }
  box(parts,m,0,-.185,-.176,.409,.248,.251,.041)
  box(parts,k.deep,0,-.084,-.127,.394,.071,.172,.022)
  box(parts,m,0,-.184,-.068,.377,.179,.062,.015)
  for(let j=0;j<5;j++){
   let x=(j-2)*.07
   box(parts,k.verdigris,x,-.277,-.051,.021,.047,.03,.004).rotation.z=.08*cos(4.7*j)
   coin(parts,k.gold,x,-.276,-.033,.007,.008,8)
  }
  for(let j=0;j<(fracture?5:3);j++){
   let x=r(-.14,.14),y=r(-.173,-.125),s=fracture?r(.0021,.0043):r(.0012,.0027)
   let points=[V(x-.016,-.259,-.037),V(x+.012,y-.037,-.037),V(x-.021,y,-.037),V(x+.005,y+.024,-.037),V(x-.003,y+.037,-.037),V(x+.018,-.073,-.044)]
   thread(parts,fracture?k.dark:k.gold,points,s,5)
   if(fracture){
    thread(parts,k.brass,[points[2],V(x+.017,y-.012,-.037),V(x+.033,y-.042,-.037)],s*.53,4)
    rod(parts,k.iron,V(x-.007,-.048,-.014),V(x+.011,-.115,-.026),s*1.61,s)
   }
  }
  for(let s of [-1,1])rod(parts,k.verdigris,V(s*.208,-.117,-.094),V(s*.106,-.313,-.157),.012,.003)
 }else if(kind==='line'){
  for(let s of [-1,1]){
   let points=[V(s*.12,-.024,-.024),V(s*.144,.144,-.056),V(s*.157,.336,-.116),V(s*.082,.717,-.178),V(0,.881,-.276)]
   thread(parts,k.rope,points,.0163,9)
   let track=new T.CatmullRomCurve3(points)
   for(let j=0;j<3;j++){
    let rope=new T.TubeGeometry(new class extends T.Curve{
     getPoint(u){
      let dir=track.getTangent(u),i=V(0,0,1).cross(dir).normalize(),k=i.clone().cross(dir)
      let w=2*pi*(15*u+j/3)
      return track.getPoint(u).addScaledVector(i,.0117*cos(w)).addScaledVector(k,.0117*sin(w))
     }
    },186,.0079,5,false)
    mesh(parts,rope,j===1?k.tan:k.rope)
   }
   for(let j=0;j<6;j++){
    let v=.12+j*.132,P=track.getPoint(v)
    let e=P.clone().add(V(.014*s,.009,.017)),f=e.clone().add(V(.012*s,.016,.009))
    thread(parts,j%2?k.amber:k.tan,[P,e,f,f.clone().add(V(.01*s,-.013,.002))],.00091,4)
   }
   let knee=group(parts,s*.035,.819,-.23)
   rod(knee,k.iron,V(-s*.013,.048,-.034),V(s*.021,-.077,.052),.025,.022)
   for(let j=0;j<3;j++){
    let a=V(-s*.013,.048,-.034).lerp(V(s*.021,-.077,.052),.31+.179*j)
    rod(knee,k.gold,a,a.clone().add(V(s*.002,-.009,.006)),.027,.026,13)
   }
   bake(knee)
   for(let j=0;j<4;j++)rod(parts,k.band,V(s*.123,-.01+j*.018,-.033),V(s*.125,j*.018,-.033),.021,.021,9)
  }
  coin(parts,k.gold,0,.849,-.276,.065,.051,12)
  coin(parts,k.iron,0,.849,-.245,.046,.017,28)
  tor(parts,k.brass,0,.849,-.234,.033,.005,24,6)
  coin(parts,k.gold,0,.849,-.228,.021,.012,6)
  box(parts,k.dark,0,.849,-.22,.026,.004,.006).rotation.z=.67
  rod(parts,k.copper,V(0,.85,-.283),V(0,1.012,-1.62),.041,.051,8)
 }else{
  box(parts,kind==='fracture'?k.chalk:k.cobalt,0,-.108,-depth*.5-.061,w*1.89,.124,depth,.025)
  box(parts,kind==='crack'?k.milk:k.green,0,-.117,-.061,w*1.83,.106,.037,.014)
  coin(parts,k.brass,0,-.118,-.03,.049,.015,24)
  coin(parts,k.gold,0,-.118,-.021,.042,.016,24)
  coin(parts,k.deep,0,-.118,-.01,.036,.012,24)
  if(id%3===0)coin(parts,k.copper,0,-.118,-.005,.023,.014,7)
  else if(id!==1)tor(parts,k.gold,0,-.118,-.005,.019,.004,12)
  for(let side of [-1,1]){
   if(id===1)rod(parts,k.light,V(0,-.099,.001),V(side*.02,-.127,.001),.0035,.004,6)
   box(parts,k.gold,side*.094,-.119,-.039,.053,.006,.003)
  }
  if(kind==='fracture'){
   for(let z=0;z<3;z++){
    let x=-.09+.084*z
    thread(parts,k.dark,[V(x,-.173,-.029),V(x+.016,-.11,-.026),V(x+.003,-.097,-.026),V(x+.038,-.015,-.015)],.004,5)
   }
  }
 }
 if(smoothLip){
  let mat=kind==='shell'?k.shell:kind==='crack'?k.milk:k.chalk
  rod(parts,mat,V(-w-.017,-.024,-.024),V(w+.017,-.024,-.024),.023,.023,24)
  for(let x=-w;x<w;x+=.018)rod(parts,k.gold,V(x,-.024,-.024),V(x+.002,-.024,-.024),.024,.024,12)
 }else rod(parts,m,V(-w,-.024,-.024),V(w,-.024,-.024),.023,.023,24)
 for(let s of [-1,1]){
  if(smoothLip){oval(parts,k.copper,s*(w+.014),-.025,-.025,.016,.026,.026);continue}
  rod(parts,k.brass,V(s*(w-.019),-.024,-.024),V(s*(w+.006),-.024,-.024),.028,.028,24)
  rod(parts,k.gold,V(s*(w-.009),-.024,-.024),V(s*(w-.004),-.024,-.024),.029,.029,24)
  if(kind!=='line'&&kind!=='lid'){
   let x=s*(w-.014)
   box(parts,k.brass,x,-.064,-.048,.033,.116,.065,.009)
   coin(parts,k.gold,x,-.091,-.011,.012,.008,8)
   rod(parts,k.copper,V(x,-.079,-.051),V(s*(w-.023),-.241,-depth*.86),.016,.031,8)
  }
 }
 bake(parts)
 p.traverse(o=>{if(o.isMesh)o.layers.set(2)})
 let pegs=[],fractured=kind==='fracture'&&!branch?fracture(parent,k,id):null
 if(id!==release)for(let s of [-1,1]){
  const toeHold=group(parent)
  box(toeHold,k.verdigris,0,-.099,-.198,.113,.039,.166,.012)
  box(toeHold,k.gold,0,-.087,-.136,.122,.013,.047,.005)
  let local=toe(id,23,s,branch),shaft=Math.max(.425,local.z-faceZ(local.x,local.y)+.41)
  rod(toeHold,k.iron,V(0,-.099,-.188),V(0,-.109,-shaft),.032,.041,8)
  rod(toeHold,k.brass,V(0,-.099,-.21),V(0,-.104,-shaft*.652),.037,.049,8)
  rod(toeHold,k.copper,V(0,-.1,-.233),V(0,-.103,-.241),.042,.042,10)
  for(let i=0;i<5;i++)box(toeHold,k.deep,-.045+i*.0225,-.081,-.14,.005,.006,.029)
  bake(toeHold);pegs.push({toeHold,s})
 }
 return (t,q)=>{
  p.position.copy(node(id,t,branch))
  let progress=q.from+(q.to-q.from)*q.u
  let past=fade(.565,.88,progress-id)
  // The brass shoe retracts into its sleeve after the trailing fingers leave.
  if(id<release&&kind!=='line'){
   p.position.z-=past*(id<3?1.36:Math.max(.36,depth+.059))
   p.visible=past<1
  }
  for(let {toeHold,s} of pegs){
   let a=progress-id,grab=fade(-1.48,-.958,a)*fade(1.34,.92,a)
   if(branch!==q.other&&id>=10&&id<=14)grab=0
   toeHold.visible=grab>0
   if(grab>0){
    toeHold.position.copy(toe(id,t,s,branch));toeHold.position.z-=(1-grab)*.322
    toeHold.scale.setScalar(.54+.46*grab)
   }
  }
  if(kind==='latch')p.position.y-=.318*fade(0,.43,q?.winAge||0)
  if(fractured){
   let f=q.broken
   fractured(f)
   p.position.y-=4.905*f*f;p.rotation.x=f*2.68;p.rotation.z=f*1.93
   p.scale.setScalar(fade(.133,.026,f));p.visible=f<.133
  }
 }
}
export function equipment(parent,k){
 let set=[]
 for(let id=0;id<ledges.length;id++){
  if(id===palm||id===takeoff)continue
  set.push(perch(parent,k,id,false))
  if(id>=10&&id<=14)set.push(perch(parent,k,id,true))
 }
 return (t,q)=>set.forEach(fn=>fn(t,q))
}

