export const stepTime=bpm=>15/bpm
const vamp=(a,b)=>[a,a,b,b,a,a,b,b]
const C=vamp('Cmaj9','Am9')
const chords=[...C,...C,'Am9','D9','Gmaj9','Gmaj9',...vamp('Gmaj9','Em9'),'Dm9','G13','Cmaj9','Cmaj9']
const roots={Cmaj9:36,Am9:33,D9:38,Gmaj9:31,Em9:40,Dm9:38,G13:31}

// Zero-based bar and sixteenth indices. Gates end before the next attack.
export function plan(index,reference=true){
 const i=index%32, chord=chords[i], root=roots[chord], B=i%2
 const key=i<16?'C major':i<18?'C → G':i<28?'G major':i<30?'G → C':'C major'
 const events=[]
 function drum(voice,step,velocity){
  events.push({part:'drums',voice,step,velocity,durationSteps:1})
 }
 function note(step,pitch,durationSteps,velocity=.65){
  events.push({part:'bass',voice:'bass',step,pitch,durationSteps,velocity})
 }
 for(const k of [0,10])drum('kick',k,.72)
 for(const k of B?[0,4,6,8]:[0,4,6,8,12])drum('brush',k,k===6?.18:k%8?.322:.28)
 note(0,root,6)
 note(10,root+7,reference&&B?2:6)
 if(i===20||i===24)note(7,root+(chord.includes('maj')?4:3),2,.24)
 return {chord,key,events:events.sort((a,b)=>a.step-b.step)}
}

export const defaults={Density:50,Swing:18,Humanization:38,Dynamics:55,Variation:42}
export function layered(index,controls=defaults){
 const data=plan(index,false)
 const {Density:d,Swing:s,Humanization:h,Dynamics:a,Variation:v}=controls
 const events=data.events.filter(e=>e.part==='bass')
 // Independent, repeatable draws keep the other players stable when one changes.
 function draw(id){
  let x=Math.imul(index+1986,2654435761)^Math.imul(id,1597334677)
  x=Math.imul(x^(x>>>16),0x45d9f3b)
  return ((x^(x>>>16))>>>0)/4294967296
 }
 const limit=16
 function hit(voice,k,level,length,accent=0){
  if(k>=limit)return
  const id=100*['kick','snare','hat','ride','shaker','sweep','rim','tom'].indexOf(voice)+k*3
  const fixed=voice==='kick'||voice==='sweep'
  const offset=fixed?0:((k%4===2&&k!==10)?s/150:0)+(draw(id)-.5)*h*.0012
  const velocity=level*(1+accent*a/100+(fixed?0:(draw(id+1)-.5)*h*.003))
  events.push({part:'drums',voice,step:k,velocity,offset,durationSteps:Math.min(length,limit-k-Math.max(offset,0))})
 }
 hit('kick',0,.72,1)
 hit('kick',10,.72,1)
 if(index%2===0&&d>=40)hit('kick',6,.31,1,-.25)

 hit('snare',4,.36,.94,.32)
 hit('snare',12,.31,.95,.2)
 if(d>=32)hit('snare',[9,3,7,5][index%4],.114,.52,-.36)
 const ridePhase=index%8
 const ride=ridePhase>=4&&d>=24
 for(let k=0;k<limit;k+=2){
  const weak=k%4!==0
  if(weak&&d<25)continue
  if(weak&&draw(900+k)<v*.003)continue
  const accent=k===[2,6,8][index%3]
  hit('hat',k,ride?.095:.17,accent?.78:.42,accent?.74:weak?-.44:.1)
  if(ride&&(!weak||k===2*(ridePhase-3)))hit('ride',k,.12,2.9,weak?-.23:.24)
 }
 if(d>=45)hit('shaker',[3,7,9,5,1][index%5],.21,.65)
 if(d>=66)hit('rim',[5,9,3,7,1][index%5],.17,.39)
 if(d>=80)for(const k of [1,7,11,15])hit('hat',k,.105,.32,-.3)
 if(d>=35&&index%8===7&&draw(950)<v/100){
  hit('tom',8,.24,.95)
  hit('tom',9,.22,.95)
  hit('snare',11,.19,.87)
 }
 // Five-bar call and response. Leave bar five and the kit fill clear.
 const phrases=[
  [[2,'tumba','open',10],[7,'quinto','touch',35],[14,'quinto','muted',60]],
  [[5,'quinto','muted',20],[9,'tumba','touch',65]],
  [[3,'quinto','slap',45],[7,'tumba','open',10],[13,'quinto','touch',75]],
  [[2,'quinto','touch',40],[7,'tumba','muted',20]],
  []
 ]
 for(const [step,voice,stroke,threshold] of phrases[index%5]){
  if(d<threshold||step>=limit||events.some(e=>e.voice==='tom'&&step>=8))continue
  const id=1100+step*5
  if(stroke==='touch'&&draw(id)<v*.006)continue
  const articulation=stroke==='muted'&&draw(id+1)<v*.004?'open':stroke
  const [level,length,accent]={
   open:[.49,2.1,.22],muted:[.35,.68,-.12],slap:[.34,.62,.35],touch:[.18,.4,-.48]
  }[articulation]
  const offset=(step%4===2?s/150:0)+(draw(id+2)-.5)*h*.0012
  const velocity=level*(1+accent*a/100+(draw(id+3)-.5)*h*.003)
  events.push({part:'congas',voice,articulation,step,velocity,offset,
   durationSteps:Math.min(length,limit-step-Math.max(0,offset))})
 }
 data.events=events.sort((x,y)=>x.step-y.step)
 return data
}

