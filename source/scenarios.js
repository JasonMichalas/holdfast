import {fresh,step,pilot,input} from './climb.js'
import {pose} from './body.js'
import {V,jump,palm,takeoff,release,node,clock} from './passage.js'
import {strict as assert} from 'node:assert'
function run(target,alt=false,safe=false){
 let q=fresh()
 while(q.at!==target&&q.age<65){
  let keys=pilot(q)
  if(q.at===9&&alt&&q.next)q.next.alt=true
  step(q,keys)
  if(q.fail)break
 }
 return q
}
for(let alt of [false,true]){
 let q=run(release,alt)
 assert(q.won&&!q.deaths&&q.other===alt)
 console.log('Clear',q.other?'inside seam':'crossing',q.finish)
}
function until(q,n,f){for(let i=0;i<Math.round(n/clock);i++)step(q,f?.(q)||{});return q}
let q=run(1);until(q,7.01)
assert.equal(q.deaths,1);until(q,1.58);assert.equal(q.at,0)
input(q,'slip');step(q);until(q,2.4);assert.equal(q.deaths,2)
let a=run(12);until(a,1.67);assert.equal(a.fail,'Broken tile')
until(a,1.7);assert.equal(a.at,7);assert.equal(a.other,false)
let b=run(3);until(b,5.93);assert.equal(b.fail,'Eyelid shut')
let c=run(17)
for(let t of [20.35,21.5,23,23.75,24.2,25.32,26.29,27.2]){
 let z={...c,t,log:[]}
 input(z,'spring');until(z,1.17)
 let text=z.at===palm?'grip':z.fail
 console.log('Leap',t,text)
 if(t<21.52||t>=26.29)assert(z.fail)
 if(t===24.2)assert.equal(z.at,palm)
}
let d=run(17);until(d,6.34);assert.equal(d.fail,'The turning tide')
let f=run(27);until(f,60.09-f.t)
assert.equal(f.fail,'The last tide')
console.log('Counter, reset and deadline tests passed')
let clear=run(18),wet=run(18)
until(clear,31.9-clear.t,()=>({s:true,w:true}));until(wet,31.9-wet.t,()=>({w:true}))
assert(clear.spray&&clear.dry&&clear.running)
assert(wet.spray&&!wet.dry&&!wet.running)
until(wet,.465,()=>({w:true}));assert(wet.running)
console.log('Guarding the eyes allows an early start')
for(let id of [15,25]){
 let q=run(id)
 until(q,.499,()=>({shift:true}));assert(q.hang===1)
 let p=pose(q),arm=q.free>0?1:0
 assert(!p.hands[arm].anchor&&p.hands[1-arm].anchor)
 input(q,'reach',q.free);step(q)
 assert(q.launchBonus>.979)
 until(q,.989)
 assert(q.at===id+1&&q.hang===0&&!q.fail)
 console.log('Swing catch verified from',id)
}

