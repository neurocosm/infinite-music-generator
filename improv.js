// Stage 01. Observe committed plans only. No audio graph or clock access.
import {scoreSong,plan,voicings,phrases} from './score.js'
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
 const band=ctx.band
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
 const cool=()=>({phase:'cool',until:index+3+Math.floor(draw('cool')*4+(band?.guitar.generosity??0)*2)})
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
  const more=!developing&&(prior.opening||draw('extend')<amount*(band?1.35-band.keys.generosity:.85))
  const next=more?{phase:'develop',source:prior.source}:{phase:'resolve'}
  return commit(developing?'develop':'answer','keys',next,result.bar.events.filter(quiet),result.reply)
 }
 if(prior?.phase==='resolve'){
  // Return to the written harmony with a lighter piano attack.
  return commit('resolve',null,cool(),bar.events.map(e=>e.part==='keys'?{...e,velocity:e.velocity*.78}:e))
 }
 const opening=index===2&&amount>=.5
 if(index<2||(!opening&&draw('ask')>=amount*(band? .5+band.guitar.initiative:.95)))return support(null)
 const source=extractMotif([{...bar,index,songId,eligible:['guitar']}],'guitar')
 if(!source?.intervals[0]||source.notes[1].onset<2||source.notes[1].onset>9)return support(null)
 const due=index+(opening||draw('delay')<(band?.keys.patience??.58)?2:1)
 return commit('initiate','guitar',{phase:'wait',due,source,opening,
  drop:!opening&&draw('drop')<(band?1-band.keys.sociability:.35)*(1-amount)})
}

// Stage 05. Keep original guitar phrases separate from the short recognition
// cache. Recalled events never become parents of new recollections.
export function variation(source,kind,chord){
 let notes=source.notes.slice(0,['fragment','stretch'].includes(kind)?2:4)
 if(kind==='retrograde')notes.reverse()
 const pool=[...new Set(voicings[chord].flatMap(p=>[p-12,p,p+12,p+24]).filter(p=>p>=64&&p<=79))]
 const span=Math.abs(notes.at(-1).onset-notes[0].onset)
 const scale=Math.min(12/span,kind==='stretch'?1.5:1)
 const line=[]
 for(const n of notes){
  const step=2+Math.round(Math.abs(n.onset-notes[0].onset)*scale)
  if(step<=line.at(-1)?.step)return []
  const delta=(n.semitones-notes[0].semitones)*(kind==='invert'?-1:1)
  const target=(line[0]?.pitch??69)+delta
  const pitch=pool.slice().sort((a,b)=>Math.abs(a-target)-Math.abs(b-target))[0]
  if(!pitch)return []
  line.push({pitch,step,accent:n.accent})
 }
 return line
}

