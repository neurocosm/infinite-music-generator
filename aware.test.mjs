import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {renderPlan,beginPerformance,conductAlbum} from './improv.js'
import {songs,defaults,bassDefaults,keyDefaults,neutral,advance,guitarDefaults} from './score.js'
import {library} from './voices.js'
const html=readFileSync('index.html','utf8')
const ui={aware:{open:true},awareStats:{},awareSave:{}}
const registry={drums:{initial:defaults},congas:{initial:defaults},bass:{initial:bassDefaults},keys:{initial:keyDefaults},guitar:{initial:guitarDefaults},...library}
const makeObserver=new Function('$','registry','songs','songId',
 html.slice(html.indexOf('function awareReport'),html.indexOf('// LAB keeps'))+
 'return {captureAware,awareReport,get:()=>awareBars}')
const labUI={lab:{open:true},scope:{value:'32'},labInfo:{},labHistory:{},decisions:{},labSave:{}}
const lab=new Function('$',
 html.slice(html.indexOf('function awareReport'),html.indexOf('let awareBars'))+
 html.slice(html.indexOf('// LAB keeps'),html.indexOf('function labSetup'))+
 'return {labBar,take,labSummary}')(id=>labUI[id])
for(const [songId,song] of songs.entries()){
 const observer=makeObserver(id=>ui[id],registry,songs,songId)
 const settings={},mix={master:60,tracks:{}}
 for(const [id,item] of Object.entries(registry)){
  settings[id]={...item.initial,...song.changes[id]}
  mix.tracks[id]={level:70,audible:song.players.includes(id)}
 }
 function run(observe){
  let state=beginPerformance(songId,1986),previous
  return Array.from({length:32},(_,index)=>{
   const controls=advance(songId?index%16:index,previous,{...neutral,Tempo:song.bpm,...song.shape})
   controls.depth=0
   const plan=renderPlan({songId,index,settings,controls,mode:'Layered'})
   const result=conductAlbum(state,plan,{songId,index,settings,mix,improvisation:65,evolution:50,profile:'velvet',closing:false})
   state=result.state
   if(observe){observer.captureAware(index,result.bar);lab.labBar(index,result.bar)}
   previous=result.bar.controls
   return result.bar
  })
 }
 assert.deepEqual(run(false),run(true))
 assert.deepEqual(observer.get().map(x=>x.bar),[25,26,27,28,29,30,31,32])
 assert.match(ui.awareStats.textContent,/Bars 25–32/)
 const events=[{voice:'kick',part:'drums',step:0},{part:'bass',step:0,offset:.3},{part:'bass',step:0,offset:.31}]
 const test=observer.awareReport([{events,bpm:100},{events:[...events].reverse(),bpm:100}])
 assert.equal(test.locked,2)
 assert.equal(test.repeatedBars,1)
 assert.equal(test.empty,30)
 console.log(song.title,'OK')
}

// Both reports must apply offsets using the same tempo.
lab.take.length=0
for(let i=0;i<35;i++)lab.labBar(i,{controls:{Tempo:100},events:[
 {voice:'kick',part:'drums',step:0},{part:'bass',step:0,offset:.3}
]})
assert.match(labUI.labInfo.textContent,/Bars 4–35.*\n.*100% bass/)
labUI.scope.value='1'
lab.labSummary()
assert.match(labUI.labInfo.textContent,/Bars 35–35/)
labUI.scope.value='0'
lab.labSummary()
assert.match(labUI.labInfo.textContent,/Bars 1–35/)
assert.equal(lab.take.filter(b=>b.repeat).length,34)
