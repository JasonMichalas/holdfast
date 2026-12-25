import {V,pi,tau,sin,cos,abs,clamp,sat,mix,smooth,fade,bump,pulse,turn,wake,node,runPad,contactPoint,ledges,clock as dt,sideFor,track,lid,cheek,cross,line,jump,palm,takeoff,ear,brow,release,isRest} from './passage.js'
export function fresh(){
 return {t:0,age:0,ticks:0,at:0,glance:0,hang:0,swingAge:0,guard:0,dry:false,spray:false,free:1,launchBonus:0,from:0,to:0,u:0,length:0,hand:1,progress:0,running:false,runV:0,move:'',lastGrip:0,fallAge:0,fail:'',deaths:0,won:false,winAge:0,finish:0,broken:0,used:0,tired:.03,other:false,charge:0,hike:0,lean:0,leanV:0,pend:0,omega:0,checkpoint:0,safe:0,next:null,reach:null,log:[],cue:0,flock:0,climbs:0,actionAge:0}
}
function record(q,type,info=''){q.log.push({type,at:q.at,t:+q.age.toFixed(5),world:+q.t.toFixed(5),info})}
export function input(q,type,side=0,alt=null){
 if(q.won||q.fail)return
 q.next={type,side,alt,by:q.age+.29}
}
export function pilot(q){
 if(q.fail||q.won)return {}
 if(q.at===palm){return {w:q.t>track[palm],s:q.t>27.53&&q.t<28.996}}
 let j=q.at
 if(!q.move&&q.t>=track[j])input(q,j===jump||j===takeoff?'spring':'reach',sideFor[j+1],false)
 return {shift:j===25&&q.t>43.62,e:j===7&&q.t>8.351&&q.t<10.036,s:(j===jump||j===takeoff||j===2)&&!q.move&&q.t>=track[j]-.47,w:j===6||j===11||j===16||j===30,a:j===5||j===21||j===25,d:j===7||j===14}
}
function drop(q,why){
 if(q.fail||q.won)return
 q.fail=why;q.fallAge=0;q.deaths++;q.next=null;record(q,'lost',why)
}
function rescue(q){
 let c=q.checkpoint
 let t=({0:0,7:9.1,17:22.45,18:30.3,20:36.64,27:46.31})[c]||0
 let age=q.age,log=q.log,deaths=q.deaths,n=q.ticks
 Object.assign(q,fresh(),{t,at:c,from:c,to:c,age,log,deaths,ticks:n,checkpoint:c,safe:.49,broken:c>12?2:0})
 record(q,'rescued')
}
function go(q,{type,side,alt},keys){
 let j=q.at
 if(j===jump||j===takeoff){
  if(type!=='spring'){q.signal='leap';q.cue=1.55;return}
  q.move=j===jump?'leap':'launch';q.length=j===jump?.989:.974;q.u=0;q.to=j+1;q.from=j
  q.power=q.charge;let t=q.t+q.length
  let d=node(j,q.t).distanceTo(node(j+1,t))
  q.miss=d>(j===jump?3.807:2.80)+q.power*.46
  q.hand=j===jump?1:-1;record(q,'jump',q.hand);return
 }
 if(j===palm||j===release)return
 if(type==='slip'){drop(q,'Let go');return}
 if(j===cross-1)q.other=alt??!!keys.a
 q.from=j;q.to=j+1
 let prev=node(j,q.t,q.other),next=node(j+1,q.t,q.other),span=prev.distanceTo(next)
 q.hand=q.hang>.001?q.free:side||sideFor[j+1]
 q.launchBonus=fade(.46,1,q.hang)
 q.length=clamp(.565+span*.43,.71,.99)
 if(j===2)q.length=1.128
 if(j===14)q.length=1.03
 if(j===release-1)q.length=1.015
 q.length*=1-.146*q.launchBonus
 q.power=Math.max(q.charge,type==='spring'?1:0)
 q.move='reach';q.u=0;q.omega+=.56*q.hand
 q.climbs++;q.actionAge=0;record(q,'reach',q.hand)
}
function settle(q){
 q.at=q.to;q.from=q.to;q.move='';q.u=0;q.lastGrip=q.age;q.actionAge=0;q.omega+=.53*q.hand
 if(isRest(q.at)){
  if(q.at!==takeoff&&q.at!==release)q.checkpoint=q.at
  q.tired=.03
 }else q.tired=Math.max(0,q.tired*.32-.013)
 if(q.at===release){q.won=true;q.finish=q.age;q.next=null;record(q,'latch');return}
 if(q.at===palm||q.at===ear)record(q,'land')
}
export function step(q,keys={}){
 let before=q.t
 let onRope=q.at===line||q.at===25
 const swing=onRope&&keys.shift&&!q.fail&&!q.move
 if(swing&&q.hang===0){q.swingAge=0;q.free=sideFor[q.at+1];q.omega+=1.17*q.free;record(q,'unhook',q.free)}
 q.hang=sat(q.hang+dt*(swing?3.75:q.move?-3.62:-3.24))
 if(q.hang>0)q.swingAge+=dt
 const out=keys.e&&q.at===7&&!q.fail&&!q.move
 q.glance=clamp(q.glance+dt*(out?1.149:-1.236),0,1)
 q.age=(++q.ticks)*dt;q.t+=dt;q.actionAge+=dt;q.cue=Math.max(0,q.cue-dt);q.safe=Math.max(0,q.safe-dt)
 if(q.broken)q.broken+=dt
 if(q.fail){
  let a=q.fallAge;q.fallAge+=dt
  if(a<.68&&q.fallAge>=.68)record(q,'dunk')
  if(a<1.17&&q.fallAge>=1.17)record(q,'winch')
  if(q.fallAge>=1.725)rescue(q)
  return q
 }
 if(q.won){
  q.winAge+=dt;if(!q.flock&&q.winAge>.625){q.flock=1;record(q,'flock')}
  return q
 }
 if(before<.19&&q.t>=.19)record(q,'eye')
 if(before<25&&q.t>=25)record(q,'surge')
 if(q.t>60){drop(q,'The last tide');return q}
 if(q.t>28.45&&q.at<18&&q.move!=='leap'){drop(q,'The turning tide');return q}
 if(q.at===lid&&!q.move&&q.t>8.87){drop(q,'Eyelid shut');return q}
 q.charge=sat(q.charge+dt*((keys.s&&!q.move&&q.at!==palm)?3.1:-4.8))
 q.guard=sat(q.guard+dt*((q.at===palm&&q.t>26.73&&q.t<30.34&&keys.s)?2.84:-2.36))
 q.hike+=((keys.w?1:0)-q.hike)*dt*10
 let goal=(+!!keys.d- +!!keys.a)*.201
 q.leanV+=dt*((goal-q.lean)*56-10*q.leanV)
 q.lean+=dt*q.leanV;q.omega+=dt*(-23*sin(q.pend)-q.omega*(3.93-2.441*q.hang)+4*q.leanV+q.hang*q.free*4.31*Math.cos(q.actionAge*4.26));q.pend+=dt*q.omega
 if(q.next&&q.next.by<q.age)q.next=null
 if(q.next&&!q.move&&!q.safe){
  let n=q.next;q.next=null
  if(n.type==='slip'){drop(q,'Let go');return q}
  go(q,n,keys)
 }
 if(q.at===palm){
  if(!q.spray&&q.t>=28.447){
   q.spray=true;q.dry=q.guard>.746
   record(q,q.dry?'shelter':'soaked')
  }
  if(q.t>(q.dry?31.68:32.2)&&keys.w)q.running=true
  if(q.running){
   let prev=q.progress;q.runV=Math.min(3.21,q.runV+dt*6.71)
   q.progress=sat(q.progress+dt*q.runV/8.08)
   if(Math.floor(q.progress*9)>Math.floor(prev*9))record(q,'stride',Math.floor(q.progress*9)%2?1:-1)
   if(q.progress===1){q.to=takeoff;settle(q);q.running=false}
  }
 }
 if(q.at===12&&!q.other&&q.age-q.lastGrip>1.49){q.broken=dt;record(q,'break');drop(q,'Broken tile');return q}
 if(q.move){
  let u=q.u;q.u=sat(q.u+dt/q.length)
  if(q.miss&&q.u>.63){drop(q,'Missed the palm');return q}
  if(q.u>.551&&u<=.551){
   record(q,ledges[q.to][3]==='line'?'rope':'grip',q.hand)
   if(q.from===12&&!q.other){q.broken=dt;record(q,'break')}
  }
  if(q.u>.865&&u<=.865&&q.move==='reach')record(q,'toe',-q.hand)
  if(q.u>=1)settle(q)
 }else if(!isRest(q.at)){
  q.tired=sat(q.tired+dt*(q.at===line||q.at===25?.319:.154)*(1+.63*q.hang)*(keys.w?.69:1))
  if(q.tired>=1)drop(q,'Grip fatigue')
 }else q.tired=Math.max(0,q.tired-.32*dt)
 return q
}

