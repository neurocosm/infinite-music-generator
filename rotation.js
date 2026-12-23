import {drawFor} from './improv.js'
import {presetMix} from './metamorphosis.js'

export const percussionParts=['congas','udu','frame']
// Relative levels by composition. Restrained charts have an extra rest.
const palettes=[
 [.95,.83,.59],[.44,.56,.38],[.95,.88,.54],[.34,.58,.76],
 [.93,.69,.55],[0,.44,.29],[.58,.93,.61]
]
export function percussionMix(song){
 const home={...presetMix(song)}
 for(const [i,p] of percussionParts.entries())if(palettes[song][i])home[p]??=0
 return home
}
// Shuffle without replacement and avoid repeating the last player at the seam.
export function rotate(previous,{song,index,seed,on,bars=4,blocked=[],closing=false}){
 if(previous?.song!==song)previous=null
 if(!on||closing)return null
 if(previous&&index<previous.due)return previous
 let bag=previous?.bag.slice()??[]
 const available=percussionParts.filter((p,i)=>palettes[song][i]&&!blocked.includes(p))
 bag=bag.filter(p=>p==='rest'||available.includes(p))
 if(!bag.length){
  bag=[...available,'rest']
  if([1,3,5,6].includes(song)&&available.length>1)bag.push('rest')
  for(let j=bag.length-1;j>0;j--){
   const k=Math.floor(drawFor(seed,song,index,'percussion','pick'+j)*(j+1))
   ;[bag[k],bag[j]]=[bag[j],bag[k]]
  }
 }
 const other=bag.findIndex(p=>p!==previous?.part)
 const part=bag.splice(Math.max(0,other),1)[0]
 return {song,part,bag,due:index+bars}
}
// Blend across one bar. Keep the underlying Metamorphosis running so that
// switching rotation off returns to the current arrangement, not an old mix.
export function blendPercussion(morph,turn,last,index,song){
 const home=percussionMix(song)
 if(!turn&&!last?.rotating)return morph
 const start={...(morph?.start??home)},end={...(morph?.end??home)}
 for(const [i,p] of percussionParts.entries()){
  if(!(p in home))continue
  start[p]=last?.end[p]??start[p]??home[p]
  end[p]=turn?(turn.part===p?palettes[song][i]:0):(end[p]??home[p])
 }
 return {song,index,start,end,name:morph?.name??'Your mix',turn,rotating:!!turn}
}
