import {schedule} from './score.mjs'
import {finishRecording} from './recording.mjs'
import {total,start,at,cell,wavePCM,key,info} from './profile.mjs'
export {key,info} from './profile.mjs'
import s0 from './resources/scene0.webp'
import s1 from './resources/scene1.webp'
import s2 from './resources/scene2.webp'
import s3 from './resources/scene3.webp'
import s4 from './resources/scene4.webp'
import s5 from './resources/scene5.webp'
import s6 from './resources/scene6.webp'
import s7 from './resources/scene7.webp'
const sources=[s0,s1,s2,s3,s4,s5,s6,s7]
export const url=f=>f.custom||sources[f.image]
export const cap=(id,len)=>Math.max(0,Math.floor((info(id).duration-len-.04)*10)/10)
const cache=new Map()
function image(f){
 const src=url(f)
 if(!cache.has(src)){
  if(cache.size>=9)cache.delete(cache.keys().next().value)
  const im=new Image();im.src=src;cache.set(src,im)
 }
 return cache.get(src)
}
const pendingPaint=new WeakMap()
const reducedMotion=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)')
export function paint(canvas,s,time,frameReady=false){
 if(!canvas?.isConnected)return
 const [k,elapsed]=at(s,time),f=s.frames[k],im=image(f)
 const blend=k>0&&f.transition===2&&elapsed<.5,prior=blend?image(s.frames[k-1]):null
 pendingPaint.delete(canvas)
 if(!im.naturalWidth||!im.complete||prior&&(!prior.naturalWidth||!prior.complete)){
  if(frameReady){
   const token={}
   pendingPaint.set(canvas,token)
   Promise.all([im.decode(),prior?.decode()]).then(()=>{
    if(pendingPaint.get(canvas)===token)paint(canvas,s,time)
   }).catch(()=>{})
  }
  return
 }
 const x=canvas.getContext('2d',{alpha:false})
 x.save();x.scale(canvas.width/1280,canvas.height/720)
 const moving=!!s.mix&&!reducedMotion?.matches
 if(blend)draw(x,prior,s.frames[k-1],s.frames[k-1].seconds,time-elapsed,moving)
 const amount=Math.min(1,elapsed/.5)
 if(f.transition===1&&amount<1){x.fillStyle='#080b14';x.fillRect(0,0,1280,720)}
 if((blend||f.transition===1)&&amount<1)x.globalAlpha=amount
 draw(x,im,f,elapsed,time,moving)
 x.restore()
}
function draw(x,im,f,elapsed,time,moving){
 if(f.lens)return f.lens(x,im,elapsed,time,moving)
 const [column,row,columns,rows]=cell(f,elapsed)
 const iw=im.naturalWidth/columns,ih=im.naturalHeight/rows
 // One gentle, aspect-preserving camera move per illustration. A dissolve
 // holds the outgoing shot at its exact final crop. Imports are never cropped again.
 const phase=moving&&!f.custom?(1-Math.cos(Math.PI*elapsed/f.seconds))/2:0
 const zoom=moving&&!f.custom?1+.048*(f.image===3?1-phase:phase):1
 const ratio=Math.max(1280/iw,720/ih)*zoom,dw=iw*ratio,dh=ih*ratio
 const anchor=f.image===0?.42:f.image===1?.65:.5
 x.drawImage(im,column*iw,row*ih,iw,ih,(1280-dw)*anchor,(720-dh)*.5,dw,dh)
 x.save()
 const light=f.light??0
 if(light>1){
  const wash=x.createLinearGradient(0,0,0,720)
  const tones=[['#132b4a52','#08183360'],['#ff9f4285','#86180745'],['#172873a1','#190a3c55']][light-2]
  wash.addColorStop(0,tones[0]);wash.addColorStop(1,tones[1]);x.fillStyle=wash;x.fillRect(0,0,1280,720)
 }
 if(light===2||!light&&!f.custom&&f.image===1){
  x.strokeStyle='rgba(228,239,255,.45)';x.lineWidth=1.5;x.beginPath()
  for(let i=0;i<170;i++){
   const d=(i%6)/5,py=((i*371+elapsed*(640+d*240))%780)-20,px=(i*137)%1400-py*.17
   x.moveTo(px,py);x.lineTo(px-3,py+13*d+5)
  }
  x.stroke()
 }
 if(light===3||!light&&!f.custom&&[4,0,7].includes(f.image)){
  x.globalCompositeOperation='screen'
  for(let i=0;i<45;i++){
   x.fillStyle='rgba(255,231,154,'+(.2+.14*Math.sin(i+time*4))+')'
   x.beginPath();x.arc((i*139+time*(5+i%6))%1280,(i*283+170-time*15)%720,1+i%5,0,7);x.fill()
  }
 }
 x.restore()
 if(f.caption.trim()){
  x.save()
  const shadow=x.createLinearGradient(0,498,0,720)
  shadow.addColorStop(0,'transparent');shadow.addColorStop(1,'#071019e6')
  x.fillStyle=shadow;x.fillRect(0,498,1280,222)
  x.font='600 48px system-ui';x.textAlign='center';x.fillStyle='white';x.shadowColor='#000c';x.shadowBlur=8
  x.fillText(f.caption,640,659,1160)
  x.restore()
 }
}
const recordingType=()=>['video/mp4;codecs=avc1.42E01F,mp4a.40.2','video/mp4','video/webm;codecs=vp8,opus','video/webm'].find(m=>globalThis.MediaRecorder?.isTypeSupported?.(m))
export function recorderSupported(){
 return !!(globalThis.AudioContext?.prototype.createMediaStreamDestination&&HTMLCanvasElement.prototype.captureStream&&recordingType())
}
export function player(c,progress){
 let ac,active=[],frame=0,job=0,recorder=null,live=false,sampleNotice=null,mixBus=null,switcher=null
 const clips=new Map(),{t,download,say}=c
 function refresh(){progress(null,false)}
 function stop(){
  ++job;cancelAnimationFrame(frame)
  if(recorder&&recorder.state!=='inactive')recorder.stop()
  recorder=null
  for(const n of active){try{n.stop()}catch{}n.disconnect()}
  active=[];live=false;switcher=null
  mixBus?.disconnect();mixBus=null
  sampleNotice?.('stop',0);sampleNotice=null;refresh()
 }
 async function bytes(n){
  const id=key(n)+'.mp3'
  if(location.protocol==='file:'){
   for(let attempt=0;attempt<80&&!globalThis.DD365Film;attempt++)await new Promise(ok=>setTimeout(ok,50))
   if(!globalThis.DD365Film?.[id])throw Error('Audio unavailable')
   const data=atob(globalThis.DD365Film[id]),out=new Uint8Array(data.length)
   for(let k=0;k<out.length;k++)out[k]=data.charCodeAt(k)
   return out.buffer
  }
  const r=await fetch(c.asset(id))
  if(!r.ok)throw Error('Audio unavailable')
  return r.arrayBuffer()
 }
 async function decode(n){
  if(clips.has(n))return clips.get(n)
  if(clips.size>=6)clips.delete(clips.keys().next().value)
  const pending=bytes(n).then(data=>ac.decodeAudioData(data))
  clips.set(n,pending)
  try{return await pending}
  catch(error){if(clips.get(n)===pending)clips.delete(n);throw error}
 }
 function plan(ctx,s,version,tracks,dest,begin,from,to){
  if(s.mix){
   schedule(ctx,tracks[version],s.mix[version],total(s),dest,begin,from,to,src=>{if(ctx===ac)active.push(src)})
   return
  }
  s.frames.forEach((f,i)=>{
   const cue=f.cues[version],t0=start(s,i),end=t0+f.seconds
   if(from>=end||to<=t0||cue.gain===0)return
   const head=Math.max(t0,from),len=Math.min(end,to)-head
   if(len<.01)return
   const buf=tracks[i],source=ctx.createBufferSource(),volume=ctx.createGain()
   const time=begin+head-from,level=cue.gain*.009,fade=Math.min(len/3,.03)
   source.buffer=buf;source.connect(volume);volume.connect(dest)
   volume.gain.setValueAtTime(0,time)
   volume.gain.linearRampToValueAtTime(level,time+fade)
   volume.gain.setValueAtTime(level,time+len-fade)
   volume.gain.linearRampToValueAtTime(0,time+len)
   source.start(time,Math.min(Math.max(0,buf.duration-f.seconds-.02),cue.offset)+(head-t0),len)
   if(ctx===ac)active.push(source)
  })
 }
 // Audition a mystery excerpt without moving the film playhead or changing a cue.
 async function sample(n,offset,notice){
  stop()
  const token=job
  sampleNotice=notice
  notice('loading',0)
  try{
   ac??=new AudioContext()
   await ac.resume()
   if(token!==job)return
   const buf=await decode(n)
   if(token!==job)return
   const duration=Math.min(6,buf.duration-offset),begin=ac.currentTime+.035
   const src=ac.createBufferSource(),gain=ac.createGain()
   src.buffer=buf;src.connect(gain);gain.connect(ac.destination)
   gain.gain.setValueAtTime(0,begin)
   gain.gain.linearRampToValueAtTime(.7,begin+.06)
   gain.gain.setValueAtTime(.7,begin+duration-.11)
   gain.gain.linearRampToValueAtTime(0,begin+duration)
   src.start(begin,offset,duration);active.push(src)
   src.onended=()=>{if(token===job)stop()}
   function pulse(){
    if(token!==job)return
    const u=Math.max(0,Math.min(1,(ac.currentTime-begin)/duration))
    notice('playing',u)
    frame=requestAnimationFrame(pulse)
   }
   pulse()
  }catch{
   if(token===job){stop();notice('error',0)}
  }
 }
 async function play(canvas,s,version,{from=0,to=total(s),format='',fps=30,finish=()=>{}}={}){
   stop();const token=job
   try{
    live=true;progress(from,true)
    // Both soundtracks run against the same audio clock. A switch changes only
    // their monitor levels, even if the user taps while decoding is in flight.
    const compare=!!s.mix&&!format
    let selected=version,monitors=null
    if(compare)switcher=next=>{
     selected=next
     if(monitors){
      const when=ac.currentTime
      monitors.forEach((node,i)=>node.gain.setTargetAtTime(Number(i===next),when,.008))
     }
    }
    ac??=new AudioContext();await ac.resume()
    if(format!=='wav')await Promise.all(s.frames.map(f=>image(f).decode()))
    if(token!==job)return
    const buffers=s.mix?await Promise.all(s.mix.map((q,i)=>
     q.gain&&(compare||version===i)?decode(q.track):null)):await Promise.all(s.frames.map((f,i)=>{
     const cue=f.cues[version],head=start(s,i)
     return !cue.gain||from>=head+f.seconds||to<=head?null:decode(cue.track)
    }))
    if(token!==job)return
    const name='DD365-009-'+(version?'B':'A')
    if(format==='wav'){
      const offline=new OfflineAudioContext(2,44100*total(s),44100)
      plan(offline,s,version,buffers,offline.destination,0,0,to)
      const out=await offline.startRendering()
      if(job!==token)return
      download(name+'.wav',wavePCM(out),'audio/wav');live=false;refresh();finish();return
    }
    const mix=mixBus=ac.createGain();mix.connect(ac.destination)
    let previousTime=from,skipped=false
    if(format==='video'){
     if(!recorderSupported())throw Error('No recording')
     const output=ac.createMediaStreamDestination()
     mix.connect(output)
     const stream=canvas.captureStream(fps)
     const joined=new MediaStream([...stream.getVideoTracks(),...output.stream.getAudioTracks()])
     const mime=recordingType()
     if(!mime)throw Error('No encoder')
     const mux=recorder=new MediaRecorder(joined,{mimeType:mime,videoBitsPerSecond:4600000}),parts=[]
     mux.ondataavailable=e=>{if(e.data.size)parts.push(e.data)}
     mux.onerror=()=>{if(job!==token)return;stop();say(t('請改用聲軌匯出。','Use WAV export on this device.'))}
     mux.onstop=async()=>{
      joined.getTracks().forEach(track=>track.stop());mix.disconnect()
      if(job!==token)return
      const mp4=mime.includes('mp4')
      let blob=new Blob(parts,{type:mime}),tracks=null,adjusted=false,unusable=false
      if(mp4&&parts.length){
       try{
        const bytes=new Uint8Array(await blob.arrayBuffer())
        if(job!==token)return
        const review=finishRecording(bytes,to-from,skipped)
        tracks=review.tracks
        unusable=!!review.unusable
        if(review.field!==undefined){
         const p=review.field
         // Reuse the untouched ranges of the original recording.
         unusable=true
         blob=new Blob([blob.slice(0,p),bytes.subarray(p,p+4),blob.slice(p+4)],{type:mime})
         adjusted=true
         unusable=false
        }
       }catch{}
       if(job!==token)return
      }
      live=false;progress(to,false)
      if(!blob.size){say(t('這個瀏覽器未能錄影。','Video recording failed on this browser.'));return}
      finish({name:name+(mp4?'.mp4':'.webm'),blob,skipped,tracks,fps,duration:to-from,adjusted,unusable})
     }
     paint(canvas,s,from)
     // Drain encoded data throughout a single take. Waiting until stop can
     // leave WebKit holding a stale picture while audio and the clock continue.
     // The browser chooses the actual chunk cadence. Keep the final timing check.
     mux.start(800)
    }
    const begin=ac.currentTime+.065
    if(compare){
     monitors=s.mix.map((_,i)=>{
      const monitor=ac.createGain()
      monitor.gain.value=Number(i===selected)
      monitor.connect(mix)
      plan(ac,s,i,buffers,monitor,begin,from,to)
      return monitor
     })
     // Avoid clicks at the ends of a short audition or marker replay.
     if(from>0){
      mix.gain.setValueAtTime(0,begin)
      mix.gain.linearRampToValueAtTime(1,begin+Math.min(.01,(to-from)/3))
     }
     if(to<total(s)){
      mix.gain.setValueAtTime(1,begin+to-from-Math.min(.015,(to-from)/3))
      mix.gain.linearRampToValueAtTime(0,begin+to-from)
     }
    }else plan(ac,s,version,buffers,mix,begin,from,to)
    function tick(){
      if(token!==job)return
      const now=Math.min(to,Math.max(from,ac.currentTime-begin+from))
      const stalled=now-previousTime>.2
      if(recorder&&stalled)skipped=true
      previousTime=now
      paint(canvas,s,Math.min(to-.002,now));progress(now,true)
      if(now<to){frame=requestAnimationFrame(tick);return}
      if(recorder){
       // A stop in this paint task can drop the last canvas frame after a stall.
       const mux=recorder
       const track=mux.stream?.getVideoTracks()[0]
       track?.requestFrame?.()
       // A loaded browser may encode several frames behind its audio clock.
       // Supply the final image on two more paint opportunities, including on
       // engines that do not implement CanvasCaptureMediaStreamTrack.requestFrame.
       let remaining=2
       function lastFrame(){
        if(token!==job||recorder!==mux)return
        paint(canvas,s,to-.002);track?.requestFrame?.()
        if(--remaining)frame=requestAnimationFrame(lastFrame)
       }
       frame=requestAnimationFrame(lastFrame)
       setTimeout(()=>{
        if(token!==job||recorder!==mux)return
        mux.stop();recorder=null
       },skipped?140:80)
      }
      else{live=false;switcher=null;progress(to,false);mix.disconnect();finish()}
    }
    tick()
   }catch{
    if(token===job){stop();say(t('未能播放或匯出。請在本機入口開啟，並檢查裝置的音訊設定。','Open the local review site and check audio settings.'))}
   }
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&sampleNotice)stop();if(document.hidden&&live){stop();say(t('已停止播放。匯出時請保持此頁開啟。','Stopped. Keep the tab visible during export.'))}})
 return {play,stop,sample,playing:()=>live,switchCut(v){if(!live||!switcher)return false;switcher(v);return true}}
}
