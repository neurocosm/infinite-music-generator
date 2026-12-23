import {percussionMix,percussionParts} from './rotation.js'

// Level weights follow the eleven mixer tracks. Guest instruments can only
// enter where the composition permits them.
const coverTracks=['drums','congas','bass','keys','guitar','handpan','flute','udu','frame','bowl','pad']
export const bands={
 velvet:{title:'Velvet',feel:'Warm Rhodes · patient replies',levels:[.76,.55,.94,1,.75,.92,.79,.42,.2,.57,.46],
  swing:9,brightness:-11,length:4,swell:9,space:10,density:-5,accent:[0,8]},
 spark:{title:'Spark',feel:'Crisp attacks · offbeat accents',levels:[.95,1,.95,.74,1,.86,.92,.28,.56,.39,.22],
  swing:-7,brightness:17,length:-19,swell:-16,space:-8,density:13,accent:[2,6,10,14]},
 classic:{title:'Silk',feel:'Smooth phrasing · balanced ensemble',levels:[.83,.68,.9,.92,.88,.88,.98,.62,.25,.69,.52],
  swing:3,brightness:3,length:0,swell:5,space:5,density:0,accent:[0,10]},
 drift:{title:'Drift',feel:'Soft pulse · handpan and sustained textures',levels:[.24,0,.59,.72,.61,1,.91,.33,0,.93,.87],
  swing:0,brightness:-18,length:12,swell:30,space:24,density:-16,accent:[0]},
 pocketTheory:{title:'Pocket Theory',feel:'Forward bass · tight syncopation',levels:[1,.86,1,.61,.74,.83,.58,.82,.62,.18,0],
  swing:16,brightness:8,length:-23,swell:-10,space:-12,density:9,accent:[0,6,10]},
 afterHours:{title:'After Hours',feel:'Late-night swing · dark keys',levels:[.64,.32,1,1,.52,.74,.7,.59,.34,.55,.27],
  swing:32,brightness:-22,length:-10,swell:0,space:14,density:-9,accent:[4,12]},
 horizon:{title:'Horizon',feel:'Guitar swells · broad, ringing chords',levels:[.72,.16,.86,.68,1,.58,.84,.14,.65,.87,1],
  swing:-10,brightness:5,length:10,swell:48,space:29,density:-8,accent:[0,8,12]}
}
export function coverSettings(base,profile,held=new Set(),pinned=new Set()){
 const style=bands[profile]
 if(!style)return base
 const copy=structuredClone(base)
 for(const [p,fields] of Object.entries(copy)){
  if(pinned.has(p))continue
  const changes={Swing:style.swing,Brightness:style.brightness,Length:style.length,
   Swell:style.swell,Space:style.space,Reverb:style.space,Echo:style.space,
   Sustain:style.length*.7,Decay:style.length*.6,Tone:style.brightness*.65,
   Density:style.density,Movement:profile==='pocketTheory'?32:0}
  for(const [key,delta] of Object.entries(changes)){
   if(!(key in fields)||held.has(p+'.'+key)||(key==='Density'&&!fields[key]))continue
   fields[key]=Math.min(100,Math.max(0,Math.round(fields[key]+delta)))
  }
 }
 return copy
}
export function coverMix(scene,previous,song,profile,index){
 const style=bands[profile],home=percussionMix(song)
 if(!style&&!previous?.cover)return scene
 const start={},end={}
 for(const [part,normal] of Object.entries(home)){
  const target=scene?.end[part]??normal
  const rotating=scene?.rotating&&percussionParts.includes(part)
  const weight=style?.levels[coverTracks.indexOf(part)]
  end[part]=!style||rotating?target:normal?target*weight:weight*(scene?(.25+.75*target):.65)
  start[part]=previous?.end?.[part]??(index===0?end[part]:normal)
 }
 return {...scene,index,song,start,end,name:scene?.name??'Your mix',cover:style?profile:null}
}
// Preserve the chart's onsets and kick/bass relationship.
export function coverAccent(profile,e,depth){
 const style=bands[profile]
 if(!style||depth||e.part==='bass'||e.voice==='kick'||e.voice==='ambient')return 1
 return style.accent.includes(e.step)?1:.84
}
