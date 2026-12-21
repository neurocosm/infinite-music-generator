// Short offline sketches. Bass and drum models approximate Web Audio nodes.
import {songs,neutral,scoreSong,stepTime,voicings} from '../score.js'
import {renderVoice,orchestrate} from '../voices.js'
import {stringSamples,tineSamples,cloud} from '../audio.js'
import {player} from './ensemble.mjs'
import {writeFileSync} from 'node:fs'
const rate=32000,frames=rate*20,out=new Float32Array(8*frames*2)
let seed=77
function sample(e,dt){
 if(e.voice==='ambient')return cloud(e,dt,rate)
 if(e.voice==='library')return renderVoice(e,dt,rate)
 if(e.part==='guitar'){const a=stringSamples(e,dt,rate);return [a,a]}
 const a=new Float32Array(Math.ceil(e.durationSteps*dt*rate))
 if(e.part==='keys')tineSamples(a,rate,e.pitch,e.brightness)
 const w=2*Math.PI*440*2**(((e.pitch||36)-69)/12)
 for(let i=0;i<a.length;i++){
  const t=i/rate,u=i/a.length,x=w*t
  seed=(Math.imul(seed,1664525)+1013904223)>>>0
  const n=seed/2147483648-1
  let y
  if(e.part==='keys')y=a[i]
  else if(e.part==='bass')y=.48*(Math.sin(x)+.48*Math.sin(2*x)+.16*Math.sin(3*x))*Math.exp(-u)
  else if(e.part==='congas')y=.62*Math.sin(t*(e.voice==='quinto'?1382:924)+1-Math.exp(-40*t))*Math.exp(-6*u)
  else if(e.voice==='kick')y=.74*Math.sin(308*t+14*(1-Math.exp(-40*t)))*Math.exp(-6*u)
  else if(e.voice==='snare')y=(.36*n+.29*Math.sin(1175*t))*Math.exp(-7*u)
  else y=n*.24*Math.exp(-6*u)
  a[i]=y*e.velocity*Math.min(1,t/.004,(a.length-i)/(.045*rate))
 }
 return [a,a]
}
if(process.argv[2])for(const slot of [0,1,2,3,4,5,6,7]){
 const id=Math.min(slot,6),s=songs[id],run=player(id,slot===7?100:0)
 const mix=new Float32Array(frames*2),dt=stepTime(s.bpm)
 const c={...neutral,...s.shape,Tempo:s.bpm,depth:0}
 for(let i=0;i*16*dt<20;i++){
  const b=run(i).bar
  for(const e of b.events){
   if(!s.players.includes(e.part))continue
   const at=Math.floor((i*16+e.step+(e.offset||0))*dt*rate)
   const sounds=sample(e,dt)
   for(const [j,a] of sounds.entries())for(let k=Math.max(0,-at);k<a.length&&k+at<frames;k++){
    mix[(at+k)*2+j]+=a[k]*(e.part==='pad'?.66:1)
   }
  }
 }
 const peak=mix.reduce((a,b)=>Math.max(a,Math.abs(b)),0)
 if(!(peak>0))throw Error(s.title)
 for(let i=0;i<mix.length;i++)out[slot*mix.length+i]=mix[i]*.84/peak*Math.min(1,(mix.length-i)/(rate*2.3))
}
if(process.argv[2])writeFileSync(process.argv[2],Buffer.from(out.buffer))
