// Synthetic equipment voicings. No gear means the unmodified house sound.
const bandGear={
 velvet:{kick:[111,57,.081,.007,.34],bass:[0,1,.23,.06,.025],attack:.018,skin:.92,metal:.83,tail:1,hand:1},
 spark:{kick:[192,51,.037,.0018,.22],bass:[0,1,.65,.39,.21],attack:.003,skin:1.26,metal:1.14,tail:.72,hand:1.47},
 classic:{kick:[119,43,.095,.009,.49],bass:[0,1,.33,.12,.035],attack:.033,skin:.78,metal:.74,tail:1.48,hand:.82}
}
export function instrument(ctx,bus,active){
 const noise=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate)
 const samples=noise.getChannelData(0)
 let seed=1986
 for(let i=0;i<samples.length;i++){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0
  samples[i]=seed/2147483648-1
 }
 const wave=ctx.createPeriodicWave(new Float32Array(5),new Float32Array([0,1,.48,.16,.06]))
 const waves=Object.fromEntries(Object.entries(bandGear).map(([name,g])=>
  [name,ctx.createPeriodicWave(new Float32Array(5),new Float32Array(g.bass))]))
 const piano=bus.keys && electricPiano(ctx,bus.keys,active)
 return (e,t,dt)=>{
  const gear=bandGear[e.gear]
  if(e.voice==="ambient")return ambientVoice(ctx,bus,active,e,t,dt)
  if(e.part==="guitar")return guitarVoice(ctx,bus.guitar,active,e,t,dt)
  if(e.part==="keys")return piano(e,t,dt)
  if(!["kick","brush","bass"].includes(e.voice))return kit(ctx,bus[e.part],active,noise,e,t,dt)
  const amp=ctx.createGain()
  amp.connect(bus[e.part])
  let src,end=t+e.durationSteps*dt-.008, peak=e.velocity,attack=.012
  if(e.voice==='brush'){
   src=ctx.createBufferSource()
   src.buffer=noise
   const filter=ctx.createBiquadFilter()
   filter.type='bandpass'
   filter.frequency.value=e.step%8?3700:2300
   filter.Q.value=.65
   src.connect(filter).connect(amp)
   attack=.026
  }else{
   src=ctx.createOscillator()
   src.connect(amp)
   if(e.voice==='kick'){
    const [startHz,low,sweep,onset,tail]=gear?.kick||[145,49,.063,.003,0]
    if(gear)end=t+tail
    src.frequency.setValueAtTime(startHz,t)
    src.frequency.exponentialRampToValueAtTime(low,t+sweep)
    attack=onset
    peak*=.78
   }else{
    src.setPeriodicWave(waves[e.gear]||wave)
    if(gear)attack=Math.min(gear.attack,(end-t)*.35)
    if(e.gear==='velvet'){
     src.detune.setValueAtTime(-23,t)
     src.detune.linearRampToValueAtTime(0,t+.057)
    }
    src.frequency.value=440*2**((e.pitch-69)/12)
    peak*=.74
   }
  }
  const gain=amp.gain
  gain.setValueAtTime(0,t)
  gain.linearRampToValueAtTime(peak,t+attack)
  if(e.part==='bass')gain.exponentialRampToValueAtTime(peak*.42,end-Math.min(.075,(end-t)*.48))
  gain.exponentialRampToValueAtTime(.0001,end)
  active.add(src)
  src.onended=()=>{active.delete(src);src.disconnect();amp.disconnect()}
  if(e.voice==='brush')src.start(t,e.step*.031)
  else src.start(t)
  src.stop(end)
 }
}

