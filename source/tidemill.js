import {T,V,mat,mesh,group,box,oval,drum,rod,thread,paint,bake,clamp,sat,mix,pi,tau,cos,sin,fade,noise,seeded} from './foundry.js'
import {grid,tor,coin,spun} from './forms.js'
import {finish} from './kiln.js'
const needle=(p,m,a,r,length,w,d,z)=>{
 let o=box(p,m,r*sin(a),r*cos(a),z,w,length,d)
 o.rotation.z=-a;return o
}
function tidewheel(){
 const n=1024
 return paint(n,n,(g,w,h)=>{
 let random=seeded(181)
 const grad=g.createRadialGradient(512,512,90,512,512,510)
 for(let [a,c] of [[0,'#061b24'],[.11,'#081723'],[.26,'#157273'],[.34,'#7ccebc'],[.54,'#487e83'],[.78,'#12506a'],[.9,'#0e293a'],[1,'#031d29']])grad.addColorStop(a,c)
 g.fillStyle=grad;g.fillRect(0,0,n,n);g.translate(512,512)
 for(let i=0;i<1950;i++){
 let a=random(0,tau),r=random(105,330)
 g.save();g.rotate(a)
 g.strokeStyle=i%6===1?'#ffe19f':i%3===0?'#6acbc4':i%4===0?'#a1f2cf':'#031f30'
 g.lineWidth=random(.37,5.1);g.globalAlpha=random(.14,.66);g.beginPath();g.moveTo(0,r)
 g.bezierCurveTo(random(-21,32),r+.4*(428-r),random(-9,6),410,random(-22,25),random(409,510));g.stroke();g.restore()
 }
 g.strokeStyle='#e2b764';g.lineWidth=2;g.fillStyle='#ffdc96'
 for(let r of [161,166,209,211,372,403,409,494]){g.beginPath();g.arc(0,0,r,0,tau);g.stroke()}
 for(let j=0;j<180;j++){
 g.save();g.rotate(tau*j/180)
 g.fillRect(-1,-392,2,j%5===0?18:7)
 if(j%5===0){g.beginPath();g.arc(0,-401,3,0,tau);g.fill()}
 if(j%15===0){g.font='600 25px Georgia';g.textAlign='center';g.fillText(['N','II','IV','E','VIII','X','S','XIV','XVI','W','XX','XXII'][j/15],0,-431)}
 else if(j%3===0){g.beginPath();g.arc(0,-444,4.2,0,tau);g.stroke()}
 g.restore()
 }
 for(let i=0;i<18;i++){
 g.save();g.rotate(tau*i/18);g.beginPath();g.moveTo(-20,204);g.lineTo(0,i%3?259:313);g.lineTo(20,204);g.stroke();g.restore()
 }
 })
}
import {eyeCentre,rx,ry,rim,wake,lidZ,lidPoint} from './passage.js'
export {lidPoint} from './passage.js'
function visor(world,k,side){
 let piers=[]
 for(let [m,s0,s1,offset,rib] of [[k.cobalt,0,.998,0,1],[k.brass,0,.105,.023,0],[k.gold,.024,.044,.032,0],[k.copper,.072,.097,.03,0],[k.green,.137,.183,.026,0],[k.gold,.177,.193,.038,0],[k.milk,.238,.987,.015,1],[k.gold,.255,.273,.041,0]]){
  let n=88,jm=rib?10:1,g=grid(n,jm,()=>V(),side<0,m===k.cobalt?4:2,1),p=mesh(world,g,m)
  p.frustumCulled=false;piers.push({g,s0,s1,offset,rib,n,jm})
 }
 let last=-2
 return t=>{
  let w=wake(t)
  if(Math.abs(w-last)<1e-6)return
  last=w
  for(let {g,s0,s1,offset,rib,n,jm} of piers){
   let P=g.attributes.position
   for(let i=0;i<=n;i++){
    let u=2*i/n-1,r=rim(u,t,side),s=Math.sqrt(Math.max(.005,1-u*u))
    let far=(side*1.16*s+.073*u)
    for(let j=0;j<=jm;j++){
     let f=mix(s0,s1,j/jm),v=mix(r,far,f),z=lidZ(u,v)+offset+rib*.009*cos(16*u)
     P.setXYZ(j*(n+1)+i,rx*u,v*ry,z)
    }
   }
   P.needsUpdate=true;g.computeVertexNormals();g.computeBoundingSphere()
  }
 }
}
export function tidalEye(parent,k){
 let o=group(parent,...eyeCentre),stock=group(o),rimwork=group(o),rnd=seeded(2011)
 // The moving gimbals sit behind two articulated metal and ceramic shutters.
 rimwork.scale.y=.74
 for(let [m,r,z,d] of [[k.deep,1.86,-.18,.27],[k.copper,1.71,-.04,.119],[k.cobalt,1.62,.054,.107],[k.brass,1.53,.125,.061],[k.gold,1.44,.162,.024],[k.iron,1.4,.15,.043]])tor(rimwork,m,0,0,z,r,d,128,12)
 for(let j=0;j<96;j++){
  let a=j*tau/96
  needle(rimwork,j%4?k.brass:k.gold,a,1.604,j%4?.086:.206,j%4?.021:.045,.044,.169)
  if(j%4===0){
   coin(rimwork,k.brass,1.64*sin(a),1.64*cos(a),.204,.058,.056,10)
   coin(rimwork,k.gold,1.64*sin(a),1.64*cos(a),.236,.042,.019,8)
   needle(rimwork,k.iron,a,1.64,.046,.006,.003,.248)
  }
  if(j%2===0)needle(rimwork,k.verdigris,a,1.79,.084,.093,.052,.09)
 }
 bake(rimwork)
 let blank=oval(stock,k.dark,0,0,.101,1.538,1.112,.209)
 let disc=group(o,0,0,.19),dec=group(disc)
 coin(dec,k.brass,0,0,0,.931,.125,96)
 coin(dec,k.iron,0,0,.053,.884,.105,108)
 tor(dec,k.gold,0,0,.111,.861,.023,96)
 let jewel=mat(0xffffff,.325,.28,{map:tidewheel()})
 jewel.emissiveMap=jewel.map;jewel.emissive.set(0x447f75);jewel.emissiveIntensity=.31
 mesh(dec,new T.CircleGeometry(.818,128),jewel,0,0,.114)
 for(let i=0;i<72;i++){
  let a=i/72*tau
  needle(dec,i%6?k.copper:k.gold,a,.893,i%6?.084:.15,.035,.041,.086)
  if(i%6===0)coin(dec,k.gold,.635*sin(a),.635*cos(a),.122,.016,.018,10)
 }
 tor(dec,k.gold,0,0,.117,.659,.006,96,6)
 tor(dec,k.copper,0,0,.118,.322,.016,80,6)
 tor(dec,k.gold,0,0,.119,.342,.006,80,6)
 coin(dec,mat(0x030f16,.113,.2),0,0,.122,.303,.025,80)
 let scale=group(disc)
 for(let i=0;i<12;i++){
  let a=tau*i/12
  needle(scale,i%2?k.iron:k.deep,a,.279,.12,.126,.012,.147).rotation.z+=.34
  needle(scale,k.brass,a+.13,.273,.123,.009,.012,.155).rotation.z+=.31
 }
 bake(scale);bake(dec)
 let glass=mat(0xa6efff,.12,.48,{transparent:true,opacity:.185,envMapIntensity:3.58,depthWrite:false}),lens=mesh(disc,new T.SphereGeometry(1,72,48),glass,0,0,.108,false);lens.scale.set(.772,.772,.21)
 let shine=group(disc),high=new T.MeshBasicMaterial({color:0xfff0cb,transparent:true,opacity:.87,depthWrite:false})
 let gl=oval(shine,high,.104,.126,.315,.066,.027,.009);gl.rotation.z=-.42;gl.castShadow=false
 oval(shine,high,.177,.099,.311,.019,.016,.008).castShadow=false
 bake(stock)
 let upper=visor(o,k,1),lower=visor(o,k,-1)
 return (t,point)=>{
  upper(t);lower(t)
  let look=point.clone().sub(eyeCentre)
  disc.position.x=.21*Math.tanh(look.x)+.05*sin(t*.71)
  disc.position.y=clamp(.15*look.y,-.167,.167)+.027*sin(t*4.3)
  dec.rotation.z=.115*sin(t*.518)-.31*fade(.11,1.3,t)
  scale.rotation.z=-t*.31+.74*fade(.11,1.3,t)
  scale.scale.setScalar(.96+.055*sin(t*2.7))
  shine.position.set(.085*sin(.86*t+.62),.031*cos(t*.81),0)
 }
}