export function recallPhrase(state,bar,ctx){
 const {index,songId}=ctx
 if(index<=state.last)return {state,bar}
 const normal=intend(state,bar,ctx)
 const entry=normal.state.history.at(-1)
 const active=entry.eligible
 if(songId!==0||ctx.closing||bar.mode!=='Layered'||bar.controls.depth||
    !bar.controls.Interaction||!active.includes('guitar')||!active.includes('keys')){
  return {...normal,state:{...normal.state,memory:[],echo:null}}
 }
 let bank=(state.memory??[]).filter(m=>index-m.end<=40&&m.uses<2)
 let next=state.nextRecall??11
 const free=!bar.excursion&&bar.ending!=='Phrase break'&&entry.intent.action==='support'
 const echo=state.echo
 function play(events,action,lead,reply,pending=null){
  events.sort((a,b)=>a.step-b.step)
  const result=observe(state,{...bar,events},{...ctx,reply})
  result.state.history.at(-1).intent={action,lead,origin:reply.origin,kind:reply.kind}
  Object.assign(result.state,{memory:bank,nextRecall:next,echo:pending,turn:{phase:'cool',until:index+4}})
  return result
 }
 if(free&&echo?.due===index&&(!ctx.band||drawFor(state.seed,0,index,'drums','join')<ctx.band.drums.sociability)&&active.includes('drums')&&!bar.ending.includes('drum')&&
    !bar.events.some(e=>e.voice==='tom')){
  const occupied=new Set(bar.events.filter(e=>e.part==='bass'||['kick','snare'].includes(e.voice)).map(e=>e.step))
  const accents=echo.line.slice().sort((a,b)=>b.accent-a.accent).slice(0,3).sort((a,b)=>a.step-b.step)
  for(const shift of [0,1,-1,-2]){
   const hits=accents.map((n,i)=>({part:'drums',voice:'tom',step:n.step+shift,
    hz:[174,141,113][i],velocity:.34*n.accent,offset:.015,durationSteps:.94}))
   if(hits.some(h=>h.step<1||h.step>14||occupied.has(h.step)))continue
   return play([...bar.events,...hits],'echo','drums',{...echo.reply,kind:'accents',parent:echo.reply.id,id:'tom/'+index})
  }
 }
 const chord=bar.events.filter(e=>e.voice==='tine'&&e.step===0)
 if(free&&!state.turn?.source&&(!state.turn||state.turn.phase==='cool'&&index>=state.turn.until)&&
    index>=next&&chord.length>=3&&!bar.ending.includes('keys')&&
    drawFor(state.seed,0,index,'keys','recall')<bar.controls.Interaction/50*(ctx.band?.keys.memory??1)){
  const score=m=>m.notes.length+new Set(m.intervals).size+Math.max(...m.intervals.map(Math.abs))*.1-
   m.uses*2-(index-m.end)*.04+drawFor(state.seed,0,index,m.id,'salience')
  const source=bank.filter(m=>index-m.end>=10).sort((a,b)=>score(b)-score(a))[0]
  if(source){
   const kinds=['transpose','fragment','invert','retrograde','stretch']
   const kind=index===11||ctx.band&&drawFor(state.seed,0,index,'keys','explore')>ctx.band.keys.curiosity?'transpose':kinds[Math.floor(drawFor(state.seed,0,index,'keys','shape')*5)]
   const line=variation(source,kind,bar.chord)
   if(line.length){
    const events=bar.events.filter(e=>e.part!=='guitar'&&(e.part!=='keys'||chord.slice(0,2).includes(e)))
    for(const n of line)events.push({...chord.at(-1),step:n.step,pitch:n.pitch,offset:.025,
     velocity:.31*n.accent,durationSteps:Math.min(2.5,15.8-n.step)})
    bank=bank.map(m=>m===source?{...m,uses:m.uses+1}:m).filter(m=>m.uses<2)
    next=index+9
    const reply={id:'keys/'+index,parent:source.id,origin:source.start+1,kind,line}
    return play(events,'recall','keys',reply,active.includes('drums')?{due:index+1,line,reply}:null)
   }
  }
 }
 const prev=state.history.at(-1)
 if(prev&&!prev.controls.depth&&!prev.reply&&!entry.reply&&prev.controls.Interaction&&
    !bar.excursion&&index>(bank.at(-1)?.end??-2)+1){
  const m=extractMotif([prev,entry],'guitar')
  if(m&&ctx.index<14&&prev.chartAccents){
   const hits=[...prev.chartAccents,...entry.events.filter(e=>e.part==="guitar").map(e=>e.velocity)]
   m.notes.forEach((n,i)=>n.accent=hits[i]/Math.max(...hits))
  }
  if(m?.notes.length>=3&&m.intervals.some(Boolean))bank=[...bank.slice(-7),{...m,uses:0}]
 }
 Object.assign(normal.state,{memory:bank,nextRecall:next,echo:null})
 return normal
}

// Stage 06. Colour a committed Rhodes line only when its destination is
// already scheduled. There is no cross-bar debt for the transport to cancel.
const pocketTriads={Cmaj9:[0,4,7],Am9:[9,0,4],D9:[2,6,9],Gmaj9:[7,11,2],
 Em9:[4,7,11],Dm9:[2,5,9],G13:[7,11,2]}
