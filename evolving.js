import {drawFor} from './improv.js'

// Maximum excursion in slider points at 100% depth. No transport or mixer
// parameters enter this list. Smaller timing limits preserve the pocket.
const ranges={
 Density:16,Swing:5,Humanization:10,Dynamics:17,Variation:18,
 Busyness:22,Movement:20,Length:14,Voicing:18,Brightness:24,Sustain:17,
 Reverb:18,Pick:18,Tone:25,Slide:19,Vibrato:13,Swell:24,Echo:18,Decay:20,Space:23
}
export function evolveShape(base,{seed,songId,index,amount,active,held,previous}){
 const offsets={},settings={},moves=[]
 for(const [part,fields] of Object.entries(base)){
  const names=Object.keys(fields).filter(k=>Object.hasOwn(ranges,k))
  const age=index+Math.floor(drawFor(seed,songId,0,part,'shape-start')*6)
  const cycle=Math.floor(age/8),phase=age%8
  const roll=key=>drawFor(seed,songId,cycle,part,'shape-'+key)
  const first=Math.floor(roll('field')*names.length)
  const second=(first+1+Math.floor(roll('second')*(names.length-1)))%names.length
  const envelope=[0,.26,.74,1,1,.74,.26,0][phase]
  const live=active.has(part)
  settings[part]={}
  for(const [field,value] of Object.entries(fields)){
   const id=part+'.'+field
   const locked=held.has(id)
   let goal=0
   if(live&&amount>0&&!locked&&(field===names[first]||field===names[second])){
    const sign=roll(field)<.5?-1:1
    const delta=sign*ranges[field]*(.6+.4*roll(field+'-size'))*amount/100
    goal=Math.round(delta*envelope)
    if(value===0&&field==='Density')goal=0
   }
   const last=previous?.[id]??0
   const shift=locked||!live?0:Math.max(last-5,Math.min(last+5,goal))
   const next=Math.max(0,Math.min(100,value+shift))
   settings[part][field]=next
   if(next!==value){
    offsets[id]=next-value
    moves.push({part,field,value:next})
   }
  }
 }
 return {offsets,settings,moves}
}
