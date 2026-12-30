import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {songs,nextSong} from './score.js'
import {tineSamples} from './audio.js'
const html=readFileSync('index.html','utf8')
const controls={rotate:{value:'-2'},lineup:{value:'velvet'},order:{value:'shuffle'},mode:{value:'Layered'}}
const make=new Function('$','songs','nextSong','let songId=0;'+
 html.slice(html.indexOf('const houseBands='),html.indexOf('function applyStage'))+
 'return {stagePlayers,finishTrack,next:()=>songId=autoSong()}')
const {stagePlayers,finishTrack,next}=make(id=>controls[id],songs,nextSong)
for(let album=0;album<2;album++){
 const ids=new Set()
 for(let i=0;i<songs.length;i++){
  ids.add(album===0&&i===0?0:controls.current)
  assert.equal(controls.lineup.value,'velvet')
  controls.current=next()
 }
 assert.equal(ids.size,songs.length)
}
assert.equal(controls.lineup.value,'spark')
controls.order.value='repeat'
controls.rotate.value='2'
assert.equal(next(),controls.current)
assert.equal(controls.lineup.value,'spark')
next()
assert.equal(controls.lineup.value,'classic')
next();next()
assert.equal(controls.lineup.value,'velvet')
const state={units:0,heard:new Set()}
for(let i=0;i<20;i++)assert.equal(finishTrack(state,0,-1,7),false)
assert.equal(finishTrack(state,0,0,7),false)
assert(stagePlayers(songs[0],'velvet').has('udu'))
assert(stagePlayers(songs[0],'classic').has('frame'))
assert(!stagePlayers(songs[6],'spark').has('drums'))
const buffers=['velvet','spark','classic'].map(name=>{
 const out=new Float32Array(4800)
 tineSamples(out,48000,60,50,name)
 assert(out.every(Number.isFinite))
 return out
})
for(let i=0;i<3;i++)assert.notDeepEqual(buffers[i],buffers[(i+1)%3])
console.log('Band rotation, stage defaults and keyboard synthesis passed')
