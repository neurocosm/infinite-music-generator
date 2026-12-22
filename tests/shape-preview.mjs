// Short offline sketches. Bass and drum models approximate Web Audio nodes.
import {songs,neutral,scoreSong,stepTime,voicings} from '../score.js'
import {renderVoice,orchestrate} from '../voices.js'
import {stringSamples,tineSamples,cloud} from '../audio.js'
import {setlist} from './album.mjs'
import {beginPerformance,renderPlan,conductAlbum} from '../improv.js'
import {evolveShape} from '../evolving.js'
import {writeFileSync} from 'node:fs'
const rate=32000,frames=Math.ceil(rate*16*240/72)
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
  else if(e.voice==='tom')y=.84*Math.sin(2*Math.PI*(e.hz||120)*t*(1-.16*u))*Math.exp(-4*u)
  else if(e.voice==='kick')y=.74*Math.sin(308*t+14*(1-Math.exp(-40*t)))*Math.exp(-6*u)
  else if(e.voice==='snare')y=(.36*n+.29*Math.sin(1175*t))*Math.exp(-7*u)
  else y=n*.24*Math.exp(-6*u)
  a[i]=y*e.velocity*Math.min(1,t/.004,(a.length-i)/(.045*rate))
 }
 return [a,a]
}
function sketch(amount){
 seed=77
 const song=songs[0],dt=stepTime(72),base=setlist(0)
 const levels={keys:72,guitar:78,drums:80,congas:65,bass:80}
 const active=new Set(song.players)
 const mix={master:60,tracks:Object.fromEntries(Object.keys(base).map(p=>[p,{level:levels[p]??70,audible:active.has(p)}]))}
 const out=new Float32Array(frames*2)
 let state=beginPerformance(0),previous
 for(let index=0;index<16;index++){
  const x=evolveShape(base,{index,songId:0,seed:1986,amount,active,held:new Set(),previous})
  previous=x.offsets
  const ctx={index,songId:0,profile:'velvet',mode:'Layered',mix,settings:x.settings,controls:{...neutral,depth:0}}
  const result=conductAlbum(state,renderPlan(ctx),ctx)
  state=result.state
  for(const e of result.bar.events){
   if(!active.has(e.part))continue
   const channels=sample(e,dt),at=Math.round((index*16+e.step+(e.offset||0))*dt*rate)
   for(const [j,a] of channels.entries())for(let k=Math.max(0,-at);k<a.length&&at+k<frames;k++)
    out[(at+k)*2+j]+=a[k]*(levels[e.part]/100)**2
  }
 }
 return out
}
if(process.argv[2]){
 const clips=[sketch(0),sketch(100)]
 const peak=Math.max(...clips.map(a=>a.reduce((p,v)=>Math.max(p,Math.abs(v)),0)))
 if(!peak||!Number.isFinite(peak))throw Error('Bad render')
 for(const [n,a] of clips.entries()){
  for(let i=0;i<a.length;i++)a[i]*=.85/peak*Math.min(1,(a.length-i)/(rate*3))
  writeFileSync(process.argv[2]+(n?'On':'Off')+'.raw',Buffer.from(a.buffer))
 }
}
