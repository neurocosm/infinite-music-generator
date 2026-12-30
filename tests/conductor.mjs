import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {conduct,advance,ensemble,defaults,bassDefaults,keyDefaults,neutral,stepTime} from '../score.js'
const parts={drums:defaults,congas:defaults,keys:keyDefaults,bass:bassDefaults}
const before=JSON.stringify(parts)
for(let i=0;i<128;i++){
 assert.deepEqual(conduct(i,parts,{...neutral,Continuity:100}).events,ensemble(i,parts).events)
 for(const Mood of [0,100])for(const Energy of [0,100])for(const Interaction of [0,100]){
  const p=conduct(i,parts,{Mood,Energy,Interaction})
  for(const k of [0,10])for(const v of ['kick','bass'])
   assert(p.events.some(e=>e.voice===v&&e.step===k&&!e.offset))
  for(const e of p.events){
   assert(e.step+(e.offset||0)+e.durationSteps<=16.00001)
   assert(e.velocity>0&&Number.isFinite(e.velocity))
  }
 }
}
assert.equal(JSON.stringify(parts),before)
const keys=Interaction=>conduct(6,parts,{...neutral,Energy:100,Interaction}).events.filter(e=>e.part==='keys')
assert(keys(0).length>keys(100).length)
// Run the production queue against a simulated clock with 25 ms wakes.
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8')
const queue=html.slice(html.indexOf('let start=ctx.currentTime'),html.indexOf('  function paint()'))
const make=Function('ctx','s','arrange','stepTime','sound','const session=s;let sessionStart=null;const captureAware=()=>{},labBar=()=>{};const seconds=()=>Infinity,$=()=>({value:"resolve"}),transitionAt=()=>"play";'+queue+';return queue')
for(const live of [false,true]){
 const ctx={currentTime:0,state:'running'},s={bars:new Map(),commit:(_s,_i,bar)=>bar}
 let start=.35,prev,downbeats=0
 const queue=make(ctx,s,(i,last)=>{
  const Tempo=live?([48,120,60,104][Math.floor(i/15)%4]):72
  const controls=advance(i,last,{...neutral,Tempo})
  if(prev){
   assert(Math.abs(prev.Tempo-controls.Tempo)<=4)
   if(i%32>=28||(i%32>=16&&i%32<20))assert.equal(controls.Tempo,prev.Tempo)
  }
  prev=controls
  return {...conduct(i,parts,controls),controls}
 },stepTime,(e,t,dt)=>{
  assert(Number.isFinite(t)&&t>=ctx.currentTime)
  if(e.voice==='kick'&&e.step===0){
   assert(Math.abs(t-start)<1e-7)
   start+=240/prev.Tempo
   downbeats++
  }
 })
 for(let i=0;i<432000;i++){ctx.currentTime=i/40;queue();assert(s.bars.size<=2)}
 assert(downbeats>2000)
 console.log('3 hours simulated, bars:',downbeats)
}
