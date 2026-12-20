import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {beginPerformance,observe,renderPlan,extractMotif,restoreMotif,matchMotif} from '../improv.js'
import {neutral,defaults,keyDefaults,guitarDefaults,bassDefaults,stepTime} from '../score.js'
import {library} from '../voices.js'
import {stringSamples} from '../audio.js'
const settings={drums:defaults,congas:defaults,guitar:guitarDefaults,keys:keyDefaults,bass:bassDefaults}
for(const [id,item] of Object.entries(library))settings[id]=item.initial
const mix={master:60,tracks:{guitar:{level:78,audible:true}}}
const input={mode:'Layered',controls:{...neutral,depth:0},settings,mix,songId:0}
let state=beginPerformance(0)
for(let index=0;index<2;index++){
 const context={...input,index}
 const bar=renderPlan(context)
 const original=structuredClone(bar)
 state=observe(state,bar,context).state
 assert.deepEqual(bar,original)
}
const motif=state.motifs.at(-1)
const original=state.history.flatMap(b=>b.events.filter(e=>e.part==='guitar').map(event=>({index:b.index,event})))
assert.deepEqual(restoreMotif(motif),original)
assert.equal(motif.notes.length,4)
console.log(motif.sourceChord,motif.rhythm,motif.contour,original.map(h=>h.event.pitch))
const moved=structuredClone(state.history)
for(const b of moved){
 b.index+=2
 b.eligible=['keys']
 b.chord='Gmaj9'
 b.events=b.events.filter(e=>e.part==='guitar').map(e=>({...e,part:'keys',voice:'tine',pitch:e.pitch+7}))
}
const answer=extractMotif(moved,'keys')
assert.equal(matchMotif(motif,answer),'intervals')
for(const b of moved)state=observe(state,b,{...input,index:b.index,mix:{master:60,tracks:{keys:{level:60,audible:true}}}}).state
assert.deepEqual(state.motifs.at(-1).match,{id:motif.id,kind:'intervals'})
moved[0].events[1].pitch+=1
assert.equal(matchMotif(motif,extractMotif(moved,'keys')),'contour')
moved[0].events[1].pitch-=14
assert.equal(matchMotif(motif,extractMotif(moved,'keys')),'rhythm')
moved[0].events[1].step++
assert.equal(matchMotif(motif,extractMotif(moved,'keys')),null)
for(const patch of [{closing:true},{mode:'Original'},{controls:{...neutral,depth:100}},{eligible:[]}]){
 assert.equal(extractMotif([{...state.history[0],...patch}],'guitar'),null)
}
for(const [master,level,audible] of [[0,60,true],[60,0,true],[60,60,false]]){
 const context={...input,index:0,mix:{master,tracks:{guitar:{level,audible}}}}
 assert.equal(observe(beginPerformance(0),renderPlan(context),context).state.motifs.length,0)
}
for(let index=4;index<100;index++){
 const ctx={...input,index}
 state=observe(state,renderPlan(ctx),ctx).state
 assert(state.motifs.length<=16)
}
assert.equal(state.motifs.length,16)
assert.equal(beginPerformance(0).motifs.length,0)
console.log('PASS · extraction, restoration, transposition, handoff, silence, memory')
if(process.argv[2]){
 const rate=44100,dt=stepTime(72),span=Math.round(32*dt*rate)
 const out=new Float32Array(span*3)
 for(const {event:e,index} of restoreMotif(motif)){
  const pos=Math.round((index*16+e.step+e.offset)*dt*rate)
  const guitar=stringSamples(e,dt,rate)
  for(let j=0;j<guitar.length&&pos+j<span;j++){
   const y=guitar[j]*Math.min(1,(span-pos-j)/1200)
   out[pos+j]+=y;out[pos+j+2*span]+=y
  }
  for(let j=0;j<rate*.11;j++){
   const t=j/rate
   const tap=.8*e.velocity*Math.sin(2*Math.PI*780*t)*Math.exp(-60*t)
   out[pos+j+span]+=tap;out[pos+j+2*span]+=tap*.65
  }
 }
 writeFileSync(process.argv[2],Buffer.from(out.buffer))
}
