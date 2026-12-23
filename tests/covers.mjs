import assert from 'node:assert/strict'
import {songs,neutral} from '../score.js'
import {setlist} from './album.mjs'
import {bands,coverMix,coverSettings,coverAccent} from '../covers.js'
import {beginPerformance,renderPlan,conductAlbum} from '../improv.js'
import {passage,shade} from '../metamorphosis.js'
import {rotate,blendPercussion,percussionParts} from '../rotation.js'
for(const [songId,s] of songs.entries()){
 const base=setlist(songId),snapshot=structuredClone(base)
 const mix={master:60,tracks:Object.fromEntries(Object.keys(base).map(p=>[p,{level:70,audible:s.players.includes(p)}]))}
 const distinct=new Set()
 for(const profile in bands){
  const settings=coverSettings(base,profile)
  assert.deepEqual(base,snapshot)
  assert.equal(coverSettings(base,profile,new Set(['keys.Brightness'])).keys.Brightness,base.keys.Brightness)
  assert.deepEqual(coverSettings(base,profile,new Set(),new Set(['guitar'])).guitar,base.guitar)
  let state=beginPerformance(songId),scene,raw,turn,morph
  for(let index=0;index<32;index++){
   const depth=index>=24?100:0
   const ctx={songId,index,settings,mode:'Layered',profile,mix,controls:{...neutral,...s.shape,Tempo:s.bpm,depth}}
   morph=passage(morph,index,1986,index>=8,songId)
   turn=rotate(turn,{song:songId,index,seed:[1986,profile],on:index>=8})
   raw=blendPercussion(morph,turn,raw,index,songId)
   const prev=scene
   scene=coverMix(raw,prev,songId,profile,index)
   if(!index)distinct.add(JSON.stringify(scene.end))
   if(prev)assert.deepEqual(scene.start,prev.end)
   if(turn)for(const p of percussionParts)assert.equal(scene.end[p],raw.end[p])
   const r=conductAlbum(state,renderPlan(ctx),ctx)
   state=r.state
   assert.equal(r.bar.chord,s.chart[index%s.chart.length])
   for(const e of r.bar.events){
    const gain=shade(scene,e,depth)*coverAccent(profile,e,depth)
    assert(Number.isFinite(gain)&&gain>=0&&gain<=1)
    if(depth)assert(['ambient','library'].includes(e.voice))
   }
  }
  assert.deepEqual(coverMix(null,scene,songId,null,32).start,scene.end)
 }
 assert.equal(distinct.size,7)
}
console.log('PASS all 49 arrangements and combined controls')
