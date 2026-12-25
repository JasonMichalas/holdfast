import {T,V,mat,group,mesh,oval,drum,pane,box,rod,thread,paint,bake,clamp,sat,fade,mix,pi,tau,cos,sin,seeded} from './foundry.js'
import {spun,strip,tor,coin,grid,along} from './forms.js'
import {finish,fingerL,fingerR} from './kiln.js'
export function costume(k){
 return {...k,hide:finish('leather',0x342421,1,.05,.79),tan:finish('leather',0x996145,.93,.01,.58),rubber:finish('leather',0x16202a,.98,.12,.43),
  base:finish('cloth',0x1c3038,.99,.1,.76),band:finish('cloth',0x55473d,.93,.08,.54),
  suit:finish('cloth',0xd18d22,.92,.045,.53),amber:finish('cloth',0x904119,.89,.06,.65),label:finish('cloth',0xd9d3bb,.76,.13,.5),thread:mat(0xe4c393,.96),
  skin:finish('skin',0xd1855d,.88,.015,.39,1,.027,.42),tip:finish('skin',0xe09973,.91,.01,.26,1,.027,.52),nail:mat(0xd79267,.47),crease:mat(0x75392a,.81),
  light:mat(0xdaf6df,.38,.07,{emissive:0x9dcaa3,emissiveIntensity:.35}),
  glass:mat(0x8bc4cb,.137,.31,{transparent:true,opacity:.23,depthWrite:false,envMapIntensity:3.4})}
}
import {castHand} from './anatomy.js'
function dial(p,k){
 let base=group(p),c=group(base);base.scale.setScalar(.79)
 coin(c,k.iron,0,0,0,.037,.014,56)
 coin(c,k.copper,0,0,.0076,.035,.0055,56)
 tor(c,k.gold,0,0,.008,.0338,.00235,64)
 tor(c,k.brass,0,0,.011,.0308,.0015)
 let face=paint(512,512,(g,w,h)=>{
  g.translate(256,256);let r=seeded(71);g.fillStyle='#192e36';g.fillRect(-256,-256,512,512)
  for(let i=0;i<5800;i++){g.fillStyle='rgba(190,193,142,.17)';g.fillRect(r(-256,256),r(-256,256),r(1,4),r(1,2))}
  g.textAlign='center';g.textBaseline='middle'
  for(let j=0;j<81;j++){
   let a=mix(-2.32,2.32,j/80)
   g.save();g.rotate(a);g.fillStyle=j<14?'#f66b40':'#ffe6b1';g.fillRect(j%10?-1.4:-3.8,-222,j%10?2.8:7.6,j%10?j%2?13:19:32);g.restore()
   if(j%10===0){g.font='600 28px Georgia';g.fillStyle='#ffedcd';g.fillText((j/8*10).toFixed(0),162*sin(a),-162*cos(a))}
  }
  g.font='bold 34px Georgia';g.fillStyle='#f0cb8c';g.fillText('TIDE',0,-71)
  g.font='bold 20px Arial';g.fillText('G R I P',0,72)
  g.fillStyle='#c48d46';g.fillRect(-70,126,140,51);g.fillStyle='#071a25';g.fillRect(-65,131,130,41)
 })
 let faceplate=mat(0xffffff,.71,.03,{map:face,emissive:0xffffff,emissiveMap:face,emissiveIntensity:.23})
 coin(c,faceplate,0,0,.0096,.0302,.0016,64)
 for(let i=0;i<8;i++){
  let a=tau*i/8,x=.0333*sin(a),y=.0333*cos(a)
  coin(c,k.iron,x,y,.011,.0018,.0011,10);box(c,k.gold,x,y,.0118,.0029,.00041,.00036).rotation.z=a+.5
 }
 for(let i=-1;i<=1;i+=2){
  rod(c,k.brass,V(.034,i*.011,0),V(.041,i*.011,0),.005,.0046,16)
  for(let j=0;j<3;j++)rod(c,k.gold,V(.038+j*.0016,i*.011,0),V(.039+j*.0016,i*.011,0),.0055,.0055,12)
 }
 let lens=oval(c,k.glass,0,0,.013,.0302,.0302,.0027);lens.castShadow=false
 let needle=group(base,0,0,.01165)
 box(needle,k.red,0,.0098,0,.002,.033,.00075)
 box(needle,k.light,0,.022,0,.0013,.005,.00091)
 coin(needle,k.gold,0,0,.0005,.0039,.0019,20)
 let number=paint(160,50,g=>{});let nm=pane(base,new T.MeshBasicMaterial({map:number}),0,-.0179,.011,.016,.0052)
 let prev=-1
 let drop=oval(base,k.glass,.014,-.011,.016,.0024,.004,.0019);drop.castShadow=false
 bake(c);bake(needle)
 return function(tired,n,t,turn){
  needle.rotation.z=mix(-2.32,2.32,tired)+.025*sin(t*16);drop.position.y=-.018+turn*.038+.0006*sin(t*7)
  if(n!==prev){
   let g=number.image.getContext('2d');g.fillStyle='#091e28';g.fillRect(0,0,160,50);g.font='bold 45px monospace';g.fillStyle='#f5ecd0';g.textAlign='center';g.fillText('R '+String(n).padStart(2,'0'),80,41);number.needsUpdate=true;prev=n
  }
 }
}
export function glove(parent,k,sign){
 const root=group(parent),hand=group(root)
 hand.scale.x=sign
 const cast=castHand(hand,k)
 let cuff=group(parent),band=group(cuff)
 cuff.rotation.x=-.44
 
 spun(cuff,k.rubber,[[-.079,.044,.042],[-.067,.047,.044],[-.021,.044,.039],[.002,.041,.035],[.006,.041,.035],[.015,.035,.031],[.023,.032,.029],[.03,.026,.023],[.032,.021,.022]],28,.8)
 spun(cuff,k.band,[[-.054,.045,.044],[-.051,.049,.045],[-.032,.049,.045],[-.017,.048,.041],[-.011,.045,.04]],24,.93)
 for(let j=0;j<2;j++)spun(cuff,k.thread,[[-.048+j*.03,.050-j*.001,.0455-j*.003],[-.047+j*.03,.050-j*.001,.0455-j*.003]],24)
 if(sign>0){box(cuff,k.iron,.007,-.031,.044,.046,.029,.009,.004);box(cuff,k.suit,.007,-.031,.049,.036,.018,.002,.001);for(let i=-1;i<=1;i++)box(cuff,k.dark,.007+i*.008,-.031,.05,.003,.013,.0011).rotation.z=-.42}
 // Ribbed seal with a raised, rolled inner lip.
 for(let i=0;i<6;i++){
   let x=.0034+.0025*i,w=.041-.001166*i
   spun(cuff,k.rubber,[[x,w,w*.886],[x+.0012,w+.00096,w*.89+.001],[x+.0022,w,w*.886]],36,.92)
 }
 bake(cuff)
 // Gauge on left hand, unmirrored so that all engraving reads correctly.
 let instrument=group(cuff)
 let gauge=sign<0?dial(instrument,k):null
 if(gauge)instrument.children[0].position.set(0,-.033,.047)
 let anchor=V(0,-.068,.082)
 function apply(pos,yaw,roll,closed,effort,stats){
  root.position.copy(pos);root.rotation.set(0,yaw,roll,'YXZ')
  cast(closed,effort)
  ;(sign===1?fingerR:fingerL).value.copy(V(0,-.017,-.018).applyQuaternion(root.quaternion)).add(pos)
  if(gauge)gauge(stats.tired,stats.deaths,stats.t,stats.turn)
  return anchor.clone().applyQuaternion(root.quaternion).add(pos)
 }
 apply.turn=(w,e,eye)=>{along(cuff,e,w,eye.clone().sub(w).normalize().lerp(V(0,0,1),.43));cuff.position.copy(w);cuff.scale.y=1};return apply
}
