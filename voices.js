// All six instruments use the same event interface and local synthesis.
export const library={
 handpan:{title:'Handpan',level:74,hint:'Steel · ringing',initial:{Density:55,Tone:48,Decay:72,Space:36}},
 flute:{title:'Pan flute',level:68,hint:'Air · vibrato',initial:{Density:40,Tone:55,Decay:64,Space:48}},
 udu:{title:'Udu',level:78,hint:'Clay · hollow',initial:{Density:58,Tone:54,Decay:48,Space:18}},
 frame:{title:'Frame drum',level:72,hint:'Skin · low',initial:{Density:52,Tone:44,Decay:45,Space:15}},
 bowl:{title:'Bowl',level:62,hint:'Bronze · beating',initial:{Density:35,Tone:45,Decay:90,Space:56}},
 pad:{title:'Pad',level:65,hint:'Slow · stereo',initial:{Density:56,Tone:42,Decay:82,Space:62}}
}
const patterns={
 handpan:[[2,0],[9,2],[13,1],[6,3]],flute:[[5,3],[11,2],[2,1]],
 udu:[[3,0],[10,1],[7,0],[14,1]],frame:[[0,0],[8,1],[6,0],[13,1]],
 bowl:[[1,0],[11,2]],pad:[[0,0],[1,2],[3,3]]
}
export function orchestrate(bar,index,controls,settings,chord){
 const depth=controls.depth/100
 const notes=[...chord].sort((a,b)=>a-b)
 for(const [id,pattern] of Object.entries(patterns)){
  const p=settings[id]
  const density=p.Density*(.5+controls.Energy/100)
  const drum=id==='frame'||id==='udu'
  if(!density||drum&&depth===1)continue
  if(id==='bowl'&&index%(density<50?4:2))continue
  if(id==='flute'&&(bar.excursion&&controls.Interaction>=45||index%4===3&&density<70))continue
  for(const [j,[k,degree]] of pattern.entries()){
   const r=(Math.sin(71*index+31*j+id.charCodeAt(0))*9999)%1
   if(j&&density<(id==='pad'?22:35)*j)continue
   if(depth>.5&&j&&Math.abs(r)<depth*.65)continue
   const at=k*(1-depth)+(1+Math.abs(r)*12)*depth
   const step=Math.floor(at)
   const limit=bar.ending==='Phrase break'&&depth===0?12:16
   if(step>=limit||limit-at<.3)continue
   const pitch=drum?(id==='frame'?38:43)+degree*7:notes[(degree+(id==='pad'?0:index%3))%4]+(id==='flute'?12:0)
   const length={pad:18,bowl:20,udu:2,frame:2.6,handpan:6,flute:5}[id]
   bar.events.push({part:id,voice:'library',step,offset:at-step,pitch,
    durationSteps:Math.min(limit-at,length*(.35+p.Decay*.009)),
    velocity:(drum?.43:id==='pad'?.19:.32)*(drum?1-depth:1)*(j?.78:1),
    tone:p.Tone/100,space:Math.min(1,p.Space/100+depth*.2)})
  }
 }
 bar.events.sort((a,b)=>a.step-b.step)
 return bar
}

// Modal strikes, breath excitation, and slowly detuned oscillator pairs.
export function renderVoice(e,dt,rate){
 const id=e.color??e.part,f=440*2**((e.pitch-69)/12),w=2*Math.PI*f/rate
 const duration=e.durationSteps*dt,n=Math.ceil(duration*rate)
 const out=new Float32Array(n+Math.ceil(.55*rate))
 const b=e.tone
 let seed=729,air=0,phase=0
 for(let i=0;i<n;i++){
  const t=i/rate,x=w*i,u=t/duration
  seed=(Math.imul(seed,1664525)+1013904223)>>>0
  const noise=seed/2147483648-1
  air+=.16*(noise-air)
  const tap=air*Math.exp(-110*t)
  let y
  switch(id){
   case 'organ':
    y=(Math.sin(x)+.39*Math.sin(2*x)+b*.45*Math.sin(3*x)+.18*Math.sin(4*x))*(.8+.09*Math.sin(32*t))*Math.min(1,t/.048,(duration-t)/.09)
    break
   case 'piano':
    y=(Math.sin(x)+.32*Math.sin(x*1.002)+b*Math.exp(-6*t)*(.8*Math.sin(x*2.002)+.48*Math.sin(x*3.008))+tap*.7)*Math.exp(-2.8*t)
    break
   case 'handpan':
    y=Math.sin(x)+b*Math.exp(-3*t)*Math.sin(2.003*x)+.31*Math.sin(2.998*x)+tap
    break
   case 'flute':
    phase+=w*(1-.017*Math.exp(-22*t)+.0038*Math.sin(31*t)*Math.min(1,t*3))
    y=(Math.sin(phase)+b*.23*Math.sin(2*phase)+air*(.12+.35*Math.exp(-18*t)))*Math.sin(Math.PI*u)**.65
    break
   case 'udu':
    y=Math.sin(x+3.3*(1-Math.exp(-35*t)))+.35*b*Math.sin(4.8*x)*Math.exp(-30*t)+tap*2
    break
   case 'frame':
    y=Math.sin(x+1.7*(1-Math.exp(-42*t)))+b*Math.sin(1.59*x)*Math.exp(-8*t)+tap*3
    break
   case 'bowl':
    y=(.57*Math.sin(x)+.49*Math.sin(1.004*x)+b*.42*Math.sin(2.71*x))*(1-Math.exp(-35*t))
    break
   case 'pad':
    y=(.55*Math.sin(.997*x)+.52*Math.sin(1.003*x)+b*.31*Math.sin(2*x))*Math.sin(Math.PI*u)**1.4
    break
  }
  const decay={organ:0,piano:1,handpan:4,flute:0,udu:7,frame:6,bowl:2,pad:0}[id]
  out[i]=Math.tanh(y)*Math.exp(-decay*u)*Math.min(1,t/.003,(duration-t)/.045)*e.velocity
 }
 const right=out.slice()
 for(const a of [out,right]){
  for(const delay of [.053,.119,.207,.391]){
   const lag=Math.round(rate*(delay+(a===right?.013:0)))
   for(let i=n-1;i>=0;i--)a[i+lag]+=a[i]*e.space*.25
  }
 }
 return [out,right]
}
export function playVoice(ctx,out,active,e,t,dt){
 const channels=renderVoice(e,dt,ctx.sampleRate)
 const src=ctx.createBufferSource()
 src.buffer=ctx.createBuffer(2,channels[0].length,ctx.sampleRate)
 channels.forEach((a,i)=>src.buffer.getChannelData(i).set(a))
 src.connect(out)
 active.add(src)
 src.onended=()=>{active.delete(src);src.disconnect()}
 src.start(t)
}
