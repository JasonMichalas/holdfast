import {V,pi,tau,sin,cos,abs,clamp,sat,mix,smooth,fade,bump,pulse,turn,wake,toe,node,runPad,contactPoint,ledges,clock as dt,sideFor,track,lid,cheek,cross,line,jump,palm,takeoff,ear,brow,release,isRest} from './passage.js'
const atEye=V(0,1,0),xAxis=V(1,0,0)
const targets=[
 [.03,.196],[.008,.226],[-.186,.271],[.12,.03],[.52,-.216],[.55,-.226],[.63,-.29],[.3,.207],[.04,.367],
 [.18,.27],[.386,.174],[.386,.28],[.364,.16],[.27,.23],[.41,.2],[.52,.126],[.435,.17],[1.235,-.34],[0,0],[0,.27],
 [-.53,.174],[-.55,.165],[-.45,.21],[-.39,.19],[-.35,.351],[-.43,.16],[-.49,.18],[-.41,.207],[-.217,.25],
 [.074,.31],[-.24,.325],[-.09,.3],[-.138,.32],[-.022,.05]]
// One coherent hang, not a row of separate arm clips. Resolve each shoulder against both wrist limits before computing the view.
function anchor(q,id,s){
 let v=contactPoint(id,q.t,s,q.other)
 if(id===release)v.y-=.318*fade(0,.43,q.winAge)
 return v
}
function gripping(q,s,A,B,u,transfer){
 let leading=s===q.hand
 let u0=leading?.022:.555,u1=leading?.551:.986
 let swing=fade(u0,u1,u),arc=pulse((u-u0)/(u1-u0))
 let point=A.lerp(B,swing)
 point.z+=arc*(leading?.107:.086)
 point.y+=arc*(leading?.167:.143)
 point.x+=arc*s*(leading?.139:.056)
 let closed=1-fade(u0,u0+.126,u)+fade(u1-.124,u1,u)
 if(!q.move)closed=1
 return {point,yaw:s*arc*.226,roll:s*arc*.159,load:!q.move?.727:leading?.16+.84*swing:1-.51*swing,closed:sat(closed),anchor:!q.move||u<=u0||u>=u1}
}
const exp=(p,a,b)=>Math.exp(-((p-a)**2)/(b*b))
const armClip=(center,h,s)=>{
 let shoulder=center.clone().add(V(s*.162,0,0))
 let wrist=h.point.clone().add(V(0,-.068,.082)),dir=wrist.sub(shoulder),len=dir.length()
 if(len>.519)center.addScaledVector(dir,(len-.519)/len)
}
function hang(q){
 let u=q.u,F=q.from,T=q.to
 let a=node(F,q.t,q.other),b=node(T,q.t,q.other)
 let transfer=fade(.104,.901,u),base=a.clone().lerp(b,transfer)
 if(q.won)base.y-=.318*fade(0,.43,q.winAge)
 let effort=pulse(u),weight=q.hike*.029-q.charge*.116-.027*sin(u*tau),breath=.009*cos(q.age*3.47)
 let hands=[-1,1].map(s=>gripping(q,s,anchor(q,F,s),anchor(q,T,s),u,transfer))
 let shoulder=base.clone().add(V(q.lean+.136*q.pend-.046*q.hand*sin(u*tau),-.178+weight+breath-.056*effort,.497-.085*effort+.021*q.tired))
 if(q.hang>0){
   let stretch=smooth(q.hang),sgn=q.free
   shoulder.y-=.162*stretch;shoulder.z-=.067*stretch
   shoulder.x+=.216*q.pend*stretch
   let f=hands[(sgn+1)/2],a=hands[(1-sgn)/2]
   f.point.lerp(shoulder.clone().add(V(sgn*(.392+.196*Math.sin(q.swingAge*4.36)),.011+.197*Math.cos(4.79*q.swingAge),-.307)),stretch)
   f.closed*=1-fade(0,.52,q.hang)*.89;f.load=0;f.anchor=false;f.roll+=.66*sgn*stretch
   a.load=1
  }
  for(let i=0;i<5;i++)for(let j of [0,1])if(hands[j].anchor||!q.hang)armClip(shoulder,hands[j],j*2-1)
 let hip=shoulder.clone().add(V(-.087*q.hand*sin(u*tau)+.22*q.pend,-.473+.054*effort,.084-.039*q.hike))
 let footPose=(id,s)=>toe(id,q.t,s,q.other)
 let feet=[-1,1].map(s=>{
  let lead=s===-q.hand,v=lead?fade(.037,.537,u):fade(.173,.858,u)
  let f=footPose(F,s).lerp(footPose(T,s),v);f.z+=.18*pulse(v);f.y+=.125*pulse(v)
  return f
 })
 if(q.hang>0){
   let f=smooth(q.hang)
   hip.x+=.27*q.pend*f;hip.z+=.192*f
   let footIndex=q.free===1?1:0
   feet[footIndex].add(V(.56*q.pend*f,.199*f,(.262+.054*footIndex)*f))
  }
 // Keep the torso underneath the hand while the old foot still bears weight.
 // Move the pelvis until both soles are reachable. Give the toes a 2 cm reserve before knee lockout.
 for(let it=0;it<4;it++)for(let i=0;i<2;i++){
  let h=hip.clone().add(V((2*i-1)*.099,0,0)),v=feet[i].clone().sub(h),d=v.length()
  if(d>.869)hip.addScaledVector(v,(d-.869)/d)
 }
 let gaze=fade(.06,.918,u),yaw=mix(targets[F][0],targets[T][0],gaze),pitch=mix(targets[F][1],targets[T][1],gaze)
 let head=shoulder.clone().add(V(.011*q.hand*sin(u*tau),.225+.021*effort,-.016))
 // The helmet clears a projecting grip before the body moves past it.
 // Use a continuous soft envelope so this biases the gaze without step changes.
 let back=0
 const recruit=(pt,r,amount=1)=>{
   let dx=pt.x-head.x,dy=pt.y-head.y
   let near=fade(.649,.224,Math.abs(dx))*fade(.717,.223,Math.abs(dy))
   let distance=head.z-pt.z
   let want=fade(r+.08,r-.33,distance)*amount
   back=Math.max(back,near*want)
 }
 for(let h of hands)recruit(h.point,.48)
 if(F>=20&&F<release){
  let ledge=node(F+1,q.t,q.other)
  if(ledge.y>=head.y-.28)recruit(ledge,.474)
  if(F+2<=release)recruit(node(F+2,q.t,q.other),.46)
 }
 head.z+=.113*back
 head.y-=.03*back
 head.x-=q.hand*.029*back*effort
 if(q.glance>0){
  let r=smooth(q.glance),open=fade(0,.451,q.glance)
  head.add(V(.164*r,-.036*r,-.081*r));hip.x+=.048*r
  // The left glove stays on the crossbar. Unweight the other hand before turning the head.
  let free=hands[1]
  free.point.lerp(shoulder.clone().add(V(.276,-.307,.347)),r)
  free.closed=1-.827*open;free.roll=.894*r;free.yaw=-.095*r
  free.load=1-open;free.anchor=false
 }
 pitch-=.597*smooth(q.hang)
 return {hands,shoulder,hip,feet,head,yaw,pitch,unweighted:q.hang>0?q.free:0,roll:-q.pend*.057+.029*q.hand*sin(u*tau)-.128*q.glance-.067*q.hang*q.free,gait:0}
}
// Use the palm's own coordinates. Once a sole is loaded its position follows the
// moving finger exactly through roll and rise. Swing between complete footholds.
export function footprint(progress,t,s){
 let offset=s>0?.5:0,turn=progress*4.5+offset+.186,n=Math.floor(turn),v=turn-n
 let u=(n-offset)/4.5,w=(n+1-offset)/4.5
 const target=a=>{
  let pct=sat(a)
  let p=runPad(t,pct)
  p.x+=s*.114
  p.z+=(pct===0||pct===1)?.068*s:0
  p.y+=.086
  return p
 }
 let contact=v<.372,a=target(u),b=target(w),rise=sat((v-.372)/.628)
 if(n===0&&s===1)rise=sat((v-.686)/.314)
 if(n===4&&s===-1)rise=sat((turn-4.372)/.314)
 let heel=Math.min(1,Math.abs(a.z-b.z)/1.44)
 let pt=a.lerp(b,fade(.019,.995,rise))
 pt.x+=s*.086*pulse(rise)*heel
 pt.y+=.254*pulse(rise)*heel
 pt.z+=.042*sin(tau*rise)*pulse(rise)*heel
 return {pt,contact,angle:.586*pulse(rise)*sin(tau*rise)*heel}
}
export function shoulderPoint(p,s){return V(s*.162,0,0).applyAxisAngle(atEye,p.twist||0).add(p.shoulder)}
export function pelvisPoint(p,s){return V(s*.099,0,0).applyAxisAngle(atEye,p.waist||0).add(p.hip)}
function onPalm(q){
 let progress=q.progress,pace=progress*4.5,u=fade(0,.086,progress)*fade(1,.928,progress)
 let base=runPad(q.t,progress)
 let t=q.t
 let stand=fade(0,.29,q.actionAge)*(1-u)
 let ground=!q.move&&q.at===palm&&!q.running?sin(pi*sat(q.actionAge/.378)):0
 let wind=bump(t,26.984,29.476,1.083)*(.762+.337*smooth(q.guard||0)),roll=turn(t)
 let th=pace*tau,hip=base.clone().add(V(-.033*cos(th)*u-.048*wind,.889-.035*u-.038*cos(2*th)*u-.13*q.charge-.139*ground-.097*wind+.01*sin(t*4)*stand,.034*wind+.024*ground))
 let stride=[-1,1].map(s=>footprint(progress,q.t,s))
 let feet=stride.map(a=>a.pt)
 for(let i=0;i<2;i++){
  let h=hip.clone().add(V((i*2-1)*.099,0,0)),v=feet[i].clone().sub(h),d=v.length()
  if(d>.87)hip.addScaledVector(v,(d-.87)/d)
 }
 let shoulder=hip.clone().add(V(.033*cos(th)*u-.063*wind+.073*ground,.48-.014*u-.034*ground-.014*wind,-.137*u-.025-.126*ground-.097*wind))
 let head=shoulder.clone().add(V(.021*wind,.21-.036*ground,-.062-.021*ground))
 let hands=[-1,1].map(s=>{
  let drive=cos(th-.341)*s,point=shoulder.clone().add(V(s*(.29-.044*u)-.062*cos(th)*u,-.224+.154*drive*u,-.282+(.102-.314*drive)*u))
  return {point,closed:.37+.27*u,yaw:s*.55,roll:-s*.24,anchor:false}
 })
 let yaw=1.28*(1-fade(29.55,32.91,q.t))-.28*progress-.213*fade(24.67,26.83,q.t)*fade(28.51,27.04,q.t)
 let attention=fade(25.12,26.047,t)*fade(27.27,26.54,t)*fade(0,.263,q.actionAge)*(q.at===palm&&!q.move?1:0)
 let shield=.348*bump(q.t,28.115,28.882,.889)+.652*smooth(q.guard||0),steady=bump(q.t,25.114,26.672,.763)
 // Brace against the spray. The left arm is inside the turn. The right clears the view.
 for(let i=0;i<2;i++){
  let h=hands[i],strength=i===0?shield:steady
  h.point.lerp(shoulder.clone().add(i===0?V(.208,.161,-.322):V(.506,.126,.023)),strength)
  h.closed=mix(h.closed,.126,strength)
  h.yaw=mix(h.yaw,i===0?-1.03:-.93,strength)
  h.roll=mix(h.roll,i===0?-.652:-.633,strength)
 }
 head.y-=.036*shield;head.x+=.027*steady+.044*shield
 head.add(V(-.089*attention,.029*attention,.031*attention))
 shoulder.add(V(-.052*attention,.017*attention,0))
 if(attention>0){hands[0].point.add(V(-.157*attention,.071*attention,.153*attention));hands[1].point.add(V(.053*attention,-.251*attention,-.242*attention))}

 let pitch=mix(-.283,.261,fade(26,30.23,q.t))+.066*shield-.644*fade(30.42,33.05,q.t)+.667*fade(.726,1,progress)
 return {hands,shoulder,hip,feet,head,yaw,pitch,roll:.055*sin(pi*turn(q.t))+.016*u*sin(th),gait:u,stride,attention,twist:.958*attention-.473*fade(30.884,29.31,t)-.162*cos(th)*u-.173*shield,waist:.316*attention-.198*fade(30.884,29.31,t)+.142*cos(th)*u}
}
function hop(q){
 let u=q.u,f=fade(0,1,u),leap=q.from===jump
 let a=hang({...q,u:0,to:leap?jump:ear,from:leap?jump:ear,move:''})
 let b=onPalm({...q,progress:leap?0:1})
 if(!leap)[a,b]=[b,a]
 if(q.miss&&leap){let d=node(palm,q.t).sub(node(jump,q.t)).clampLength(0,2.4)
  d.add(node(jump,q.t)).sub(node(palm,q.t));for(let k of ['shoulder','hip','head'])b[k].add(d);for(let i=0;i<2;i++){b.feet[i].add(d);b.hands[i].point.add(d)}}
 let launch=fade(.039,.968,u)
 let lift=pulse(u),side=leap?1:-1
 a.twist=mix(a.twist||0,b.twist||0,f)-side*(leap?.763:.263)*lift
 a.waist=mix(a.waist||0,b.waist||0,f)-side*(leap?.552:.183)*lift
 a.flight=lift
 a.resist=side*lift
 for(let k of ['shoulder','hip','head']){a[k].lerp(b[k],f);a[k].y+=sin(pi*u)*(leap?.84:1.04)}
 a.shoulder.add(V(side*.107*lift,-.041*lift,-.133*lift))
 a.head.add(V(side*.161*lift,-.052*lift,-.163*lift))
 for(let i=0;i<2;i++){
  let s=i*2-1,front=s===side
  // Lead knee drives across, trailing leg extends, then both toes reach out for the landing.
  let sweep=front?pulse((u-.027)/.904):pulse((u-.224)/.763)
  let reach=front?.35*lift:-.376*lift
  a.feet[i].lerp(b.feet[i],f).add(V((leap?.86:.33)*reach,(leap?.909:1.124)*sin(pi*u)+(front?.281:.11)*sweep,(leap?.34:.95)*-reach+.066*lift))
  let h=a.hands[i],g=b.hands[i]
  h.point.lerp(g.point,launch);h.point.y+=(leap?.67:1.266)*sin(pi*u)
  h.point.x+=(s*.166+side*.117)*lift;h.point.z+=(-.04+(front?.295:-.26))*lift
  if(leap){
   h.point.y+=(front?.118:-.269)*lift
  }else{
   h.point.y+=(front?.164:-.182)*lift
  }
  h.closed=mix(h.closed,g.closed,f)*(1-.91*pulse(u))
  h.roll=mix(h.roll,g.roll,f)+s*.267*pulse(u);h.yaw=mix(h.yaw,g.yaw,f);h.anchor=false
 }
 a.gait=mix(a.gait,b.gait,f);a.stride=null
 a.yaw=mix(a.yaw,b.yaw,f);a.pitch=mix(a.pitch,b.pitch,f)+.107*sin(tau*u)
 a.roll=mix(a.roll,b.roll,f)-.124*pulse(u)
 return a
}
export function pose(q){
 let p=q.move==='leap'||q.move==='launch'?hop(q):q.at===palm||q.at===takeoff?onPalm(q):hang(q)
 // A hand in flight can yield to the joint limit. Loaded grips remain on the surface.
 for(let i=0;i<2;i++){
  let h=p.hands[i],s=i*2-1
  if(h.anchor)continue
  let root=shoulderPoint(p,s)
  let w=V(.068*sin(h.roll),-.068*cos(h.roll),.082).applyAxisAngle(atEye,h.yaw)
  let a=h.point.clone().add(w).sub(root),d=a.length()
  if(d>.546)h.point.copy(a.setLength(.546).add(root).sub(w))
 }
 if(q.fail){
  let f=q.fallAge
  let catchLine=fade(.76,1.175,f),haul=fade(1.142,1.905,f)
  let brake=Math.min(.76,f),load=Math.max(0,f-.76),pull=.257*(1-Math.exp(-7*load))
  let y=4.905*brake*brake+(.962*pull*4.33+.231*Math.sin(13*load)*Math.exp(-2.797*load))-3.55*haul
  let z=2.76*brake+pull*1.54-2.37*haul
  p.roll+=.206*Math.sin(f*4.03)*(1-haul)
  p.hip.x+=.057*Math.sin(5.36*f)
  p.hip.z+=.091*Math.sin(3.43*f)
  for(let m of [p.hip,p.head,p.shoulder,...p.feet])m.add(V(0,-y,z))
  for(let i=0;i<2;i++){
   let ph=p.hands[i]
   ph.point.add(V(0,-y,z)).lerp(p.shoulder.clone().add(V((i*2-1)*.257,-.26,-.418)),fade(0,.26,q.fallAge));ph.closed=1-fade(0,.139,q.fallAge);ph.anchor=false;ph.roll=.116*(i*2-1);ph.yaw=.04
   if(i===1){
    ph.point.lerp(p.shoulder.clone().add(V(.196,.115,-.41)),catchLine)
    ph.closed=1-fade(0,.139,f)+.864*fade(.911,1.21,f)
   }else ph.point.y+=.21*catchLine
  }
  p.pitch=mix(p.pitch,-1.13,fade(0,.711,q.fallAge))+.731*catchLine
 }
 return p
}