// Keep the two kick-locked attacks unchanged. Optional replies fit in the gaps.
export const bassDefaults={Busyness:0,Movement:0,Length:100,Dynamics:0,Humanization:0,Variation:0}
export function perform(index,parts){
 const result=layered(index,parts.drums)
 if(JSON.stringify(parts.congas)!==JSON.stringify(parts.drums)){
  result.events=result.events.filter(e=>e.part!=='congas')
  result.events.push(...layered(index,parts.congas).events.filter(e=>e.part==='congas'))
 }
 const {Busyness=0,Movement,Length,Dynamics,Humanization,Variation}=parts.bass
 const notes=result.events.filter(e=>e.part==='bass')
 const root=notes[0].pitch
 const third=root+(['Am9','Dm9','Em9'].includes(result.chord)?3:4)
 function roll(id){
  let x=Math.imul(index+1,0x9e3779b1)^Math.imul(id,0x45d9f3b)
  x=Math.imul(x^(x>>>16),0x27d4eb2d)
  return ((x^(x>>>15))>>>0)/4294967296
 }
 // One decision per eight-bar phrase. Bar seven leads into bar eight.
 const phrase=Math.floor(index/8)
 const position=index%8
 const flourish=Busyness>0 && (phrase===0 || (phrase*37+17)%100<35+Variation*.45)
 const excursion=flourish && (position===6 || (position===5 && (phrase*31+53)%100<Variation))
 const energy=excursion?Math.min(100,Busyness+45):Busyness
 const nextRoot=roots[chords[(index+1)%32]]
 const seventh=root+(['Cmaj9','Gmaj9'].includes(result.chord)?11:10)
 const scale=[root,root+2,third,root+5,root+7,root+9,seventh,root+12]
 const alternate=roll(40)<Variation/100
 // Higher Movement expands the pitch range without adding attacks.
 const reach=Movement<33?2:Movement<67?4:7
 function add(step,degree,threshold){
  if(energy<threshold||notes.some(e=>e.step===step))return
  const pitch=scale[degree<=reach ? degree : degree%(reach+1)]
  const e={part:'bass',voice:'bass',step,pitch,durationSteps:1.8,velocity:.36}
  notes.push(e)
  result.events.push(e)
 }
 if(energy>0){
  if(energy>=35||roll(1)<energy/100)add(7,alternate?7:2,1)
  add(4,alternate?2:1,48)
  add(8,3,70)
  add(2,alternate?1:2,85)
  add(6,alternate?4:1,95)
  {
   add(12,alternate?7:3,60)
   add(14,alternate?5:1,40)
   if(excursion||energy>=90){
    // Resolve a chromatic neighbor into the actual next bass downbeat.
    add(15,0,1)
    notes.at(-1).pitch=nextRoot+(alternate?1:-1)
   }
  }
 }
 notes.sort((a,b)=>a.step-b.step)
 for(let i=0;i<notes.length;i++){
  const note=notes[i]
  // Leave space for the maximum early/late humanization on adjacent notes.
  const boundary=notes[i+1]?.step??16
  note.durationSteps=Math.min(note.durationSteps,boundary-note.step-(notes[i+1] ? .12 : note.step===15 ? .06 : 0))
 }
 for(const note of notes){
  const anchor=note.step===0||note.step===10
  if(Length!==100)note.durationSteps=Math.max(.52,note.durationSteps*(.35+.0065*Length))
  if(Humanization&&!anchor)note.offset=(roll(note.step+10)-.5)*Humanization*.001
  if(Dynamics||Humanization)note.velocity*=1+(note.step===0?.15:anchor?-.1:-.3)*Dynamics/100+(roll(note.step+30)-.5)*Humanization*.002
 }
 if(excursion)result.excursion=energy
 result.events.sort((a,b)=>a.step-b.step)
 return result
}

