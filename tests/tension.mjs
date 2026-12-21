import assert from 'node:assert/strict'
import {beginPerformance,shapeTension,recallPhrase,variation,replay,renderPlan,extractMotif,restoreMotif,matchMotif} from '../improv.js'
import {neutral,defaults,keyDefaults,guitarDefaults,bassDefaults,stepTime} from '../score.js'
import {library} from '../voices.js'
const settings={drums:defaults,congas:defaults,guitar:guitarDefaults,keys:keyDefaults,bass:bassDefaults}
for(const [id,item] of Object.entries(library))settings[id]=item.initial
const mix={master:60,tracks:{bass:{level:80,audible:true},drums:{level:80,audible:true},congas:{level:65,audible:true},guitar:{level:78,audible:true},keys:{level:72,audible:true}}}
const input={mode:"Layered",controls:{...neutral,depth:0},settings,mix,songId:0}
export function performanceBars(count,planner=shapeTension,patch=()=>{}){
 let state=beginPerformance(0),bars=[],changes=[]
 for(let index=0;index<count;index++){
  const c=structuredClone({...input,index})
  patch(c)
  const b=renderPlan(c)
  const base=recallPhrase(state,b,c)
  const r=planner(state,b,c)
  state=r.state
  const e=state.history.at(-1),t=e.tension
  assert.deepEqual(replay(e),r.bar)
  assert.equal(state.history.length,Math.min(index+1,64))
  if(!t?.target)assert.deepEqual(r.bar,base.bar)
  else{
   const other=x=>x.events.filter(n=>n.part!=='keys')
   assert.deepEqual(other(r.bar),other(base.bar))
   assert(!b.ending.includes('keys')&&b.ending!=='Phrase break'&&!c.closing)
   const hit=(s,p)=>e.events.find(n=>n.voice==='tine'&&n.step===s&&n.pitch===p)
   const a=hit(t.step,t.approach),z=hit(t.resolve,t.target)
   assert(a&&z&&a.step+a.offset+a.durationSteps<z.step+z.offset&&z.step+z.offset+z.durationSteps<=16)
   assert(t.unresolvedSteps===z.step-a.step&&t.unresolvedSteps<=2)
   assert(Math.abs(a.pitch-z.pitch)<=2&&a.velocity<z.velocity)
   assert(({Cmaj9:[0,4,7],Am9:[9,0,4],D9:[2,6,9],Gmaj9:[7,11,2],Em9:[4,7,11],Dm9:[2,5,9],G13:[7,11,2]})[b.chord].includes(z.pitch%12))
   changes.push([index+1,t.step,t.approach,t.resolve,t.target])
  }
  bars.push(r.bar)
 }
 return {bars,changes}
}
const trial=performanceBars(256)
console.log(trial.changes.slice(0,5))
assert(trial.changes.length>5)
for(const patch of [c=>c.closing=true,c=>c.controls.depth=30,c=>c.controls.Interaction=0,c=>c.mix.tracks.keys.level=0])
 assert.equal(performanceBars(16,shapeTension,patch).changes.length,0)
performanceBars(96,shapeTension,c=>{c.controls.Continuity=0;c.settings.keys.Humanization=100;c.closing=c.index%12===11})