// Each stroke combines resonant partials and a filtered noise envelope.
function kit(ctx,out,active,noise,e,t,dt){
 const end=t+e.durationSteps*dt-.006
 function layer(hz,level,attack,decay,filterType,q=1){
  const g=bandGear[e.gear]
  if(g){
   const hand=e.part==='congas'
   const cymbal=['hat','ride','shaker'].includes(e.voice)
   hz*=hand?g.hand:cymbal?g.metal:g.skin
   decay*=g.tail
   if(filterType&&e.gear!=='spark')level*=.74
  }
  const amp=ctx.createGain(), finish=g?t+Math.min(.94,decay):Math.min(end,t+decay)
  let src
  if(filterType){
   src=ctx.createBufferSource()
   src.buffer=noise
   const f=ctx.createBiquadFilter()
   f.type=filterType
   f.frequency.value=hz
   f.Q.value=q
   src.connect(f).connect(amp)
  }else{
   src=ctx.createOscillator()
   src.frequency.value=hz
   if(e.part==='congas'){
    src.frequency.setValueAtTime(hz*1.085,t)
    src.frequency.exponentialRampToValueAtTime(hz,t+.022)
   }
   if(e.voice==='tom')src.frequency.exponentialRampToValueAtTime(hz*.68,finish)
   src.connect(amp)
  }
  const peak=e.velocity*level
  amp.connect(out)
  amp.gain.setValueAtTime(0,t)
  amp.gain.linearRampToValueAtTime(peak,Math.min(t+attack,finish-.003))

  amp.gain.exponentialRampToValueAtTime(.00001,finish)
  active.add(src)
  src.onended=()=>{active.delete(src);src.disconnect();amp.disconnect()}
  if(filterType)src.start(t,(e.step*.037+hz*.00001)%(1-(finish-t)))
  else src.start(t)
  src.stop(finish)
 }
 switch(e.voice){
  case 'tumba':
  case 'quinto':{
   const f=e.voice==='tumba'?147:220
   const slap=e.articulation==='slap'
   const decay={open:.43,muted:.135,slap:.119,touch:.073}[e.articulation]
   layer(f,slap?.38:.78,.003,decay)
   layer(f*1.58,slap?.53:.32,.002,decay*.73)
   layer(f*2.24,slap?.42:.16,.002,decay*.48)
   layer(slap?3400:1550,slap?.74:.24,.001,slap?.019:.011,'bandpass',.75)
   break
  }
  case 'snare':
   layer(187,.48,.003,.13)
   layer(326,.19,.002,.082)
   layer(2450,1.15,.005,.2,'bandpass',.65);break
  case 'tom':layer(e.hz??(e.step===8?163:120),.85,.004,.2);break
  case 'rim':layer(890,.64,.002,.068);layer(1520,.33,.002,.05);break
  case 'hat':layer(6700,.93,.003,.19,'highpass',.64);layer(8240,.095,.001,.046);break
  case 'ride':
   for(const f of [613,997,1682,2527,4050])layer(f,.16,.004,.62)
   layer(4800,.75,.003,.33,'bandpass');break
  case 'shaker':layer(5700,1,.025,.14,'bandpass',.86);break
 }
}

