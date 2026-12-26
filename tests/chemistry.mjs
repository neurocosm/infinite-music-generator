import assert from 'node:assert/strict'
import {setlist} from './album.mjs'
import {songs,neutral} from '../score.js'
import {beginPerformance,renderPlan,conductAlbum,chemistry} from '../improv.js'
import {bands} from '../covers.js'
let replies=0,late=0
for(const [songId,song] of songs.entries()){
 const settings=setlist(songId),active=new Set(song.players)
 const mix={master:70,tracks:Object.fromEntries(Object.keys(settings).map(k=>[k,{level:70,audible:active.has(k)}]))}
 const profile=Object.keys(bands)[songId]
 let state=beginPerformance(songId),memory,returns=0
 for(let index=0;index<128;index++){
  const ctx={songId,seed:1986,profile,settings,mix,index,active,amount:100,mode:'Layered',controls:{...neutral,depth:0}}
  const result=conductAlbum(state,renderPlan(ctx),ctx)
  state=result.state
  const bar=result.bar,raw=structuredClone(bar.events)
  for(const opts of [{amount:0},{closing:true}])assert.equal(chemistry(memory,bar,{...ctx,...opts}).bar,bar)
  const r=chemistry(memory,bar,ctx)
  assert.deepEqual(r,chemistry(memory,bar,ctx))
  assert.deepEqual(raw,bar.events)
  assert.deepEqual(raw.filter(e=>!active.has(e.part)),r.bar.events.filter(e=>!active.has(e.part)))
  memory=r.memory
  assert(memory.archive.length<=97)
  for(const e of r.bar.events){
   assert(Number.isFinite(e.velocity)&&e.step>=0&&e.step<16)
   if('pitch' in e)assert(Number.isFinite(e.pitch))
  }
  const from=r.bar.exchange.match(/bar (\d+)/)
  if(from){
   replies++
   if(index+1-Number(from[1])>=40){late++;returns++}
  }
 }
 assert(returns>0)
 console.log(song.title,returns,'long callbacks')
}
assert(replies>20&&late>0)
console.log({replies,late})
