import {soundtrack,weight} from './score.mjs'
import {info} from './profile.mjs'

// Full-width waveform built from the supplied peak summaries, not audio bytes.
// It shows the selected in-point and any overlapping repeats on the film clock.
function wave(q,length,parts){
 const {peaks,duration}=info(q.track)
 const bars=144
 const path=[]
 for(let i=0;i<bars;i++){
  const t=(i+.5)/bars*length
  let peak=0
  for(const part of parts){
   const amount=weight(part,t)
   if(!amount)continue
   const sample=(part.inPoint+t-part.start)/duration
   peak+=amount*peaks[Math.min(peaks.length-1,Math.floor(sample*peaks.length))]
  }
  const height=Math.max(.9,peak*q.gain*.0026*Math.min(1,(length-t)/.72))
  path.push('M'+(i*4+2)+' '+((24-height)/2).toFixed(2)+'v'+height.toFixed(2))
 }
 return `<svg aria-hidden="true" preserveAspectRatio="none" viewBox="0 0 576 24"><path d="${path.join('')}"/></svg>`
}
export function lanes(c,mix,length,now,cut,title,color){
 const {e,t,word}=c
 return `<div class="tracks whole">
  <div class="score-cap row"><h3>${word('allMusic')}</h3><small>${word('toggleTip')}</small></div>
  <div class="music-lanes">${mix.map((q,i)=>{
   const parts=soundtrack(info(q.track).duration,q.offset,length)
   const name=e(title(q.track))+' · '+(q.track>=12?t('第二輯','Set 2'):t('第一輯','Set 1'))
   const repeat=parts.length>1&&q.gain
   return `<button type="button" data-a="mix" data-v="${i}" aria-pressed="${cut===i}" class="lane" style="--tone:${color(q.track)}">
    <span class="lane-line"><b>${'AB'[i]}</b><strong>${name}</strong>
    <small>${repeat?'↻ ':''}${q.gain?q.gain+'%':t('靜默','Silent')}</small></span>${wave(q,length,parts)}</button>`
  }).join('')}<i class="needle" style="left:${now/length*100}%"></i></div></div>`
}
export function loopInfo(c,q,length){
 const parts=soundtrack(info(q.track).duration,q.offset,length)
 const message=!q.gain?c.word('mutedMix'):parts.length>1?c.word('looped').replace('%',parts[1].start.toFixed(1)):c.word('unbroken')
 return `<p id="score-note" class="sub${q.gain&&parts.length>1?' looped':''}" role="status">${message}</p>`
}
