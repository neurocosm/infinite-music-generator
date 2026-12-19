export function instrument(ctx,bus,active){
 const noise=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate)
 const samples=noise.getChannelData(0)
 let seed=1986
 for(let i=0;i<samples.length;i++){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0
  samples[i]=seed/2147483648-1
 }
 const wave=ctx.createPeriodicWave(new Float32Array(5),new Float32Array([0,1,.48,.16,.06]))
 return (e,t,dt)=>{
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
    src.frequency.setValueAtTime(145,t)
    src.frequency.exponentialRampToValueAtTime(49,t+.063)
    attack=.003
    peak*=.78
   }else{
    src.setPeriodicWave(wave)
    src.frequency.value=440*2**((e.pitch-69)/12)
    peak*=.74
   }
  }
  const gain=amp.gain
  gain.setValueAtTime(0,t)
  gain.linearRampToValueAtTime(peak,t+attack)
  if(e.part==='bass')gain.exponentialRampToValueAtTime(peak*.42,end-.075)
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
  const amp=ctx.createGain(), finish=Math.min(end,t+decay)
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
  case 'tom':layer(e.step===8?163:120,.85,.004,.2);break
  case 'rim':layer(890,.64,.002,.068);layer(1520,.33,.002,.05);break
  case 'hat':layer(6700,.93,.003,.19,'highpass',.64);layer(8240,.095,.001,.046);break
  case 'ride':
   for(const f of [613,997,1682,2527,4050])layer(f,.16,.004,.62)
   layer(4800,.75,.003,.33,'bandpass');break
  case 'shaker':layer(5700,1,.025,.14,'bandpass',.86);break
 }
}
