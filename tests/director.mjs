import assert from 'node:assert/strict'
import {beginPerformance,directBand,shapeTension,recallPhrase,variation,replay,renderPlan,extractMotif,restoreMotif,matchMotif} from '../improv.js'
import {neutral,defaults,keyDefaults,guitarDefaults,bassDefaults,stepTime} from '../score.js'
import {library} from '../voices.js'
const settings={drums:defaults,congas:defaults,guitar:guitarDefaults,keys:keyDefaults,bass:bassDefaults}
for(const [id,item] of Object.entries(library))settings[id]=item.initial
const mix={master:60,tracks:{bass:{level:80,audible:true},drums:{level:80,audible:true},congas:{level:65,audible:true},guitar:{level:78,audible:true},keys:{level:72,audible:true}}}
const input={mode:"Layered",controls:{...neutral,depth:0},settings,mix,songId:0}
import {preview} from './listen.mjs'
import {writeFileSync} from 'node:fs'
function take(improvisation,evolution,Energy=0,Interaction=0,seed=1986,count=40){
 let state=beginPerformance(0,seed),bars=[]
 for(let index=0;index<count;index++){
  const ctx={...input,index,profile:'velvet',improvisation,evolution,controls:{...input.controls,Energy,Interaction}}
  const score=renderPlan(ctx)
  const r=directBand(state,score,ctx)
  state=r.state
  assert.deepEqual(replay(state.history.at(-1)),r.bar)
  if(!improvisation)assert.deepEqual(r.bar,score)
  if(!Interaction)assert.equal(r.bar.events.length,score.events.length)
  assert.equal(directBand(state,score,ctx).state,state)
  assert(r.bar.events.every(e=>e.part!=='guitar'||e.pitch>=64&&e.pitch<=76))
  bars.push(r.bar)
 }
 return bars
}
for(const i of [0,100])for(const e of [0,100])for(const n of [0,100])for(const a of [0,100])take(i,e,n,a)
const notes=b=>b.map(x=>x.events.map(e=>[e.step,e.pitch,e.voice]))
const a=take(100,100)
assert.deepEqual(a,take(100,100))
assert.notDeepEqual(notes(a),notes(take(100,100,0,0,73)))
assert.notDeepEqual(notes(a),notes(take(100,0)))
assert.notDeepEqual(notes(a),notes(take(0,100)))
assert.notDeepEqual(notes(take(100,100,50,100)),notes(take(100,100,50,0)))
assert(a.flatMap(b=>b.events).length<take(100,100,100).flatMap(b=>b.events).length)
console.log('PASS extremes, replay, density and evolution')
if(process.argv[2]){
 const clips=[0,100].map(i=>preview(null,take(i,100,15,0,1986,16)))
 const peak=Math.max(...clips.map(a=>a.reduce((p,x)=>Math.max(p,Math.abs(x)),0)))
 if(!peak||!Number.isFinite(peak))throw Error('Bad audio')
 clips.forEach((a,i)=>writeFileSync(process.argv[2]+i+'.raw',Buffer.from(a.map(x=>.85*x/peak).buffer)))
}
