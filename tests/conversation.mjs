import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {beginPerformance,converse,replay,renderPlan,extractMotif,restoreMotif,matchMotif} from '../improv.js'
import {neutral,defaults,keyDefaults,guitarDefaults,bassDefaults,stepTime} from '../score.js'
import {library} from '../voices.js'
import {stringSamples} from '../audio.js'
const settings={drums:defaults,congas:defaults,guitar:guitarDefaults,keys:keyDefaults,bass:bassDefaults}
for(const [id,item] of Object.entries(library))settings[id]=item.initial
const mix={master:60,tracks:{bass:{level:80,audible:true},drums:{level:80,audible:true},congas:{level:65,audible:true},guitar:{level:78,audible:true},keys:{level:72,audible:true}}}
const input={mode:"Layered",controls:{...neutral,depth:0},settings,mix,songId:0}
export function exchange(variant,patch=()=>{},songId=0){
 let state=beginPerformance(songId)
 const bars=[]
 for(let index=0;index<8;index++){
  const ctx=structuredClone({...input,index,songId})
  patch(ctx)
  const before=renderPlan(ctx)
  const result=converse(state,before,ctx,variant)
  state=result.state
  const entry=state.history.at(-1)
  const after=result.bar
  assert.deepEqual(replay(entry),after)
  assert.equal(before.events.length,after.events.length)
  const others=b=>b.events.filter(e=>e.part!=='keys')
  assert.deepEqual(others(before),others(after))
  if(!entry.reply)assert.deepEqual(before,after)
  else {
   assert([4,5].includes(index))
   assert(entry.reply.pitches.every(p=>[0,2,4,7,11].includes(p%12)))
   for(const e of after.events)assert(e.step+(e.offset||0)+e.durationSteps<=16.001)
  }
  bars.push(after)
 }
 return {bars,replies:state.history.filter(h=>h.reply).map(h=>h.reply)}
}
const a=exchange('answer')
assert.deepEqual(a,exchange('answer'))
for(let id=1;id<7;id++)assert.equal(exchange("answer",()=>{},id).replies.length,0)
assert.deepEqual(a.replies.map(r=>r.steps),[[3,9],[1,7]])
assert(a.replies.every(r=>r.pitches[1]-r.pitches[0]===3))
assert.equal(exchange('control').replies.length,2)
assert.equal(exchange('off').replies.length,0)
for(const patch of [
 c=>c.mix.tracks.guitar.audible=false,c=>c.mix.tracks.keys.level=0,
 c=>c.controls.depth=100,c=>c.mode='Original',
 c=>c.closing=true
]){
 const b=exchange('answer',patch)
 assert.equal(b.replies.length,0)
}
assert.equal(exchange('answer',c=>{if(c.index===4)c.closing=true}).replies.length,0)
console.log('PASS • one exchange',a.replies)
const prior=beginPerformance(0)
prior.last=3
prior.history=[2,3].map(index=>({...renderPlan({...input,index}),index,songId:0,eligible:['guitar']}))
const busy={...renderPlan({...input,index:4}),excursion:75}
assert.equal(converse(prior,busy,{...input,index:4}).bar,busy)
