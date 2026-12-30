// Absolute film time is the only clock. Shot boundaries never enter this plan.
// Allow a six-second phrase after the in-point, even on the shortest record.
export const maxIn=duration=>Math.max(0,Math.floor((duration-6)*10)/10)
export function soundtrack(duration,offset,film){
 if(!(duration>0&&film>0&&Number.isFinite(duration)&&Number.isFinite(film)))return []
 const inPoint=Math.min(maxIn(duration),Math.max(0,offset))
 const span=duration-inPoint,overlap=Math.min(.9,span/5)
 const parts=[]
 let start=0
 while(start<film){
  const end=start+span
  parts.push({inPoint,start,end,attack:parts.length?overlap:0,release:end<film?overlap:0})
  if(end>=film)break
  start=end-overlap
 }
 return parts
}
// A complementary linear crossfade keeps the sum bounded, even on a loud loop.
export function weight(part,t){
 if(t<part.start||t>=part.end)return 0
 if(part.attack&&t<part.start+part.attack)return (t-part.start)/part.attack
 if(part.release&&t>part.end-part.release)return (part.end-t)/part.release
 return 1
}
export function sliceScore(parts,from,to){
 return parts.flatMap(p=>{
  const left=Math.max(p.start,from),right=Math.min(p.end,to)
  if(right<=left)return []
  const points=[left,...[p.start+p.attack,p.end-p.release].filter(t=>left<t&&t<right),right]
  return [{left,right,offset:p.inPoint+left-p.start,
    levels:points.map(t=>[t,t===p.end&&!p.release?1:weight(p,t)])}]
 })
}
// Use the same envelope when seeking into a fade, hearing a marker, rendering
// offline PCM or recording a live movie. Only the ends of the film fade out.
export function schedule(ctx,buffer,cue,length,dest,begin,from,to,keep){
 if(!buffer||!cue.gain||to<=from)return
 const level=ctx.createGain()
 level.connect(dest)
 const finish=Math.min(.72,length/4)
 const envelope=t=>Math.max(0,Math.min(1,t/.012,(length-t)/finish))*cue.gain/100
 level.gain.setValueAtTime(envelope(from),begin)
 for(const t of [.012,length-finish])if(t>from&&t<to)level.gain.linearRampToValueAtTime(envelope(t),begin+t-from)
 level.gain.linearRampToValueAtTime(envelope(to),begin+to-from)
 const plan=soundtrack(buffer.duration,cue.offset,length)
 for(const {left,right,offset,levels} of sliceScore(plan,from,to)){
  const src=ctx.createBufferSource(),blend=ctx.createGain()
  src.buffer=buffer;src.connect(blend);blend.connect(level)
  blend.gain.setValueAtTime(levels[0][1],begin+left-from)
  for(const [t,g] of levels.slice(1))blend.gain.linearRampToValueAtTime(g,begin+t-from)
  src.start(begin+left-from,offset,right-left)
  keep(src)
 }
}
