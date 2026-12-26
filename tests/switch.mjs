import fs from 'node:fs'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {tmpdir} from 'node:os'
const temp=fs.mkdtempSync(tmpdir()+'/acme-')
let html
try{
 execFileSync(process.execPath,['standalone.mjs',temp+'/app.html'])
 html=fs.readFileSync(temp+'/app.html','utf8')
}finally{fs.rmSync(temp,{recursive:true,force:true})}
const ids={}
const cells=()=>Array.from({length:16},()=>({}))
class E{
 constructor(){
 this.value='';this.classList={toggle(){}};this.style={};this.children=[]
 }
 set id(k){ids[k]=this}
 add(){}
 click(){if(!this.disabled)this.onclick()}
 append(){}
 setAttribute(k,v){if(k==='aria-pressed')this.ariaPressed=v}
 replaceChildren(){}
 after(){}
 insertAdjacentHTML(pos,h){
  parse(h)
  if(pos==='afterend')this.nextElementSibling=Object.assign(new E(),{firstElementChild:{}})
  if(h.includes('class="grid"'))this.children.push({lastElementChild:{children:cells()}})
 }
}
function parse(h){
 for(const m of h.matchAll(/<[^>]*?\bid="([^"]+)"[^>]*>/g)){
 const el=new E();el.id=m[1];el.parentElement=new E()
 el.value=m[0].match(/value="([^"]+)"/)?.[1]||''
 }
}
parse(html.split('<script')[0])
ids.seed8.value=1986;ids.amount8.value=65;ids.evolve8.value=50;ids.lineup.value="classic";ids.mode.value='Layered';ids.duration.value='3';ids.sleep.value='0'
globalThis.Option=E
globalThis.document={body:new E(),getElementById:k=>ids[k],createElement:()=>new E(),querySelectorAll:s=>s==='i'?[]:Array.from({length:11},()=>({children:cells(),parentElement:new E()}))}
const js=html.split('<script type="module">')[1].split('</script>')[0].replace(/^export /mg,'')
const test=new Function(js+';return {silent:()=>{instrument=()=>()=>{};playVoice=()=>{}},get:()=>session,draw,arrange,observeCommittedBar,beginPerformance,automatic}')()
ids.bassLevel.value=41
for(let n=0;n<7;n++){
 console.log(ids.song.value,ids.chord.textContent,ids.key.textContent)
 ids.next.click()
}
assert.equal(ids.bassLevel.value,41)
ids.prev.click()
assert.equal(ids.key.textContent,'D Dorian')
ids.suspend.click()
ids.restore.click()
console.log('PASS selector smoke')
ids.next.click()
ids.suspend.click()
ids.volume.value=60
let tick
globalThis.requestAnimationFrame=()=>0
globalThis.cancelAnimationFrame=()=>{}
globalThis.setInterval=fn=>{tick=fn;return 1}
globalThis.AudioContext=class{
 currentTime=0
 state='running'
 sampleRate=24000
 resume(){}
 createBuffer(){return {getChannelData:()=>new Float32Array(16)}}
 createPeriodicWave(){}
 createConvolver(){return {connect(){}}}
 createGain(){return {connect(x){return x},disconnect(){},gain:{setValueAtTime(){},linearRampToValueAtTime(){},setTargetAtTime(v){this.target=v},cancelAndHoldAtTime(){}}}}
 constructor(){globalThis.c=this}
}
await ids.play.onclick()
const player=test.get()
assert(player)
for(let i=0;i<40;i++){test.draw(i);test.arrange(i)}
assert.equal(player.performance.history.length,0)
// Skip through already elapsed steps without invoking audio voices.
c.currentTime=3.50
tick()
assert.equal(player.performance.history.length,2)
ids.stop.click()
assert.equal(test.get(),null)
await ids.play.onclick()
assert.equal(test.get().performance.history.length,0)
ids.stop.click()
console.log('PASS stop, restart, preview and queue')
await ids.new8.onclick()
const fresh=test.get().performance.seed
assert.notEqual(fresh,1986)
await ids.repeat8.onclick()
assert.equal(test.get().performance.seed,fresh)
ids.amount8.value=0
ids.amount8.oninput()
ids.stop.click()
console.log('PASS seed buttons and slider')
ids.amount8.value=65;ids.seed8.value=1986;ids.neutral.click()
for(let id=0;id<7;id++){
 ids.song.value=id;ids.song.onchange()
 assert.equal(ids.personalities.hidden,false)
 const session={performance:test.beginPerformance(id)}
 for(let n=0;n<32;n++){
  const b=test.observeCommittedBar(session,n,test.arrange(n))
  assert(b.intent&&b.conductor)
 }
 assert(session.performance.history.some(e=>e.intent.action==='answer'))
}
console.log('PASS defaults in standalone selector across seven songs')
ids.restore.click()
ids.morph.click()
await ids.play.onclick()
const live=test.get()
const commit=i=>test.observeCommittedBar(live,i,test.arrange(i))
for(let i=0;i<=9;i++)commit(i)
assert.equal(live.scene.name,'Current')
assert(live.bus.drums.gain.target>0)
ids.drums.click()
assert(!test.automatic('drums'))
assert.equal(live.bus.drums.gain.target,0)
ids.bassSolo.click()
assert.equal(live.bus.frame.gain.target,0)
ids.clear.click()
assert.equal(live.bus.drums.gain.target,0)
ids.frameLevel.value=37; ids.frameLevel.oninput()
ids.morph.click()
for(let i=10;i<13;i++)commit(i)
assert.equal(live.scene,null)
assert.equal(ids.frameLevel.value,37)
assert.equal(test.get(),live)
ids.stop.click()
console.log('PASS automation, mute, solo, return, manual level and transport')
ids.morph.click()
for(let i=0;i<7;i++){
 ids.song.value=i;ids.song.onchange()
 assert.equal(ids.morph.disabled,false)
 assert.equal(ids.morph.textContent,'Metamorphosis · On')
 const s={performance:test.beginPerformance(i)}
 for(let j=0;j<20;j++){
  const bar=test.observeCommittedBar(s,j,test.arrange(j))
  assert.equal(bar.scene.song,i)
 }
 if(i===0){
  ids.mode.value='Original';ids.mode.onchange()
  assert.equal(ids.morph.disabled,true)
  assert(!test.observeCommittedBar(s,20,test.arrange(20)).scene)
  ids.mode.value='Layered';ids.mode.onchange()
  ids.drums.click()
  assert(!test.automatic('drums'))
 }
 if(i===1)assert(test.automatic('drums'))
 if(i===6)assert(!test.automatic('drums'))
}
console.log('PASS song switches, independent overrides, Original bypass')
ids.restore.click()
ids.shapeSwitch.click()
ids.shapeAmount.value='100'
ids.shapeAmount.oninput()
ids.handpanTab.click()
ids.Space.value='63'
ids.Space.oninput()
const shaped={performance:test.beginPerformance(6)}
for(let i=0;i<12;i++){
 if(i===4)ids.morph.click()
 const bar=test.observeCommittedBar(shaped,i,test.arrange(i))
 assert.equal(bar.shape.settings.handpan.Space,63)
 assert.equal(Boolean(bar.scene),i>=4)
}
ids.releaseShape.click()
ids.shapeSwitch.click()
for(let i=12;i<18;i++)test.observeCommittedBar(shaped,i,test.arrange(i))
assert(!shaped.shape?.moves.length)
assert.equal(ids.Space.value,'63')
console.log('PASS independent switches and manual SHAPE hold')
ids.song.value=0;ids.song.onchange();ids.restore.click()
ids.turnBars.value='4';ids.rotation.click()
const band={performance:test.beginPerformance(0)}
const turnAt=i=>test.observeCommittedBar(band,i,test.arrange(i)).scene
assert.equal(turnAt(0).turn.part,'udu')
ids.udu.click()
assert(!test.automatic('udu'))
assert.equal(ids.udu.ariaPressed,'true')
ids.shapeSwitch.click();ids.morph.click()
for(let i=1;i<=4;i++)turnAt(i)
assert.equal(band.turn.part,'congas')
ids.rotation.click()
assert(!turnAt(5).rotating)
assert(!turnAt(6).rotating)
assert(!test.automatic('udu'))
ids.rejoin.click()
assert(test.automatic('udu'))
console.log('PASS independent rotation switch and manual override')
ids.restore.click()
ids.covers.click()
const coversTest={performance:test.beginPerformance(0)}
for(const [i,profile] of ['classic','velvet','spark','drift','pocketTheory','afterHours','horizon'].entries()){
 ids.lineup.value=profile;ids.lineup.onchange()
 const b=test.observeCommittedBar(coversTest,i,test.arrange(i))
 assert.equal(b.scene.cover,profile)
 assert.equal(b.coverProfile,profile)
 assert(ids.character.textContent)
}
ids.covers.click()
assert.equal(test.observeCommittedBar(coversTest,7,test.arrange(7)).scene.cover,null)
assert(!test.observeCommittedBar(coversTest,8,test.arrange(8)).scene)
console.log('PASS live band changes and cover bypass')
ids.stop.click()
ids.song.value='0';ids.song.onchange()
ids.restore.click()
ids.seed8.value=1986
ids.lineup.value='velvet'
test.silent()
ids.tour.value='cycle';ids.tour.onchange()
ids.subs.value='always';ids.subs.onchange()
ids.duration.value='-1';ids.custom.value='.1'
ids.order.value='repeat';ids.styleChoice.value='fade'
await ids.play.onclick()
const origin=test.get().origin
for(const [i,name] of ['velvet','spark','classic'].entries()){
 if(i){c.currentTime=origin+6*i-.07;tick();await Promise.resolve()}
 assert.equal(ids.lineup.value,name)
 assert.equal(Number(ids.song.value),0)
 assert(Math.abs(test.get().origin-origin-i*6)<.0001)
 assert(ids.bill.textContent.includes(['Piano','Organ','Organ'][i]))
}
ids.stop.click()
assert.equal(ids.lineup.value,'velvet')
console.log('PASS three timed takes and replay anchor')
ids.subs.value='off'
ids.influence.value='100'
ids.chem.click()
const session07={performance:test.beginPerformance(0)}
const responses=[]
for(let i=0;i<20;i++)responses.push(test.observeCommittedBar(session07,i,test.arrange(i)).exchange)
assert(responses.some(x=>x?.includes('answer')))
ids.chem.click()
assert.equal(test.observeCommittedBar(session07,20,test.arrange(20)).exchange,undefined)
console.log('PASS Chemistry on and off')
ids.dialect.value='coast';ids.dialect.onchange()
ids.blend08.value='100';ids.blend08.oninput()
const take08={performance:test.beginPerformance(0)}
const b08=test.observeCommittedBar(take08,0,test.arrange(0))
assert.equal(b08.dialect,'coast')
assert.deepEqual(b08.events.filter(e=>e.voice==='kick').map(e=>e.step),[0,6,12])
ids.blend08.value='0'
assert.equal(test.observeCommittedBar(take08,1,test.arrange(1)).dialect,undefined)
console.log('PASS live dialect and zero blend')
