import assert from 'node:assert/strict'
import {beginPerformance,recallPhrase,variation,replay,renderPlan,extractMotif,restoreMotif,matchMotif} from '../improv.js'
import {neutral,defaults,keyDefaults,guitarDefaults,bassDefaults,stepTime} from '../score.js'
import {library} from '../voices.js'
const settings={drums:defaults,congas:defaults,guitar:guitarDefaults,keys:keyDefaults,bass:bassDefaults}
for(const [id,item] of Object.entries(library))settings[id]=item.initial
const mix={master:60,tracks:{bass:{level:80,audible:true},drums:{level:80,audible:true},congas:{level:65,audible:true},guitar:{level:78,audible:true},keys:{level:72,audible:true}}}
const input={mode:"Layered",controls:{...neutral,depth:0},settings,mix,songId:0}
export function sessionBars(count,patch=()=>{}){
 let state=beginPerformance(0),bars=[],log=[]
 for(let index=0;index<count;index++){
  const ctx=structuredClone({...input,index})
  patch(ctx)
  const b=renderPlan(ctx)
  const result=recallPhrase(state,b,ctx)
  state=result.state
  const e=state.history.at(-1)
  assert.deepEqual(replay(e),result.bar)
  const locked=x=>x.events.filter(n=>n.part==='bass'||n.voice==='kick')
  assert.deepEqual(locked(b),locked(result.bar))
  assert((state.memory?.length??0)<=8)
  assert(state.memory.every(m=>m.uses<2&&index-m.end<=40))
  if(e.intent.origin)log.push([index+1,e.intent,e.reply.line.map(n=>[n.pitch,n.step])])
  bars.push(result.bar)
 }
 return {bars,log,state}
}
const {log,bars}=sessionBars(256)
assert.deepEqual(log.slice(0,2).map(([i,x])=>[i,x.action,x.origin]),[[12,'recall',1],[13,'echo',1]])
assert(log.some(([i,x])=>x.action==='recall'&&bars[i-1].key!==bars[x.origin-1].key))
for(const [i,x,line] of log){
 assert(line.every(([p,s])=>p>=64&&p<=79&&s>=2&&s<=14))
 if(x.action==='echo'){
  const events=bars[i-1].events
  for(const h of events.filter(e=>e.hz))assert(!events.some(e=>(e.voice==='kick'||e.part==='bass')&&e.step===h.step))
 }
}
const m=sessionBars(2).state.memory[0]
for(const kind of ['transpose','fragment','invert','retrograde','stretch']){
 const line=variation(m,kind,bars[11].chord)
 assert.equal(line.length,['stretch','fragment'].includes(kind)?2:4)
 if(kind==='stretch')assert(line[1].step-line[0].step>m.notes[1].onset)
 if(kind==='invert')assert(line[1].pitch<line[0].pitch)
}
for(const change of [c=>c.controls.Interaction=0,c=>c.controls.depth=60,c=>c.mix.tracks.guitar.audible=false,c=>c.closing=true])
 assert.equal(sessionBars(14,change).log.length,0)
assert.equal(sessionBars(13,c=>c.mix.tracks.drums.level=0).log.length,1)
console.log('Memory checks passed',log.length)