export function shapeTension(state,bar,ctx){
 const result=recallPhrase(state,bar,ctx)
 if(result.state===state||ctx.songId!==0)return result
 const entry=result.state.history.at(-1)
 const {action}=entry.intent
 const triad=pocketTriads[bar.chord]
 if(bar.mode!=='Layered'||!triad||ctx.closing||bar.controls.depth||bar.excursion||bar.ending.includes('keys')||
    bar.ending==='Phrase break'||!['answer','develop','recall'].includes(action))return result
 const steps=entry.reply.steps??entry.reply.line.map(n=>n.step)
 const notes=steps.map(step=>result.bar.events.find(e=>e.voice==='tine'&&e.step===step))
 if(notes.some(n=>!n))return result
 const [from,end]=notes.slice(-2)
 const recent=state.history.slice(-8).filter(h=>h.tension)
 const repetition=recent.filter(h=>h.tension.last===end.pitch).length
 const syncopation=notes.filter(n=>n.step%4).length
 const register=Math.max(...notes.map(n=>n.pitch))
 const pressure=repetition+Number(register>=74)+Number(syncopation>=2)
 const trace=entry.tension={register,syncopation,repetition,last:end.pitch,unresolvedSteps:0}
 // Let the initial answer stand. Tighten the approach on a high or busy line.
 if((ctx.band&&drawFor(state.seed,0,ctx.index,'keys','risk')>ctx.band.keys.risk)||action==='answer'||end.step-from.step<3||end.step>14)return result
 const targets=Array.from({length:16},(_,i)=>64+i).filter(p=>triad.includes(p%12))
 const cost=p=>Math.abs(p-end.pitch)+(p===from.pitch?2:0)
 const pitch=targets.sort((a,b)=>cost(a)-cost(b))[0]
 const gap=pressure>=2?1:2
 const step=end.step-gap
 if(step<=from.step||result.bar.events.some(e=>e.part==='keys'&&e.step===step))return result
 const scale=['Gmaj9','Em9','D9'].includes(bar.chord)?[0,2,4,6,7,9,11]:[0,2,4,5,7,9,11]
 const direction=pitch>from.pitch?-1:1
 const neighbor=[direction,2*direction,-direction,-2*direction].map(d=>pitch+d)
  .find(p=>p>=62&&p<=81&&p!==from.pitch&&scale.includes(p%12)&&!triad.includes(p%12))
 if(!neighbor)return result
 const human=ctx.settings.keys.Humanization/100
 const drift=(drawFor(state.seed,0,ctx.index,'keys','lean')-.5)*.12*human
 const landing={...end,pitch,velocity:end.velocity*.95}
 const approach={...end,step,pitch:neighbor,offset:end.offset+drift,
  velocity:end.velocity*(pressure>=2?.62:.72),durationSteps:gap*.76}
 const events=result.bar.events.map(e=>e===end?landing:e===from?
  {...from,durationSteps:Math.min(from.durationSteps,step-from.step-.12)}:e)
 events.push(approach)
 events.sort((a,b)=>a.step-b.step)
 const tension={...trace,last:pitch,approach:neighbor,step,target:pitch,resolve:end.step,unresolvedSteps:gap}
 const reply=structuredClone(entry.reply)
 if(reply.line)reply.line.at(-1).pitch=pitch
 else reply.pitches[reply.pitches.length-1]=pitch
 // Recompute recognition from the finished score, without advancing twice.
 const final=observe(state,{...bar,events},{...ctx,reply})
 Object.assign(final.state.history.at(-1),{intent:entry.intent,tension})
 Object.assign(result.state,{history:final.state.history,motifs:final.state.motifs})
 result.bar=final.bar
 return result
}