export const keyDefaults={Busyness:36,Voicing:40,Brightness:38,Sustain:72,Humanization:28,Variation:35,Reverb:30}
export const voicings={
 Cmaj9:[52,55,59,62],Am9:[48,52,55,59],D9:[54,57,60,64],
 Gmaj9:[47,50,54,57],Em9:[55,59,62,66],Dm9:[53,57,60,64],G13:[47,53,57,64]
}
export function ensemble(index,parts,interaction=50){
 const bar=perform(index,parts)
 const k=parts.keys
 const draw=n=>((Math.imul(index+1,2654435761)^Math.imul(n,2246822519))>>>0)/4294967296
 const respond=bar.excursion && (interaction>=50||draw(47)<interaction/50)
 if(bar.excursion&&!respond)bar.independent=true
 const listen=(interaction-50)/50
 const busy=k.Busyness
 const steps=[0]
 if(!respond){
  if(busy>=60)steps.push(6)
  if(busy>=25&&draw(1)<busy/100)steps.push(11)
  if(busy>=85)steps.push(14)
 }
 // In the upper half, let the piano and hand drums yield to busy phrases.
 if(listen>0){
  const bass=bar.events.filter(e=>e.part==='bass')
  if(bass.length>=4 && draw(52)<listen)steps.splice(1)
  bar.events=bar.events.filter(e=>e.part!=='congas'||draw(70+e.step)>=listen||
   !(respond||bass.some(note=>Math.abs(note.step-e.step)<=1)))
  if(!respond && draw(63)<listen){
   for(let i=steps.length-1;i>0;i--)
    if(bar.events.some(e=>e.part==='congas'&&Math.abs(e.step-steps[i])<=1))steps.splice(i,1)
  }
 }
 const base=voicings[bar.chord]
 for(const [i,step] of steps.entries()){
  const pitches=base.slice()
  if(k.Voicing>=35)pitches[1]+=12
  if(k.Voicing>=70)pitches[3]+=12
  if(!respond&&draw(2+i)<k.Variation/100)pitches[0]+=12
  pitches.sort((a,b)=>a-b)
  if(respond)pitches.splice(1,1)
  const delay=draw(7+i)*.11*k.Humanization/100
  const room=(steps[i+1]??16)-step-delay-.08
  const gate=Math.min(room,1.5+k.Sustain*.14)
  const intensity=(respond?.68:i===0?1:.81)*(1+(draw(12+i)-.5)*k.Humanization*.003)
  pitches.forEach((pitch,j)=>{
   const spread=j*.025*k.Humanization/100
   bar.events.push({part:'keys',voice:'tine',step,pitch,offset:delay+spread,
    durationSteps:gate-spread,velocity:.19*intensity,brightness:k.Brightness,reverb:k.Reverb})
  })
 }
 bar.events.sort((a,b)=>a.step-b.step)
 return bar
}

