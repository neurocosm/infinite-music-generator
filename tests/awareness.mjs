import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {songs,neutral,advance,defaults,bassDefaults,keyDefaults,guitarDefaults} from '../score.js'
import {library} from '../voices.js'
import {beginPerformance,drawFor,observe,renderPlan,replay} from '../improv.js'
const fixtures=JSON.parse(readFileSync(new URL('./v043.json',import.meta.url)))
const signature=bar=>createHash('sha256').update(JSON.stringify(bar)).digest('hex')
let events=0
for(const [songId,song] of songs.entries()){
 const settings={drums:defaults,congas:defaults,bass:bassDefaults,keys:keyDefaults,guitar:guitarDefaults}
 for(const [id,t] of Object.entries(library))settings[id]=t.initial
 for(const k in settings)settings[k]={...settings[k],...song.changes[k]}
 const mix={master:60,tracks:Object.fromEntries(Object.keys(settings).map(k=>[k,{level:70,audible:song.players.includes(k)}]))}
 const target={...neutral,Tempo:song.bpm,...song.shape}
 let state=beginPerformance(songId),controls
 assert.equal(fixtures[songId].song,song.title)
 for(let index=0;index<100;index++){
  if(index===32){target.Tempo=108;settings.bass.Busyness=45;mix.tracks.bass.level=0}
  if(index===40)mix.master=0
  if(index===42)mix.master=60
  controls={...advance(songId?index%16:index,controls,target),depth:index>45&&index<70?100:0}
  const context={songId,index,settings,controls,mode:'Layered',closing:index===99,mix}
  const bar=renderPlan(context)
  const result=observe(state,bar,context)
  assert.equal(result.bar,bar)
  assert.equal(observe(null,bar,context).bar,bar)
  if(index<32){
   assert.equal(signature(result.bar),fixtures[songId].hashes[index])
   events+=bar.events.length
  }
  state=result.state
  assert.equal(observe(state,bar,context).state,state)
  const entry=state.history.at(-1)
  assert.deepEqual(replay(entry),bar)
  if(index>=32)assert(!entry.eligible.includes('bass'))
  if(index===40)assert.deepEqual(entry.eligible,[])
  if(index===32)assert.equal(state.history[0].settings.bass.Busyness,song.changes.bass?.Busyness??0)
 }
 assert.equal(state.history.length,64)
 assert.equal(state.history[0].index,36)
 for(const entry of state.history)assert.deepEqual(replay(entry).events,entry.events)
 assert.equal(beginPerformance(songId).history.length,0)
}
const draw=()=>drawFor(1986,0,32,'keys','initiative')
const a=draw()
for(let i=0;i<100;i++)drawFor(1986,0,i,'bass','reply')
assert.equal(draw(),a)
assert.equal(new Set([a,drawFor(42,0,32,'keys','initiative'),drawFor(1986,1,32,'keys','initiative'),drawFor(1986,0,0,'keys','initiative'),drawFor(1986,0,32,'bass','initiative'),drawFor(1986,0,32,'keys','reply')]).size,6)
console.log('PASS · 224 v0.4.3 bars,',events,'events, 700 replays, 64-bar memory cap')
