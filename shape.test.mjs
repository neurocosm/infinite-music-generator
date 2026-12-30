import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {songs,defaults,bassDefaults,keyDefaults,guitarDefaults,neutral} from './score.js'
import {renderPlan,beginPerformance,conductAlbum} from './improv.js'
import {library} from './voices.js'
const html=readFileSync('index.html','utf8')
const engine=html.slice(html.indexOf('function livingShape'),html.indexOf('// End SHAPE'))
const evolve=new Function(engine+';return livingShape')()
const base={drums:defaults,congas:defaults,bass:bassDefaults,keys:keyDefaults,guitar:guitarDefaults}
for(const [id,item] of Object.entries(library))base[id]=item.initial
const tracks=Object.keys(base)
const movement=Object.fromEntries(tracks.map(id=>[id,{mode:'Adapt',depth:70,speed:8,locks:['Swing']}]))
const run=(mode,steps,repeat=false)=>evolve(base,{...movement,drums:{...movement.drums,mode}},null,
 Array(4).fill({played:{events:20,steps,repeat}}),['drums','keys'],4,1986,'velvet')
assert.equal(run('Adapt',14).response,'Leave space')
assert.equal(run('Adapt',4).response,'Fill gaps')
assert.equal(run('Adapt',10,true).response,'Vary rhythm')
assert.deepEqual(run('Static',10).values.drums,defaults)
assert.deepEqual(run('Evolve',10).values.drums,run('Evolve',4).values.drums)
assert.deepEqual(run('Adapt',10).values.bass,bassDefaults)
const commitSource=html.slice(html.indexOf('function observeCommittedBar'),html.indexOf('function draw(n)'))
const make=new Function('renderPlan','conductAlbum','movement','tracks','settings','take','activeBand','songId','$','audible','solo',engine+commitSource+';return observeCommittedBar')
for(const band of ['velvet','spark','classic']){
 for(const [songId,song] of songs.entries()){
  const take=[],s={performance:beginPerformance(songId,1986)}
  const settings=Object.fromEntries(tracks.map(id=>[id,{...base[id],...song.changes[id]}]))
  const original=structuredClone(settings)
  const commit=make(renderPlan,conductAlbum,movement,tracks,settings,take,band,songId,
   id=>({value:id==='lineup'?band:65}),id=>song.players.includes(id),new Set())
  const leaders=new Set()
  for(let index=0;index<32;index++){
   const plan=renderPlan({songId,index,settings,mode:'Layered',controls:{...neutral,Tempo:song.bpm,...song.shape,depth:0}})
   const b=commit(s,index,plan)
   take.push({played:b.played})
   if(b.shape.focus)leaders.add(b.shape.focus)
   assert.equal(b.shape.values.drums.Swing,settings.drums.Swing)
   assert(Object.values(b.shape.values).every(p=>Object.values(p).every(v=>v>=0&&v<=100)))
   assert(b.events.every(e=>Number.isFinite(e.velocity)))
  }
  assert( leaders.size>=2,band+' '+song.title)
  assert.deepEqual(settings,original)
 }
}
console.log('SHAPE passed 672 bars across three bands and seven songs')