export const neutral={Tempo:72,Mood:50,Energy:50,Interaction:50,Continuity:75}
export function advance(index,prev,target){
 if(!prev)return {...target}
 const n=index%32
 const bridge=(n>=16&&n<20)||n>=28
 const next={}
 for(const name in neutral){
  const step=name==='Tempo'?(bridge?0:4):20
  next[name]=prev[name]+Math.max(-step,Math.min(step,target[name]-prev[name]))
 }
 return next
}
export function conduct(index,parts,controls){
 const {Mood,Energy,Interaction}=controls
 const players={}
 for(const [name,part] of Object.entries(parts))players[name]={...part}
 function shift(track,field,amount){
  players[track][field]=Math.min(100,Math.max(0,Math.round(players[track][field]+amount)))
 }
 const m=Mood-50,e=Energy-50
 for(const [field,scale] of Object.entries({Voicing:.9,Sustain:.6,Reverb:1,Brightness:.42}))
  shift('keys',field,m*scale)
 shift('bass','Length',m*.3)
 for(const id of ['drums','congas','bass']){
  shift(id,'Dynamics',e*.8)
  shift(id,id==='bass'?'Busyness':'Density',e*.9)
 }
 shift('keys','Busyness',e)
 const result=ensemble(index,players,Interaction)
 if(players.guitar)addGuitar(result,index,players.guitar,controls)
 shapeEnding(result,index,controls.Continuity??75)
 return result
}

export const guitarDefaults={Busyness:44,Pick:48,Tone:58,Sustain:78,Slide:34,Vibrato:30,Swell:8,Echo:33}
export const phrases={
 Cmaj9:[67,71,74,76],Am9:[64,67,71,72],D9:[66,69,72,76],
 Gmaj9:[66,69,71,74],Em9:[66,67,71,74],Dm9:[65,69,72,76],G13:[65,69,71,76]
}
function addGuitar(bar,index,g,{Mood,Energy,Interaction}){
 const clamp=x=>Math.max(0,Math.min(100,x))
 const busy=clamp(g.Busyness+(Energy-50)*.7)
 if(!busy||bar.excursion&&Interaction>=45||index%4===3&&busy<65)return
 const pool=phrases[bar.chord]
 const pattern=[[1,2,0,1],[3,2,1,0],[0,1,2,1],[2,1,0,2]][index%4]
 const piano=bar.events.filter(e=>e.part==='keys')
 const starts=busy<25?[8]:index%2?[3,9]:[6,12]
 if(busy>=65)starts.unshift(2)
 if(busy>=85)starts.push(14)
 const steps=[]
 for(let step of starts){
  if(Interaction>=25&&piano.some(e=>e.step===step))step++
  if(Interaction>=75&&piano.some(e=>Math.abs(e.step-step)<2))continue
  if(!steps.length||step-steps.at(-1)>=2)steps.push(step)
 }
 for(const [j,step] of steps.entries()){
  const length=(steps[j+1]??16)-step
  const pitch=pool[pattern[j]]
  bar.events.push({part:'guitar',voice:'string',pitch,step,offset:.024,
   durationSteps:(length-.07)*(.29+.0071*g.Sustain),velocity:j?.37:.44,
   pick:g.Pick,tone:g.Tone,vibrato:g.Vibrato,slide:j===0?g.Slide:0,
   swell:clamp(g.Swell+(Mood-50)*.8),echo:clamp(g.Echo+(Mood-50)*.65)})
 }
 bar.events.sort((a,b)=>a.step-b.step)
}


