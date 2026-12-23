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
import {songs} from './score.js'

// Each part's five gains correspond to Stillness, Ripples, Current, Bloom,
// Drifting. A guest is silent in the saved preset and after the return.
const colors=[
 {bass:[.86,.95,1,.95,.86],drums:[.56,.78,1,.88,.54],keys:[1,.87,.8,1,.94],
  guitar:[.48,.93,1,.86,.62],congas:[0,.48,.94,.54,0],udu:[0,.32,0,.41,0],pad:[.25,0,0,.24,.35]},
 {bass:[.72,.85,1,.88,.68],drums:[.25,.5,.8,.6,.18],keys:[.95,1,.88,.9,1],
  guitar:[.72,.82,1,.88,.52],bowl:[.78,0,0,.55,.93],frame:[0,.22,.35,0,0],pad:[.24,0,0,.32,.44]},
 {bass:[.76,.95,1,.94,.78],drums:[.48,.82,.96,.78,.51],keys:[.83,.95,.88,.84,.91],
  congas:[.24,.68,.9,.45,0],flute:[1,.79,.91,1,.82],udu:[0,.76,.55,.9,.36],handpan:[0,.34,0,.49,.25],guitar:[0,0,.46,.25,0]},
 {bass:[.58,.81,1,.94,.52],drums:[0,.34,.82,.56,0],guitar:[.87,.94,1,1,.8],
  pad:[1,.86,.68,.88,1],frame:[0,.52,.68,.24,0],bowl:[.43,0,0,.46,.62],keys:[0,.18,0,.32,0]},
 {bass:[.85,.98,1,1,.81],drums:[.44,.8,1,.87,.47],keys:[1,.88,.95,1,.95],
  guitar:[.48,.83,1,.74,.6],congas:[0,.58,.92,.68,.3],frame:[0,.29,.45,0,0],flute:[0,0,0,.39,.28]},
 {bass:[.52,.74,.89,.76,.52],guitar:[.65,.94,1,.9,.56],pad:[1,.93,.74,.86,1],
  bowl:[.86,.68,.3,.75,1],keys:[.53,.7,.9,.73,.44],handpan:[0,.31,.55,.3,0],udu:[0,0,.38,0,0]},
 Object.fromEntries(Object.keys(homeMix).map((p,i)=>[p,Object.values(passages).map(row=>row[i])]))
]
const defaultsBySong=colors.map((parts,id)=>Object.fromEntries(
 Object.keys(parts).map(p=>[p,Number(songs[id].players.includes(p))])))
export function presetMix(id){return defaultsBySong[id]}
const paths={
 Stillness:['Ripples','Bloom'],Ripples:['Current','Bloom'],
 Current:['Drifting','Stillness'],Bloom:['Stillness','Drifting'],
 Drifting:['Ripples','Stillness']
}
export function passage(previous,index,seed,on,song=6){
 const homeMix=presetMix(song)
 if(previous?.song!==song)previous=null
 if(!on&&!previous)return null
 if(previous?.index===index)return previous
 const last=previous?.end??homeMix
 let {name,due}=previous??{}
 if(!on){
  if(Object.keys(last).every(p=>last[p]===homeMix[p]))return null
  name='Returning'
 }else if(!previous||name==='Returning'||index>=due){
  const picks=paths[name]
  name=picks?picks[Math.floor(drawFor(seed,song,index,'ensemble','next')*picks.length)]:'Stillness'
  due=index+(!picks?4:drawFor(seed,song,index,'ensemble','hold')<.32?6:4)
 }
 const target=on?Object.fromEntries(Object.keys(homeMix).map(p=>[p,colors[song][p][Object.keys(passages).indexOf(name)]])):homeMix
 const end={}
 for(const p in homeMix){
  const delta=target[p]-last[p]
  end[p]=Math.abs(delta)<=.5?target[p]:last[p]+Math.sign(delta)*.5
 }
 return {song,index,name,due,start:last,end}
}
export function shade(scene,e,depth,manual=false){
 const part=e.part,homeMix=presetMix(scene?.song??6)
 if(!scene||manual||!(part in scene.end))return 1
 // Change only new attacks. Existing voices and reverb finish naturally.
 const u=Math.min(1,Math.max(0,(e.step+(e.offset||0))/16))
 const t=u*u*(3-2*u)
 const level=scene.start[part]+(scene.end[part]-scene.start[part])*t
 return (!homeMix[part]||(scene.rotating&&['udu','frame','congas'].includes(part)))?level*(1-depth/100):level
}