// A sine fundamental with a short, slightly inharmonic tine and slow tremolo.
// Precompute dry note samples so no oscillator work runs on the UI clock.
export function tineSamples(out,rate,pitch,brightness,gear){
 const w=2*Math.PI*440*2**((pitch-69)/12)/rate
 const b=brightness/100
 for(let i=0;i<out.length;i++){
  const t=i/rate,x=i*w
  if(gear==='spark'){
   // Damped, plucked keyboard with a short octave-rich transient.
   out[i]=(.82*Math.sin(x)+(.2+.26*b)*Math.sin(2*x)+.27*Math.sin(4*x)*Math.exp(-8*t)+.15*Math.sin(7*x))*(1-Math.exp(-950*t))*Math.exp(-4.1*t)
   continue
  }
  if(gear==='classic'){
   // Paired strings with a slow felt hammer attack.
   out[i]=(.52*Math.sin(x)+.44*Math.sin(x*1.0018)+(.13+.18*b)*Math.sin(2.002*x)*Math.exp(-2*t)+.09*Math.sin(3.006*x))*(1-Math.exp(-100*t))*Math.exp(-.88*t)
   continue
  }
  const body=Math.sin(x+(.24+b*.76)*Math.exp(-t*3)*Math.sin(2*x))
  const tine=(.08+.4*b)*Math.sin(3.007*x)*Math.exp(-t*5)
  const hammer=.1*Math.sin(6.79*x)*Math.exp(-t*43)
  const envelope=(1-Math.exp(-t*360))*Math.exp(-t*.58)
  out[i]=(body+tine+hammer)*envelope*(.92+.08*Math.sin(2*Math.PI*4.6*t))
 }
}
function electricPiano(ctx,out,active){
 const cache=new Map()
 const room=ctx.createConvolver()
 const impulse=ctx.createBuffer(2,Math.floor(ctx.sampleRate*1.9),ctx.sampleRate)
 let seed=72
 for(let ch=0;ch<2;ch++){
  const a=impulse.getChannelData(ch)
  for(let i=Math.floor(ctx.sampleRate*.018);i<a.length;i++){
   seed=(Math.imul(seed,1664525)+1013904223)>>>0
   a[i]=(seed/2147483648-1)*Math.exp(-6*i/a.length)
  }
 }
 room.buffer=impulse
 room.connect(out)
 return (e,t,dt)=>{
  const key=e.pitch+'-'+e.brightness+'-'+e.gear
  if(!cache.has(key)){
   const buffer=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*5.1),ctx.sampleRate)
   tineSamples(buffer.getChannelData(0),ctx.sampleRate,e.pitch,e.brightness,e.gear)
   if(cache.size>=32)cache.delete(cache.keys().next().value)
   cache.set(key,buffer)
  }
  const src=ctx.createBufferSource(),amp=ctx.createGain(),send=ctx.createGain()
  src.buffer=cache.get(key)
  src.connect(amp)
  amp.connect(out)
  amp.connect(send).connect(room)
  send.gain.value=e.reverb/100*({spark:.32,classic:1.12}[e.gear]??.85)
  const end=t+dt*e.durationSteps
  amp.gain.setValueAtTime(e.velocity,t)
  amp.gain.setValueAtTime(e.velocity,end-Math.min(.17,(end-t)*.45))
  amp.gain.linearRampToValueAtTime(0,end)
  active.add(src)
  src.onended=()=>{active.delete(src);src.disconnect();amp.disconnect();send.disconnect()}
  src.start(t)
  src.stop(end)
 }
}

