import assert from 'node:assert/strict'
import {passage,shade,homeMix} from '../metamorphosis.js'
function take(seed){
 const names=[]
 let p=null
 for(let i=0;i<2100;i++){
  const prior=p
  p=passage(p,i,seed,true)
  assert.deepEqual(p.start,prior?.end??homeMix)
  assert.equal(passage(p,i,seed,true),p)
  if(prior?.name!==p.name)names.push([i,p.name])
  for(const part in homeMix){
   for(const step of [0,7,15]){
    const e={step,part,offset:.02}
    const v=shade(p,e,0)
    assert(v>=0&&v<=1)
    assert.equal(shade(p,e,0,true),1)
    if(!homeMix[part])assert.equal(shade(p,e,100),0)
   }
  }
  let off=p
  for(let k=1;k<=3;k++)off=passage(off,i+k,seed,false)
  assert.equal(off,null)
 }
 return names
}
assert.equal(passage(null,1,0,false),null)
const path=take(1986)
assert.deepEqual(path,take(1986))
assert.notDeepEqual(path,take(73))
assert.deepEqual(path.slice(0,4),[[0,'Stillness'],[4,'Ripples'],[8,'Current'],[12,'Stillness']])
console.log('PASS seeded passages, gradual return and manual bypass')

import {songs} from '../score.js'
import {presetMix} from '../metamorphosis.js'
let previous=null
for(const [id,song] of songs.entries()){
 const home=presetMix(id)
 assert.deepEqual(Object.keys(home).filter(k=>home[k]).sort(),song.players.slice().sort())
 const seen=new Set(),guests=new Set()
 for(let i=0;i<512;i++){
  const scene=passage(previous,i,1986,true,id)
  if(!i)assert.deepEqual(scene.start,home)
  seen.add(scene.name)
  for(const part in home){
   assert(scene.end[part]>=0&&scene.end[part]<=1)
   assert(Math.abs(scene.end[part]-scene.start[part])<=.500001)
   if(!home[part]&&scene.end[part]>0){
    guests.add(part)
    assert.equal(shade(scene,{part,step:8},100),0)
   }
  }
  let off=scene
  for(let j=1;j<=3;j++)off=passage(off,i+j,1986,false,id)
  assert.equal(off,null)
  previous=scene
 }
 assert.equal(seen.size,5)
 assert(guests.size>=2)
 console.log(song.title,[...guests])
}
