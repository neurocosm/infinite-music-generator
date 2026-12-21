import {drawFor} from './improv.js'

// Relative to the mixer's level. Zero in home means a guest seat.
export const homeMix={bass:1,handpan:1,flute:1,bowl:1,pad:1,udu:1,drums:0,congas:0,frame:0}
const passages={
 Stillness:[.48,1,.85,1,.88,0,0,0,0],
 Ripples:[.78,1,1,.5,.75,.92,0,0,.36],
 Current:[1,.9,.74,.2,.62,.52,.56,.36,0],
 Bloom:[.94,.82,.92,.65,.94,.55,.4,0,.51],
 Drifting:[.58,.84,.62,1,1,.25,0,0,0]
}
const paths={
 Stillness:['Ripples','Bloom'],Ripples:['Current','Bloom'],
 Current:['Drifting','Stillness'],Bloom:['Stillness','Drifting'],
 Drifting:['Ripples','Stillness']
}
export function passage(previous,index,seed,on){
 if(!on&&!previous)return null
 if(previous?.index===index)return previous
 const last=previous?.end??homeMix
 let {name,due}=previous??{}
 if(!on){
  if(Object.keys(last).every(p=>last[p]===homeMix[p]))return null
  name='Returning'
 }else if(!previous||name==='Returning'||index>=due){
  const picks=paths[name]
  name=picks?picks[Math.floor(drawFor(seed,6,index,'ensemble','next')*picks.length)]:'Stillness'
  due=index+(!picks?4:drawFor(seed,6,index,'ensemble','hold')<.32?6:4)
 }
 const target=on?Object.fromEntries(Object.keys(homeMix).map((p,j)=>[p,passages[name][j]])):homeMix
 const end={}
 for(const p in homeMix){
  const delta=target[p]-last[p]
  end[p]=Math.abs(delta)<=.5?target[p]:last[p]+Math.sign(delta)*.5
 }
 return {index,name,due,start:last,end}
}
export function shade(scene,e,depth,manual=false){
 const part=e.part
 if(!scene||manual||!(part in homeMix))return 1
 // Change only new attacks. Existing voices and reverb finish naturally.
 const u=Math.min(1,Math.max(0,(e.step+(e.offset||0))/16))
 const t=u*u*(3-2*u)
 const level=scene.start[part]+(scene.end[part]-scene.start[part])*t
 return homeMix[part]===0?level*(1-depth/100):level
}
