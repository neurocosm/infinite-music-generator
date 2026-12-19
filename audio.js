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
