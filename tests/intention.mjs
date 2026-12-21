import assert from 'node:assert/strict'
import {beginPerformance,intend,replay,renderPlan,extractMotif,restoreMotif,matchMotif} from '../improv.js'
import {neutral,defaults,keyDefaults,guitarDefaults,bassDefaults,stepTime} from '../score.js'
import {library} from '../voices.js'
const settings={drums:defaults,congas:defaults,guitar:guitarDefaults,keys:keyDefaults,bass:bassDefaults}
for(const [id,item] of Object.entries(library))settings[id]=item.initial
const mix={master:60,tracks:{bass:{level:80,audible:true},drums:{level:80,audible:true},congas:{level:65,audible:true},guitar:{level:78,audible:true},keys:{level:72,audible:true}}}
const input={mode:"Layered",controls:{...neutral,depth:0},settings,mix,songId:0}
export function run(count,seed=1986,patch=()=>{}){
 let state=beginPerformance(0,seed),bars=[],actions=[]
 for(let index=0;index<count;index++){
  const ctx=structuredClone({...input,index})
  patch(ctx)
  const before=renderPlan(ctx)
  const r=intend(state,before,ctx)
  state=r.state
  const entry=state.history.at(-1)
  assert.deepEqual(replay(entry),r.bar)
  const rhythm=b=>b.events.filter(e=>!['keys','guitar'].includes(e.part))
  assert.deepEqual(rhythm(before),rhythm(r.bar))
  const {action,lead}=entry.intent
  assert.equal(lead,({initiate:'guitar',answer:'keys',develop:'keys'})[action]??null)
  if(lead==='keys'||action==='rest')assert(!r.bar.events.some(e=>e.part==='guitar'))
  if(action==='answer')assert.equal(actions.at(-1)==='rest'?actions.at(-2):actions.at(-1),'initiate')
  if(action==='develop')assert.equal(actions.at(-1),'answer')
  if(action==='initiate')assert(!actions.slice(-3).includes('initiate'))
  bars.push(r.bar)
  actions.push(action)
 }
 return {bars,actions}
}
const trace=run(64).actions
console.log(trace.slice(0,24).join(' '))
assert.deepEqual(trace.slice(0,7),['support','support','initiate','rest','answer','develop','resolve'])
assert.deepEqual(trace,run(64).actions)
for(const change of [c=>c.mix.tracks.keys.audible=false,c=>c.controls.depth=50,c=>c.controls.Interaction=0,c=>c.closing=true]){
 assert.equal(run(7,1986,c=>{if(c.index===3)change(c)}).actions[4],'support')
}
const sequences=Array.from({length:6},(_,i)=>run(128,i).actions.join(' '))
for(const pattern of ['initiate answer','initiate rest answer','initiate support','resolve support support'])assert(sequences.some(s=>s.includes(pattern)))
