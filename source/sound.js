import cuts from './pieces/addresses.json'
import bytes from './pieces/atlas.m4a'
import wind from './pieces/wind.m4a'
import score from './pieces/score.m4a'
// Play pre-recorded Sound material. Each cue has an onboard clock for retries and variable speed runs.
export function cues(log){
 let sheet=[],steps=0
 const put=(t,name,gain,speed=1,pan=0)=>sheet.push({t:Math.round(t),name,gain,speed,pan})
 for(const {t:time,type,at,info} of log){
  let t=time*1000,s=typeof info==='number'?info:0,pan=s*.19,tune=[1,.94,1.08,1.05,.961,1.11,.91][at%7]
  if(type==='eye'){put(t,'groan',.375,1.19,-.22)}
  if(type==='reach'){
   put(t+7,'reach'+at%2,.128,tune*.79,pan)
   if(at===6||at===22)put(t+299,'gull',.24,.906,at===6?.54:-.54)
   if(at===4||at===24)put(t+48,'air',.109,1.09)
   if(at===15)put(t,'horn',.214,1,-.28)
  }
  if(type==='grip'||type==='rope'){
   put(t,type==='rope'?'rope':at%3===0?'click':'hand'+at%2,.488,tune,pan)
   if(type==='rope')put(t+69,'chain',.142,1.114,.223)
  }
  if(type==='toe')put(t,'boot'+((steps++)%4),.214,tune*.94,pan)
  if(type==='stride')put(t,'boot'+((steps++)%4),.43,tune,pan*.73)
  if(type==='land'){put(t,'boot0',.611,.738);put(t+47,'hand0',.494,.88,.064);put(t+216,'air',.194,1.072)}
  if(type==='jump'){put(t,'reach1',.239,.737);put(t+83,'air',.27,1.107)}
  if(type==='break')put(t,'tile',.422,.88,-.25)
  if(type==='surge'){
   put(t+197,'chain',.188,.882,-.29)
   put(t+347,'breaker',.674,1.065,.033)
   put(t+1391,'hull',.222,1.097,-.275)
   put(t+2944,'surge',.306,1.163,.321)
  }
  if(type==='unhook')put(t,'rope',.272,.811,-pan)
  if(type==='shelter')put(t,'reach1',.203,.8,-.25)
  if(type==='soaked'){put(t,'breaker',.268,1.61,.14);put(t+400,'air',.227,1.077)}
  if(type==='lost')put(t,'reach1',.26,.714)
  if(type==='dunk'){put(t,'under',.581,2.52);put(t+109,'bell',.247,1.162)}
  if(type==='winch'){put(t,'pulley',.254,1.89);put(t+294,'up',.235,1.79)}
  if(type==='rescued')put(t,'click',.392,.858)
  if(type==='latch'){put(t,'lock',.544,.995);put(t+331,'chain',.189,1.42);put(t+572,'horn',.248,1.13,.37)}
  if(type==='flock'){put(t,'wings',.39,1.08,-.43);put(t+484,'gull',.27,1.038,.38);put(t+2036,'wings',.26,1.24,.49)}
 }
 return sheet.sort((a,b)=>a.t-b.t)
}
export function audioRig(){
 let ctx,buf,master,hidden=false,on=true,stack=[],cut=0,anchor=0,last=0,log=null,index=0
 let beds=[],transients=new Set(),generation=0,tracks,begin,withMusic=true,musicBus=null,ended=false
 function restart(t){
 let serial=++generation
 for(let b of [...beds,...transients]){try{b.stop()}catch{}}
 transients.clear();ended=false
 beds=[];begin=t;index=cut=last=0;log=null;stack=[]
 let launch=ctx.currentTime
 tracks.then(data=>{
 if(serial!==generation)return
 for(let i=0;i<2;i++){
 let b=ctx.createBufferSource(),g=ctx.createGain()
 b.buffer=data[i];b.loop=true
 g.gain.value=i===0?(withMusic?.731:0):2.628
 if(i===0)musicBus=g
 b.connect(g);g.connect(master)
 b.start(ctx.currentTime,(begin+ctx.currentTime-launch)%b.buffer.duration)
 beds.push(b)
 }
 }).catch(e=>console.warn(e))
 }
 function init(t,reset=false){
 if(!ctx){
 ctx=new AudioContext({latencyHint:'interactive'})
 master=ctx.createGain();master.gain.value=on?.635:0;master.connect(ctx.destination)
 tracks=Promise.all([score,wind].map(data=>ctx.decodeAudioData(Uint8Array.from(atob(data),c=>c.charCodeAt(0)).buffer)))
 ctx.decodeAudioData(Uint8Array.from(atob(bytes),c=>c.charCodeAt(0)).buffer).then(v=>buf=v).catch(e=>console.warn(e))
 }
 if(ctx.state==='suspended')ctx.resume()
 if(reset||!generation)restart(t)
 anchor=ctx.currentTime-t;last=t
 }
 function run(q){
 if(!ctx||!buf)return
 if(q.log!==log||q.age<last){log=q.log;index=0;cut=0;anchor=ctx.currentTime-q.age;stack=[]}
 if(Math.abs(ctx.currentTime-q.age-anchor)>.075)anchor=ctx.currentTime-q.age
 if(q.log.length!==index){
 stack=cues(q.log);index=q.log.length
 }
 while(cut<stack.length&&stack[cut].t<1000*(q.age+.031)){
 let ev=stack[cut++],sec=ev.t*.001
 if(q.age-sec>.135)continue
 let source=ctx.createBufferSource(),gain=ctx.createGain(),pan=ctx.createStereoPanner()
 transients.add(source);source.onended=()=>transients.delete(source)
 let [offset,length]=cuts[ev.name];source.buffer=buf;source.playbackRate.value=ev.speed
 gain.gain.value=ev.gain*.749;pan.pan.value=ev.pan
 source.connect(gain);gain.connect(pan);pan.connect(master)
 source.start(Math.max(ctx.currentTime,anchor+sec),offset,length)
 }
 last=q.age
 }
 const power=t=>{on=!on;if(ctx)master.gain.setTargetAtTime(on?.635:0,ctx.currentTime,.017);return on}
 const toggleScore=()=>{
 withMusic=!withMusic
 if(musicBus&&ctx&&!ended)musicBus.gain.setTargetAtTime(withMusic?.731:0,ctx.currentTime,.042)
 return withMusic
 }
 return {init,power,run,toggleScore,finish(){
 ended=true
 if(musicBus&&ctx){musicBus.gain.cancelScheduledValues(ctx.currentTime);musicBus.gain.setTargetAtTime(0,ctx.currentTime,.784)}
 if(beds[0])beds[0].loop=false
 },pause(){if(ctx&&ctx.state!=='closed')ctx.suspend()}}
}