// Space is planned after all players have written their lines. The clock never
// loses a step. At most one core timekeeper rests outside phrase endings.
function shapeEnding(bar,index,continuity){
 const n=index+1
 const space=(100-continuity)/100
 const shared=n%8===0 && continuity<(n%32===0?90:n%16===0?65:30)
 function roll(salt){
  let x=Math.imul(n+salt,0x9e3779b1)
  x=Math.imul(x^(x>>>16),0x85ebca6b)
  return ((x^(x>>>13))>>>0)/4294967296
 }
 const rests=new Set()
 if(shared){
  for(const part of ['drums','bass','congas','keys','guitar'])rests.add(part)
 }else{
  // A shortened bass note still leaves the hats marking beat four.
  if(roll(11)<space*.68)rests.add('bass')
  else if(roll(21)<space*.72)rests.add('snare')
  if(roll(37)<space*.55)rests.add('congas')
  if(roll(61)<space*.42)rests.add('keys')
  if(roll(83)<space*.48)rests.add('guitar')
 }
 const changed=new Set()
 bar.events=bar.events.filter(e=>{
  const id=rests.has(e.part)?e.part:e.voice
  if(!rests.has(id))return true
  if(e.step>=12){changed.add(id);return false}
  const available=12-e.step-(e.offset||0)
  if(e.durationSteps>available){
   e.durationSteps=available
   changed.add(id)
  }
  return true
 })
 bar.ending=shared?'Phrase break':changed.size?[...changed].join(' + ')+' rest':'Through'
}

// Only the audible layer changes. Bar numbers, harmony and tempo are untouched.
export function depthAt(previous,target){
 return previous==null?target:previous+Math.max(-25,Math.min(25,target-previous))
}
export function suspend(bar,index,depth,controls,parts){
 if(!depth)return bar
 const d=depth/100
 const events=[]
 for(const e of bar.events){
  const pulse=e.part==='drums'||e.part==='congas'
  const gain=(1-d)**(pulse?2:1.35)
  if(gain>.001)events.push({...e,velocity:e.velocity*gain})
 }
 function random(salt){
  const x=Math.sin((index+17)*12.9898+salt*78.233)*43758.5453
  return x-Math.floor(x)
 }
 const color=controls.Mood/100,energy=controls.Energy/100
 const chord=voicings[bar.chord]
 const root=roots[bar.chord]
 const room=.18+.36*color
 function place(part,pitch,at,length,level,tone){
  const step=Math.floor(at)
  events.push({part,voice:'ambient',pitch,step,offset:at-step,durationSteps:length,
   velocity:level*d,room,tone})
 }
 const low=parts.bass
 place('bass',root,.3+3.8*random(1),8+low.Length*.054+random(2)*3,.39,.28)
 const voices=2+Number(energy>.34)+Number(energy>.77)
 for(let i=0;i<voices;i++){
  const note=chord[(i+index)%4]+(i===0&&parts.keys.Voicing>60?12:0)
  place('keys',note,random(i+4)*10.7,6+parts.keys.Sustain*.05+3*random(i+8),.175,parts.keys.Brightness/100)
 }
 if(random(15)<.38+parts.guitar.Busyness*.006+energy*.18){
  const note=phrases[bar.chord][Math.floor(random(16)*4)]
  place('guitar',note,2+random(17)*11,5+parts.guitar.Sustain*.05,.21,parts.guitar.Tone/100)
 }
 if(random(18)<energy*.6+parts.congas.Density*.003)
  place('congas',chord[0]+12,random(19)*14,3.1,.105,.45)
 if(random(20)<energy*.42+parts.drums.Density*.002)
  place('drums',chord[2]+12,random(21)*15,5,.078,.7)
 events.sort((a,b)=>a.step-b.step)
 return {...bar,events}
}

