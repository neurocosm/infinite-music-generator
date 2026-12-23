import assert from 'node:assert/strict'
import {bands,bandOrder,sitIn,guestNote} from '../covers.js'
import {songs,voicings} from '../score.js'
import {renderVoice} from '../voices.js'
for(const id of Object.keys(bands))for(const mode of ['cycle','shuffle']){
 const seq=Array.from({length:70},(_,i)=>bandOrder(id,mode,1986,i))
 assert.equal(seq[0],id)
 seq.forEach((v,i)=>{assert.notEqual(v,seq[i-1]);if(i%7===0)assert.equal(new Set(seq.slice(i,i+7)).size,7)})
}
for(const song of songs)for(let i=0;i<7;i++){
 const g=sitIn(song.players,'always',1986,i)
 assert(song.players.includes(g[0]))
 const e={part:g[0],pitch:48,step:2,durationSteps:4,velocity:.25}
 const note=guestNote(e,g,voicings[song.chart[i]],i)
 assert.equal(note.part,e.part)
 const a=renderVoice(note,.2,12000)[0]
 assert(a.every(Number.isFinite)&&a.some(x=>x>.01))
 assert.equal(guestNote(e,null),e)
}
console.log('PASS shuffle boundaries and guest synthesis')