// Stage 07. Profiles stay immutable during playback. Only a small response
// to completed conversations follows the band from one turn to the next.
function musician(initiative,curiosity,sociability,patience,risk,memory,discipline,generosity){
 return {initiative,curiosity,sociability,patience,risk,memory,discipline,generosity}
}
const lineups={
 drift:{guitar:musician(.21,.42,.38,.94,.16,.94,.7,.9),keys:musician(.28,.36,.58,.96,.22,.88,.74,.91),drums:musician(.2,.25,.34,.8,.15,.6,.84,.88)},
 pocketTheory:{guitar:musician(.58,.77,.74,.35,.63,.69,.95,.62),keys:musician(.49,.73,.86,.4,.58,.71,.94,.58),drums:musician(.8,.86,.9,.37,.64,.95,.94,.58)},
 afterHours:{guitar:musician(.38,.64,.66,.76,.48,.83,.82,.69),keys:musician(.66,.75,.87,.72,.65,.91,.8,.42),drums:musician(.4,.37,.57,.76,.29,.8,.85,.8)},
 horizon:{guitar:musician(.72,.74,.66,.78,.36,.88,.9,.46),keys:musician(.37,.48,.74,.82,.3,.84,.7,.86),drums:musician(.45,.66,.42,.78,.35,.78,.91,.7)},
 velvet:{
  guitar:musician(.32,.45,.6,.85,.22,.6,.84,.85),
  keys:musician(.4,.35,.72,.83,.42,.91,.86,.78),
  drums:musician(.3,.25,.56,.8,.2,.7,.91,.78)
 },
 spark:{
  guitar:musician(.82,.63,.7,.18,.8,.5,.55,.34),
  keys:musician(.6,.88,.9,.23,.88,.55,.58,.35),
  drums:musician(.7,.9,.87,.26,.72,.55,.68,.3)
 }
}
export function playLineup(state,bar,ctx){
 const {index,profile}=ctx
 if(index<=state.last)return {state,bar}
 const base=lineups[profile]
 const enabled=base&&ctx.songId===0&&bar.mode==='Layered'&&!ctx.closing&&
  !bar.controls.depth&&bar.controls.Interaction>0&&ctx.mix.master>0
 const bond=enabled&&state.profile===profile&&index===state.last+1?state.bond*.82:0
 const band=enabled?structuredClone(base):null
 if(band){
  band.keys.sociability=Math.min(1,band.keys.sociability+bond)
  band.guitar.initiative=Math.max(.1,band.guitar.initiative-bond)
  band.drums.sociability=Math.min(1,band.drums.sociability+bond)
 }
 // The first fourteen bars hold the arrangement constant for comparison.
 const result=shapeTension(state,bar,{...ctx,band:index>=14?band:null})
 const entry=result.state.history.at(-1)
 const action=entry.intent.action
 const complete=action==='resolve'||action==='echo'
 result.state.profile=profile
 result.state.bond=enabled?Math.min(.16,bond+(complete?.09:0)):0
 if(!enabled||bar.excursion||bar.ending==='Phrase break')return result
 let pick=0,tom=0
 const events=result.bar.events.map(e=>{
  if(!entry.eligible.includes(e.part))return e
  const player=band[e.part]
  if(!player)return e
  if(e.voice==='tom'&&e.hz){
   const up=player.curiosity>.5
   return {...e,hz:(up?[113,141,174]:[174,141,113])[tom++],
    velocity:e.velocity*(.87+.18*player.risk)}
  }
  const guitar=e.voice==='string'
  if(!guitar&&e.voice!=='tine')return e
  const jitter=drawFor(state.seed,0,index,e.part,'touch/'+e.step)-.5
  const offset=e.offset+(player.patience-.5)*.104+jitter*(1-player.discipline)*.065
  const durationSteps=Math.min(e.durationSteps*(1-.34*player.risk),e.durationSteps+e.offset-offset)
  if(durationSteps<=.12||e.step+offset<0)return e
  const accent=guitar?pick++%2===1:e.step>0&&e.step%4!==0
  const weight=(player.risk-.5)*(accent?.44:-.27)
  return {...e,offset,durationSteps,velocity:e.velocity*(1+weight)}
 })
 const final=observe(state,{...bar,events},{...ctx,reply:entry.reply})
 if(index<14)final.state.history.at(-1).chartAccents=entry.events.filter(e=>e.part==="guitar").map(e=>e.velocity)
 Object.assign(final.state.history.at(-1),{intent:entry.intent,tension:entry.tension,profile,bond:result.state.bond})
 Object.assign(result.state,{history:final.state.history,motifs:final.state.motifs})
 result.bar=final.bar
 return result
}

