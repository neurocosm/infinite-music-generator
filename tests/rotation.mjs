import assert from 'node:assert/strict'
import {rotate,blendPercussion,percussionParts,percussionMix} from '../rotation.js'
import {passage,shade} from '../metamorphosis.js'
import {songs} from '../score.js'
for(const [song,s] of songs.entries()){
 const seed=1986,home=percussionMix(song)
 for(const bars of [4,8])for(const on of [false,true]){
  let turn,morph,last
  const seen=new Set()
  for(let index=0;index<256;index++){
   morph=passage(morph,index,seed,on,song)
   const prev=turn
   turn=rotate(turn,{song,index,seed,on:true,bars})
   if(index%bars)assert.equal(prev,turn)
   seen.add(turn.part)
   const scene=blendPercussion(morph,turn,last,index,song)
   for(const p in home){
    if(!percussionParts.includes(p)){
     assert.equal(scene.end[p],morph?.end[p]??home[p])
     assert.equal(scene.start[p],morph?.start[p]??home[p])
     continue
    }
    assert.equal(scene.start[p],last?.end[p]??home[p])
    assert.equal(scene.end[p]>0,turn.part===p)
    assert.equal(shade(scene,{part:p,step:8},100),0)
    assert.equal(shade(scene,{part:p,step:8},0,true),1)
   }
   const back=blendPercussion(morph,null,scene,index,song)
   for(const p of percussionParts)if(p in home)assert.equal(back.end[p],morph?.end[p]??home[p])
   last=scene
  }
  assert(seen.has('rest'))
  assert(seen.size>=3)
 }
 const opts={seed,song,on:true,index:0}
 assert.deepEqual(rotate(null,opts),rotate(null,opts))
 assert.equal(rotate(null,{...opts,blocked:percussionParts}).part,'rest')
 assert.equal(rotate(null,{...opts,closing:true}),null)
}
console.log('PASS rotation across 7 songs, 2 speeds, 2 arrangements and 7168 bars')
