import assert from 'node:assert/strict'
import {defaults,bassDefaults,keyDefaults,ensemble,perform,stepTime} from '../score.js'
import {tineSamples} from '../audio.js'
import {writeFileSync} from 'node:fs'
const parts={drums:defaults,congas:defaults,bass:{...bassDefaults,Busyness:30,Movement:65},keys:keyDefaults}
const classes={Cmaj9:[4,7,11,2],Am9:[0,4,7,11],Gmaj9:[11,2,6,9],D9:[6,9,0,4],Em9:[7,11,2,6],Dm9:[5,9,0,4],G13:[11,5,9,4]}
for(const n of [0,35,70,100]){
 const settings={...parts,keys:Object.fromEntries(Object.keys(keyDefaults).map(k=>[k,n]))}
 for(let i=0;i<128;i++){
  const bar=ensemble(i,settings)
  assert.deepEqual(bar.events.filter(e=>e.part!=='keys'),perform(i,settings).events)
  const keys=bar.events.filter(e=>e.part==='keys')
  if(bar.excursion)assert.equal(keys.length,3)
  for(const e of keys){
   assert(classes[bar.chord].includes(e.pitch%12))
   assert(e.durationSteps>0&&e.step+e.offset+e.durationSteps<=16)
  }
 }
}
const rate=44100,dt=stepTime(72)
const mix=new Float32Array(Math.ceil(8*16*dt*rate))
for(let i=0;i<8;i++){
 const bar=ensemble(i+14,parts)
 for(const e of bar.events.filter(e=>e.part==='keys')){
  const start=Math.floor((i*16+e.step+e.offset)*dt*rate)
  const a=new Float32Array(Math.floor(e.durationSteps*dt*rate))
  tineSamples(a,rate,e.pitch,e.brightness)
  for(let j=0;j<a.length;j++)mix[start+j]+=a[j]*e.velocity*Math.min(1,(a.length-j)/(.17*rate))
 }
}
const peak=mix.reduce((a,b)=>Math.max(a,Math.abs(b)),0)
assert(peak>.1&&peak<1)
if(process.argv[2])writeFileSync(process.argv[2],Buffer.from(mix.buffer))
console.log('PASS • 512 harmony bars, dry tone peak',peak)
