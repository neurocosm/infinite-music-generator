import assert from 'node:assert/strict'
import {beginPerformance,playLineup,shapeTension,recallPhrase,variation,replay,renderPlan,extractMotif,restoreMotif,matchMotif} from '../improv.js'
import {neutral,defaults,keyDefaults,guitarDefaults,bassDefaults,stepTime} from '../score.js'
import {library} from '../voices.js'
const settings={drums:defaults,congas:defaults,guitar:guitarDefaults,keys:keyDefaults,bass:bassDefaults}
for(const [id,item] of Object.entries(library))settings[id]=item.initial
const mix={master:60,tracks:{bass:{level:80,audible:true},drums:{level:80,audible:true},congas:{level:65,audible:true},guitar:{level:78,audible:true},keys:{level:72,audible:true}}}
const input={mode:"Layered",controls:{...neutral,depth:0},settings,mix,songId:0}
import {preview} from './listen.mjs'
import {writeFileSync} from 'node:fs'
function play(profile,count=256,seed=1986){
 let state=beginPerformance(0,seed),bars=[],trace=[],longest=0,run=0,last=null
 for(let index=0;index<count;index++){
  const ctx={...input,index,profile}
  const r=playLineup(state,renderPlan(ctx),ctx)
  const entry=r.state.history.at(-1)
  assert.deepEqual(replay(entry),r.bar)
  assert(r.state.bond>=0&&r.state.bond<=.16)
  if(!['resolve','echo'].includes(entry.intent.action))assert.equal(r.state.bond,(state.bond??0)*.82)
  for(const e of r.bar.events.filter(n=>['string','tine'].includes(n.voice))){
   assert(Number.isFinite(e.offset+e.velocity+e.durationSteps)&&e.durationSteps>0)
  }
  const lead=entry.intent.lead
  run=lead&&lead===last?run+1:lead?1:0
  longest=Math.max(longest,run)
  last=lead
  trace.push(entry.intent.action)
  bars.push(r.bar)
  state=r.state
 }
 assert(longest<=2)
 if(count>64)for(const a of ['initiate','answer','recall','echo'])assert(trace.includes(a))
 return {bars,trace}
}
const a=play('velvet'),b=play('spark')
assert.notDeepEqual(a.trace,b.trace)
assert.deepEqual(play('velvet',32).bars,a.bars.slice(0,32))
assert.notDeepEqual(play('spark',32,44).bars,b.bars.slice(0,32))
const clips=[a,b].map(p=>p.bars.slice(0,14))
const grid=bars=>bars.map(bar=>bar.events.map(e=>[e.part,e.voice,e.step,e.pitch]))
assert.deepEqual(...clips.map(grid))
assert.notDeepEqual(...clips)
for(const ctx of [{...input,closing:true},{...input,mode:'Original'},{...input,controls:{...input.controls,depth:50}},{...input,controls:{...input.controls,Interaction:0}}]){
 const c={...ctx,index:0,profile:'spark'},state=beginPerformance(0)
 assert.deepEqual(playLineup(state,renderPlan(c),c).bar,shapeTension(state,renderPlan(c),c).bar)
}
console.log('PASS',clips[0].reduce((n,b)=>n+b.events.length,0),[a,b].map(p=>p.trace.filter(x=>x==='initiate').length))
if(process.argv[2]){
 for(const [i,bars] of clips.entries()){
  const data=preview(null,bars)
  if(!data.every(Number.isFinite))throw Error('Bad audio')
  writeFileSync(process.argv[2]+['Velvet','Spark'][i]+'.raw',Buffer.from(data.buffer))
 }
}
