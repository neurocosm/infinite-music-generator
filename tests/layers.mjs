import assert from 'node:assert/strict'
import {layered,plan,defaults,stepTime} from '../score.js'
import {instrument} from '../audio.js'
const dt=stepTime(72)
const bass=p=>p.events.filter(e=>e.part==='bass')
const voices=new Set()
// Exercise voice scheduling with a lightweight Web Audio stand-in.
const param=()=>({setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}})
const node=()=>({
 gain:param(),frequency:param(),Q:{},connect(n){return n},disconnect(){},setPeriodicWave(){},
 start(t,o=0){this.time=t;this.offset=o},
 stop(end){
  assert(Number.isFinite(end)&&end>this.time)
  assert(this.offset>=0&&this.offset+end-this.time<1.001||!this.buffer)
  this.onended()
 }
})
const ctx={sampleRate:44100,createGain:node,createBufferSource:node,createOscillator:node,
 createBiquadFilter:node,createPeriodicWave(){},createBuffer(){return {getChannelData:()=>new Float32Array(44100)}}}
const play=instrument(ctx,{drums:node(),congas:node(),bass:node()},new Set())
for(let j=-1;j<32;j++){
 const controls=j<0?defaults:Object.fromEntries(Object.keys(defaults).map((key,i)=>[key,(j>>i&1)*100]))
 for(let i=0;i<120;i++){
  const p=layered(i,controls)
  assert.deepEqual(bass(p),bass(plan(i)))
  assert.deepEqual(p,layered(i,controls))
  for(const k of [0,10])assert(p.events.some(e=>e.voice==='kick'&&e.step===k&&e.offset===0))
  for(const e of p.events){
   const start=e.step+(e.offset||0)
   assert(start+e.durationSteps<=(i%2?12:16)+1e-9)
   assert(e.velocity>0&&e.velocity<=1)
   if(e.voice==='tom')assert.equal(i%8,7)
   voices.add(e.voice)
   play(e,1+(i*16+start)*dt,dt)
  }
 }
}
assert.equal(voices.size,10)
assert(!voices.has('brush')&&!voices.has('sweep'))
const strokes=new Set()
for(let i=0;i<120;i++){
 const p=layered(i)
 const congas=p.events.filter(e=>e.part==='congas')
 if(i%5===4)assert.equal(congas.length,0)
 for(const e of congas){
  assert(!p.events.some(x=>x.voice==='kick'&&x.step===e.step))
  strokes.add(e.articulation)
 }
}
assert.equal(strokes.size,4)
console.log('PASS • 3960 bars •',...voices)

import {perform,bassDefaults} from '../score.js'
const parts={drums:defaults,congas:defaults,bass:bassDefaults}
for(let i=0;i<120;i++){
 const original=layered(i)
 const initial=perform(i,parts)
 assert.deepEqual(initial,original)
 for(const id of Object.keys(parts)){
  for(const v of [0,100]){
   const modified=Object.fromEntries(Object.keys(parts[id]).map(k=>[k,v]))
   const p=perform(i,{...parts,[id]:modified})
   const others=x=>x.events.filter(e=>e.part!==id)
   assert.deepEqual(others(p),others(initial))
   for(const k of [0,10])assert(bass(p).some(e=>e.step===k&&!e.offset))
   let end=0
   for(const e of bass(p)){
    const start=e.step+(e.offset||0)
    assert(start>=end)
    end=start+e.durationSteps
    assert(end<=(i%2?12:16))
    assert(e.durationSteps*dt-.083>.012)
    play(e,1+(i*16+start)*dt,dt)
   }
  }
 }
}
console.log('PASS • 120 default bars and 720 independent track changes')

const jazz={Busyness:30,Movement:65,Length:80,Dynamics:40,Humanization:25,Variation:35}
for(let i=0;i<128;i++){
 let previous=0
 for(const Busyness of [0,1,20,30,35,40,50,60,75,90,100]){
  const settings={...jazz,Busyness,Humanization:100}
  const render=Movement=>perform(i,{...parts,bass:{...settings,Movement}})
  const p=render(0),line=bass(p)
  assert.deepEqual(line.map(e=>e.step),bass(render(100)).map(e=>e.step))
  assert(line.length>=previous)
  previous=line.length
  let end=0
  for(const e of line){
   const start=e.step+(e.offset||0)
   assert(start>=end)
   end=start+e.durationSteps
   assert(end<=(i%2?12:16))
   if(e.step===15)assert.equal(Math.abs(e.pitch-bass(plan(i+1))[0].pitch),1)
  }
 }
}
const example=i=>perform(i,{...parts,bass:jazz})
assert.equal(example(6).excursion,75)
assert(!example(7).excursion)
console.log('PASS • 1408 density checks and phrase resolution',bass(example(6)).map(e=>e.pitch))
