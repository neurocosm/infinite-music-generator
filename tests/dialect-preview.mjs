// Short offline sketches. Bass and drum models approximate Web Audio nodes.
import {songs,neutral,scoreSong,stepTime,voicings} from '../score.js'
import {renderVoice,orchestrate} from '../voices.js'
import {stringSamples,tineSamples,cloud} from '../audio.js'
import {setlist} from './album.mjs'
import {interpretDialect,chemistry,beginPerformance,renderPlan,conductAlbum} from '../improv.js'
import {sitIn,guestNote,bands,coverMix,coverSettings,coverAccent} from "../covers.js"
import {shade} from '../metamorphosis.js'
import {writeFileSync} from 'node:fs'
const rate=32000,frames=Math.ceil(rate*20)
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
 const levels={keys:72,guitar:78,drums:80,congas:65,bass:80,frame:72,udu:78,pad:65}
 const dt=stepTime(72),clips=[]
 for(const id of ['native','coast','soul','space']){
  const amount=0
  const profile='velvet',take=0
  let memory
  const guest=null
  console.log(guest)
  seed=77
  const settings=coverSettings(setlist(0),profile)
  const mix={master:60,tracks:Object.fromEntries(Object.keys(settings).map(p=>[p,{level:levels[p]??70,audible:songs[0].players.includes(p)}]))}
  const out=new Float32Array(frames*2)
  let state=beginPerformance(0),scene
  for(let index=0;index<6;index++){
   const ctx={index,songId:0,profile,mode:'Layered',mix,settings,controls:{...neutral,depth:0}}
   const result=conductAlbum(state,renderPlan(ctx),ctx)
   result.bar=interpretDialect(result.bar,id,100,index)
   state=result.state
   scene=coverMix(null,scene,0,profile,index)
   const r=chemistry(memory,result.bar,{...ctx,amount,seed:state.seed,active:new Set(Object.keys(scene.end).filter(k=>scene.end[k]>0))})
   memory=r.memory
   if(r.bar.exchange)console.log(index+1,r.bar.exchange)
   for(const e of r.bar.events){
    if(!(e.part in scene.end))continue
    const velocity=e.velocity*shade(scene,e,0)*coverAccent(profile,e,0)
    if(!velocity)continue
    const channels=sample(guestNote({...e,velocity},guest,voicings[result.bar.chord],index),dt),at=Math.round((index*16+e.step+(e.offset||0))*dt*rate)
    for(const [j,a] of channels.entries())for(let k=Math.max(0,-at);k<a.length&&at+k<frames;k++)
     out[(at+k)*2+j]+=a[k]*(levels[e.part]/100)**2
   }
  }
  const rms=Math.sqrt(out.reduce((n,v)=>n+v*v,0)/out.length)
  if(!rms||!Number.isFinite(rms))throw Error('Invalid render')
  console.log(profile,rms)
  clips.push(out.map((v,i)=>v*Math.min(1,(out.length-i)/(rate*1.25))))
 }
 const peak=Math.max(...clips.map(a=>a.reduce((p,x)=>Math.max(p,Math.abs(x)),0)))
 writeFileSync(process.argv[2],Buffer.concat(clips.map(a=>Buffer.from(a.map(x=>.85*x/peak).buffer))))
}
