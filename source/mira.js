import {T,V,mat,mesh,group,box,oval,drum,rod,thread,paint,bake,clamp,sat,mix,pi,tau,cos,sin,fade,noise,seeded} from './foundry.js'
import {grid,tor,coin,spun,along,hinge} from './forms.js'
import {finish} from './kiln.js'
import {palm,takeoff} from './passage.js'
import {pelvisPoint} from './body.js'
import {crumple} from './wrack.js'
function moccasin(p,k,s){
 let foot=group(p)
 let top=[[-.067,.046,.102,0,-.045],[-.036,.051,.131,0,-.059],[-.008,.052,.129,0,-.059],[.014,.05,.106,0,-.039],[.051,.045,.072,0,-.015],[.104,.056,.06],[.119,.053,.058],[.12,.041,.045]]
 spun(foot,k.base,top,24,.76)
 spun(foot,k.rubber,[[-.081,.04,.113,0,-.054],[-.076,.054,.14,0,-.058],[-.058,.055,.14,0,-.058],[-.043,.056,.137,0,-.057],[-.021,.052,.138,0,-.056],[-.018,.048,.125,0,-.056]],24,.74)
 spun(foot,k.amber,[[-.057,.0555,.141,0,-.058],[-.052,.056,.141,0,-.058]],24,.72)
 oval(foot,k.rubber,0,-.023,-.159,.053,.028,.046)
 for(let j=0;j<7;j++)box(foot,k.rubber,0,-.081,-.161+j*.033,j<1?.077:.094,.008,.024)
 box(foot,k.tan,0,.027,-.085,.06,.02,.113,.008).rotation.x=.497
 for(let j=0;j<5;j++)for(let d of [-1,1]){
  let x=d*.033,y=.008+j*.009,z=-.128+j*.0152
  oval(foot,k.gold,x,y,z,.005,.006,.007)
  thread(foot,k.label,[V(x,y,z),V(0,y+.016,z+.006),V(-x,y+.0091,z+.0155)],.00253,5)
 }
 for(let j=0;j<2;j++)spun(foot,j?k.suit:k.hide,[[.064+j*.019,.054,.066],[.085+j*.017,.055,.064]],18,.78)
 box(foot,k.amber,.051*s,.0833,0,.009,.038,.057,.003)
 bake(foot);return foot
}
function legs(p,k){
 const pair=[-1,1].map(s=>{
 let shoe=moccasin(p,k,s),thigh=group(p),shin=group(p)
 spun(thigh,k.base,[[-.13,.052,.061],[-.06,.078,.083],[0,.089,.092],[.21,.096,.105,0,0,.03,.046],[.32,.093,.092,0,0,.21,.036],[.58,.081,.082,0,0,.39,.042],[.81,.079,.081],[.95,.072,.077],[1,.068,.071],[1.113,.052,.058],[1.139,.034,.045]],22,.93)
 spun(thigh,k.band,[[.267,.101,.108],[.354,.099,.096]],20)
 box(thigh,k.rubber,.079*s,.312,-.033,.05,.113,.067,.012)
 box(thigh,k.gold,.088*s,.314,-.068,.022,.039,.008,.003)
 box(thigh,k.base,.083*s,.57,.001,.04,.257,.117,.017)
 box(thigh,k.rubber,.091*s,.492,.001,.04,.117,.13,.01)
 box(thigh,k.verdigris,.111*s,.503,0,.007,.043,.097)
 for(let z of [-1,1])box(thigh,k.gold,.115*s,.504,.031*z,.009,.022,.01)
 spun(shin,k.base,[[-.118,.044,.045],[-.029,.065,.067],[.067,.067,.066,0,0,.1,.041],[.16,.071,.07],[.23,.071,.075,0,.006,.13,.046],[.394,.067,.066,0,.011],[.59,.055,.067,0,.005,.22,.036],[.647,.061,.061],[.693,.053,.06],[.79,.059,.053,0,0,0,.058],[.918,.048,.046],[1.04,.031,.034]],22)
 for(let j of [.144,.521])spun(shin,k.hide,[[j,.075-j*.01,.082-j*.008],[j+.051,.076-j*.01,.082-j*.008]],22)
 oval(shin,k.rubber,0,.012,-.048,.065,.214,.043)
 oval(shin,k.tan,0,.017,-.071,.058,.158,.029)
 for(let i=0;i<3;i++)box(shin,k.band,0,-.043+i*.069,-.101,.073,.018,.006)
 bake(thigh);bake(shin)
 return function(p,q){
  let hip=pelvisPoint(p,s),foot=p.feet[s<0?0:1].clone()
  let delta=foot.clone().sub(hip),d=delta.length()
  if(d>.898)foot.copy(hip).add(delta.setLength(.898))
  let yaw=p.waist||0
  let axis=V(s*(.19+.39*(1-p.gait)),.137,-1).applyAxisAngle(V(0,1,0),yaw)
  let knee=hinge(hip,foot,.46,.441,axis)
  along(thigh,hip,knee,V(0,0,1));along(shin,knee,foot,V(0,0,1))
  // Segment coordinates run toward the foot, hence a local negative X on the outside.
  shoe.position.copy(foot)
  shoe.rotation.set(p.stride?p.stride[s<0?0:1].angle:-.031-.62*(p.flight||0)+(p.resist||0)*s*.58,s*(-.151+.102*p.gait)+yaw*(1-p.gait),.027*s-.102*(p.flight||0))
 }
 })
 return (a,q)=>pair.forEach(f=>f(a,q))
}
function harness(p,k){
 let root=group(p),coil=group(p)
 spun(root,k.base,[[-.076,.138,.12],[-.023,.171,.128],[.087,.165,.109],[.125,.155,.095]],24,.85)
 spun(root,k.rubber,[[.023,.179,.137],[.115,.172,.12]],28,.83)
 for(let y of [.034,.098])spun(root,k.thread,[[y,.177,.138],[y+.003,.177,.137]],28)
 box(root,k.brass,0,.076,-.131,.114,.072,.025,.009)
 box(root,k.iron,0,.076,-.146,.089,.047,.006,.004)
 box(root,k.gold,0,.076,-.152,.032,.016,.009,.004)
 for(let s of [-1,1]){
  for(let i=0;i<3;i++){
   let c=tor(root,i%2?k.iron:k.copper,s*(.168+.012*i),-.01,.036*i-.033,.047,.005,18,6)
   c.rotation.y=1.2;c.rotation.z=s*.48;c.scale.y=1.56
  }
  box(root,k.hide,s*.166,.077,-.063,.041,.105,.061,.011).rotation.y=-s*.69
 }
 for(let i=0;i<4;i++){let b=tor(coil,k.rope,0,0,.018*i,.084,.009,30,7);b.scale.y=1.56;b.rotation.z=.39}
 box(coil,k.band,-.035,.104,.024,.044,.078,.086,.009).rotation.z=.39
 // Keep the spare line tight to the harness. A leather keeper and stitches stop the rope reading as a solid orange hoop.
 for(let i=0;i<6;i++)box(coil,k.label,-.057+i*.009,.104,.066,.005,.021,.005,.001).rotation.z=.39
 for(let s of [-1,1]){
  let buckle=tor(root,k.gold,s*.171,.051,.056,.025,.0041,18,6)
  buckle.rotation.y=s*1.214;buckle.scale.y=1.46
  rod(root,k.copper,V(s*.171,.052,.079),V(s*.171,.066,.042),.004,.003)
 }
 bake(root);bake(coil)
 return (p,q)=>{
  root.position.copy(p.hip);root.rotation.y=(p.waist||0)-p.roll-.102*q.pend
  coil.position.copy(p.hip).add(V(-.112,-.048,.154).applyAxisAngle(V(0,1,0),root.rotation.y))
  coil.rotation.x=.122*cos(4*q.age)+q.pend*.83-.314*(p.flight||0);coil.rotation.y=root.rotation.y;coil.rotation.z=p.roll-.06+.093*p.gait*sin(q.progress*tau*9)
 }
}
function jacket(parent,k){
 let g=group(parent)
 spun(g,k.suit,[[-.01,.162,.117],[.1,.177,.125],[.19,.175,.113,0,0,-.05,.043],[.283,.166,.11,0,0,.193,.026],[.343,.177,.114,0,0,.101,.051],[.46,.163,.105,0,0,-.09,.032],[.64,.177,.131,0,-.009,-.092,.014],[.807,.186,.13,0,-.008],[.919,.201,.117],[1,.186,.094],[1.072,.123,.082],[1.125,.086,.074],[1.139,.019,.016]],32,.94)
 for(let s of [-1,1]){
  oval(g,k.suit,.152*s,.939,.002,.078,.181,.094)
  let strap=[[.17,.09,.028],[.145,.24,-.089],[.118,.56,-.107],[.114,.796,-.124],[.107,.904,-.118],[.095,1,-.109],[.089,1.075,-.092],[.091,1.144,-.042],[.1,1.139,.034],[.102,1.056,.087],[.119,.986,.112],[.101,.764,.123],[.13,.42,.089],[.17,.09,.028]]
  let weave=finish('cloth',0x443832,.87,.185,.88,[.61,6.17]);weave.side=T.DoubleSide
  for(let off of [-.018,.018]){
   let rows=strap.slice(1,11).map(([x,y,z])=>V(s*(x+off),y,z+Math.sign(z)*.006))
   thread(g,k.tan,rows,.0026,5)
   for(let j=0;j<20;j++){
    let f=j/20*4.86,a=Math.floor(f),p=rows[a].clone().lerp(rows[a+1],f-a),b=rows[a].clone().lerp(rows[a+1],f-a+.104)
    p.z-=.0027;b.z-=.0027;rod(g,k.label,p,b,.00097,.00087,4)
   }
  }
  mesh(g,grid(5,strap.length-1,(u,v,i,j)=>{let [x,y,z]=strap[j];return V(s*(x+.046*(u-.5)),y,z-.009*sin(u*pi))}),weave)
  box(g,k.iron,.114*s,.737,-.133,.06,.092,.018,.007)
  box(g,k.amber,.114*s,.737,-.144,.047,.064,.007,.003)
  box(g,k.rubber,.114*s,.737,-.148,.038,.046,.006,.003)
  box(g,k.copper,.114*s,.745,-.151,.013,.047,.005,.003)
  for(let i=0;i<2;i++)box(g,k.iron,.114*s,.62-i*.028,-.124,.054,.012,.014,.003)
  for(let j=0;j<4;j++)box(g,k.thread,s*(.092+.012*j),.519,-.121,.004,.019,.005)
  for(let j=0;j<3;j++){
   let yy=.264+j*.055
   thread(g,k.amber,[V(s*.02,yy-.016,-.116),V(s*.043,yy+.013,-.118),V(s*.064,yy+.024,-.115),V(s*.092,yy+.037,-.102)],.00182,4)
  }
  box(g,k.hide,s*.138,.463,-.103,.063,.17,.028,.008).rotation.y=-s*.6
 }
 let line=[[0,.25,-.11],[0,.387,-.112],[0,.561,-.132],[0,.77,-.142],[0,.96,-.11],[0,1.09,-.083]]
 thread(g,k.amber,line.map(a=>V(...a)),.013,6)
 thread(g,k.hide,line.map(a=>V(a[0],a[1],a[2]-.009)),.008,6)
 // Embroidered watch badge and brass zip. Scale Y for the length of the spine rig.
 let badge=group(g,-.056,.756,-.138);badge.scale.y=1.94;badge.rotation.y=.266
 coin(badge,k.rubber,0,0,0,.03,.004,31)
 tor(badge,k.thread,0,0,-.0025,.0273,.00131,29,5)
 rod(badge,k.label,V(0,-.015,-.0046),V(0,.01,-.0046),.0072,.0041,5)
 box(badge,k.suit,0,.011,-.005,.014,.006,.004)
 for(let j of [-1,1]){
  rod(badge,k.suit,V(j*.009,.011,-.005),V(j*.021,.014,-.005),.00121,.00312,5)
  for(let i=0;i<3;i++)box(badge,k.verdigris,j*(.007+.005*i),-.013+.001*sin(i*3),-.006,.005,.002,.003)
 }
 for(let i=0;i<40;i++){
  let y=.239+i*.0191,z=-.117-(y<.56?fade(.38,.56,y)*.022:y<.771?.029:.028-.034*fade(.763,.963,y))
  box(g,k.brass,i%2?-.0034:.0034,y,z-.007,.0089,.008,.003)
 }
 box(g,k.gold,0,.916,-.129,.017,.041,.013,.004)
 let pull=tor(g,k.brass,0,.899,-.138,.0097,.0024,18,6);pull.scale.y=2.86
 bake(badge)
 box(g,k.base,0,.731,.131,.234,.526,.102,.049)
 box(g,k.suit,0,.756,.183,.201,.383,.043,.021)
 // Rescue line reel with four keepers, twin buckles and a narrow high visibility tab.
 box(g,k.tan,0,.833,.209,.191,.184,.023,.011)
 box(g,k.band,0,.815,.223,.181,.118,.007,.003)
 box(g,k.iron,0,.766,.225,.188,.021,.009)
 box(g,k.amber,0,.663,.208,.182,.032,.011)
 box(g,k.rubber,0,.604,.208,.178,.078,.024,.009)
 for(let s of [-1,1]){
  box(g,k.band,.064*s,.741,.223,.023,.419,.016,.005)
  for(let y of [.686,.878]){
   box(g,k.gold,.064*s,y,.233,.035,.038,.009,.004)
   box(g,k.rubber,.064*s,y,.24,.027,.026,.006,.003)
   box(g,k.copper,.064*s,y,.244,.004,.027,.005,.001)
  }
  for(let j=0;j<7;j++)box(g,k.tan,.064*s,.533+.0171*j,.235,.005,.008,.002)
  box(g,k.suit,s*.123,.752,.155,.031,.243,.072,.013)
  box(g,k.hide,s*.123,.801,.159,.033,.081,.075,.016)
  box(g,k.thread,s*.126,.712,.194,.015,.017,.007)
 }
 for(let j=0;j<3;j++){
  box(g,k.label,(j-1)*.025,.605,.221,.012,.034,.006,.002).rotation.z=-.214
 }
 for(let [m,r,z] of [[k.deep,.042,.233],[k.gold,.035,.238],[k.deep,.027,.241],[k.light,.014,.245]]){
   let o=coin(g,m,0,.813,z,r,.006,19);o.scale.z*=1.879
 }
 thread(g,k.rope,[V(.104,.667,.19),V(.143,.585,.166),V(.161,.396,.124),V(.146,.251,.086),V(.139,.086,.055)],.0084,7)
 for(let s of [-1,1]){
  for(let j=0;j<3;j++){
   let height=.323+j*.062
   let line=[V(s*.173,height,.026),V(s*.143,height+.014,.066),V(s*.091,height+.008,.102),V(s*.057,height-.038,.12)]
   thread(g,k.amber,line,.00186,5)
  }
 }
 crumple(g,k.suit,.772);bake(g)
 return p=>along(g,p.hip,p.shoulder,V(sin(p.twist||0),0,cos(p.twist||0)))
}
export function physique(parent,k){
 let body=group(parent),foot=legs(body,k),belt=harness(body,k),top=jacket(body,k)
 return (p,q)=>{foot(p,q);belt(p,q);top(p)}
}

