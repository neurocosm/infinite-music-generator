import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {conduct,neutral,defaults,bassDefaults,keyDefaults,guitarDefaults,suspend,depthAt,stepTime} from '../score.js'
import {cloud} from '../audio.js'
const parts={drums:defaults,congas:defaults,bass:bassDefaults,keys:keyDefaults,guitar:guitarDefaults}
let d=0
for(const expected of [25,50,75,100,75,50,25,0]){
 d=depthAt(d,expected>d?100:0)
 assert.equal(d,expected)
}
assert.equal(depthAt(64,57),57)
for(const Tempo of [48,72,120])for(let i=0;i<96;i++){
 const c={...neutral,Tempo}
 const base=conduct(i,parts,c)
 for(const level of [0,25,50,75,100]){
  const b=suspend(base,i,level,c,parts)
  assert.equal(base.chord,b.chord)
  assert.equal(base.key,b.key)
  if(level===0)assert.deepEqual(b,conduct(i,parts,c))
  if(level===100)assert(b.events.every(e=>e.voice==='ambient'))
  if(level<100)for(const part of ['drums','bass'])assert(b.events.some(e=>e.part===part&&e.step===0&&!e.offset))
  assert(b.events.every(e=>e.step>=0&&e.step<16&&e.velocity>0))
 }
}
const rate=44100,dt=stepTime(72),mix=new Float32Array(2*rate*33)
const levels={keys:.72,guitar:.78,congas:.65,bass:.8,drums:.8}
for(let i=0;i<8;i++){
 const b=suspend(conduct(i,parts,neutral),i,100,neutral,parts)
 for(const e of b.events){
  const start=Math.round((16*i+e.step+e.offset)*dt*rate)
  const channels=cloud(e,dt,rate)
  for(let ch=0;ch<2;ch++)for(let j=0;j<channels[ch].length;j++)
   mix[2*(start+j)+ch]+=channels[ch][j]*levels[e.part]**2
 }
}
const peak=mix.reduce((a,b)=>Math.max(a,Math.abs(b)),0)
assert(peak>.05&&peak<1)
if(process.argv[2])writeFileSync(process.argv[2],Buffer.from(mix.buffer))
console.log('PASS • 1440 bar settings, stereo peak',peak)
