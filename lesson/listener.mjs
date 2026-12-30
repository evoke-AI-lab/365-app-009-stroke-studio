import {observation} from './observation.mjs'
import {response,hasResponse,beginResponse,markMoment,clearMoment,rate,points} from './profile.mjs'

const moods=['hope','lonely','tension','ease','surprise','resolve','disappointed']
const criteria=['timed','contrast','interpret']
const count=s=>s.review?.past.length??0
const replayKey=(marker,cut)=>marker*2+cut

export function listener(c){
 const {word,b,e,get,set,on,icon,$}=c
 let index=0
 const enter=s=>{index=count(s)+Number(hasResponse(s))}
 const fresh=s=>count(s)<index
 const sheet=s=>response(s,fresh(s))
 const mood=key=>{
  const pair=moods.find(m=>word(m,'zh-HK')===key)
  return pair?word(pair):word('undecided')
 }
 const time=n=>n.toFixed(1)+word('seconds')
 const markLabel=n=>icon('play',16)+word('replay')+time(n)
 const mark=(item,v)=>item.moments[v]===null?'':b('moment',markLabel(item.moments[v]),'small light',v)
 function change(edit){
  const s=get()
  if(fresh(s))beginResponse(s)
  edit(s)
  if(!set(s,false))return false
  index=count(s)
  return true
 }
 function editNote(cut,value){
  return change(s=>s.notes[cut]=value)
 }
 function choose(cut,id){
  if(!moods[id]||!change(s=>s.vote[cut]=word(moods[id],'zh-HK')))return
  for(const el of c.area.querySelectorAll('[data-a=vote]'))el.setAttribute('aria-pressed',String(+el.dataset.v===id))
 }
 function markerRow(item,cut){
  const marks=item.moments.map((m,k)=>m===null?'':`<div class="listen-pin">
   <strong>${icon('pin',15)} ${'AB'[k]} · ${time(m)}</strong>
   ${[0,1].map(v=>b('evidencePlay',icon('play',14)+' '+('AB'[v]),'small',replayKey(k,v),`aria-label="${word('replay')}${'AB'[v]} · ${time(m)}"`)).join('')}
   ${b('clearPin',icon('trash',16),'small ico',k,`aria-label="${word('removePin')} ${'AB'[k]} · ${time(m)}" title="${word('removePin')}"`)}
  </div>`).join('')
  return `${item.moments[cut]===null?b('mark',icon('pin')+word('markTime')+' · '+'AB'[cut],'small light') : ''}
   ${marks?`<span class="sub">${word('switchEvidence')}</span><div id="marked">${marks}</div>`:''}`
 }
 function pin(cut,now,active=cut){
  if(!change(s=>now===null?clearMoment(s,cut):markMoment(s,cut,now)))return
  $('.evidence-mark').innerHTML=markerRow(sheet(get()),active)
  if(now===null)$('[data-a=mark]')?.focus({preventScroll:true})
  else $(`[data-a=evidencePlay][data-v="${replayKey(cut,cut)}"]`)?.focus({preventScroll:true})
 }
 function score(i){
  if(!change(s=>rate(s,i)))return
  const value=sheet(get()).score
  $('#peer-points').textContent=points(value)+' / 3'
  for(const el of c.area.querySelectorAll('[data-a=point]'))el.setAttribute('aria-pressed',String(!!(value&(1<<+el.dataset.v))))
 }
 function form(s,cut){
  const item=sheet(s)
  return `<section class="audience panel flow">
    <div class="row"><b class="seq">${'AB'[cut]}</b><h2>${c.idx()?word('peak'):word('meet')}</h2></div>
    <div class="row tight audience-actions">${b('other',word('playOther'),'light')}${b('reveal',word('reveal'),'primary')}</div>
    <div class="evidence-mark flow" aria-live="polite">${markerRow(item,cut)}</div>
    <div class="row tight moods" lang="${c.en()?'en':'zh-HK'}" role="group" aria-label="${word('feel')}">${[0,6,1,2,3,4,5].map(i=>b('vote',word(moods[i]),'small',i,on(item.vote[cut]===word(moods[i],'zh-HK')))).join('')}</div>
    <label>${word('why')}<textarea id="reason" rows="2" maxlength="360" placeholder="${word('reasoning')}">${e(item.notes[cut])}</textarea></label>
   </section>`
 }
 function results(s){
  const item=sheet(s)
  return `<div class="results">${[0,1].map(k=>`<div class="view-note"><div class="row tight"><h3>${'AB'[k]} · ${e(mood(item.vote[k]))}</h3>${mark(item,k)}</div>
      <p class="break">${e(item.notes[k])}</p></div>`).join('')}</div>`
 }
 function rubric(s){
  const value=sheet(s).score
  return `<section class="peer"><div class="row"><h3>${word('peerScore')}</h3><output class="seq push" id="peer-points" aria-live="polite">${points(value)} / 3</output></div>
    <p class="sub">${word('scoreRule')}</p>
    <div class="rubric">${criteria.map((x,i)=>b('point',icon('check',16)+word(x),'small',i,on(value&(1<<i)))).join('')}</div></section>`
 }
 function history(s,all=false){
  const items=(s.review?.past??[]).slice()
  if((all||fresh(s))&&hasResponse(s))items.push(response(s))
  if(!items.length)return ''
  return `<details class="past-notes"><summary>${word('listeningNotes')} · ${items.length}</summary>
   <div>${items.map((item,i)=>`<article><b>${word('roundNumber').replace('%',i+1)} · ${points(item.score)} / 3</b>
     ${[0,1].map(k=>`<p class="break"><strong>${'AB'[k]} · ${e(mood(item.vote[k]))}${item.moments[k]===null?'':' · '+time(item.moments[k])}</strong>　${e(item.notes[k])}</p>`).join('')}</article>`).reverse().join('')}</div></details>`
 }
 function reading(s,screening=false){
  if(!hasResponse(s)||screening&&fresh(s))return ''
  const item=screening?sheet(s):response(s)
  const lines=[0,1].map(k=>{
   const label=['AB'[k],item.moments[k]===null?'':time(item.moments[k]),item.vote[k]?mood(item.vote[k]):''].filter(Boolean).join(' · ')
   return [label+(item.notes[k]?' · ':''),item.notes[k]]
  })
  return observation(lines,word('scoreText')+points(item.score)+' / 3')
 }
 return {enter,fresh,sheet,editNote,choose,pin,score,form,results,rubric,history,reading}
}
