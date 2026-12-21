import {exchange} from './conversation.mjs'
import {writeFileSync} from 'node:fs'
import {tineSamples,stringSamples} from '../audio.js'
import {renderVoice} from '../voices.js'
const rate=32000,frames=Math.ceil(rate*8*240/72)
let seed=77
function sample(e,dt){
 if(e.voice==='library')return renderVoice(e,dt,rate)
 if(e.part==='guitar'){const a=stringSamples(e,dt,rate);return [a,a]}
 const a=new Float32Array(Math.ceil(e.durationSteps*dt*rate))
 if(e.part==='keys')tineSamples(a,rate,e.pitch,e.brightness)
 const w=2*Math.PI*440*2**(((e.pitch||36)-69)/12)
 for(let i=0;i<a.length;i++){
  const t=i/rate,u=i/a.length,x=w*t
  if(e.part!=="keys")seed=(Math.imul(seed,1664525)+1013904223)>>>0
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
export function preview(variant,bars=exchange(variant).bars){
 const frames=Math.ceil(rate*bars.length*240/72)
 const out=new Float32Array(frames)
 seed=77
 const dt=15/72
 for(const [i,bar] of bars.entries()){
  for(const e of bar.events){
   const offset=Math.round((16*i+e.step+(e.offset||0))*dt*rate)
   const a=sample(e,dt)[0]
   const gain={bass:.51,drums:.38,congas:.3,guitar:.93,keys:.83}[e.part]
   if(!gain)continue
   for(let j=0;j<a.length&&offset+j<frames;j++)
    out[offset+j]+=gain*a[j]*Math.min(1,(frames-offset-j)/12000)
  }
 }
 return out
}
if(process.argv[2]&&process.argv[1].endsWith("listen.mjs")){
 const clips=[preview('control'),preview('answer')]
 const top=Math.max(...clips.map(a=>a.reduce((peak,y)=>Math.max(peak,Math.abs(y)),0)))
 if(!Number.isFinite(top)||top===0)throw Error('Invalid render')
 for(const [j,a] of clips.entries()){
  for(let i=0;i<a.length;i++)a[i]*=.86/top
  writeFileSync(process.argv[2]+(j?'B':'A')+'.raw',Buffer.from(a.buffer))
 }
}
