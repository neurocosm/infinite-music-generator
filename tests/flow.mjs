import assert from 'node:assert/strict'
import {conduct,defaults,neutral,keyDefaults,bassDefaults,guitarDefaults,plan} from '../score.js'
const parts={drums:defaults,congas:defaults,bass:bassDefaults,keys:keyDefaults,guitar:guitarDefaults}
for(const [Continuity,interval] of [[0,8],[25,8],[50,16],[75,32],[100,0]]){
 for(let i=0;i<128;i++){
  const p=conduct(i,parts,{...neutral,Continuity})
  const shared=interval!==0&&(i+1)%interval===0
  assert.equal(p.ending==='Phrase break',shared)
  if(shared)assert(p.events.every(e=>e.step+(e.offset||0)+e.durationSteps<=12.000001))
  else assert(p.events.some(e=>e.voice==='hat'&&e.step===12))
  if(Continuity===100){
   assert(p.events.some(e=>e.voice==='snare'&&e.step===12))
   assert(p.events.some(e=>e.voice==='bass'&&e.step===10&&e.durationSteps===6))
  }
  if(i%2)assert(plan(i).events.every(e=>e.step+e.durationSteps<=12))
 }
}
for(let Continuity=0;Continuity<=100;Continuity++){
 for(let i=0;i<32;i++){
  const p=conduct(i,parts,{...neutral,Continuity,Energy:100,Interaction:100})
  assert(p.events.every(e=>e.durationSteps>0))
  assert(p.ending==='Phrase break'||p.events.some(e=>e.voice==='hat'&&e.step===12))
 }
}
console.log('PASS • 640 baseline and 3232 high energy bars')