// Stage 08. Keep controls separate from the chart and the audio clock.
export function directBand(state,bar,ctx){
 const {index,songId,improvisation=65,evolution=50}=ctx
 if(index<=state.last)return {state,bar}
 const block=evolution?Math.floor(index/(8*Math.ceil((101-evolution)/26))):0
 const draw=(at,choice)=>drawFor(state.seed,songId,at,'conductor',choice)
 const direction=(draw(0,'direction')<.5?-1:1)*(block%2?-1:1)
 const allowed=songId===0&&bar.mode==='Layered'&&!ctx.closing&&!bar.controls.depth&&
  bar.ending!=='Phrase break'&&!bar.excursion&&improvisation>0&&ctx.mix.master>0
 let edited=0
 let score=bar
 if(allowed&&ctx.mix.tracks.guitar?.audible&&ctx.mix.tracks.guitar.level>0){
  // Substitute notes on existing attacks, even with Interaction at zero.
  const pool=phrases[bar.chord]
  const events=bar.events.map(e=>{
   if(e.voice!=='string'||draw(index,'rewrite/'+e.step)>=(improvisation/100)**2)return e
   const i=pool.indexOf(e.pitch)
   if(i<0)return e
   const stride=improvisation>=80&&draw(index,'reach/'+e.step)<.4?2:1
   const j=i+direction*stride
   edited++
   return {...e,pitch:pool[j>=0&&j<pool.length?j:i-direction*stride]}
  })
  score={...bar,events}
 }
 const continuing=state.turn&&state.turn.phase!=='cool'||state.echo?.due===index
 const engage=allowed&&(continuing||draw(Math.floor(index/4),'dialogue')<Math.min(1,improvisation/65))
 let result
 if(engage)result=playLineup(state,score,ctx)
 else{
  const clean={...state,turn:allowed?state.turn:null,echo:null,bond:(state.bond??0)*.82,
   memory:allowed?state.memory:[],nextRecall:allowed?state.nextRecall:undefined}
  result=observe(clean,score,ctx)
  result.state.history.at(-1).intent={action:'support',lead:null}
 }
 const entry=result.state.history.at(-1)
 entry.conductor={improvisation,evolution,profile:ctx.profile,seed:state.seed,block,edited,
  movement:!allowed?'Chart':direction>0?'Upward':'Downward'}
 return result
}

// Stage 09. Melodic permissions in score order, with inclusive MIDI ranges.
// In Suspension only the existing unmetered attacks can carry an idea.
export const seats=[
 [['guitar',60,79],['keys',52,76]],
 [['guitar',60,76],['keys',55,72]],
 [['flute',65,81],['keys',55,74]],
 [['guitar',57,76],['pad',48,67]],
 [['keys',55,75],['guitar',60,79]],
 [['guitar',59,76],['bowl',48,67]],
 [['flute',62,81],['handpan',50,69]]
]
export function conductAlbum(state,bar,ctx){
 const {songId:id,index,mix,profile,improvisation=65,evolution=50}=ctx
 if(index<=state.last)return {state,bar}
 const floating=bar.controls.depth===100
 if(!id&&!floating){
  const r=directBand(state,bar,ctx)
  r.state.motifTurn=null
  return r
 }
 const block=evolution?Math.floor(index/(8*Math.ceil((101-evolution)/26))):0
 const draw=(key,i=index)=>drawFor(state.seed,id,i,'album',key)
 const style=lineups[profile]?.keys
 const direction=(draw('direction',0)<.5?-1:1)*(block%2?-1:1)
 const seatsHere=seats[id]
 const audible=p=>mix.master>0&&mix.tracks[p]?.audible&&mix.tracks[p].level>0
 const active=bar.mode==='Layered'&&!ctx.closing&&!bar.excursion&&
  (!bar.controls.depth||floating)&&bar.ending!=='Phrase break'&&improvisation>0
 const prior=state.motifTurn
 const same=active&&state.last===index-1&&prior?.floating===floating
 const chance=bar.controls.Interaction/100
 const source=same&&prior.call&&chance&&audible(prior.call.part)&&
  index-prior.call.index<=5?prior.call:null
 let next={floating,until:same?prior.until:0,call:source}
 function finish(events=bar.events,action='support',lead=null,origin=null){
  const result=observe(state,{...bar,events},ctx)
  const entry=result.state.history.at(-1)
  entry.intent={action,lead,origin}
  entry.conductor={seed:state.seed,profile,improvisation,evolution,block,
   movement:floating?'Suspended':active?(direction>0?'Rising':'Falling'):'Chart',
   edited:events.filter((e,j)=>e.pitch!==bar.events[j].pitch).length}
  Object.assign(result.state,{motifTurn:active?next:null,turn:null,echo:null,memory:[],bond:0})
  return result
 }
 if(!active||index<next.until)return finish()
 const isReply=!!source
 const role=isReply?1-source.role:0
 const [part,low,high]=seatsHere[role]
 if(!audible(part)||bar.ending.includes(part))return finish()
 if(isReply&&draw('respond')>Math.min(1,chance*(1+(style?.sociability??.5))))return finish()
 if(!isReply&&draw('call')>improvisation/100)return finish()
 const hits=bar.events.filter(e=>e.part===part&&Number.isFinite(e.pitch)&&
   (!floating||e.voice==='ambient'||e.voice==='library'))
 // Only move the top voice of a chord, retaining the comping underneath.
 const lead=hits.filter(e=>!hits.some(h=>h.step===e.step&&h.pitch>e.pitch))
  .sort((a,b)=>a.step+a.offset-b.step-b.offset).slice(0,3)
 if(!lead.length)return finish()
 const pool=[...new Set(voicings[bar.chord].flatMap(n=>[n-12,n,n+12,n+24])
  .filter(n=>n>=low&&n<=high))].sort((a,b)=>a-b)
 const replacements=new Map(),line=[]
 for(const [j,e] of lead.entries()){
  const other=hits.filter(h=>h.step===e.step&&h!==e)
  const choices=pool.filter(n=>other.every(h=>n>h.pitch))
  if(!choices.length)continue
  const ref=source?.line[j%source.line.length]
  const goal=isReply?low+(high-low)*ref:
   e.pitch+direction*(2+Math.floor(draw('jump'+j)*improvisation/22))
  const alternatives=choices.filter(n=>n!==e.pitch)
  const pitch=(alternatives.length&&!isReply?alternatives:choices)
   .sort((a,b)=>Math.abs(a-goal)-Math.abs(b-goal))[0]
  line.push((pitch-low)/(high-low))
  const touch=style?(style.patience-.5)*.32:0
  replacements.set(e,{...e,pitch,velocity:e.velocity*(1+touch*(j?-.6:.6)),
   durationSteps:e.durationSteps*(1-(style?.risk??0)*(floating?.07:.18))})
 }
 if(!line.length)return finish()
 if(!isReply&&chance){
  next.call={index,role,part,line}
  next.until=index+1+Number(draw('wait')<(style?.patience??.5))
 }else{
  next.call=null
  next.until=index+2+Math.floor(draw('rest')*3)
 }
 return finish(bar.events.map(e=>replacements.get(e)??e),isReply?'answer':'initiate',part,
  isReply?source.index+1:null)
}

