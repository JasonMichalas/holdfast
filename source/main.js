import {T,V,group,mat,mesh,pi,tau,sin,cos,sat,mix,clamp,fade,bump,box,oval,drum,rod,thread,paint,bake} from './foundry.js'
import {kiln} from './kiln.js'
import {costume} from './hand.js'
import {arms} from './oilskin.js'

import {scanned} from './exposure.js'
import {readout} from './readout.js'
const c=document.getElementById('flight'),url=new URLSearchParams(location.search),master=url.has('master'),capture=url.has('probe')||master
const renderer=new T.WebGLRenderer({canvas:c,antialias:true,preserveDrawingBuffer:capture,powerPreference:'high-performance'})
renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=.905
renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.enabled=true
const world=new T.Scene(),camera=new T.PerspectiveCamera(67,1,.015,1300)
world.background=new T.Color(0x71a1b3)

const sun=new T.DirectionalLight(0xffe4be,4.42),sky=new T.HemisphereLight(0xc2dcff,0x806a56,.76)
sun.position.set(6,5,3.4);sun.castShadow=true;sun.shadow.mapSize.setScalar(master?4096:2048)
Object.assign(sun.shadow.camera,{left:-2.3,right:2.3,bottom:-2.3,top:2.3,near:.05,far:22})
sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.0011;sun.shadow.bias=-.00004
const fill=new T.DirectionalLight(0xb4d0fb,.534);fill.position.set(-5.4,3.8,-3.2)
const kick=new T.DirectionalLight(0xffcd94,1.674);kick.position.set(-5.4,1.42,3.27)
world.add(sun,sun.target,sky,fill,kick)
function resize(){
 let scale=Math.min(2,devicePixelRatio,Math.sqrt(2950000/(innerWidth*innerHeight)))
 let w=master?3840:Math.round(innerWidth*scale),h=master?2160:Math.round(innerHeight*scale)
 renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()
}
resize();addEventListener('resize',resize)
let k=costume(kiln()),mira=group(world),hands=arms(mira,k)
import {tidalEye,lidPoint} from './tidemill.js'
import {dusk,crystal} from './firmament.js'
world.fog=new T.FogExp2(0xb4bdc8,.00467)
const atmosphere=dusk(world,renderer),vessel=crystal(world,k)
import {guardian} from './coast.js'
import {breakers} from './swell.js'
const giant=guardian(world,k),breaker=breakers(world,k)
import {ports} from './brine.js'
import {bayTowns} from './harbour.js'
const ocean=ports(vessel,k,master),towns=bayTowns(vessel)
import {headland} from './headland.js'
const awake=tidalEye(world,k),twinEye=headland(world,k)
import {equipment} from './purchases.js'
import {cuppedHand} from './colossus.js'
const perches=equipment(world,k),palmRig=cuppedHand(world,k)
camera.layers.enable(2)
import {fresh,step,pilot,input} from './climb.js'
import {pose,shoulderPoint} from './body.js'
import {audioRig,cues} from './sound.js'
const sound=audioRig()
const $=s=>document.getElementById(s)
import {clock as dt,turn,sideFor,track,ledges,palm,jump,takeoff,node,release,ear,cross} from './passage.js'
import {lightTime} from './kiln.js'
import {physique} from './mira.js'
import {mechanic} from './mechanic.js'
const rig=physique(mira,k),face=mechanic(mira,k)
sun.shadow.camera.layers.enable(2)
mira.traverse(o=>{if(o.isMesh)o.layers.set(2)})
import {lighthouse} from './optic.js'
import {birds,lookBack} from './gull.js'
const beam=lighthouse(world,k),flock=birds(world,k)
let aim={x:0,y:0,dx:0,dy:0,used:false},touch=false
import {chase} from './pursuit.js'
import {rescueFX} from './salvage.js'
import {spindrift} from './drip.js'
const salt=spindrift(world)
const rescue=rescueFX(world,k)
let failAt=Number(url.get('fall'))||-1
const follow=chase()
let watch=url.has('follow'),directed=!watch&&!url.has('eye')
let booting=true
let study=url.get('study'),q=fresh(),p,keys={},started=false,demo=false,paused=false,head=V(),rotation=V(),eyeV=V()
function sync(){
 p=pose(q)
 follow.update(p,q,watch,directed&&(demo||capture||booting))
 if(!q.ticks||q.safe>.475){head.copy(p.head);rotation.set(p.pitch,p.yaw,p.roll);eyeV.set(0,0,0)}
 let glance=fade(.009,.995,q.glance)
 let lookUp=fade(.043,1.214,q.winAge)
 let goal=V(mix(mix(p.pitch,-1.143,glance),.77,lookUp)+aim.dy*(1-lookUp),mix(p.yaw,1.576,glance)+aim.dx*(1-lookUp),p.roll),spring=q.at===palm?13:19
 eyeV.addScaledVector(p.head.clone().sub(head),dt*spring*spring).multiplyScalar(Math.exp(-dt*1.94*spring))
 head.addScaledVector(eyeV,dt);rotation.lerp(goal,1-Math.exp(-dt*9.5))
}
function run(bot=false){
 if(bot&&capture&&q.ticks===2*failAt)input(q,'slip')
 step(q,bot?pilot(q):keys);sync()
}
function orbiter(camera,q,p){
 let {yaw,tilt,zoom}=window.turntable
 let center=p.hip.clone().lerp(p.shoulder,.238)
 let delta=V(Math.sin(yaw)*Math.cos(tilt),Math.sin(tilt),Math.cos(yaw)*Math.cos(tilt)).multiplyScalar(zoom)
 camera.position.copy(center).add(delta)
 camera.lookAt(center);camera.fov=52
}
function fingers(camera,q,p){
 let right=study==='grip',side=right?1:-1
 let hand=p.hands[right?1:0].point
 camera.position.copy(hand).add(V(side*.089,.106,.161))
 camera.lookAt(hand.clone().add(V(0,-.015,.043)));camera.fov=53
}
function shoe(camera,q,p){
 let base=p.feet[0].clone().lerp(p.feet[1],.5)
 camera.position.copy(base).add(V(1.075,.18,.556))
 camera.lookAt(base.clone().add(V(0,.162,0)));camera.fov=51
}
function portrait(camera,q,p){
 let base=p.head.clone().add(V(.003,.003,0))
 let dy=Math.max(0,Math.min(.6,p.yaw*.45))
 camera.position.copy(base).add(V(.24+dy*.10,.073,-.421+dy*.164))
 camera.lookAt(base.clone().add(V(0,-.043,0)));camera.fov=49
}

