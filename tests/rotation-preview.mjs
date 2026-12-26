// Short offline sketches. Bass and drum models approximate Web Audio nodes.
import {songs,neutral,scoreSong,stepTime,voicings} from '../score.js'
import {renderVoice,orchestrate} from '../voices.js'
import {stringSamples,tineSamples,cloud} from '../audio.js'
import {setlist} from './album.mjs'
import {beginPerformance,renderPlan,conductAlbum} from '../improv.js'
import {rotate,percussionParts,blendPercussion} from '../rotation.js'
import {shade} from '../metamorphosis.js'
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
  if(e.part==='drums')seed=(Math.imul(seed,1664525)+1013904223)>>>0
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
 const levels={keys:72,guitar:78,drums:80,congas:65,bass:80,frame:72,udu:78}
 const settings=setlist(0),dt=stepTime(72)
 const mix={master:60,tracks:Object.fromEntries(Object.keys(settings).map(p=>[p,{level:levels[p]??70,audible:songs[0].players.includes(p)}]))}
 const band=new Float32Array(frames*2),percussion=new Float32Array(frames*2)
 let state=beginPerformance(0),turn,scene
 for(let index=0;index<16;index++){
  const ctx={index,songId:0,profile:'velvet',mode:'Layered',mix,settings,controls:{...neutral,depth:0}}
  const result=conductAlbum(state,renderPlan(ctx),ctx)
  state=result.state
  turn=rotate(turn,{song:0,index,seed:1986,on:true})
  scene=blendPercussion(null,turn,scene,index,0)
  if(index%4===0)console.log(index,turn.part)
  for(const e of result.bar.events){
   if(!levels[e.part])continue
   const velocity=e.velocity*shade(scene,e,0)
   if(!velocity)continue
   const channels=sample({...e,velocity},dt),at=Math.round((index*16+e.step+(e.offset||0))*dt*rate)
   const out=percussionParts.includes(e.part)?percussion:band
   for(const [j,a] of channels.entries())for(let k=Math.max(0,-at);k<a.length&&at+k<frames;k++)
    out[(at+k)*2+j]+=a[k]*(levels[e.part]/100)**2
  }
 }
 const clips=[band.map((x,i)=>x+percussion[i]),percussion]
 for(const [n,a] of clips.entries()){
  const peak=a.reduce((p,v)=>Math.max(p,Math.abs(v)),0)
  if(!peak||!Number.isFinite(peak))throw Error('Bad render')
  for(let i=0;i<a.length;i++)a[i]*=.84/peak*Math.min(1,(a.length-i)/(rate*3))
  writeFileSync(process.argv[2]+(n?'Percussion':'Pocket')+'.raw',Buffer.from(a.buffer))
 }
}