// ACME 07. Work only on committed events after stand-ins have been assigned.
// Retain onset intervals and contour, never old voices or absolute pitches.
export function chemistry(memory,bar,{index,seed,songId,profile,amount,active,guest='',closing=false}){
 const identity=[songId,profile,guest,seed].join('/')
 const fresh=()=>({identity,trust:0,archive:[],kick:null,last:-4})
 if(!amount||closing||bar.mode!=='Layered'||bar.controls.depth>0)return {bar,memory:null}
 const m=memory?.identity===identity?memory:fresh()
 const chance=key=>drawFor(seed,songId,index,identity,key)
 const strength=amount/100
 const events=bar.events.map(e=>({...e}))
 const part=p=>active.has(p)?events.filter(e=>e.part===p&&e.velocity>0).sort((a,b)=>a.step-b.step):[]
 const drums=part('drums'),bass=part('bass'),messages=[]
 const accents=drums.filter(e=>['kick','snare','tom'].includes(e.voice)&&e.velocity>.15)
 const kick=accents.find(e=>e.voice==='kick'&&e.step%4!==0)?.step
 const safe=!bar.excursion&&bar.ending!=='Phrase break'
 const trust=Math.min(1,m.trust*.91+(drums.length&&bass.length&&kick!=null ? .16 : 0))
 if(safe&&drums.length&&bass.length&&m.kick!=null&&chance('lock')<strength*(.55+trust*.45)){
  const hit=bass.find(e=>e.step===m.kick)
  if(hit){
   hit.velocity=Math.min(.95,hit.velocity*(1+.36*strength))
   messages.push('Bass accents the previous kick pattern')
  }else{
   const move=bass.find(e=>e.step!==0&&e.step!==10&&Math.abs(e.step-m.kick)===1)
   if(move&&bass.every(e=>e===move||e.step>m.kick||e.step+e.durationSteps<=m.kick)){
    move.step=m.kick
    move.durationSteps=Math.min(move.durationSteps,...bass.filter(e=>e.step>move.step).map(e=>e.step-move.step),16-move.step)
    messages.push('Bass follows the previous kick')
   }
  }
 }
 let ducked=false
 for(const p of ['congas','frame','udu'])for(const e of part(p)){
  if(!e.color&&accents.some(d=>d.step===e.step||d.voice==='tom'&&Math.abs(d.step-e.step)<=1)){
   e.velocity*=1-.72*strength
   ducked=true
  }
 }
 if(ducked)messages.push('Percussion leaves room for the kit')
 const leads=['keys','handpan','guitar','flute','bowl']
 const archive=m.archive.filter(a=>index-a.index<=96&&active.has(a.source))
 let last=m.last
 let recall=m.recall??-20
 const old=index-recall>=16&&archive.find(a=>index-a.index>=40)
 const idea=old||archive.at(-1)
 if(safe&&idea&&index-last>=3&&index>idea.index&&(old||index-idea.index<=3)&&
   chance('answer')<strength*(old?1:.78)){
  const target=['guitar','flute','handpan','keys','bowl'].find(p=>p!==idea.source&&part(p).length)
  if(target){
   const line=part(target),first=line[0],notes=voicings[bar.chord]
   const nextAttack=line.find(e=>e.step>first.step)?.step??16
   const start=Math.min(first.step,14-idea.gap,target==='flute'?nextAttack-idea.gap-2:16)
   // Replace one attack (including a chord's simultaneous notes) with a short reply.
   const end=start+idea.gap
   if(start>=0&&!line.some(e=>e.step!==first.step&&e.step<=end+1)){
    const base=notes.map(n=>n+12*Math.round((first.pitch-n)/12)).sort((a,b)=>a-b)
    const pitches=idea.up?[base[1],base[3]]:[base[2],base[0]]
    for(const e of line)if(e.step===first.step)events.splice(events.indexOf(e),1)
    const limit=line.find(e=>e.step>end)?.step??16
    for(const [i,step] of [start,end].entries())events.push({...first,step,pitch:pitches[i],
      offset:.025,durationSteps:Math.min(i?limit-end-.05:idea.gap-.05,i?3.2:2.4),
      velocity:first.velocity*(i?.86:1.16)})
    const names={keys:'Keys',guitar:'Guitar',handpan:'Handpan',flute:'Pan flute',bowl:'Bowl'}
    messages.unshift(names[target]+(target==='keys'?' answer ':' answers ')+idea.source+' · bar '+(idea.index+1))
    last=index
    if(old){archive.shift();recall=index}
   }
  }
 }
 if(safe&&last!==index){
  if(!active.has('keys')||!active.has('guitar'))leads.unshift('bass')
  for(const source of leads){
   const a=part(source)
   const b=a.find(e=>e.step-a[0].step>=2&&e.step-a[0].step<=8)
   if(!b&&source==='bass'&&a.length>=2){
    const tail=a.at(-1),gap=16-tail.step
    if(gap>=2&&gap<=8){
     archive.push({source,index,gap,up:a[0].pitch>=tail.pitch})
     break
    }
   }
   if(!b)continue
   archive.push({source,index,gap:b.step-a[0].step,up:b.pitch>=a[0].pitch})
   break
  }
 }
 events.sort((a,b)=>a.step-b.step)
 return {bar:{...bar,events,exchange:messages.join(' · ')},memory:{identity,archive,kick,trust,last,recall}}
}

