import {conduct,neutral,defaults,keyDefaults,bassDefaults,guitarDefaults,stepTime} from '../score.js'
import {stringSamples,tineSamples} from '../audio.js'
import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
const band={drums:defaults,congas:defaults,bass:{...bassDefaults,Busyness:30},keys:keyDefaults}
const parts={...band,guitar:guitarDefaults}
for(const Interaction of [0,50,100])for(const Energy of [0,50,100])for(let i=0;i<64;i++){
 const c={...neutral,Interaction,Energy}
 const bar=conduct(i,parts,c)
 assert.deepEqual(bar.events.filter(e=>e.part!=='guitar'),conduct(i,band,c).events)
 const line=bar.events.filter(e=>e.part==='guitar')
 if(Interaction>=45&&bar.excursion)assert.equal(line.length,0)
 for(const e of line){
  assert(e.step+e.durationSteps+e.offset<=16)
  if(Interaction>=25)assert(!bar.events.some(k=>k.part==='keys'&&k.step===e.step))
 }
}
const rate=44100,dt=stepTime(72)
const solo=new Float32Array(rate*10),duet=new Float32Array(rate*20)
for(let i=0;i<6;i++){
 const bar=conduct(i,parts,neutral)
 for(const e of bar.events){
  const start=Math.round((16*i+e.step+e.offset)*dt*rate)
  if(e.part==='guitar'){
   const a=stringSamples(e,dt,rate)
   for(let n=0;n<a.length&&start+n<duet.length;n++){
    if(start+n<solo.length)solo[start+n]+=a[n]
    duet[start+n]+=a[n]
   }
  }
  if(e.part==='keys'){
   const a=new Float32Array(Math.floor(e.durationSteps*dt*rate))
   tineSamples(a,rate,e.pitch,e.brightness)
   for(let j=0;j<a.length;j++)duet[start+j]+=a[j]*e.velocity*.57*Math.min(1,(a.length-j)/(.17*rate))
  }
 }
}
for(const [name,wave] of Object.entries({solo,duet})){
 const peak=wave.reduce((a,b)=>Math.max(a,Math.abs(b)),0)
 assert(peak>.05&&peak<1)
 console.log(name,peak)
 if(process.argv[2])writeFileSync(process.argv[2]+name+'.raw',Buffer.from(wave.buffer))
}
const note=conduct(0,parts,neutral).events.find(e=>e.part==='guitar')
for(const pitch of [64,67,71,74,76]){
 const a=stringSamples({...note,pitch,vibrato:0,slide:0},dt,rate)
 const crossings=[]
 for(let n=3000;n<20000;n++)if(a[n-1]<0&&a[n]>=0)crossings.push(n)
 const hz=(crossings.length-1)*rate/(crossings.at(-1)-crossings[0])
 console.log(pitch,hz)
 assert(Math.abs(1200*Math.log2(hz/(440*2**((pitch-69)/12))))<5)
}
