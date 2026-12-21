import assert from 'node:assert/strict'
import {songs,neutral,voicings,nextSong} from '../score.js'
import {beginPerformance,renderPlan,conductAlbum,replay,seats} from '../improv.js'
import {setlist} from './album.mjs'

export function player(songId,depth=0){
 const s=songs[songId],settings=setlist(songId)
 const controls={...neutral,...s.shape,Tempo:s.bpm,depth}
 const mix={master:60,tracks:Object.fromEntries(Object.keys(settings).map(p=>[p,{level:70,audible:s.players.includes(p)}]))}
 let state=beginPerformance(songId)
 return (index,patch={})=>{
  const ctx={songId,index,settings,controls,mix,mode:'Layered',profile:'velvet',improvisation:65,evolution:50,...patch}
  const before=renderPlan(ctx)
  const result=conductAlbum(state,before,ctx)
  state=result.state
  return {before,bar:result.bar,entry:state.history.at(-1),state}
 }
}
for(const [id,song] of songs.entries()){
 for(const depth of [0,100]){
  const run=player(id,depth),again=player(id,depth)
  let answers=0,changes=0,first=[]
  for(let i=0;i<160;i++){
   const {entry,bar,before,state}=run(i)
   if(i<40)assert.deepEqual(again(i).bar,bar)
   assert.deepEqual(replay(entry),bar)
   assert(state.history.length<=64&&state.motifs.length<=16)
   if(entry.intent.action==='answer'){answers++;if(first.length<3)first.push(i+1)}
   if(!id&&!depth)continue
   assert.equal(before.events.length,bar.events.length)
   bar.events.forEach((e,j)=>{
    const old=before.events[j]
    assert.equal(old.step,e.step)
    assert.equal(old.offset,e.offset)
    if(e===old)return
    const [,lo,hi]=seats[id].find(([p])=>p===e.part)
    assert(e.pitch>=lo&&e.pitch<=hi&&voicings[bar.chord].some(n=>(e.pitch-n)%12===0))
    if(e.pitch!==old.pitch)changes++
    if(depth)assert(['ambient','library'].includes(e.voice))
    assert(e.durationSteps<=old.durationSteps)
   })
  }
  console.log(song.title,depth,answers,changes,first)
  assert(answers>0)
  if(id||depth)assert(changes>0)
 }
 const rapid=player(id)
 for(let i=0;i<80;i++){
  const depth=[0,25,100,100,75,0][i%6]
  const patch={controls:{...neutral,depth,Energy:i%2?0:100},profile:i%2?'spark':'velvet',
   closing:i%10===9,improvisation:i%5?100:0}
  const {before,bar}=rapid(i,patch)
  if(!patch.improvisation||patch.closing||depth&&depth<100)assert.deepEqual(bar,before)
 }
 for(const order of ['sequence','shuffle','repeat']){
  const next=nextSong(id,order)
  const {state,entry}=player(next)(0)
  assert.equal(state.history.length,1)
  assert(!entry.intent.origin)
 }
}
for(const [id,s] of songs.entries()){
 const run=player(id)
 const mix={master:70,tracks:Object.fromEntries(s.players.map(p=>[p,{level:70,audible:false}]))}
 for(let i=0;i<16;i++){
  const {bar,before}=run(i,{mix})
  assert.deepEqual(bar,before)
 }
 const long=player(id)
 for(let i=0;i<Math.ceil(180*s.bpm/4);i++){
  const {state}=long(i,{profile:i%32<16?'velvet':'spark'})
  assert(state.history.length<=64&&state.motifs.length<=16&&
   (state.memory?.length??0)<=8&&(state.motifTurn?.call?.line.length??0)<=3)
 }
}
console.log('PASS · 3 simulated hours per composition, muted tracks and memory bounds')
