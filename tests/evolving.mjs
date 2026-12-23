import assert from 'node:assert/strict'
import {setlist} from './album.mjs'
import {songs,neutral} from '../score.js'
import {evolveShape} from '../evolving.js'
import {renderPlan} from '../improv.js'
const seen=new Set()
for(const [songId,song] of songs.entries()){
 const base=setlist(songId),snapshot=structuredClone(base)
 const active=new Set(Object.keys(base)),held=new Set(['bass.Length'])
 let previous
 for(let index=0;index<1024;index++){
  const ctx={songId,index,seed:1986,amount:100,active,held,previous}
  const x=evolveShape(base,ctx)
  assert(!x.offsets['bass.Length'])
  for(const [part,fields] of Object.entries(x.settings))for(const [k,v] of Object.entries(fields)){
   assert(v>=0&&v<=100&&Number.isInteger(v))
   const id=part+'.'+k
   assert(Math.abs(v-base[part][k]-(previous?.[id]??0))<=5)
   if(v!==base[part][k])seen.add(part)
  }
  if(index%32===0){
   assert.deepEqual(x,evolveShape(base,ctx))
   assert.deepEqual(evolveShape(base,{...ctx,active:new Set()}).settings,base)
   let off=x
   for(let j=1;j<=5;j++)off=evolveShape(base,{...ctx,index:index+j,amount:0,previous:off.offsets})
   assert.deepEqual(off.settings,base)
  }
  if(index<128){
   const b=renderPlan({songId,index,settings:x.settings,mode:'Layered',controls:{...neutral,...song.shape,depth:index%2?100:0}})
   assert(b.events.every(e=>Number.isFinite(e.velocity)&&e.durationSteps>0))
  }
  previous=x.offsets
 }
 assert.deepEqual(base,snapshot)
}
assert.equal(seen.size,11)
console.log('PASS bounded SHAPE across 7,168 bars and all eleven tracks')
