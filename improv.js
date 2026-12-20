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
 return {songId,seed,last:-1,history:[],motifs:[]}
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
 const motifs=recognize(state,entry)
 return {bar,state:{...state,motifs,last:index,history:[...state.history.slice(-63),entry]}}
}

export function replay(entry){
 return renderPlan(structuredClone(entry))
}

// Stage 02 reads score events, never microphone input. Timing is measured in
// sixteenths. Only matching uses the grid. The original offsets are retained.
function canRead(entry,part){
 return entry && entry.mode==='Layered' && !entry.closing &&
  entry.controls.depth!==100 && entry.eligible.includes(part)
}

export function extractMotif(entries,part){
 if(!entries.length||entries.some((e,i)=>!canRead(e,part)||
  e.songId!==entries[0].songId||e.index!==entries[0].index+i))return null
 const hits=[]
 for(const entry of entries){
  const byStep=new Map()
  for(const e of entry.events){
   if(e.part!==part||e.voice==='ambient'||!(e.velocity>0)||!(e.durationSteps>0))continue
   const prev=byStep.get(e.step)
   // Take the top note of a chord or strongest simultaneous drum hit.
   if(!prev||(Number.isFinite(e.pitch)?e.pitch>prev.pitch:e.velocity>prev.velocity))byStep.set(e.step,e)
  }
  if(!byStep.size)return null
  for(const e of [...byStep.values()].sort((a,b)=>a.step-b.step)){
   hits.push({at:16*(entry.index-entries[0].index)+e.step,chord:entry.chord,event:e})
  }
 }
 if(hits.length<2)return null
 const first=hits[0],peak=Math.max(...hits.map(h=>h.event.velocity))
 const notes=hits.slice(0,8).map(({at,chord,event})=>{
  const {step,pitch,...articulation}=event
  return {onset:at-first.at,semitones:Number.isFinite(pitch)?pitch-first.event.pitch:null,
   accent:event.velocity/peak,chord,articulation}
 })
 const intervals=notes.slice(1).map((n,i)=>n.semitones===null?null:n.semitones-notes[i].semitones)
 const contour=intervals.map(n=>n===null?'·':n>0?'↑':n<0?'↓':'→').join('')
 const start=entries[0].index,end=entries.at(-1).index
 const last=intervals.at(-1)
 return {id:[entries[0].songId,part,start,end,first.at].join('/'),part,start,end,
  step:first.at,pitch:first.event.pitch??null,sourceChord:first.chord,notes,intervals,contour,
  rhythm:notes.map(n=>n.onset).join('-'),gesture:last>0?'possible question':last<0?'possible answer':'neutral'}
}

export function restoreMotif(m){
 return m.notes.map(n=>{
  const at=m.step+n.onset
  const event={...n.articulation,step:at%16}
  if(n.semitones!==null)event.pitch=m.pitch+n.semitones
  return {index:m.start+Math.floor(at/16),event}
 })
}

export function matchMotif(a,b){
 if(a.rhythm!==b.rhythm)return null
 // Two-note fragments are retained as cues, never claimed as strong repeats.
 if(a.notes.length<3||a.pitch===null||b.pitch===null)return 'rhythm'
 if(a.intervals.every((v,i)=>v===b.intervals[i]))return 'intervals'
 return a.contour===b.contour?'contour':'rhythm'
}

function recognize(state,entry){
 const bank=state.motifs.slice()
 const previous=state.history.at(-1)
 for(const part of ['drums','congas','bass','handpan','flute','keys','guitar']){
  if(!canRead(entry,part))continue
  const single=extractMotif([entry],part)
  let motif=single
  if(!single||single.notes.length<3){
   const pair=previous&&extractMotif([previous,entry],part)
   if(pair&&pair.notes.length>=3)motif=pair
  }
  if(!motif)continue
  const rank={rhythm:1,contour:2,intervals:3}
  for(let i=bank.length-1;i>=0;i--){
   const older=bank[i]
   if(older.end>=motif.start)continue
   const kind=matchMotif(older,motif)
   if(kind&&rank[kind]>(rank[motif.match?.kind]||0))motif.match={id:older.id,kind}
  }
  bank.push(motif)
 }
 return bank.slice(-16)
}
