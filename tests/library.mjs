import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {library,orchestrate,renderVoice} from '../voices.js'
import {conduct,suspend,voicings,neutral,defaults,bassDefaults,keyDefaults,guitarDefaults,stepTime} from '../score.js'
const parts={bass:bassDefaults,keys:keyDefaults,drums:defaults,congas:defaults,guitar:guitarDefaults}
for(const [id,item] of Object.entries(library))parts[id]=item.initial
const ids=Object.keys(library)
const rate=44100,dt=stepTime(72)
const render=new Float32Array(rate*2*42)
for(const depth of [0,50,100])for(const Energy of [0,50,100])for(let i=0;i<128;i++){
 const c={...neutral,depth,Energy}
 const b=suspend(conduct(i,parts,c),i,depth,c,parts)
 const before=b.events.slice()
 orchestrate(b,i,c,parts,voicings[b.chord])
 assert.deepEqual(b.events.filter(e=>!library[e.part]),before)
 for(const e of b.events.filter(e=>library[e.part])){
  assert(e.step>=0&&e.step+e.offset+e.durationSteps<=16.00001)
  assert(Number.isFinite(e.pitch)&&e.velocity>0)
  if(depth===100)assert(!['udu','frame'].includes(e.part))
  if(depth===0&&b.ending==='Phrase break')assert(e.step<12)
  if(depth||Energy!==50||i>=2)continue
  const stereo=renderVoice(e,dt,rate)
  const start=Math.round(rate*(ids.indexOf(e.part)*7+(16*i+e.step+e.offset)*dt))
  for(let channel=0;channel<2;channel++){
   const a=stereo[channel]
   for(let n=0;n<a.length;n++)render[(start+n)*2+channel]+=a[n]
  }
 }
}
for(let i=0;i<6;i++){
 const block=render.subarray(i*rate*14,(i+1)*rate*14)
 const peak=block.reduce((a,b)=>Math.max(a,Math.abs(b)),0)
 assert(peak>.05&&peak<1)
 console.log(ids[i],peak)
}
if(process.argv[2])writeFileSync(process.argv[2],Buffer.from(render.buffer))
console.log('PASS 1152 arrangements')