// ACME 08. Shared timing and dynamics across the existing eleven seats.
// pulse and comp are sixteenth-note positions. No new voices are introduced.
export const dialects={
 lounge:{name:'Lounge jazz',from:'Pocket',hint:'Light swing and short chord replies',pulse:[0,10],comp:[0,7,12],lean:.16,kit:.87,perc:.8,bass:1,gate:.76,air:1},
 night:{name:'Nocturnal jazz',from:'Midnight Windows',hint:'Late backbeat, long bass and quiet percussion',pulse:[0,11],comp:[2,9],lean:.09,kit:.6,perc:.45,bass:1.08,gate:1.25,air:1},
 coast:{name:'Coastal fusion',from:'Amber Coast',hint:'3 + 3 + 2 accents and crisp chord attacks',pulse:[0,6,12],comp:[3,9,14],lean:0,kit:1,perc:1.24,bass:1.07,gate:.57,air:.95},
 rock:{name:'Atmospheric post-rock',from:'Afterglow',hint:'Half-time weight and sustained guitar',pulse:[0,8],comp:[0,8],lean:0,kit:.82,perc:.5,bass:1,gate:1.55,air:1.2},
 soul:{name:'Neo-soul',from:'Sunday Morning',hint:'Swung pickups and clipped chords',pulse:[0,7,10,13],comp:[2,7,13],lean:.28,kit:1,perc:.92,bass:1.18,gate:.65,air:.9},
 space:{name:'Space ambient',from:'Distant Satellites',hint:'Distant drums and extended tones',pulse:[0],comp:[0,10],lean:0,kit:.15,perc:.17,bass:.74,gate:1.8,air:1.32},
 still:{name:'Meditative',from:'Still Water',hint:'Soft pulse with handpan and breath up front',pulse:[0,10],comp:[1,9],lean:.04,kit:.23,perc:.6,bass:.8,gate:1.32,air:1.14}
}
export function interpretDialect(bar,id,amount,index,closing=false){
 const d=dialects[id],w=Math.max(0,Math.min(1,amount/100))
 if(!d||!w||closing||bar.mode!=='Layered'||bar.controls.depth||bar.excursion)return bar
 const limit=bar.ending==='Phrase break'?12:16
 const events=bar.events.map(e=>({...e}))
 const blend=(a,b)=>a+w*(b-a)
 // Move attacks together, including rolled chord tones. Skip crowded lines,
 // and leave the conductor's additional bass notes and drum fills intact.
 function place(test,grid){
  const line=events.filter(test)
  const steps=[...new Set(line.map(e=>e.step))].sort((a,b)=>a-b)
  const targets=grid.filter(n=>n<limit)
  if(!steps.length||steps.length>targets.length||steps.at(-1)>=limit)return
  const moved=steps.map((k,i)=>Math.round(blend(k,targets[i])))
  if(new Set(moved).size!==steps.length)return
  for(const e of line)e.step=moved[steps.indexOf(e.step)]
 }
 place(e=>e.voice==='kick'||e.part==='bass',d.pulse)
 // Complete the coastal grouping with a quiet kick, only on an existing kit.
 if(id==='coast'){
  const anchor=events.find(e=>e.voice==='kick'&&e.step===0)
  if(anchor)for(const step of [6,12]){
   if(step>=limit||events.some(e=>e.voice==='kick'&&Math.abs(e.step-step)<=1))continue
   events.push({...anchor,step,velocity:anchor.velocity*.62*w,durationSteps:Math.min(anchor.durationSteps,limit-step)})
  }
 }
 place(e=>e.part==='keys',d.comp)
 for(const e of events){
  if(e.step>=limit)continue
  const kit=e.part==='drums',low=e.part==='bass',perc=['udu','frame','congas'].includes(e.part)
  const ambient=['pad','flute','handpan','bowl'].includes(e.part)
  let gain=kit?d.kit:low?d.bass:perc?d.perc:ambient?d.air:1
  if(kit||low||perc)gain*=d.pulse.includes(e.step)?1.16:.78
  if(id==='rock'&&e.voice==='snare')gain*=e.step===12?1.3:.34
  if(id==='rock'&&e.part==='guitar')gain*=1+.18*Math.sin(index*Math.PI/4)
  if(id==='still'&&['flute','handpan'].includes(e.part))gain*=1.16
  e.velocity=Math.min(1,e.velocity*blend(1,gain))
  const delay=(e.step%4===2?d.lean:0)+(id==='night'&&e.voice==='snare' ? .12 : 0)
  e.offset=Math.min(.85,(e.offset||0)+w*delay)
  if(!kit&&!perc){
   const next=events.filter(f=>f.part===e.part&&f.step>e.step).map(f=>f.step)
   const gate=low?Math.sqrt(d.gate):d.gate
   const available=Math.min(limit,...next)-e.step-Math.max(0,e.offset)-.03
   e.durationSteps=Math.max(.1,Math.min(available,e.durationSteps*blend(1,gate)))
  }
 }
 return {...bar,events:events.sort((a,b)=>a.step-b.step),dialect:id}
}
