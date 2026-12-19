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