// Fractional delay string. Excite with a displaced string plus a short pick scrape.
// A moving read position provides a small slide and delayed finger vibrato.
export function stringSamples(e,dt,rate){
 const hz=440*2**((e.pitch-69)/12),period=rate/hz
 const size=Math.ceil(period*1.5)+8
 const loop=new Float32Array(size)
 const duration=dt*e.durationSteps,frames=Math.floor(rate*duration)
 const echo=Math.round(3*dt*rate),wet=e.echo*.0035
 const out=new Float32Array(frames+(wet?2*echo:0))
 const pick=.39-.003*e.pick,damping=.42-.0036*e.tone
 const attack=Math.min(duration*.52,.002+.85*(e.swell/100)**2)
 let seed=e.pitch*97,prev=0,body=0
 // Center the triangular displacement around zero to avoid a DC component.
 for(let n=0;n<size;n++){
  const phase=1-((size-n)%period)/period
  seed=(Math.imul(seed,1664525)+1013904223)>>>0
  loop[n]=1.6*((phase<pick?phase/pick:(1-phase)/(1-pick))-.5)+(seed/2147483648-1)*e.pick*.003
 }
 const loss=Math.exp(-1.16/hz)
 for(let n=0;n<frames;n++){
  const t=n/rate
  const cents=-e.slide*1.7*Math.exp(-t/.033)+e.vibrato*.24*Math.sin(32*t)*Math.min(1,t*3)
  const delay=period*2**(-cents/1200)-damping/(1-damping)
  const pos=(n%size+size-delay)%size,i=Math.floor(pos)
  const y=loop[i]+(pos-i)*(loop[(i+1)%size]-loop[i])
  prev=(1-damping)*y+damping*prev
  loop[n%size]=prev*loss
  body+=.26*(prev-body)
  const env=Math.min(1,t/attack,(duration-t)/Math.min(.095,duration*.35))
  const sample=Math.tanh(1.5*(prev-.48*body))*env*e.velocity
  out[n]+=sample
  if(wet){out[n+echo]+=sample*wet;out[n+2*echo]+=sample*wet*wet}
 }
 return out
}
function guitarVoice(ctx,out,active,e,t,dt){
 const voicing={velvet:[.48,.56,0,0],spark:[.44,.42,55,48],classic:[.65,.68,15,0]}[e.gear]
 if(voicing){
  const [tone,pick,bright,bite]=voicing
  e={...e,tone:e.tone*tone+bright,pick:e.pick*pick+bite,
   swell:e.gear==='classic'?55+e.swell*.45:e.swell,
   echo:e.gear==='classic'?45+e.echo*.55:e.echo}
 }
 const samples=stringSamples(e,dt,ctx.sampleRate)
 const buffer=ctx.createBuffer(1,samples.length,ctx.sampleRate)
 buffer.getChannelData(0).set(samples)
 const src=ctx.createBufferSource()
 src.buffer=buffer
 src.connect(out)
 active.add(src)
 src.onended=()=>{active.delete(src);src.disconnect()}
 src.start(t)
}

// Independent attack and release envelopes allow notes to overlap bar lines.
// Two detuned partials and diffuse reflections create width without tempo echoes.
export function cloud(e,dt,rate){
 const seconds=e.durationSteps*dt
 const count=Math.ceil(rate*seconds)
 const channels=[0,1].map(()=>new Float32Array(count+Math.ceil(rate*.43)))
 const w=2*Math.PI*440*2**((e.pitch-69)/12)/rate
 const bell=e.part==='congas',bass=e.part==='bass',string=e.part==='guitar'
 const attack=Math.min(seconds*.38,bell?.022:bass?.46:string?.75:1.05)
 const ratio=bell?2.62:string?3.004:bass?2:2.008
 for(let i=0;i<count;i++){
  const t=i/rate,x=w*i
  const env=Math.sin(Math.PI*.5*Math.min(1,t/attack))**2*
   Math.cos(Math.PI*.5*Math.max(0,(t-attack)/(seconds-attack)))**2
  const y=e.velocity*env*(.72*Math.sin(x)+.24*Math.sin(x*(bass?1.001:1.003))+
    e.tone*.44*Math.sin(x*ratio)*Math.exp(-t*(bell?3:.85)))
  channels[0][i]=y
  channels[1][i]=y
 }
 if(!bass)for(let side=0;side<2;side++){
  const a=channels[side]
  for(const [n,delay] of [.047,.083,.157,.239,.371].entries()){
   const lag=Math.floor(rate*(delay+side*.006))
   for(let i=a.length-1;i>=lag;i--)a[i]+=a[i-lag]*e.room*(n%2?-.33:.34)
  }
 }
 return channels
}
function ambientVoice(ctx,bus,active,e,t,dt){
 const channels=cloud(e,dt,ctx.sampleRate)
 const src=ctx.createBufferSource()
 src.buffer=ctx.createBuffer(2,channels[0].length,ctx.sampleRate)
 channels.forEach((a,i)=>src.buffer.getChannelData(i).set(a))
 src.connect(bus[e.part])
 active.add(src)
 src.onended=()=>{active.delete(src);src.disconnect()}
 src.start(t)
}

