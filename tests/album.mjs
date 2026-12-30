import assert from 'node:assert/strict'
import {songs,scoreSong,defaults,neutral,bassDefaults,keyDefaults,guitarDefaults,voicings,transitionAt,nextSong} from '../score.js'
import {library,orchestrate} from '../voices.js'
import {readFileSync} from 'node:fs'
export function setlist(id){
 const s=songs[id]
 const p={drums:defaults,congas:defaults,bass:bassDefaults,keys:keyDefaults,guitar:guitarDefaults}
 for(const k in library)p[k]=library[k].initial
 for(const k in s.changes)p[k]={...p[k],...s.changes[k]}
 return p
}
assert.equal(new Set(songs.map(s=>s.chart.join())).size,7)
for(const [id,s] of songs.entries()){
 const p=setlist(id)
 for(const depth of [0,50,100])for(let i=0;i<64;i++){
  const c={...neutral,...s.shape,Tempo:s.bpm,depth}
  const bar=scoreSong(id,i,p,c)
  assert.equal(bar.chord,s.chart[i%s.chart.length])
  assert.equal(scoreSong(id,i,p,c,true).chord,s.chart[0])
  orchestrate(bar,i,c,p,voicings[bar.chord])
  for(const e of bar.events){
   assert(e.step>=0&&e.step<16&&e.durationSteps>0&&e.velocity>0)
   if(['keys','guitar','bass'].includes(e.part)||e.voice==='library')assert(Number.isFinite(e.pitch))
  }
 }
 assert.equal(nextSong(id,'repeat'),id)
 assert.equal(nextSong(id,'sequence'),(id+1)%7)
 for(let j=0;j<100;j++)assert.notEqual(nextSong(id,'shuffle'),id)
}
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8')
const code=html.slice(html.indexOf('let start=ctx.currentTime'),html.indexOf('  function paint()'))
const make=Function('ctx','s','arrange','stepTime','sound','transitionAt','seconds','$','switchSong','stop','nextSong','const session=s,songId=0;let sessionStart=null;const captureAware=()=>{},labBar=()=>{},autoSong=()=>nextSong(songId,"sequence");'+code+';return queue')
for(const style of ['cut','fade','resolve'])for(const limit of [6,180,Infinity]){
 const ctx={currentTime:0,state:'running'},s={bars:new Map(),commit:(_s,_i,bar)=>bar}
 let end,closing
 const queue=make(ctx,s,(index,prev,close)=>{
  if(close)closing=index
  return {controls:{Tempo:60},events:[]}
 },bpm=>15/bpm,()=>{},transitionAt,key=>key==='sleep'?220:limit,()=>({value:style}),()=>end='next',()=>end='stop',nextSong)
 for(let i=0;i<10000&&!end;i++){ctx.currentTime=i/40;queue()}
 assert.equal(end,isFinite(limit)?'next':'stop')
 const expected=limit===Infinity?220:style==='resolve'?Math.ceil(limit/16)*16+4:limit
 assert(Math.abs(ctx.currentTime-.35-expected)<.03)
 if(closing)assert.equal(closing%4,0)
}
console.log('PASS · seven charts, 1344 bars, nine timer scenarios')
