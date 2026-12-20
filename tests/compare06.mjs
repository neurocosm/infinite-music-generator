import {performanceBars} from './tension.mjs'
import {preview} from './listen.mjs'
import {recallPhrase,shapeTension} from '../improv.js'
import {writeFileSync} from 'node:fs'
if(process.argv[2]){
 const clips=[recallPhrase,shapeTension].map(plan=>preview(null,performanceBars(14,plan).bars))
 const peak=Math.max(...clips.map(a=>a.reduce((m,x)=>Math.max(m,Math.abs(x)),0)))
 if(!Number.isFinite(peak)||peak<=0)throw Error('Bad audio')
 clips.forEach((a,i)=>writeFileSync(process.argv[2]+(i+5)+'.raw',Buffer.from(a.map(v=>.84*v/peak).buffer)))
}
