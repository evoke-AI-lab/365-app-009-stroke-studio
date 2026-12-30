import {missionReading} from './observation.mjs'
import {stops,newJourney,readJourney,updateStop,stageStars,bestStars,journeyTotal,previousStars} from './journey.mjs'
import {shortFilm} from './shorts.mjs'
import {harbour,stopArt,journeyLine} from './harbour.mjs'
import {player,paint} from './player.mjs'
import media from './media.json' with {type:'json'}

const both=[0,1],letters='AB'
export function missions(c,notify,offer,applyPair){
 const {$,b,art,word,icon,on,e,render,t}=c
 const audio=player(c,progress)
 // Film shots are not stored in student work. Only choices, view flags and
 // best results live here. Studio always owns a separate editable cut.
 let {stages:entries,previous:classic}=newJourney()
 let place=-1,film=null,ending=false,exposed=false,editing=false,cut=0,now=0
 let exposure=0,previous=null,curtain=false
 const stage=()=>stops[place],current=()=>entries[place]
 const label=i=>word('stopNumber').replace('%',i+1)
 const named=(k,n)=>word(k).replace('%',letters[n])
 const feeling=(i,n)=>word('feeling'+i+n)
 const coda=(i,n)=>word('coda'+i+n)
 const nextStop=()=>entries.findIndex(r=>!r.best)
 const stars=value=>`<span class="route-stars" aria-label="${value} / 3">${[0,1,2].map(k=>`<span class="${k<value?'won':''}">${icon('star',19)}</span>`).join('')}</span>`
 const score=()=>`<span class="route-total">${icon('star',21)}<b>${journeyTotal(entries)}</b><span>/ 12</span></span>`
 const nav=()=>place<0?b('mode',art('eye',word('screenQuick')),'light','screen'):b('map',art('left',word('mapBack')),'flat')
 function map(){
  const next=nextStop()
  const start=next<0?word('mapEnd'):next===0&&journeyTotal(entries)===0?word('mapBegin'):word('mapResume').replace('%',next+1)
  return `<section class="port-map">
    ${harbour()}${journeyLine()}
    <div class="map-head"><div><h2>${word('mapTitle')}</h2><p>${word('mapIntro')}</p></div>${score()}</div>
    <div class="stops">${entries.map((step,i)=>{
      const count=bestStars(step)
      return `<button class="station s${i}${i===next?' ready':''}" type="button" data-a="station" data-v="${i}"
       aria-label="${label(i)} · ${word('stop'+i)} · ${word('starBest')} ${count} / 3">
       <span class="station-face">${stopArt(i)}<b>${i+1}</b></span>
       <span class="station-name">${word('stop'+i)}${stars(count)}</span></button>`
    }).join('')}</div>
    <div class="route-foot"><p>${word('mapHow')}</p>${b(next<0?'ending':'station',start+icon('arrow',20),'primary large',next)}</div>
   </section>${classic?`<p class="previous-stars">${icon('star')}${word('oldStars')} · ${previousStars(classic)} / 12</p>`:''}`
 }
 function openPage(i,final=false){
  if(!stops[i]||final&&!entries[i].best)return
  audio.stop();c.stopTour();curtain=false;place=i;ending=final;exposed=false;previous=null;editing=false
  film=shortFilm(place,word)
  cut=final?current().best.cut:current().feelings[0]>=0&&current().feelings[1]<0?1:0
  now=final?stage().left:0
  render()
  window.scrollTo(0,0)
  $('.mission-name')?.focus({preventScroll:true})
 }
 function home(){
  c.stopTour();reset();render();window.scrollTo(0,0)
  const i=nextStop()
  $(i<0?'[data-a=ending]':`.station[data-v="${i}"]`)?.focus({preventScroll:true})
 }
 function reset(){
  audio.stop();place=-1;film=null;curtain=false;ending=false;exposed=false;previous=null;editing=false
 }
 function restore(data){
  const next=readJourney(data.journey)
  const index=next.stages.findIndex((v,i)=>JSON.stringify(v)!==JSON.stringify(entries[i]))
  const old=entries[index]
  entries=next.stages;classic=next.previous
  if(ending&&journeyTotal(entries)!==12)reset()
  if(!ending&&index>=0&&data.journey&&!Array.isArray(data.journey)){
   const item=entries[index]
   const k=item.feelings.findIndex((f,j)=>f!==old.feelings[j])
   if(index!==place){place=index;exposed=false;now=0;film=shortFilm(place,word)}
   editing=false
   if(k>=0)cut=k
  }
 }
 function redrawCard(){
  const card=$('.mission-card')
  if(!card)return
  const old=document.activeElement,fn=old?.dataset.a,arg=old?.dataset.v,inside=card.contains(old)
  card.innerHTML=question()
  if(inside){
   const focus=[...card.querySelectorAll('button')].find(btn=>btn.dataset.a===fn&&btn.dataset.v===arg)
   ;(focus??card.querySelector('.story-choice,.outcome-next,.choice,.watch-cut'))?.focus({preventScroll:true})
  }
 }
 function patch(kind,value){
  const s=c.get()
  s.journey=readJourney(s.journey)
  updateStop(s.journey.stages[place],kind,cut,value)
  if(!c.set(s,false))return
  entries=s.journey.stages;classic=s.journey.previous;notify()
  if(kind==='feel')editing=false
  redrawCard()
  const count=$('.route-total')
  if(count)count.outerHTML=score()
  paintControls()
 }
 const caseTitle=()=>word('stop'+place)
 function bar(){
  return `<div class="mission-top"><h2 class="mission-name" tabindex="-1"><span>${ending?word('mapComplete'):label(place)}</span>${caseTitle()}</h2>${score()}</div>`
 }
 const card=id=>e(t(media.tracks[id%12].name,media.tracks[id%12].en))+' · '+(id<12?'Ⅰ':'Ⅱ')
 const inUse=()=>JSON.stringify(c.get().mix)===JSON.stringify(film.mix)
 function usePair(){
  if(!exposed||!offer())return
  audio.stop()
  if(inUse())return applyPair(film.mix)
  const old=c.get().mix
  const rows=film.mix.map((q,i)=>`<li><strong>${letters[i]}</strong> ${card(old[i].track)} ${icon('arrow',16)} ${card(q.track)}</li>`).join('')
  c.show(word('pairConfirm'),`<div class="flow"><ul class="pair-list">${rows}</ul><p>${word('pairDetail')}</p>
    <div class="row">${b('$close',word('pairCancel'))}${b('applyPair',word('pairGo'),'primary push')}</div></div>`,
    {focus:'.box-inner [data-a="$close"]'})
 }
 function reveal(){
  return `<div class="song-caption">${b('showScore',art('eye',word(exposed?'hideScore':'showScore')),'small flat','','aria-expanded="'+exposed+'"')}
    ${exposed?`<div class="disclosed">${stage().tracks.map((id,i)=>b('clip',icon('play',15)+' '+letters[i]+' · '+card(id),'small',i)).join('')}
      ${offer()?b('usePair',art('film',word(inUse()?'pairExisting':'pairTry')),'small light pair-open'):''}</div>`:''}</div>`
 }
 function cinema(){
  const end=stage().left+6
  return `<section class="trail-player">
   <div class="cinema"><div class="film"><canvas id="trail-film" width="1280" height="720" aria-label="${caseTitle()}" aria-describedby="story-line"></canvas>
    <span class="take" id="game-cut">${letters[cut]}</span><span id="story-line" class="film-description"></span>
    ${ending?`<div id="end-card" role="status" ${curtain?'':'hidden'}><span>${word('ticketTag')} · ${caseTitle()}</span>
      <strong>${coda(place,current().best.story)}</strong></div>`:''}</div>
   <div class="trail-controls"><input id="trail-time" type="range" min="0" max="30" step=".04" value="${now}" aria-label="${word('musicSeek')}">
    <div class="row nowrap">${b('trailPlay',icon('play',20),'ico primary','',`aria-label="${word('musicStart')}"`)}
    ${b('restartCut',icon('restart',20),'ico flat','',`aria-label="${word('fromStart')}" title="${word('fromStart')}"`)}
    <span class="trail-clock"><span id="trail-clock">${now.toFixed(1)}</span> / 30 s</span>
    <div class="seg push">${both.map(i=>b('trailCut',letters[i],'',i,on(i===cut))).join('')}</div></div>
   </div></div>
   <div class="watch-actions">${b('sceneReplay',art('restart',word('shortAgain'))+`<small>${stage().left}–${end} s</small>`,'small light')}${reveal()}</div>
   <p class="sub switch-hint">${word('missionSwitch')}</p>
  </section>`
 }
 const watch=i=>b('watch',art('play',named('playCut',i))+' <small>30 s</small>','watch-cut '+(i?'second':'first'),i)
 const note=n=>word('reflect'+place+n)
 function response(r){
  const other=1-cut,n=r.feelings[cut],done=n>=0
  const ready=!!(r.heard&(1<<cut))
  const prompt=`<div class="film-question"><span class="answer-badge ${cut?'second':'first'}">${named(ready?'answerCut':'viewCut',cut)}</span>
    <h3 class="quiz-line">${word((ready?'ask':'introShort')+place)}</h3></div>`
  if(!ready)return `${prompt}<div class="watch-status">${watch(cut)}
   <span class="now-watching" hidden>${icon('film')} ${named('watching',cut)}</span></div>
   <p class="sub">${word('turn'+place)} ${word('skipToScene')}</p>`
  const choices=[0,1,2].map(i=>b('feel',`<span>${i+1}</span>${feeling(place,i)}${i===n?icon('check',18):''}`,'choice',i,on(i===n))).join('')
  const tip=done?`<p class="sound-feedback" role="status">${icon('bulb',19)}<span>${note(n)}</span></p>`:
    `<p class="sub">${word(r.feelings[other]<0?'chooseFeel':'sameFine')}</p>`
  const next=editing?b('compareFeel',art('left',word('keepReading')),'light'):done?watch(other):''
  return `${prompt}<div class="answers">${choices}</div>${tip}${next}`
 }
 function compare(r){
  const same=r.feelings[0]===r.feelings[1]
  const lines=r.feelings.map((n,i)=>b('editFeel',
    `<span class="answer-badge ${i?'second':'first'}">${letters[i]}</span><strong>${feeling(place,n)}</strong>${icon('pen',17)}
     ${same?'':`<small>${note(n)}</small>`}`,'read-feeling',i,`aria-label="${named('editFeel',i)} · ${feeling(place,n)}"`)).join('')
  const headline=same?word('bothFeel').replace('%',feeling(place,r.feelings[0])):word('differentFeel')
  return `<div class="compare-feelings"><p role="status">${headline}</p>${lines}${same?`<p class="sub">${note(r.feelings[0])}</p>`:''}</div>
   <div class="story-prompt"><h3>${word('direct'+place)}</h3></div>
   <div class="answers stories">${both.map(i=>b('story',`<span>${icon('film',18)}</span>${word('story'+place+i)}${r.story===i?icon('check',18):''}`,'story-choice',i,on(r.story===i))).join('')}</div>`
 }
 function question(){
  const r=current(),won=stageStars(r)===3
  const result=won?word('storyDone'):word('clueAt')
  const stars=[...r.feelings,r.story].map((n,i)=>
    `<span class="${n>=0?'won':''}">${icon('star',17)} ${word(['feelA','feelB','yourStory'][i])}</span>`).join('')
  const progress=`<div class="stage-progress ${won?'all-won':''}" aria-label="${result} · ${stageStars(r)} / 3">${stars}</div>`
  if(r.feelings.includes(-1)||editing)return progress+response(r)
  const after=entries.findIndex((v,i)=>i>place&&!v.best)
  const next=after<0?nextStop():after
  const done=won?`<div class="coda" role="status"><strong>${word('screenNext')}</strong><p>${coda(place,r.story)}</p></div>
    <div class="outcome">${b('again',word('replayStage'),'flat small')}
    ${b(next<0?'ending':'station',word(next<0?'getEnding':place===3?'otherStars':'goNext')+icon('arrow'),'outcome-next primary',next<0?'':next)}</div>`:''
  return progress+compare(r)+done
 }
 function ticket(){
  const seats=entries.map((v,i)=>`<li>${b('finale',stopArt(i)+
    `<span><b>${word('stop'+i)}</b><small>${word('story'+i+v.best.story)}</small></span>`+icon('play',18),'ticket-film',i,on(i===place))}</li>`).join('')
  return `<section class="film-ticket panel flow"><h3>${word('ticketGuide')}</h3><p class="sub">${word('ticketPick')}</p>
   <ol>${seats}</ol><div class="coda" role="status"><strong>${caseTitle()}</strong><p>${coda(place,current().best.story)}</p></div>
   <div class="row">${b('map',word('mapBack'))}${b('$save',art('save',word('gameSave')),'light push')}</div></section>`
 }
 function paintControls(){
  const playing=audio.playing()
  const btn=$('[data-a=trailPlay]')
  if(!btn)return
  const name=word(playing?'musicStop':'musicStart')+' '+letters[cut]
  if(btn.getAttribute('aria-label')!==name){btn.innerHTML=icon(playing?'pause':'play',20);btn.setAttribute('aria-label',name)}
  const status=$('.watch-status')
  if(status){
   status.querySelector('button').hidden=playing
   status.querySelector('.now-watching').hidden=!playing
  }
  $('#game-cut').textContent=letters[cut]
  for(const el of c.area.querySelectorAll('[data-a=trailCut]'))el.setAttribute('aria-pressed',String(+el.dataset.v===cut))
  for(const el of c.area.querySelectorAll('[data-a=clip]'))el.classList.toggle('sounding',playing&&+el.dataset.v===cut)
 }
 function description(){
  const el=$('#story-line')
  if(!el||place<0)return
  let left=now,index=0
  while(index<3&&left>=stage().seconds[index])left-=stage().seconds[index++]
  const line=word('frame'+place+index)
  if(line!==el.textContent)el.textContent=line
 }
 function progress(value,playing){
  const ruler=$('#trail-time')
  if(!ruler||place<0)return
  if(value!==null)now=value
  ruler.value=String(now);$('#trail-clock').textContent=now.toFixed(1)
  if(!playing||previous===null)paintControls()
  description()
  // Invite a response when its subject is on screen, never at a timer on
  // the opening slide. The six-second shortcut goes straight to that moment.
  // A seek or a reveal is not actual playback.
  if(!ending&&playing&&previous!==null&&now>=stage().moment&&!(current().heard&(1<<cut))){
   exposure+=Math.max(0,Math.min(.2,now-Math.max(previous,stage().moment)))
   if(exposure>=.75)patch('hear')
  }
  previous=playing?now:null
 }
 function showFilm(canvas){
  const rect=canvas.getBoundingClientRect(),viewport=window.visualViewport
  const top=Math.max(viewport?.offsetTop??0,$('dd365-bar')?.getBoundingClientRect().bottom??0)
  const bottom=viewport?viewport.offsetTop+viewport.height:innerHeight
  if(rect.top<top||rect.bottom>bottom)canvas.scrollIntoView({block:'center',behavior:'instant'})
 }
 function endCard(show){
  curtain=show
  const card=$('#end-card')
  if(card)card.hidden=!show
 }
 function play(i,from,to){
  endCard(false)
  audio.stop();cut=i;exposure=0;previous=null
  redrawCard()
  const canvas=$('#trail-film')
  audio.play(canvas,film,cut,{from,to,finish:()=>{if(ending&&now>=29.99)endCard(true)}})
  paintControls();showFilm(canvas)
 }
 function switchCut(i){
  endCard(false)
  if(cut!==i){cut=i;exposure=0;previous=now;audio.switchCut(cut)}
  redrawCard();paintControls()
 }
 function ensureVisible(selector){
  const target=$(selector),rect=target?.getBoundingClientRect()
  if(rect&&(rect.bottom>innerHeight-6||rect.top<63))target.scrollIntoView({block:'nearest',behavior:'instant'})
 }
 function action(a,v){
  if(a==='map')return home()
  if(a==='station')return openPage(+v)
  if(a==='ending'&&journeyTotal(entries)===12)return openPage(place<0?0:place,true)
  if(place<0)return
  if(a==='trailPlay')return audio.playing()?audio.stop():play(cut,now>=29.95?0:now)
  if(a==='restartCut')return play(cut,0)
  if(a==='watch')return play(+v,0)
  if(a==='clip'||a==='sceneReplay')return play(a==='clip'?+v:cut,stage().left,stage().left+6)
  if(a==='usePair')return usePair()
  if(a==='applyPair'&&exposed&&c.dialog.open&&offer()){
   c.close()
   return applyPair(film.mix)
  }
  if(a==='showScore'){
   exposed=!exposed;$('.song-caption').outerHTML=reveal()
   $('[data-a=showScore]').focus({preventScroll:true})
   paintControls()
   if(exposed)ensureVisible('.disclosed')
   return
  }
  if(a==='trailCut')return switchCut(+v)
  if(ending){
   if(a==='finale'&&entries[+v]?.best){openPage(+v,true);play(cut,stage().left)}
   return
  }
  if(a==='editFeel'){editing=true;switchCut(+v);ensureVisible('.film-question');return}
  if(a==='compareFeel'){editing=false;redrawCard();ensureVisible('.compare-feelings');return}
  if(a==='feel'||a==='story'){
   patch(a,+v)
   ensureVisible(a==='story'?'.outcome':$('.watch-cut')?'.watch-cut':'.story-prompt')
   return
  }
  if(a==='again'){
   patch(a);openPage(place)
  }
 }
 return {
  nav,home,reset,restore,action,
  render(s){
   const data=readJourney(s.journey)
   entries=data.stages;classic=data.previous
   if(place<0)return map()
   return `${bar()}<div class="mission-stage">${cinema()}${ending?ticket():`<section class="mission-card panel flow">${question()}</section>`}</div>`
  },
  mount(){if(place>=0){paint($('#trail-film'),film,now,true);paintControls();description()}},
  before(){audio.stop();previous=null},
  input(el){
   if(el.id!=='trail-time')return
   endCard(false)
   const pos=+el.value
   audio.stop();progress(pos,false);paint($('#trail-film'),film,pos,true)
  },
  reading:()=>missionReading(entries,place,word,ending),
  steps:()=>place<0?[
   ['.port-map',word('routeTour'),word('routeTip')],
   ['.route-foot',word('starTour'),word('starGuide')],
   ['.mode-strip',word('modeTour'),word('studioOffer')]
  ]:ending?[['.film-ticket',word('ticketGuide'),word('ticketHelp')]]:[
   ['.trail-player',word('clueTour'),word('clueHelp')],
   ['.mission-card',word('answerTour'),word('answerHelp')],
   ['.stage-progress',word('starTour'),word('starGuide')]
  ]
 }
}
