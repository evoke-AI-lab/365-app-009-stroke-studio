import {recordingIssue} from './recording.mjs'
// The candidate stays in this tab. A retry replaces it only after another
// recorder succeeds. No movie or audio bytes are written to the project.
export function movieReview(c){
 const {word,b,art,show,dialog,$,download}=c
 let last=null,rejected=-1
 // Quiz answers and listening notes leave the rendered film intact.
 const scoring=()=>{const s=c.get();return JSON.stringify([s.frames,s.mix])}
 const has=cut=>!!last&&last.cut===cut&&last.task===c.idx()&&last.scoring===scoring()
 const clear=()=>{last=null;rejected=-1}
 function open(cut,cancelled=false){
  if(!has(cut))return
  const result=last,link=URL.createObjectURL(result.blob)
  const extension=result.name.split('.').pop().toUpperCase()
  let video
  show(word('reviewTake')+'AB'[cut],`<section class="review-film flow">
    <video id="recorded-film" controls playsinline preload="auto" aria-label="${word('recordedTake')}"></video>
    <div class="row tight review-jumps">${b('movieJump',art('play',word('checkEntry')),'small','entry')}${b('movieJump',art('play',word('checkEnd')),'small','end')}
      <span class="sub push">${extension} · 1280 × 720 · ${(result.blob.size/1e6).toFixed(1)} MB</span></div>
    ${cancelled?'<p class="chip">'+word('retakeStopped')+'</p>':''}
    <div><p id="movie-info" class="sub" role="status"></p><p id="movie-warning" role="alert" hidden></p></div>
    <div class="row tight review-actions">${b('$close',word('backToEdit'))}${b('retake',art('undo',word('recordAgain')))}${b('downloadMovie',art('save',word('downloadFilm')),'primary push')}</div>
    <p class="sub" id="movie-tip" role="status">${word(result.adjusted?'frameChecked':'replayTip')}</p>
   </section>`,{wide:true,done:()=>{
    if(video){video.pause();video.removeAttribute('src');video.load()}
    URL.revokeObjectURL(link)
   }})
  video=$('#recorded-film',dialog)
  const status=$('#movie-info',dialog),warning=$('#movie-warning',dialog)
  function check(){
   const actual=Number.isFinite(video.duration)&&video.duration>0?video.duration:null
   const {tracks,skipped,duration,fps}=result
   const issue=recordingIssue(tracks,skipped,duration)
   const mismatched=actual!==null&&Math.abs(actual-duration)>.35
   const details=tracks?
    word('videoTo')+tracks.video.toFixed(2)+' s · '+word('audioTo')+tracks.audio.toFixed(2)+' s':
    word('noTimings')
   status.textContent=word('editLength')+duration+' s · '+word('targetRate')+fps+' fps · '+
    (actual?word('takeLength')+actual.toFixed(2)+' s · ':'')+details
   warning.hidden=!mismatched&&issue!=='end'&&issue!=='gap'
   result.retakeFps=warning.hidden?30:15
   if(!warning.hidden){
    const why=issue==='end'?word('earlyEnd'):
     issue==='gap'?word('skipped'):
     word('lengthMismatch')
    warning.textContent=why+word('slowerRetry')
   }
  }
  video.addEventListener('loadedmetadata',check)
  video.addEventListener('durationchange',check)
  video.addEventListener('error',()=>{
   if(!video.hasAttribute('src'))return
   warning.hidden=false
   warning.textContent=word('cannotPlay')
  })
  video.src=link
  check()
 }
 function keep(result,cut,entry){
  if(result.unusable){
   // Do not replace the previous good take or create a URL for a damaged file.
   show(word('reviewTake')+'AB'[cut],`<section class="flow">
    <p id="movie-warning" role="alert">${word('invalidFrame')}</p>
    <div class="row tight">${b('$close',word('backToEdit'),'light')}${b('retake',art('undo',word('recordAgain')),'primary')}</div>
   </section>`,{done:()=>{rejected=-1}})
   rejected=cut
   return
  }
  last={...result,cut,entry,scoring:scoring(),task:c.idx()}
  open(cut)
 }
 function jump(cut,where){
  if(!has(cut))return
  const video=$('#recorded-film',dialog)
  if(!video)return
  const t0=where==='end'?last.duration-2:last.entry-.65
  const play=()=>{
   if(!video.isConnected||!video.hasAttribute('src'))return
   video.currentTime=Math.max(0,t0)
   video.play().catch(()=>{if(video.isConnected)$('#movie-tip').textContent=word('pressPlay')})
  }
  if(video.readyState)play()
  else video.addEventListener('loadedmetadata',play,{once:true})
 }
 function save(cut){
  if(rejected===cut||!has(cut))return
  download(last.name,last.blob,last.blob.type)
  $('#movie-tip').textContent=word('checkDownloads')
 }
 return {has,clear,keep,open,jump,save,rate:cut=>rejected===cut?15:has(cut)?last.retakeFps:30}
}
