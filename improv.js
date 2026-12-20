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
 const entry=structuredClone({reply:context.reply??null,songId,index,closing,mode:bar.mode,controls:bar.controls,
  settings:context.settings,mix,eligible,choices,chord:bar.chord,key:bar.key,events:bar.events})
 const motifs=recognize(state,entry)
 return {bar,state:{...state,motifs,last:index,history:[...state.history.slice(-63),entry]}}
}

export function replay(entry){
 const plan=renderPlan(structuredClone(entry))
 if(entry.reply||entry.intent)plan.events=structuredClone(entry.events)
 return plan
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

// Stage 03. One exchange per Pocket start. Keep the chart and all other voices.
export function answerOnce(state,bar,context,variant='answer'){
 const {index,songId,closing,mix}=context
 const pass=()=>({bar,reply:null})
 if(!state||variant==='off'||songId!==0||index<4||index>5||
    state.last!==index-1||closing||bar.mode!=='Layered'||bar.controls.depth||
    bar.excursion||bar.ending==='Phrase break'||bar.ending.includes('keys')||
    mix.master<=0||!mix.tracks.keys?.audible||!(mix.tracks.keys.level>0))return pass()
 const history=state.history.filter(h=>h.index>=2&&h.index<=3)
 if(history.length!==2)return pass()
 const source=extractMotif(history,"guitar")??extractMotif(history.slice(0,1),"guitar")
 if(!source||!source.intervals[0]||history.some(h=>h.controls.depth||!canRead(h,'guitar')))return pass()
 if(index===5&&!state.history.at(-1).reply)return pass()
 return phraseReply(bar,source,index===5,variant)
}

function phraseReply(bar,source,develop,variant){
 const pass=()=>({bar,reply:null})
 const index=develop?5:4
 const keys=bar.events.filter(e=>e.voice==='tine'&&e.step===0)
 if(keys.length<3)return pass()
 const gap=source.notes[1].onset
 if(gap<2||gap>9)return pass()
 const from=source.intervals[0]
 const pool=voicings[bar.chord].flatMap(n=>[n,n+12]).filter(n=>n>=64&&n<=79)
 const pairs=pool.flatMap(a=>pool.map(b=>[a,b])).filter(([a,b])=>Math.sign(b-a)===Math.sign(from))
 if(!pairs.length)return pass()
 const cost=([a,b])=>Math.abs(b-a-from)*20+Math.abs(a-(index===4?71:67))
 const pair=pairs.sort((a,b)=>cost(a)-cost(b))[0]
 const start=index===4?3:1
 const times=variant==='control'?[start,start+(gap===3?5:3)]:[start,start+gap]
 if(variant==='control')pair.reverse()
 const remove=new Set(keys.slice(-2))
 const events=bar.events.filter(e=>!remove.has(e))
 const responses=times.map((step,j)=>({...keys[j],step,pitch:pair[j],offset:.035,
  velocity:.28*source.notes[j].accent*(index===5?.85:1),durationSteps:Math.min(2.6,15-step)}))
 events.push(...responses)
 events.sort((a,b)=>a.step-b.step)
 return {bar:{...bar,events},reply:{sourceId:source.id,variant,steps:times,pitches:pair}}
}

export function converse(state,bar,context,variant='answer'){
 const {bar:score,reply}=answerOnce(state,bar,context,variant)
 return observe(state,score,{...context,reply})
}

// Stage 04. Only an original guitar figure can open a conversation.
// Each transition consumes one committed bar, including the silent turns.
export function intend(state,bar,ctx){
 const {index,songId,mix,closing}=ctx
 if(index<=state.last)return {state,bar}
 const draw=name=>drawFor(state.seed,songId,index,'duo',name)
 const amount=bar.controls.Interaction/100
 const ready=songId===0&&bar.mode==='Layered'&&!bar.controls.depth&&!closing&&
  amount>0&&!bar.excursion&&bar.ending!=='Phrase break'&&mix.master>0&&
  ['keys','guitar'].every(p=>mix.tracks[p]?.audible&&mix.tracks[p].level>0)
 const prior=state.last===index-1?state.turn:null
 function commit(action,lead,next,events=bar.events,reply=null){
  const result=observe(state,{...bar,events},{...ctx,reply})
  result.state.turn=next
  result.state.history.at(-1).intent={action,lead}
  return result
 }
 const cool=()=>({phase:'cool',until:index+3+Math.floor(draw('cool')*4)})
 const support=next=>commit('support',null,next)
 if(!ready)return support(prior?.phase==='cool'?prior:prior?cool():null)
 if(prior?.phase==='cool'&&index<prior.until)return support(prior)
 const quiet=e=>e.part!=='guitar'
 if(prior?.phase==='wait'&&index<prior.due)
  return commit('rest',null,prior,bar.events.filter(quiet))
 if(prior?.phase==='wait'||prior?.phase==='develop'){
  const developing=prior.phase==='develop'
  if(bar.ending.includes('keys')||(!developing&&prior.drop))return support(cool())
  const result=phraseReply(bar,prior.source,developing,'answer')
  if(!result.reply)return support(cool())
  const more=!developing&&(prior.opening||draw('extend')<amount*.85)
  const next=more?{phase:'develop',source:prior.source}:{phase:'resolve'}
  return commit(developing?'develop':'answer','keys',next,result.bar.events.filter(quiet),result.reply)
 }
 if(prior?.phase==='resolve'){
  // Return to the written harmony with a lighter piano attack.
  return commit('resolve',null,cool(),bar.events.map(e=>e.part==='keys'?{...e,velocity:e.velocity*.78}:e))
 }
 const opening=index===2&&amount>=.5
 if(index<2||(!opening&&draw('ask')>=amount*.95))return support(null)
 const source=extractMotif([{...bar,index,songId,eligible:['guitar']}],'guitar')
 if(!source?.intervals[0]||source.notes[1].onset<2||source.notes[1].onset>9)return support(null)
 const due=index+(opening||draw('delay')<.58?2:1)
 return commit('initiate','guitar',{phase:'wait',due,source,opening,
  drop:!opening&&draw('drop')<.35*(1-amount)})
}
