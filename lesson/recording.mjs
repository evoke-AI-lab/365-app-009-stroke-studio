// Only for a recording we have just made. A container's duration can follow
// the longer audio track even when the camera stopped sending frames earlier.
// Read fragmented MP4 timing tables without touching the encoded samples.
// Non-fragmented, incomplete or unsupported layouts need manual replay.
function scan(bytes){
 try{
  const d=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength)
  const u=p=>d.getUint32(p),long=p=>Number(d.getBigUint64(p))
  const tag=p=>String.fromCharCode(...bytes.subarray(p,p+4))
  let budget=50000,invalid=0
  function boxes(root,name){
   const found=[]
   for(let p=root.start;p<root.end;){
    if(--budget<0||p+8>root.end)throw Error()
    const wide=u(p)===1,start=p+(wide?16:8),end=p+(wide?long(p+8):u(p)||root.end-p)
    if(end<start||end>root.end)throw Error()
    if(tag(p+4)===name)found.push({start,end})
    p=end
   }
   return found
  }
  const one=(box,name)=>boxes(box,name)[0]
  function at(box,offset,size=4){
   if(box.start+offset+size>box.end)throw Error()
   return box.start+offset
  }
  const word=(box,offset)=>u(at(box,offset))
  const version=box=>bytes[at(box,0)]
  const file={start:0,end:bytes.length},movie=one(file,'moov'),tracks=new Map()
  for(const track of boxes(movie,'trak')){
   const tk=one(track,'tkhd'),media=one(track,'mdia'),md=one(media,'mdhd')
   const id=word(tk,version(tk)?20:12),rate=word(md,version(md)?20:12)
   const type=tag(at(one(media,'hdlr'),8))
   if(!rate||!id||tracks.has(id))return null
   tracks.set(id,{rate,type,step:0,end:0,last:null,gap:0,first:null,ordered:true,field:null})
  }
  const defaults=one(movie,'mvex')
  if(defaults)for(const item of boxes(defaults,'trex'))tracks.get(word(item,4)).step=word(item,12)
  for(const fragment of boxes(file,'moof'))for(const part of boxes(fragment,'traf')){
   const header=one(part,'tfhd'),flags=word(header,0),track=tracks.get(word(header,4))
   const step=flags&8?word(header,8+(flags&1?8:0)+(flags&2?4:0)):track.step
   const clock=one(part,'tfdt')
   let time=version(clock)?long(at(clock,4,8)):word(clock,4)
   for(const run of boxes(part,'trun')){
    const f=word(run,0),n=word(run,4)
    let p=8+(f&1?4:0)+(f&4?4:0)
    for(let i=0;i<n;i++){
     const dur=f&256?word(run,p):step
     if(--budget<0||!dur||!Number.isSafeInteger(time))return null
     // Remember a single explicit duration only if it belongs to the final
     // sample of a known WebKit run. Never edit a shared tfhd/trex default.
     track.field=null
     if(dur===0xffffffff){
      invalid++
      if((f===0x301||f===0x701)&&i===n-1&&run.start+p+(f&1024?12:8)===run.end)
       track.field=at(run,p)
     }
     p+=(f&256?4:0)+(f&512?4:0)+(f&1024?4:0)
     const pts=time+(f&2048?(version(run)?d.getInt32(at(run,p)):word(run,p)):0)
     p+=f&2048?4:0
     if(p>run.end-run.start)return null
     if(track.first===null)track.first=pts
     else if(pts<=track.last)track.ordered=false
     // A stalled encoder can stretch the final sample to the audio end.
     // There is no following timestamp to expose that hold.
     track.gap=Math.max(track.gap,dur,track.last===null?0:pts-track.last)
     track.last=pts
     track.end=Math.max(track.end,pts+dur)
     time+=dur
    }
   }
  }
  const set=[...tracks.values()],v=set.find(x=>x.type==='vide'),a=set.find(x=>x.type==='soun')
  if(set.length!==2||!v?.end||!a?.end)return null
  const sec=(ticks,t)=>+(ticks/t.rate).toFixed(4)
  const summary={video:sec(v.end,v),audio:sec(a.end,a),gap:sec(v.gap,v)}
  return {tracks:summary,v,a,invalid}
 }catch{return null}
}
export function inspectMovie(bytes){
 return scan(bytes)?.tracks??null
}
// Only called with the private buffer of our own just-finished MP4. WebKit can
// write -1 as an unsigned duration on the last video sample (over 82 days at
// 600 Hz). Recover the remaining fraction of a frame from the audio clock only
// when both clocks and all preceding frames agree. Never guess at missing data.
export function finishRecording(bytes,duration,skipped){
 const result=scan(bytes)
 if(!result)return {tracks:null}
 const {tracks,v,a,invalid}=result
 if(!invalid)return {tracks}
 const rejected={tracks,unusable:true}
 if(invalid!==1||v.field===null||skipped||v.rate!==600||a.rate!==48000||
    !Number.isFinite(duration)||duration<8||duration>48)return rejected
 if([v,a].some(t=>!t.ordered||t.first<0||t.first/t.rate>.2))return rejected
 if(Math.abs(v.last/v.rate-duration)>.2||Math.abs(a.end/a.rate-duration)>.2)return rejected
 const ticks=Math.round(a.end*v.rate/a.rate)-v.last
 if(ticks<1||ticks>v.rate/10)return rejected
 const data=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength)
 data.setUint32(v.field,ticks)
 const verified=scan(bytes)
 if(!verified||verified.invalid||verified.v.end!==v.last+ticks||verified.a.end!==a.end||
    recordingIssue(verified.tracks,false,duration)){
  data.setUint32(v.field,0xffffffff)
  return rejected
 }
 return {tracks:verified.tracks,field:v.field}
}
export function recordingIssue(info,skipped,duration){
 if(info&&(Math.abs(info.video-info.audio)>.18||info.video<duration-.2||info.audio<duration-.2))return 'end'
 if(skipped||info?.gap>.2)return 'gap'
 return info?'':'unchecked'
}
