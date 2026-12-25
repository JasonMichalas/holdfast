const {chromium}=require('playwright-core'),path=require('path'),url=require('url'),assert=require('node:assert')
;(async()=>{
let b=await chromium.launch({channel:'chrome',args:['--force-high-performance-gpu','--enable-gpu','--use-angle=d3d11','--disable-renderer-backgrounding','--mute-audio']})
try{
 let p=await b.newPage({viewport:{width:1280,height:720},hasTouch:true}),problems=[]
 p.on('pageerror',e=>problems.push(e.message));p.on('console',e=>{if(e.type()==='error')problems.push(e.text().slice(-1100))})
 await p.goto(url.pathToFileURL(path.resolve('index.html')).href,{timeout:144000})
 await p.evaluate(()=>window.loaded)
 console.log(await p.evaluate(()=>{let gl=document.querySelector('#flight').getContext('webgl2');return gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)}))
 const shot=t=>p.screenshot({path:(process.env.S||'live')+t+'.jpg',quality:94})
 const until=async(test,value,timeout=12000)=>await p.waitForFunction(test,value,{timeout})
 const read=()=>p.evaluate(()=>{let {q,paused}=view();return {t:q.t,age:q.age,at:q.at,move:q.move,lost:q.fail,fail:q.deaths,won:q.won,paused}})
 await shot('Home');await p.click('#float');await shot('Guide');await p.click('#resume')
 await p.click('#startGame')
 await p.evaluate(()=>{
 let last=0;window.timing=[]
 function sample(t){if(last>0)timing.push(t-last);last=t;if(!view().q.won)requestAnimationFrame(sample)}
 requestAnimationFrame(sample)
 })
 await p.mouse.click(890,320,{button:'right'})
 await until(()=>view().q.at===1)
 await p.mouse.click(444,290)
 await until(()=>view().q.at===2)
 await p.keyboard.press('p');let a=await read();await p.waitForTimeout(140);let check=await read()
 assert(a.paused&&a.t===check.t)
 await p.keyboard.press('p');await p.keyboard.press('k')
 await until(()=>view().q.at===3)
 await shot('Grip')
 await p.keyboard.press('x')
 await until(()=>view().q.fallAge>.84);await shot('Rescue')
 await until(()=>view().q.safe>0);console.log('Recovered',await read())
 await until(()=>view().q.safe===0);await p.touchscreen.tap(930,369)
 await until(()=>view().q.at===1);await p.keyboard.press('x')
 await until(()=>view().q.safe>0)
 console.log('Touch and second rescue',await read())
 await p.keyboard.press('r')
 await p.mouse.move(640,350)
 await p.keyboard.down('w')
 for(let j=0;j<33;j++){
  await until(j=>view().q.at===j||view().q.deaths||view().q.won,j,20000)
  let a=await read()
  if(a.fail||a.won){console.log('Stop at',j,a);break}
  if(j===7){
   await p.keyboard.down('e');await until(()=>view().q.glance>.954);await shot('Bay');await p.keyboard.up('e')
   await until(()=>view().q.glance===0)
  }
  if(j===8){
   await p.keyboard.press('c');await until(()=>document.getElementById('viewMode').textContent==='First person')
  }
  if(j===12){await shot('Branch');assert(await p.evaluate(()=>view().q.other&&!view().q.broken))}
  if(j===15||j===25){
   await p.keyboard.down('Shift');await until(()=>view().q.hang>.973)
   await p.keyboard.press(j===15?'k':'j');await p.keyboard.up('Shift')
   await until(j=>view().q.move!==''&&view().q.from===j,j,1500)
   console.log('Swing at',j,await p.evaluate(()=>[view().q.launchBonus,view().q.move]))
   assert(await p.evaluate(()=>view().q.launchBonus>.8))
   continue
  }
  if(j===20){await p.click('#viewMode');await until(()=>document.getElementById('viewMode').textContent==='Follow')}
  if(j===9)await p.keyboard.down('a')
  if(j===10)await p.keyboard.up('a')
  if(j===17||j===19){
   await until(j=>view().q.t>j,j===17?23.67:35.169)
   await p.keyboard.down('s')
   await until(j=>view().q.t>j,j===17?24.20:35.71)
   await p.keyboard.press('Space');await p.keyboard.up('s')
  }else if(j===18){
   await until(()=>view().q.t>27.11);await p.keyboard.down('s');await until(()=>view().q.t>29);await shot('Turn');assert(await p.evaluate(()=>view().q.dry));await p.keyboard.up('s')
  }else{
   await p.keyboard.press(j%2?'j':'k')
  }
 }
 await until(()=>view().q.won||view().q.deaths>0,0,5000)
 console.log('Last state',await read())
 assert((await read()).won)
 assert((await read()).fail===0)
 if((await read()).won){await until(()=>view().q.winAge>4.79);await shot('Finish')}
 console.log('Performance',await p.evaluate(()=>{let arr=window.timing.sort((a,b)=>a-b);return [arr.length,...[.50,.95,.99].map(k=>arr[Math.floor(arr.length*k)]),arr.at(-1),view().q.other]}))
 console.log('Problems',problems.slice(-5));assert.equal(problems.length,0)
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