// Each chart contains two eight-bar sections. Pitches use MIDI note numbers.
const extraChords={
 Fmaj9:[29,52,55,57,60],Bbmaj9:[34,50,53,57,60],A7b9:[33,49,52,55,58],
 Gm9:[31,50,53,57,58],C13:[36,52,58,62,69],Am11:[33,48,55,59,62],
 Fadd9:[29,48,53,55,57],Cmaj7:[36,52,55,59,60],Gsus2:[31,50,55,57,62],
 Ebmaj9:[39,50,53,55,58],Abmaj9:[32,48,51,55,58],Fm9:[29,48,51,55,56],
 Bb13:[34,50,56,60,67],Cm9:[36,51,55,58,62],Bm9:[35,50,54,57,61],
 Dmaj9:[38,49,52,54,57],Aadd9:[33,49,52,57,59],Em11:[40,50,54,55,57],
 Dm6:[38,53,57,59,62],G6:[31,50,52,55,59],Dm11:[38,48,52,53,55]
}
for(const [name,[root,...notes]] of Object.entries(extraChords)){
 roots[name]=root
 voicings[name]=notes
 phrases[name]=notes.map(n=>n+12).sort((a,b)=>a-b)
}
function piece(title,key,bpm,feel,instruments,chart,kicks,comp,motif,shape,changes){
 return {title,key,bpm,feel,players:instruments.split(' '),chart:chart.split(' '),kicks,comp,motif,shape,changes}
}
export const songs=[
 {title:'Pocket',key:'C major',bpm:72,feel:'Jazz lounge · original groove',players:['drums','congas','bass','keys','guitar'],chart:chords,shape:{},changes:{}},
 piece('Midnight Windows','D minor',64,'Nocturne · soft backbeat','drums bass keys guitar bowl',
 'Dm9 Dm9 Bbmaj9 Gm9 Em9 A7b9 Dm9 Dm9 Fmaj9 Em9 Bbmaj9 Gm9 Dm9 A7b9 Dm9 Dm9',
 [0,11],[2,9],[3,2,0,1],{Mood:36,Energy:38},{drums:{Density:31,Swing:56},keys:{Reverb:56},guitar:{Tone:25,Slide:72}}),
 piece('Amber Coast','F major',78,'Coastal · 3 + 3 + 2','drums congas bass keys flute udu',
 'Fmaj9 Gm9 Am9 Bbmaj9 Gm9 C13 Fmaj9 C13 Dm9 Am9 Bbmaj9 Am9 Gm9 C13 Fmaj9 Fmaj9',
 [0,6,12],[3,9],[0,2,1,3],{Energy:61},{congas:{Density:77},bass:{Length:68},flute:{Density:54},keys:{Busyness:64}}),
 piece('Afterglow','A minor',62,'Post-rock · slow swells','drums bass guitar pad frame',
 'Am11 Am11 Fadd9 Fadd9 Cmaj7 Cmaj7 Gsus2 Gsus2 Am11 Em9 Fadd9 Cmaj7 Dm9 Gsus2 Am11 Am11',
 [0,9],[0],[0,1,3,2],{Mood:80,Energy:43},{guitar:{Swell:76,Echo:64,Sustain:97,Busyness:62},pad:{Decay:99},frame:{Density:25}}),
 piece('Sunday Morning','E♭ major',70,'Soul · swung pickups','drums bass keys guitar congas',
 'Ebmaj9 Cm9 Fm9 Bb13 Ebmaj9 Abmaj9 Gm9 Cm9 Abmaj9 Gm9 Fm9 Bb13 Cm9 Bb13 Ebmaj9 Ebmaj9',
 [0,7,10],[0,7,13],[2,0,3,1],{Mood:56,Energy:55},{drums:{Swing:68},bass:{Movement:60,Busyness:36},keys:{Busyness:67,Brightness:60},congas:{Density:29}}),
 piece('Distant Satellites','B minor',54,'Ambient · long orbits','bass guitar pad bowl keys',
 'Bm9 Bm9 Gmaj9 Gmaj9 Dmaj9 Dmaj9 Aadd9 Aadd9 Em11 Em11 Gmaj9 Dmaj9 Aadd9 Em11 Bm9 Bm9',
 [0],[5],[3,0,2,1],{Mood:92,Energy:26},{guitar:{Swell:85,Echo:73},pad:{Decay:100,Space:95},keys:{Reverb:73,Sustain:97},bowl:{Decay:95}}),
 piece('Still Water','D Dorian',52,'Meditative · handpan and breath','bass handpan flute udu bowl pad',
 'Dm6 Dm11 G6 Dm6 Em9 G6 Dm11 Dm6 Am9 Em9 G6 Dm11 Cmaj9 G6 Dm6 Dm6',
 [0,10],[1],[1,3,0,2],{Mood:74,Energy:32},{handpan:{Density:65,Decay:90},flute:{Density:35,Space:72},udu:{Density:23},pad:{Tone:27}})
]
export function scoreSong(id,index,settings,controls,closing=false){
 const song=songs[id],i=index%song.chart.length
 const chord=song.chart[closing?0:i],root=roots[chord]
 const bar=conduct(index,settings,controls)
 if(id||closing){
  bar.chord=chord
  bar.key=song.key
  const anchor=bar.events.find(e=>e.part==='bass'&&e.step===0)
  const kick=bar.events.find(e=>e.voice==='kick'&&e.step===0)
  const events=bar.events.filter(e=>e.part==='congas'||(e.part==='drums'&&e.voice!=='kick'))
  if(id===1||id===3||id===6){
   for(const e of events)if(e.voice==='snare'&&e.step===12)e.velocity*=.24
  }
  if(id===3)for(const e of events)if(e.voice==='snare'&&e.step===4)e.velocity*=.12
  const ending=bar.ending
  const limit=ending==='Phrase break'?12:16
  const steps=closing?[0]:song.kicks.filter(k=>k<limit)
  const bass=settings.bass
  const answer=!closing&&id!==5&&(bass.Busyness+controls.Energy-50>55||
   (i%4===2&&bass.Busyness>=25&&((index*31+id*19)%100)<bass.Variation+40))
  if(answer&&!steps.includes(5))steps.push(5)
  steps.sort((a,b)=>a-b)
  for(const [j,k] of steps.entries()){
   const pitch=j===0?root:k===5?root+(/^[A-G]b?m(?!aj)/.test(chord)?3:4):
    root+(bass.Movement>45&&i%2?12:7)
   const gate=(steps[j+1]??limit)-k
   if(k!==5&&(!closing||id<5))events.push({...kick,step:k})
   events.push({...anchor,pitch,step:k,durationSteps:Math.max(.55,(gate-.1)*(.38+.0062*bass.Length))})
  }
  const keys=bar.events.filter(e=>e.part==='keys'&&e.step===0)
  const comp=closing?[0]:song.comp.filter((k,j)=>k<limit&&(!j||settings.keys.Busyness+controls.Energy-50>=30))
  const pitches=voicings[chord].slice()
  if(settings.keys.Voicing+controls.Mood-50>40)pitches[1]+=12
  for(const [j,k] of comp.entries())for(const [n,e] of keys.entries()){
   events.push({...e,step:k,pitch:pitches[n],durationSteps:Math.min((comp[j+1]??limit)-k-.24,closing?14:e.durationSteps)})
  }
  for(const [j,e] of bar.events.filter(e=>!closing&&e.part==='guitar').entries()){
   events.push({...e,pitch:phrases[chord][song.motif[(i+j+Math.floor(index/16))%4]]})
  }
  bar.events=events.sort((a,b)=>a.step-b.step)
  if(!closing)shapeEnding(bar,index,controls.Continuity)
  delete bar.excursion
 }
 if(closing){
  bar.events=bar.events.filter(e=>e.step===0)
  bar.ending='Resolution'
 }
 return suspend(bar,index,controls.depth||0,controls,settings)
}
export function nextSong(id,order,random=Math.random){
 if(order==='repeat')return id
 return (id+1+(order==='shuffle'?Math.floor(random()*(songs.length-1)):0))%songs.length
}
export function transitionAt(index,elapsed,limit,style){
 if(elapsed+.00001<limit)return 'play'
 if(style!=='resolve')return 'advance'
 return index%4===0?'resolve':'finish'
}
