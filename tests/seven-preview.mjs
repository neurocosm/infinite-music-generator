// Short offline sketches. Bass and drum models approximate Web Audio nodes.
import {songs,neutral,scoreSong,stepTime,voicings} from '../score.js'
import {renderVoice,orchestrate} from '../voices.js'
import {stringSamples,tineSamples,cloud} from '../audio.js'
import {setlist} from './album.mjs'
import {beginPerformance,renderPlan,conductAlbum} from '../improv.js'
import {passage,shade,presetMix} from '../metamorphosis.js'
import {writeFileSync} from 'node:fs'
const rate=32000,frames=rate*40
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
if(process.argv[2]){
 const sampler=new Float32Array(frames*2*7)
 for(const [id,song] of songs.entries()){
 const homeMix=presetMix(id),dt=stepTime(song.bpm),settings=setlist(id)
 const levels={keys:72,guitar:78,drums:80,congas:65,bass:80,handpan:74,flute:68,udu:78,frame:72,bowl:62,pad:65}
 const mix={master:60,tracks:Object.fromEntries(Object.keys(settings).map(p=>[p,{level:levels[p]??70,audible:song.players.includes(p)}]))}
 const out=new Float32Array(frames*2)
 let state=beginPerformance(id),scene
 for(let index=0;index*16*dt<40;index++){
  const ctx={index,songId:id,profile:'velvet',mode:'Layered',mix,settings,controls:{...neutral,...song.shape,Tempo:song.bpm,depth:0}}
  const result=conductAlbum(state,renderPlan(ctx),ctx)
  state=result.state
  const old=scene
  scene=passage(scene,index,state.seed,true,id)
  if(scene.name!==old?.name)console.log(song.title,Math.round(index*16*dt),scene.name)
  for(const e of result.bar.events){
   if(!(e.part in homeMix))continue
   const velocity=e.velocity*shade(scene,e,0)
   if(!velocity)continue
   const channels=sample({...e,velocity},dt)
   const at=Math.round((index*16+e.step+(e.offset||0))*dt*rate)
   for(const [j,a] of channels.entries())for(let k=Math.max(0,-at);k<a.length&&at+k<frames;k++)
    out[(at+k)*2+j]+=a[k]*(levels[e.part]/100)**2
  }
 }
 const peak=out.reduce((p,v)=>Math.max(p,Math.abs(v)),0)
 if(!peak||!Number.isFinite(peak))throw Error('Bad preview')
 for(let i=0;i<out.length;i++)out[i]*=.85/peak*Math.min(1,(out.length-i)/(rate*4))
 sampler.set(out,id*frames*2)
 }
 writeFileSync(process.argv[2],Buffer.from(sampler.buffer))
}
