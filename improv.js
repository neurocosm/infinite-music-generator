// Stage 01. Observe committed plans only. No audio graph or clock access.
import {scoreSong,plan,voicings} from './score.js'
import {orchestrate} from './voices.js'

export function renderPlan({songId,index,settings,controls,mode,closing=false}){
 const bar=mode==='Original'?plan(closing?0:index):scoreSong(songId,index,settings,controls,closing)
 if(mode!=='Original')orchestrate(bar,index,controls,settings,voicings[bar.chord])
 if(closing){
  bar.events=bar.events.filter(e=>e.voice==='ambient'||e.step<3)
  if(songId===3||songId===5)bar.events=bar.events.filter(e=>e.part!=='frame')
  bar.ending='Resolution'
 }
 return {...bar,controls,mode,signature:JSON.stringify(settings)}
}

// Counter-based musical choices. Another player's draws cannot shift this one.
export function drawFor(seed,songId,index,player,decision){
 const key=JSON.stringify([seed,songId,index,player,decision])
 let n=2166136261
 for(let i=0;i<key.length;i++)n=Math.imul(n^key.charCodeAt(i),16777619)
 n=Math.imul(n^(n>>>16),0x7feb352d)
 n=Math.imul(n^(n>>>15),0x846ca68b)
 return ((n^(n>>>16))>>>0)/4294967296
}

export function beginPerformance(songId,seed=1986){
 return {songId,seed,last:-1,history:[]}
}

export function observe(state,bar,context){
 const {index,songId,mix,closing=false}=context
 if(!state)return {bar,state}
 if(songId!==state.songId)throw Error('Start a new performance when the song changes')
 if(index<=state.last)return {bar,state}
 const eligible=Object.keys(mix.tracks).filter(id=>{
  const t=mix.tracks[id]
  return mix.master>0&&t.level>0&&t.audible
 })
 const choices=Object.fromEntries(eligible.map(id=>[id,drawFor(state.seed,songId,index,id,'initiative')]))
 const entry=structuredClone({songId,index,closing,mode:bar.mode,controls:bar.controls,
  settings:context.settings,mix,eligible,choices,chord:bar.chord,key:bar.key,events:bar.events})
 return {bar,state:{...state,last:index,history:[...state.history.slice(-63),entry]}}
}

export function replay(entry){
 return renderPlan(structuredClone(entry))
}
