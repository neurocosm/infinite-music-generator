import assert from 'node:assert/strict'
import {setlist} from './album.mjs'
import {songs,neutral} from '../score.js'
import {dialects,interpretDialect,renderPlan,conductAlbum,beginPerformance} from '../improv.js'
import {bands} from '../covers.js'
let count=0
for(const [songId,song] of songs.entries()){
 const settings=setlist(songId)
 const mix={master:70,tracks:Object.fromEntries(Object.keys(settings).map(k=>[k,{level:70,audible:song.players.includes(k)}]))}
 for(const profile of Object.keys(bands)){
  let state=beginPerformance(songId)
  for(let index=0;index<16;index++){
   const ctx={songId,index,settings,profile,mix,mode:'Layered',controls:{...neutral,depth:0}}
   const result=conductAlbum(state,renderPlan(ctx),ctx)
   state=result.state
   const b=result.bar,raw=structuredClone(b.events)
   assert.equal(interpretDialect(b,'native',100,index),b)
   assert.equal(interpretDialect(b,'soul',0,index),b)
   assert.equal(interpretDialect(b,'space',100,index,true),b)
   const suspended={...b,controls:{...b.controls,depth:50}}
   assert.equal(interpretDialect(suspended,'rock',100,index),suspended)
   for(const id in dialects)for(const amount of [35,100]){
    const r=interpretDialect(b,id,amount,index)
    assert.equal(r.chord,b.chord)
    assert.deepEqual(new Set(r.events.map(e=>e.part)),new Set(raw.map(e=>e.part)))
    assert.deepEqual(r.events.filter(e=>e.pitch).map(e=>e.pitch).sort(),raw.filter(e=>e.pitch).map(e=>e.pitch).sort())
    for(const e of r.events)assert(e.step>=0&&e.step<16&&Number.isFinite(e.velocity)&&e.durationSteps>0)
    count++
   }
   assert.deepEqual(b.events,raw)
  }
 }
}
console.log('PASS',count,'dialect bar comparisons')
