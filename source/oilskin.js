import {T,V,group,mat,mesh,pi,tau,sin,cos,sat,mix,clamp,fade,bump,box,oval,drum,rod,thread,paint,bake} from './foundry.js'
import {spun,grid,along,hinge} from './forms.js'
import {glove} from './hand.js'
import {crumple} from './wrack.js'
export function arms(parent,k){
 let sides=[-1,1].map(sign=>{
  let pose=glove(parent,k,sign),lower=group(parent),upper=group(parent)
  spun(lower,k.suit,[[0,.077,.077],[.053,.081,.079,0,0,.1,.036],[.145,.071,.071,0,0,.13,.025],[.26,.072,.073,0,0,.24,.048],[.293,.07,.07,0,0,.39,.052],[.33,.074,.072,0,0,.28,.05],[.45,.069,.069,0,0,.18,.035],[.57,.066,.065],[.68,.062,.062,0,0,.3,.03],[.77,.061,.06,0,0,.41,.035],[.82,.064,.061,0,0,.54,.035],[.856,.053,.054,0,0,.64,.04],[.89,.063,.058,0,0,.67,.055],[.936,.06,.055,0,0,.71,.023],[.96,.047,.044],[.97,.044,.038]],32,.94)
  for(let [y,m] of [[.48,k.amber],[.51,k.label],[.587,k.amber]])spun(lower,m,[[y,.078-y*.013,.078-y*.013],[y+(m===k.label?.058:.016),.077-y*.013,.077-y*.013]],28,.94)
  spun(lower,k.base,[[.922,.054,.052],[.941,.058,.055],[.958,.055,.05],[1.04,.048,.045],[1.052,.042,.04]],28)
  for(let i=0;i<2;i++)spun(lower,k.amber,[[.951+i*.044,.057-i*.004,.052-i*.004],[.96+i*.044,.056-i*.004,.051-i*.004]],24)
  for(let i=0;i<2;i++)thread(lower,k.amber,[[.13,.073],[.288,.071],[.392,.069],[.67,.062],[.782,.06],[.836,.059],[.859,.053],[.89,.062]].map(([y,r])=>V(sign*r,y,.002+i*.009)),.0016,5)
  spun(upper,k.suit,[[-.067,.056],[-.021,.085],[.14,.087],[.43,.078,.079,0,0,0,.043],[.69,.074,.074,0,0,.19,.031],[.74,.085,.081,0,0,.21,.045],[.82,.071,.071],[.9,.079,.077,0,0,.32,.053],[1,.075],[1.086,.066],[1.17,.029],[1.18,.005]],24)
  spun(upper,k.amber,[[.18,.087],[.21,.087],[.25,.085]],24)
  oval(upper,k.suit,0,.033,0,.086,.277,.087)
  crumple(upper,k.suit,.913);crumple(lower,k.suit,.76)
  bake(upper);bake(lower)
  return (shoulder,hand,stats)=>{
   let wrist=pose(hand.point,hand.yaw??0,hand.roll??0,hand.closed,hand.load??1,stats)
   let elbow=hinge(shoulder,wrist,.304,.254,V(.67*sign,-.77,.35))
   let cuffEnd=wrist.clone().addScaledVector(elbow.clone().sub(wrist).normalize(),.064)
   pose.turn(wrist,elbow,stats.eye||V(0,.121,.537))
   along(upper,shoulder,elbow);along(lower,elbow,cuffEnd,V(0,.35,1))
   return {wrist,elbow,shoulder}
  }
 })
 return (shoulders,hands,stats)=>sides.map((fn,i)=>fn(shoulders[i],hands[i],stats))
}
