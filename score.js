export const stepTime=bpm=>15/bpm
const vamp=(a,b)=>[a,a,b,b,a,a,b,b]
const C=vamp('Cmaj9','Am9')
const chords=[...C,...C,'Am9','D9','Gmaj9','Gmaj9',...vamp('Gmaj9','Em9'),'Dm9','G13','Cmaj9','Cmaj9']
const roots={Cmaj9:36,Am9:33,D9:38,Gmaj9:31,Em9:40,Dm9:38,G13:31}

// Zero-based bar and sixteenth indices. Gates end before the next attack.
export function plan(index){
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
 note(10,root+7,B?2:6)
 if(i===20||i===24)note(7,root+(chord.includes('maj')?4:3),2,.24)
 return {chord,key,events:events.sort((a,b)=>a.step-b.step)}
}

export const defaults={Density:50,Swing:18,Humanization:38,Dynamics:55,Variation:42}
export function layered(index,controls=defaults){
 const data=plan(index)
 const {Density:d,Swing:s,Humanization:h,Dynamics:a,Variation:v}=controls
 const events=data.events.filter(e=>e.part==='bass')
 // Independent, repeatable draws keep the other players stable when one changes.
 function draw(id){
  let x=Math.imul(index+1986,2654435761)^Math.imul(id,1597334677)
  x=Math.imul(x^(x>>>16),0x45d9f3b)
  return ((x^(x>>>16))>>>0)/4294967296
 }
 const limit=index%2?12:16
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