function draw(i,mode=study){
 study=mode;camera.fov=73
 let t=q.t
 rig(p,q);face(p,q,(study!=='eye'&&follow.show())||study==='chase'||study==='portrait'||study==='turntable'||study==='shoe'||study==='side'||study==='front'||study==='angle'||study==='face'||q.winAge>2.005)
 let shoulders=[-1,1].map(s=>shoulderPoint(p,s))
 hands(shoulders,p.hands,{tired:q.tired,t,turn:turn(t),deaths:q.deaths,eye:p.head})
 camera.rotation.set(rotation.x,-rotation.y,rotation.z,'YXZ')
 // Keep first person attached even when a spring is moving faster than the horizon damper.
 let lag=head.clone().sub(p.head).clampLength(0,.026)
 camera.position.copy(p.head).add(lag).addScaledVector(camera.getWorldDirection(V()),.069+.055*fade(-.21,-.85,rotation.x))
 camera.position.y+=.024
 let leanOut=fade(.02,.85,q.glance)
 camera.position.add(V(.11*leanOut,.035*leanOut,-.047*leanOut))
 lightTime.value=t;salt(q,p);breaker(t);ocean(t);towns(t);palmRig(t);awake(q.won?54.808+q.winAge:t,p.hands[q.hand===1?1:0].point);twinEye(q.won?54.808+q.winAge:t,p.hands[q.hand===1?1:0].point);perches(t,q);beam(t,q.winAge);if(study!=='eye')follow.apply(camera,study==='chase');lookBack(camera,p,q)
 sun.target.position.copy(head);sun.position.copy(head).add(V(6,4.2,3.1))
 if(study==='turntable'&&window.turntable)orbiter(camera,q,p)
 if(study==='portrait')portrait(camera,q,p)
 if(study==='grip'||study==='glove')fingers(camera,q,p)
 if(study==='shoe')shoe(camera,q,p)
 if(study==='front'){camera.position.copy(p.hip).add(V(1.33,.68,-1.34));camera.lookAt(p.hip.clone().add(V(0,.1,0)))}
 if(study==='face'){camera.position.copy(p.head).add(V(.134,.034,-.327));camera.lookAt(p.head.clone().add(V(0,-.013,0)));camera.fov=52}
 if(study==='side'){camera.position.copy(p.hip).add(V(2.38,.064,.877));camera.lookAt(p.hip);camera.fov=52}
 if(study==='feet'){camera.rotation.set(-1.217,-.43,0,'YXZ')}
 if(study==='bay'){camera.rotation.set(-1.043,-1.993,0,'YXZ')}
 if(study==='east'){camera.rotation.set(.023,-1.34,.01,'YXZ')}
 if(study==='detail'){camera.position.copy(p.hands[0].point).add(V(.059,.073,.22));camera.lookAt(p.hands[0].point.clone().add(V(0,-.03,.04)));camera.fov=49}
 if(study==='edge'){camera.position.copy(p.hands[1].point).add(V(.195,.072,.02));camera.lookAt(p.hands[1].point);camera.fov=51}
 if(study==='angle'){camera.position.copy(p.head).add(V(1.1,.2,-.25));camera.lookAt(p.shoulder);camera.fov=58}
 if(study==='feet'||study==='bay')camera.position.add(V(.052,.031,-.121))
 atmosphere(camera);camera.updateProjectionMatrix();flock(t,q.winAge,camera);rescue(q,p,camera,booting&&i===173)
 renderer.render(world,camera)
 let r=renderer.info.render
 return {i,tris:r.triangles,calls:r.calls,at:q.at,t:+q.t.toFixed(3)}
}
function reset(){q=fresh();aim={x:0,y:0,dx:0,dy:0,used:false};sync();keys={}}
function poseAt(i,m){
 if(window.turntable&&failAt!==window.turntable.fall){failAt=window.turntable.fall;reset()}
 if(q.ticks>2*i)reset()
 while(q.ticks<2*i)run(true)
 return draw(i,m)
}
window.poseAt=poseAt
window.view=()=>({q,p,started,paused,demo})
window.cueSheet=()=>cues(q.log)
window.loaded=scanned.then(async()=>{
 if(url.has('yuv'))window.pixels=readout(renderer)
 sync()
 // Warm shader variants for brine, lamp, helmet and ocean before exposing any live controls.
 const mode=study
 if(!capture){
  renderer.setSize(144,81,false)
  let series=[
    ['Waking the eye',[0,173,198,212]],
    ['Rigging the line',[567,816,955,1125]],
    ['Filling the glass',[1446,1563,1586,1648,1792]],
    ['Raising the light',[2224,2640,3405,3423,3455,3570]]
  ]
  for(let [prompt,frames] of series){
    $('loadText').textContent=prompt
    await new Promise(resolve=>requestAnimationFrame(resolve))
    for(let n of frames)poseAt(n,mode)
    $('tidebar').style.transform='scaleX('+((series.findIndex(w=>w[0]===prompt)+1)/series.length)+')'
  }
  resize();reset()
 }
 let r=draw(0,mode);booting=false;$('spinner').hidden=true;$('interface').hidden=capture;return r
})
if(!capture){
 let lesson=false,last=0,acc=0,music=true,soundOn=true,scored=false,forced='',flashUntil=0,quiet=false,finishing=false
 function label(id,s){let el=$(id);if(el.textContent!==s)el.textContent=s}
 function hide(id,b){let el=$(id);if(el.hidden!==!!b)el.hidden=!!b}
 const signal=(txt)=>{forced=txt;flashUntil=performance.now()+1260}
 function message(){
  if(!started||paused||q.won||q.fail||demo)return ''
  if(performance.now()<flashUntil)return forced
  if(q.safe>0)return 'A fresh grip'
  if(q.at===jump)return q.t<22.65?'Wait for the palm':q.t>26.21?'Palm moving away':(touch?'Swipe up to leap':'Space   ·   Leap to the palm')
  if(q.at===palm&&q.t>26.77&&q.t<28.447)return q.guard>.73?'Hold steady':(touch?'Hold for cover':'Hold S   ·   Shield your face')
  if(q.at===palm&&q.spray&&q.t<30.32)return q.dry?'Dry grip   ·   Early start':'Wait for the wash'
  if(q.at===palm)return q.t<31.12?'Hold on':q.progress<.05?(touch?'Hold to run':'Hold W   ·   Run the finger'):''
  if(q.at===takeoff)return touch?'Swipe up to catch the stud':'Space   ·   Catch the stud'
  if(q.move)return ''
  if(q.at===0)return touch?'Tap either side to reach':'Reach   ·   Left or right click   /   J or K'
  if(q.at===7&&!touch)return 'Hold E   ·   Look over the harbor'
  if(q.at===9)return touch?'Tap left for the inside route':'Aim left or hold A for the inside route'
  if(q.at===12&&!q.other)return 'Tile cracking'
  if(q.hang>.25)return touch?'Release to swing across':'Reach to swing across'
  if(q.at===15||q.at===25)return touch?'Hold to swing, release to catch':'Hold Shift to swing'
  if(q.at===32)return 'Pull the latch'
  if(q.tired>.61)return 'Grip slipping'
  if(q.at<3||q.actionAge>2.7)return touch?'Tap again to climb':'Reach again   ·   J or K'
  return ''
 }
 function update(){
  let play=started&&!paused&&!q.won&&!q.fail,action=play&&!demo
  hide('intro',started||paused);hide('float',started||paused);hide('help',!paused)
  hide('toggle',!started||q.won);hide('viewMode',!started||paused||demo||q.won);hide('transfer',!play||!demo);label('toggle',paused?'Resume':'Pause')
  $('toggle').style.visibility=paused?'hidden':'visible'
  hide('rescue',!q.fail||paused)
  if(q.fail){$('rescue').style.opacity=fade(.49,.81,q.fallAge)*fade(1.717,1.48,q.fallAge);$('why').textContent=q.fail}
  hide('stage',!play)
  if(play){
   let st=q.at<4?'The waking eye':q.at<10?'The crossing':q.at<17?(q.other?'Inside seam':'Copper fault'):q.at<20?'The turning sea':q.at<27?'The shell chain':'The lantern'
   label('stage',demo?'Watch the climb':(lesson?'Practice':'')+(lesson?'  /  ':'')+st+'   ·   '+String(q.at+1).padStart(2,'0')+' / 34')
  }
  let m=message();label('hint',m);hide('hint',!m)
  let ret=$('target'),show=false
  if(action&&q.at<release&&!q.move&&q.at!==palm&&q.at!==jump&&q.at!==takeoff){
   let alt=q.at===9?keys.a||aim.x<-.155:q.other
   let dest=node(q.at+1,q.t,alt)
   let point=dest.clone().project(camera)
   if(Math.abs(point.x)<.979&&Math.abs(point.y)<.92&&point.z<1){
    show=true;ret.style.left=(50+50*point.x)+'%';ret.style.top=(50-50*point.y)+'%'
   }
  }
  hide('target',!show);hide('finish',!(q.won&&q.winAge>4.52&&!paused))
  if(q.won&&!finishing&&q.winAge>4.61){sound.finish();finishing=true}
  if(q.won&&!scored){
   scored=true
   let best=0
   try{
    let key='holdfast.v1.'+(q.deaths?'rescued':'clean')
    best=Number(localStorage.getItem(key))||0
    if(!lesson&&!demo&&(!best||q.finish<best)){best=q.finish;localStorage.setItem(key,String(best))}
   }catch{}
   $('time').textContent=q.finish.toFixed(2)+' s'
   $('result').textContent=(demo?'Demonstration  ·  ':lesson?'Practice  ·  ':'')+(q.deaths?q.deaths+' rescued':'Clean climb')+(best&&!demo&&!lesson?'  ·  Best '+best.toFixed(2)+' s':'')
  }
 }
 function begin(asDemo=false){
  lesson=false;demo=asDemo;directed=asDemo;reset();paused=false;started=true;scored=false;finishing=false;quiet=false;flashUntil=0;touches.clear();acc=0;last=performance.now()
  sound.init(0,true);draw(0);update()
 }
 function togglePause(){
  if(q.won&&q.winAge>4.52){begin(false);return}
  paused=!paused;keys={};touches.clear()
  if(paused)sound.pause()
  else if(started)sound.init(q.age)
  last=performance.now();update()
 }
 function act(s,type='reach'){
  if(paused||demo||q.won)return
  if(!started)begin()
  let alt=q.at===9||q.to===9?(keys.a||aim.x<-.155):null
  input(q,type,s,alt)
 }
 function audio(){soundOn=sound.power();$('audioSwitch').textContent=soundOn?'Sound on':'Muted'}
 $('float').onclick=$('toggle').onclick=$('resume').onclick=togglePause
 $('restart').onclick=$('again').onclick=$('startGame').onclick=()=>begin(false)
 $('demo').onclick=()=>begin(true)
 // Keep the clock, supports, grip tension, velocity, camera springs and playing sound intact.
 function handoff(){
  if(!demo||paused||q.won||q.fail)return
  if(directed)watch=follow.show()
  directed=demo=false;lesson=true;q.next=null
  label('viewMode',watch?'First person':'Follow')
  touches.clear();keys={};aim.x=aim.y=0;flashUntil=0
  update()
 }
 $('transfer').onclick=handoff
 function perspective(){
   if(demo&&directed){watch=!follow.show();directed=false}
   else watch=!watch
   signal(watch?'Follow camera':'First person')
   $('viewMode').textContent=watch?'First person':'Follow'
  }
 $('viewMode').onclick=perspective
 $('audioSwitch').onclick=audio
 addEventListener('keydown',e=>{
  if(booting)return
  let k=e.key.toLowerCase();if(e.repeat)return
  if([' ','arrowup','arrowdown','arrowright','arrowleft'].includes(k))e.preventDefault()
  if(k==='r'||k==='v'){begin(k==='v');return}
  if(k==='t'&&demo){handoff();return}
  if(k==='c'){perspective();return}
  if(k==='p'||k==='escape'){togglePause();return}
  if(k==='m'){audio();return}
  if(k==='f'){music=sound.toggleScore();signal(music?'Music on':'Music off');return}
  if(paused||demo)return
  keys[k]=true
  if(k==='enter'&&!started){begin();return}
  if(k==='j'||k==='k')act(k==='j'?-1:1)
  if(k===' ')act(0,'spring')
  if(k==='x'&&started)act(0,'slip')
 })
 addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false)
 addEventListener('blur',()=>{if(started&&!paused&&!q.won)togglePause()})
 document.addEventListener('visibilitychange',()=>{
   if(document.hidden&&started&&!paused){
    if(q.won){quiet=true;sound.pause()}
    else togglePause()
   }else if(!document.hidden&&quiet){quiet=false;last=performance.now();sound.init(q.age)}
 })
 let touches=new Map()
 function point(e){
  aim.x=e.clientX*2/innerWidth-1;aim.y=1-e.clientY*2/innerHeight
  aim.used=true
  if(!demo&&started&&!paused&&e.pointerType!=='touch'){aim.dx=.239*aim.x;aim.dy=.174*aim.y}
 }
 c.addEventListener('pointermove',point)
 c.addEventListener('pointerdown',e=>{
  touch=e.pointerType==='touch';point(e)
  if(demo||paused)return
  if(!touch){act(e.button===2?1:-1);return}
  if(!started)begin(false)
  c.setPointerCapture(e.pointerId)
  touches.set(e.pointerId,[e.clientY,e.clientX]);keys.w=true;keys.s=q.at===palm;keys.shift=q.at===15||q.at===25
 })
 c.addEventListener('pointerup',e=>{
  let t=touches.get(e.pointerId)
  if(!t)return
  touches.delete(e.pointerId);keys.w=touches.size>0;keys.s=keys.w&&q.at===palm;keys.shift=keys.w&&(q.at===15||q.at===25)
  if(t[0]-e.clientY>Math.min(47,innerHeight*.09))act(0,'spring')
  else if(q.at!==palm)act(t[1]<innerWidth*.5?-1:1)
 })
 c.addEventListener('pointercancel',e=>{touches.delete(e.pointerId);keys.w=touches.size>0;keys.s=keys.w&&q.at===palm;keys.shift=keys.w&&(q.at===15||q.at===25)})
 c.oncontextmenu=e=>e.preventDefault()
 addEventListener('resize',()=>{if(!booting){draw(0);update()}})
 renderer.setAnimationLoop(time=>{
  let elapsed=clamp((time-last)/1000,0,.115);last=time;if(paused||!started||quiet)return
  acc+=elapsed
  while(acc>=dt){run(demo);acc-=dt}
  draw(0);sound.run(q);update()
 })
 update()
}


