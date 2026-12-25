import {T,V,mat,mesh,group,box,oval,drum,rod,thread,paint,bake,clamp,sat,mix,pi,tau,cos,sin,fade,noise,seeded} from './foundry.js'
import {grid,tor,coin,spun} from './forms.js'
import {faceZ} from './passage.js'
import {tidalEye} from './tidemill.js'
import {finish} from './kiln.js'
// The second eye belongs to the far side of the peninsula. The route runs past the near one.
export function headland(parent,k){
 let art=group(parent),jaw=group(parent),far=group(parent,-6.02,0,-1.45),features=group(parent),dome=group(parent),random=seeded(2815)
 far.rotation.y=-.468
 let second=tidalEye(far,k)
 let stone=finish('fired',0xdfd7b4,.93,.14,.68,[3,3]),jade=finish('fired',0x1d6265,.89,.23,.69,[3,3])
 // Sculpted nose bridge anchored at the brow. The polished heel breaks into three ceramic plates.
 let cheek=group(parent,-3.62,-.09,-2.61)
 let mask=spun(cheek,stone,[[-3.482,.13,.246,0,.573],[-3.27,.431,.748,0,1.083],[-3.054,.592,1.002,0,1.214],[-2.544,.683,.99,0,1.111],[-1.714,.526,.8,0,.94],[.03,.381,.665,0,.779],[.82,.361,.701,0,.53],[1.687,.521,.788,0,.318],[2.312,.912,.621,0,.21],[2.603,1.57,.154,0,-.116]],40,.61)
 for(let s of [-1,1]){
  oval(cheek,k.green,.671*s,-2.94,1.013,.628,.44,.78)
  oval(cheek,k.deep,.678*s,-3.117,1.608,.32,.161,.14)
  thread(cheek,k.gold,[V(.328*s,2.1,1.02),V(.286*s,1.66,1.086),V(.277*s,.39,1.368),V(.314*s,-1.186,1.637),V(.517*s,-2.408,1.964),V(.524*s,-2.81,2.114)],.044,7)
  let brow=group(cheek)
  let path=[V(.08*s,1.981,.977),V(1.09*s,2.342,.68),V(2.89*s,2.91,s===1?.795:-.614),V(4.44*s,2.821,s===1?.544:-1.528),V(5.773*s,3.719,s===1?-.82:-2.893)]
  for(let i=0;i<4;i++)thread(brow,[k.copper,k.gold,k.deep,jade][i],path.map(v=>V(v.x,v.y+.176*i,v.z-.083*i)),[.136,.069,.171,.229][i],10)
  bake(brow)
 }
 // Long maritime mouth, jaw scales and verdigris sockets.
 let chin=group(parent,-3.45,-4.59,-2.68)
 oval(chin,jade,0,-1.526,-1.37,4.089,3.24,2.922)
 oval(chin,jade,0,-3.71,-1.913,3.551,1.89,2.37)
 let lip=Array.from({length:16},(_,j)=>{
  let x=(j/15-.5)*5.5
  return V(x,-.018*x*x-.163+.254*Math.exp(-((x*.97)**2))-.173*Math.exp(-((x*3.4)**2)),1.795-.155*x*x+.22*x)
 })
 for(let [m,s,r] of [[k.deep,-.136,.184],[k.brass,0,.102],[k.copper,.11,.08],[k.verdigris,-.481,.19],[k.gold,-.671,.039]])thread(chin,m,lip.map(p=>p.clone().add(V(0,s,0))),r,10)
 for(let j=0;j<21;j++){
  let a=(j/20-.5)*2.87
  let g=group(chin,3.98*sin(a),-1.973,2.72*cos(a)-1.262)
  g.rotation.y=a
  let l=2.329+.732*cos(a)+.673*sin(3.21*j)
  rod(g,j%2?k.deep:k.green,V(0,.29,0),V(-.23*sin(a),-l,-.36),.284,.111,10)
  rod(g,k.gold,V(0,.29,.269),V(-.23*sin(a),-l,-.217),.033,.013,6)
  coin(g,k.brass,0,-.104,.263,.164,.109,10)
  coin(g,k.gold,0,-.104,.336,.11,.074,6)
  bake(g)
 }
 bake(chin);bake(cheek)
 // Huge paired resonators at the ears.
 for(let s of [-1,1]){
  let drum=group(art,s<0?-10.69:5.642,1.3,-8.633)
  drum.rotation.y=s*1.036
  for(let [m,r,z,d] of [[k.deep,4.08,0,.49],[k.gold,3.73,.19,.132],[k.copper,3.379,.31,.277],[k.green,3.062,.146,.271],[k.iron,2.4,.02,.69],[k.gold,1.98,.17,.164]]){
   tor(drum,m,0,0,z,r,d,72,8)
  }
  for(let j=0;j<30;j++){
   let a=tau*j/30
   let o=box(drum,k.brass,3.595*sin(a),3.595*cos(a),.642,.28,.969,.28)
   o.rotation.z=-a
   coin(drum,j%3?k.gold:k.copper,3.61*sin(a),3.61*cos(a),.825,.151,.117,8)
  }
  coin(drum,k.cobalt,0,0,.09,2.48,.46,48)
  coin(drum,k.brass,0,0,.37,1.45,.235,48)
  coin(drum,k.glaze,0,0,.53,1.194,.229,48)
  bake(drum)
 }
 // Curved headpiece. Raised lines stop short of the traversable copper seam.
 const profile=(a,y)=>V(-2.358+8.32*sin(a),y,-10.387+(y>9?6.921:7.142)*cos(a))
 oval(dome,k.deep,-2.647,7,-10.294,9.34,6.38,6.128)
 for(let [m,h,r,s] of [[k.deep,10.05,.94,.89],[k.copper,10.86,.48,.87],[k.gold,11.39,.169,.855],[jade,11.834,.4,.809],[k.brass,12.422,.237,.803],[k.green,12.854,.212,.72]]){
  let a=tor(dome,m,-2.89,h,-10.862,8.93*s,r,112,8)
  a.rotation.x=pi/2;a.scale.y=.847
 }
 // A tidal fan crown made from ceramic vanes with copper spines.
 for(let j=-15;j<=15;j++){
  let a=j*.115,x=-3.44+7.61*sin(a),z=-10.64+5.733*cos(a),y=11.341+.573*cos(a*3)
  let vane=group(dome,x,y,z)
  vane.rotation.y=a;vane.rotation.z=-a*.26;vane.rotation.x=-.19
  let h=2.264+Math.max(0,cos(a*3))*1.56+(j%3===0?1.07:0)
  let core=spun(vane,j%2?k.green:k.cobalt,[[-.38,.425,.431],[.83,.453,.288],[h*.76,.341,.215],[h,.053,.066]],12,.65)
  rod(vane,k.gold,V(0,.064,.369),V(.012,h+.112,.071),.048,.025)
  oval(vane,k.copper,0,h+.118,.066,.131,.211,.132)
  coin(vane,k.brass,0,.6,.357,.236,.13,14)
  coin(vane,k.milk,0,.6,.426,.116,.106,12)
  bake(vane)
 }
 let jewels=group(parent)
 for(let j=-16;j<=11;j++){
  let x=j*.455-2.423,y=7.216+.485*cos(x*.61)
  let [z,r]=[faceZ(x,y)+.135,j%3?.139:.216]
  if(x>1.18)continue
  let slot=group(jewels,x,y,z)
  slot.rotation.y=Math.atan(.16*(x+.73))
  coin(slot,k.deep,0,0,0,r,.134,12)
  tor(slot,k.gold,0,0,.071,r*.769,.023,16,6)
  coin(slot,k.copper,0,0,.077,r*.459,.081,8)
  bake(slot)
 }
 // Fixed decoration can be merged by material without merging either moving eye.
 for(let g of [art,dome,jewels,chin]){
  let list=[];g.updateWorldMatrix(true,true);let inv=g.matrixWorld.clone().invert()
  g.traverse(o=>{if(o.isMesh&&o.parent!==g)list.push(o)})
  for(let o of list){let m=inv.clone().multiply(o.matrixWorld);g.add(o);m.decompose(o.position,o.quaternion,o.scale)}
  bake(g)
 }
 return (t,point)=>second(t,point)
}

