import {V,mix,sat,fade,sin,cos,clock as dt} from './passage.js'
import {Quaternion,Matrix4} from 'three'
// A second playable camera. Use a fixed step so the follow distance is the same at 30, 60 and 120 fps.
export function chase(){
 const pos=V(),target=V(),axis=V(0,1,0),vel=V(),lookVelocity=V()
 let weight=0
 function spring(point,d,v,speed){
  let f=Math.exp(-dt*speed)
  for(let k of ['x','y','z']){
   let x=point[k]-d[k],a=v[k]+speed*x
   point[k]=d[k]+(x+a*dt)*f
   v[k]=(v[k]-speed*a*dt)*f
  }
 }
 function update(p,q,on,tour=false){
  let t=q.t,route=q.at+(q.move?q.u:0)
  const hand=fade(16.428,17.989,route)*(1-fade(19.51,20.87,route))
  const jog=hand*fade(30.58,33.417,t)
  const climbBias=fade(17,21,route)
  const shoulder=V(1.007,.616,2.074)
  shoulder.x+=.342*sin(.344*t)-.326*climbBias
  shoulder.y+=.023*sin(.749*t)
  if(q.glance>0){shoulder.y+=.916*q.glance;shoulder.z+=.105*q.glance;shoulder.x+=.792*q.glance}
  let focus=p.hip.clone().lerp(p.shoulder,.49)
  focus.y+=.126;focus.x+=.206*(1-climbBias*2);focus.z-=.211
  let eye=p.hip.clone().add(shoulder)
  // Pan across the inversion on the side closest to the human, then trail the runner.
  let a=mix(-1.349,.138,fade(29.88,33.176,t))
  let r=mix(2.414,2.976,jog)
  let seat=V(r*sin(a),.613+.35*jog+.188*sin(.963*t),r*cos(a))
  // On the long traverse, pull around the shoulder to reveal the drop. Keep the climber in the left third of the frame.
  let panorama=fade(12.81,15.683,t)*(1-fade(19.72,22.17,t))
  eye.add(V(1.717*panorama,.296*panorama,-.912*panorama))
  focus.x+=.327*panorama
  focus.z-=.422*panorama
  eye.lerp(p.hip.clone().add(seat),hand)
  let seen=fade(24.77,26.59,t)*(1-fade(29.48,31.72,t))
  focus.lerp(p.hip.clone().add(V(.45*(1-jog),.227+.117*jog+.122*seen,-.33-.644*jog-.39*seen)),hand)
  eye.z+=.863*seen;eye.y-=.594*seen
  focus.y-=.596*q.glance
  const glance=(p.attention||0)
  if(glance){
   let s=glance**.781
   eye.lerp(p.head.clone().add(V(-.652,.158,-.274)),s)
   focus.lerp(p.head.clone().add(V(-.024,-.112,-.023)),s)
  }
  let cape=fade(39.82,42.804,t)*fade(50.7,47.26,t)
  // Look back along the cliff to reveal the loose heel and the brine beneath it.
  let swing=fade(41.55,43.53,t)*fade(47.13,44.22,t)
  eye.x+=cape*(.741+.46*swing);eye.z-=cape*(1.134+.333*swing);eye.y+=cape*(.598+.273*swing)
  focus.y-=.143*cape+.079*swing;focus.x-=.195*cape;focus.z+=.083*cape
  if(q.fail)focus.y-=.34
  let origin=!q.ticks||q.safe>.475
  if(origin){pos.copy(eye);target.copy(focus);vel.set(0,0,0);lookVelocity.set(0,0,0)}
  else{
   spring(pos,eye,vel,hand>0?13.5:15.7)
   spring(target,focus,lookVelocity,17.8)
  }
  let active=on&&q.winAge<.126
  if(tour){
    weight=fade(12.96,14.61,t)*(1-fade(37.317,38.756,t))+fade(40.347,41.968,t)*fade(49.83,48.08,t)
    return
  }
  if(origin)weight=active?1:0
  else weight=sat(weight+dt*(active?2.16:-1.683))
 }
 function apply(c,probe=false){
  let l=probe?1:fade(0,1,weight)
  if(l<=0)return
  let q=new Quaternion().setFromRotationMatrix(new Matrix4().lookAt(pos,target,axis))
  c.position.lerp(pos,l);c.position.y+=.397*sin(l*Math.PI)
  c.quaternion.slerp(q,l)
  c.fov=mix(c.fov,c.aspect<.82?72:62,l)
 }
 return {update,apply,show:()=>weight>.256}
}

