import {listening,clue} from './ear.mjs'
import {listener} from './listener.mjs'
import {movieReview} from './output.mjs'
import {importer} from './import-shot.mjs'
import {at,start,total,initial,cueChanges,spreadCue,trackAt,wholeFilm} from './profile.mjs'
import {maxIn} from './score.mjs'
import {lanes,loopInfo} from './lanes.mjs'
import media from './media.json' with {type:'json'}
import {url,player,paint,info,cap,recorderSupported} from './player.mjs'
const letters='AB',two=n=>('0'+Math.floor(n)).slice(-2)
const locs=['Twilight pier','Tram in the rain','Rooftop court','After school','Backstage','Dragon boats','Paper plane','Beach']
const questions=[
 ['船快到了。她會上船嗎？','Will she get on the ferry?'],
 ['雨聲蓋過了誰的腳步？','Whose footsteps does the rain hide?'],
 ['最後一球會改變甚麼？','What could one last shot change?'],
 ['放學後，誰留在課室？','Who stayed after the bell?'],
 ['大幕升起前，你想起誰？','Who comes to mind before the curtain rises?'],
 ['哪一下鼓聲會帶來轉機？','Which drumbeat could turn the race?'],
 ['紙飛機帶着甚麼訊息？','What does the paper plane carry?'],
 ['兩行足印在哪裏分開？','Where do the footprints part?']
]
const stamp=number=>'00:'+number.toFixed(1).padStart(4,'0')
export function studio(c){
 const {word,t,e,b,$,on,off,set,get,render,art,icon,say,show,close,area,tabs,asset}=c
 let previousCut=0,seek=null,compareAt=null,timing=initial(0),scene=0,cut=0,bank=0,now=0,blind=false,revealed=false,exporting=false
 const ac=player(c,progress),viewer=listener(c),recordings=movieReview(c)
 const desc=f=>f.clip?t('我的短片','My clip'):f.custom?t('我的相片','My image'):t(media.shots[f.image],locs[f.image])
 const title=id=>t(media.tracks[id%12].name,media.tracks[id%12].en)
 const shortTitle=id=>t(['搖擺爵士','節奏藍調','硬搖滾','嘻哈','抒情歌','圓舞曲','弦樂','古箏','二胡','巴薩','雷鬼','浩室'][id%12],['Swing','R&B','Rock','Hip hop','Pop','Waltz','Strings','Guzheng','Erhu','Bossa','Reggae','House'][id%12])
 const color=id=>media.tracks[id%12].tone
 const ear=listening(c,ac,title,()=>letters[cut]+' · '+(get().mix?word('whole'):t('第 '+(scene+1)+' 鏡','shot '+(scene+1))),
  (id,offset)=>useTrack(id,get().mix?0:offset))
 const files=importer(c,useMedia)
 if(c.idx()){scene=2;cut=1;now=start(get(),scene)}
 // For an authored screening link, render only the film on the first paint.
 const params=new URLSearchParams(location.search)
 if(!c.assigned&&!params.has('prepare')&&params.get('screen')==='1'){
  previousCut=cut;cut=0;blind=true;now=0;viewer.enter(get())
 }
 const sceneName=f=>desc(f)+' · '+f.seconds+'s'
 const chooseCut=()=>`<div class="seg switch">${[0,1].map(v=>b('cut',letters[v],'',v,on(cut===v))).join('')}</div>`
 function progress(time,playing){
   if(time!==null)now=time
   const bar=$('#movie-time')
   if(!bar)return
   bar.value=now
   $('#clock').textContent=stamp(now)
   const btn=$('[data-a=play]')
   const label=playing?t('停止','Stop'):t('播放','Play')
   if(btn.getAttribute('aria-label')!==label){btn.innerHTML=icon(playing?'stop':'play',22);btn.setAttribute('aria-label',label)}
   const n=at(timing,now)[0]
   const f=timing.frames[n]
   $('#film').setAttribute('aria-label',desc(f)+(f.caption?' · '+f.caption:''))
   for(const el of area.querySelectorAll('[data-frame]'))el.classList.toggle('live',playing&&+el.dataset.frame===n)
   const line=$('.needle')
   if(line)line.style.left=(now/+bar.max*100)+'%'
   if(!playing&&exporting){
    recording(false)
   }
 }
 function recording(value){
  exporting=value
  $('#recording').hidden=!value
  $('#movie-time').disabled=value
  for(const el of area.querySelectorAll('.mode-strip,.musicdesk,.edit-strip,.film-actions,.story-name,.transport .seg,.replay-start'))el.inert=value
 }
 function play(from=0,to,format='',fps=30){
  const film=get(),version=cut,selected=scene
  if(format)ac.stop()
  seek=null
  // A small screen can scroll the movie off the top while the viewer writes
  // or scores. Bring it back only when playback starts outside the viewport.
  if(blind&&!format){
   const rect=$('#film').getBoundingClientRect(),viewport=window.visualViewport
   const bar=$('dd365-bar')?.getBoundingClientRect()
   const top=Math.max(viewport?.offsetTop??0,bar?.bottom??0)
   const bottom=viewport?viewport.offsetTop+viewport.height:innerHeight
   if(rect.top<top||rect.bottom>bottom)$('.cinema',area).scrollIntoView({block:'center',inline:'nearest',behavior:'instant'})
  }
  ac.play($('#film'),film,cut,{from,to,format,fps,finish:result=>{
   if(result){
    const key=selected||(film.mix?3:cueChanges(film).find(change=>change.i>0)?.i||1)
    recordings.keep(result,version,start(film,key))
    return
   }

  }})
  if(format==='video'&&ac.playing()){
   recording(true)
   $('#film').scrollIntoView({block:'nearest',behavior:'instant'})
  }
 }
 function viewport(s){
  return `<div class="cinema"><div class="film"><canvas id="film" width="1280" height="720" aria-label="${e(desc(s.frames[at(s,now)[0]]))}"></canvas><span class="take">●　${blind?t('試映','Screen'):t('剪輯','Cut')} ${letters[cut]}</span><button type="button" data-a="cancelMovie" id="recording" hidden>● ${word('cancelTake')}</button></div>
   <div class="transport row nowrap${s.mix?' full-transport':''}">${b('play',icon('play',22),'primary ico','',`aria-label="${t('播放','Play')}"`)}
    ${s.mix?b('restart',icon('restart',19),'ico replay-start','',`aria-label="${word('fromStart')}" title="${word('fromStart')}"`):''}
    <span id="clock">${stamp(now)}</span><input id="movie-time" type="range" min="0" max="${total(s)}" step=".04" value="${now}" aria-label="${t('播放位置','Seek')}"><span>00:${two(total(s))}</span>${chooseCut()}</div></div>`
 }
 function wave(cue,length){
  const data=info(cue.track),a=data.peaks,size=32,from=cue.offset/data.duration
  return `<svg aria-hidden="true" preserveAspectRatio="none" viewBox="0 0 128 24">${Array.from({length:size},(_,i)=>{
   const n=a[Math.min(a.length-1,Math.floor((from+i/size*length/data.duration)*a.length))],h=Math.max(1,n*cue.gain*.0029)
   return `<rect x="${i*4}" y="${(24-h)/2}" width="2.4" height="${h}" rx="1"/>`
  }).join('')}</svg>`
 }
 function timeline(s){
  const header=`<div class="row strip-head"><h3>${t('分鏡','Storyboard')}</h3><span class="sub">${t('兩版共用畫面','Shared visuals')}</span>${b('shot',art('photo',t('畫面與字幕','Edit shot')),'small push')}</div>`
  const pictures=`<div class="film-row">${s.frames.map((f,k)=>`<button data-a="scene" data-v="${k}" data-frame="${k}" class="shot" aria-label="${k+1} · ${e(sceneName(f))}" aria-pressed="${scene===k}"><canvas width="288" height="162" aria-hidden="true"></canvas><small>${k+1} · ${f.seconds}s</small>${f.clip?icon('play',16):''}</button>`).join('')}</div>`
  if(s.mix)return `<div class="edit-strip complete-score">${lanes(c,s.mix,total(s),now,cut,title,color)}${header}<div class="picture-list">${pictures}</div></div>`
  const convert=c.idx()?'':b('convert',word('makeWhole'),'small light')
  return `<div class="edit-strip">${header}
   <div class="tracks" style="--parts:${s.frames.map(f=>f.seconds+'fr').join(' ')}">
   <div class="gutter">${icon('photo')}<b>A</b><b>B</b></div><div class="scale">
   ${pictures}
   ${[0,1].map(v=>`<div class="film-row">${s.frames.map((f,k)=>{
   const q=f.cues[v];return `<button class="soundbar" data-a="slot" data-v="${v*4+k}" style="--tone:${color(q.track)}" aria-pressed="${v===cut&&k===scene}" aria-label="${letters[v]} · ${k+1} · ${q.gain?e(title(q.track)):t('靜默','Silent')}" title="${e(title(q.track))}" ><span>${q.gain?e(title(q.track)):t('靜默','Silent')}</span><span class="compact-name">${q.gain?e(shortTitle(q.track)):t('靜默','Silent')}</span>${wave(q,f.seconds)}</button>`
   }).join('')}</div>`).join('')}<i class="needle" style="left:${now/total(s)*100}%"></i></div></div>${convert?`<div class="row old-score"><span class="sub">${word('legacy')}</span>${convert}</div>`:''}</div>`
 }
 function control(s){
  const f=s.frames[scene],q=trackAt(s,scene,cut),n=q.track%12
  const head=s.mix?`<b class="seq">${letters[cut]}</b><h2>${word('allMusic')} · ${total(s)}s</h2>`:`<b class="seq">${letters[cut]}　/　0${scene+1}</b><h2>${e(desc(f))}</h2>`
  return `<aside class="musicdesk panel flow"><div class="row">${head}${b('preview',art('play',s.mix?word('playFilm'):t('試聽','Audition')),'light small push')}</div>
    <div class="rack-head row"><h3>${t('選擇配樂','Sound library')}</h3><div class="seg push">${b('bank',t('第一輯','Set 1'),'',0,on(!bank))}${b('bank',t('第二輯','Set 2'),'',1,on(bank))}</div></div>
    <div class="records">${media.tracks.map((d,i)=>`<button data-a="track" data-v="${i+bank*12}" aria-pressed="${q.track===i+bank*12}" style="--tone:${d.tone}">
     <img src="${asset('disc'+i+'.webp')}" alt=""><span>${title(i)}</span>${q.track===i+bank*12?icon('check',18):''}</button>`).join('')}</div>
    <div class="mixer flow"><div class="row nowrap"><div class="stretch"><b>${e(title(n))} · ${q.track>=12?'Ⅱ':'Ⅰ'}</b><p class="sub">${clue(t,n)}</p></div>${s.mix?'':b('all',t('貫穿四鏡','All shots'),'small')}</div>
    <label>${t('入點','In')}<input type="range" id="offset" step=".1" min="0" max="${s.mix?maxIn(info(q.track).duration):cap(q.track,f.seconds)}" value="${q.offset}"><output id="out-offset">${q.offset.toFixed(1)}s</output></label>
    <label>${t('音量','Vol')}<input type="range" id="gain" min="0" max="100" value="${q.gain}"><output id="out-gain">${q.gain}%</output></label>
    ${s.mix?loopInfo(c,q,total(s)):''}
    </div><p class="sub">${t('合成錄音只供課堂試用。同一曲風的兩輯錄音各有不同。','Synthetic recordings for classroom use. Each set features a different take on the same styles.')}</p>
   </aside>`
 }
 function comparison(s){
  const at=compareAt??viewer.sheet(s).moments.find(n=>n!==null)??now
  const from=Math.max(0,Math.min(at-2,total(s)-4))
  return [from,from+4]
 }
 function replay(s){
  const changes=cueChanges(s),meaning={track:t('錄音','Recording'),offset:t('入點','In-point'),gain:t('音量','Gain'),silence:t('靜默','Silence')}
  const explain=q=>title(q.track)+' '+(q.track>=12?'Ⅱ':'Ⅰ')+' • '+q.offset.toFixed(1)+'s • '+(q.gain?q.gain+'%':word('muted'))
  const pair=(list,head,i=0)=>`<div class="cue-pair"><div class="sub">${head}</div>${list.map((q,j)=>b('cuePlay',icon('play',15)+' '+letters[j]+'　'+e(explain(q)),'small',s.mix?j:j*4+i)).join('')}</div>`
  const details=fields=>fields.map(k=>meaning[k]).join(' · ')
  const [left,right]=comparison(s)
  const selected=at(s,compareAt??now)[0]
  const body=s.mix?pair(s.mix,`<strong>${left.toFixed(1)}–${right.toFixed(1)} s</strong> ${details(changes[0]?.fields??[])}`):
   [selected,...[0,1,2,3].filter(i=>i!==selected)].map(i=>{
    const f=s.frames[i],begin=start(s,i)
    const head=`<strong>${t('第 '+(i+1)+' 鏡','Shot '+(i+1))} · ${begin}–${begin+f.seconds} s</strong> ${details(changes.find(v=>v.i===i)?.fields??[])}`
    return pair(f.cues,head,i)
   }).join('')
  const muted=s.mix?s.mix.every(q=>!q.gain):s.frames.every(f=>f.cues.every(q=>!q.gain))
  return `<section class="cue-look flow" tabindex="-1"><h3>${word('sameMoment')}</h3>${body}
   ${!changes.length?`<p class="sub">${word(muted?'bothMuted':'sameMix')}</p>`:''}
   <p class="sub">${word(s.mix?'compareTip':'legacyListen')}</p></section>`
 }
 function screening(s){
  const notes=revealed?`<section class="panel flow report">
   <div><h2>${word('twoEndings')}</h2><p class="sub">${word(s.mix?'compareScores':'compareEndings')}</p></div>
   ${replay(s)}${viewer.results(s)}${viewer.rubric(s)}${viewer.history(s)}
   <div class="row tight">${b('nextViewer',art('eye',word('nextViewer')))}${b('blind',word('backToEdit'),'primary push')}</div>
   </section>`:viewer.form(s,cut)
  return `<div class="screening${revealed?' reviewed':''}">${viewport(s)}${notes}</div>`
 }
 function screen(){
  if(!blind)previousCut=cut
  cut=0;blind=true;now=0;compareAt=null;revealed=false
  viewer.enter(get());render();window.scrollTo(0,0)
 }
 function editShot(s){
  const f=s.frames[scene],prompt=f.custom?t('你想觀眾留意畫面的哪一處？','Where should the viewer look?'):t(...questions[f.image])
  const options=(a,list)=>list.map(([zh,en],i)=>b(a,t(zh,en),'small',i,on((f[a]??0)===i))).join('')
  show(t('編輯第 ','Edit shot ')+(scene+1)+t(' 鏡',''),`<div class="shot-lab">
    <section class="flow">
     <div class="shot-monitor"><canvas id="still" width="640" height="360" aria-label="${e(desc(f))}"></canvas>
      ${b('shotPlay',icon('play',22),'ico primary','',`aria-label="${t('預覽這一鏡','Preview this shot')}"`)}</div>
     <p class="director"><b>${desc(f)}</b>　${prompt}</p>
     <label>${t('字幕','Caption')} <span class="sub" id="char-count">${f.caption.length} / 38</span><input id="shot-caption" value="${e(f.caption)}" maxlength="38"></label>
     <label class="shot-length"><b>${t('鏡頭長度','Duration')}</b><input id="shot-seconds" type="range" min="2" max="12" step="1" value="${f.seconds}"><output id="shot-clock">${f.seconds}s</output></label>
     ${f.clip?`<p class="sub">${t('原片段 ','Selection ')}${f.clip}s · ${t('播放速度 ','Speed ')}${(f.clip/f.seconds).toFixed(2)}×</p>`:''}
     <div class="row tight"><b>${t('氣氛','Mood')}</b>${options('light',[['原景','Original'],['無特效','Clear'],['雨幕','Rain'],['暖光','Glow'],['月夜','Night']])}</div>
     <div class="row tight"><b>${t('轉場','Entry')}</b>${options('transition',[['直切','Cut'],['淡入','Fade'],['疊化','Dissolve']].slice(0,scene?3:2))}</div>
    </section>
    <section class="flow">
     <div class="row"><h3>${t('選擇場景','Choose a scene')}</h3><span class="sub push">${t('兩版共用畫面','Shared by A and B')}</span></div>
     <div class="pick-shots">${media.shots.map((name,i)=>`<button data-a="shotImg" data-v="${i}" aria-pressed="${!f.custom&&i===f.image}"><img src="${url({image:i})}" alt=""><span>${t(name,locs[i])}</span></button>`).join('')}</div>
     <label class="upload-pick">${icon('photo')}${t('加入自己的相片或短片','Add a photo or a clip')}<input id="shot-upload" type="file" accept="image/jpeg,image/png,image/webp,video/mp4,video/quicktime,video/webm,.m4v"></label>
     <p class="sub" id="media-status" role="status">${t('相片上限 20 MB。短片 2 至 60 秒，上限 80 MB。只在本機擷取畫面，請使用獲准的素材，避免可識別的人物。','Photos up to 20 MB. Clips 2–60 seconds, up to 80 MB. Processed locally. Use permitted material and avoid identifiable people.')}</p>
    </section>
   </div><div class="row shot-foot">${b('shift',icon('back')+t('前移','Earlier'),'',-1,off(scene===0))}${b('shift',t('後移','Later')+icon('next'),'',1,off(scene===3))}${b('$close',t('完成','Done'),'primary push')}</div>`,{wide:true})
  previewStill(s)
 }
 function paintSelection(s){
  // At a cut boundary the first frame of a dissolve still shows the previous shot.
  // Preview the new subject while editing, but keep exact times when scrubbing.
  const [k,elapsed]=at(s,now)
  const time=!blind&&seek===null&&elapsed===0&&s.frames[k].transition?now+.5:now
  paint($('#film'),s,time,true)
 }
 function previewStill(s){
  const f=s.frames[scene]
  paint($('#still'),s,start(s,scene)+f.seconds*.5,true)
 }
 function useTrack(id,offset=0){
  const s=get(),f=s.frames[scene],q=trackAt(s,scene,cut)
  q.track=id;q.offset=Math.min(offset,s.mix?maxIn(info(id).duration):cap(id,f.seconds))
  if(!q.gain)q.gain=78
  bank=Math.floor(id/12)
  if(change(s,!!s.mix))s.mix?play():play(now,now+f.seconds)
 }
 function useMedia(data,length){
  const s=get(),f=s.frames[scene]
  f.custom=data
  if(length){f.clip=length;duration(f,length)}
  else delete f.clip
  if(change(s)){close();play(now,now+f.seconds)}
 }
 function duration(f,length){
  f.seconds=length
  f.cues?.forEach(y=>y.offset=Math.min(y.offset,cap(y.track,length)))
 }
 function select(k,v=cut){
  const s=get()
  scene=k;cut=v;bank=Math.floor(trackAt(s,k,v).track/12);now=start(s,scene);render()
 }
 function switchMix(s,v){
  if(v===cut)return
  cut=v;bank=Math.floor(s.mix[cut].track/12)
  // Do not re-render the player: render() stops the Web Audio graph. Only the
  // selected lane, active mixer (or listener sheet) and letter have changed.
  ac.switchCut(cut)
  for(const node of area.querySelectorAll('[data-a=cut],[data-a=mix]'))node.setAttribute('aria-pressed',String(+node.dataset.v===cut))
  $('.take').textContent='●　'+(blind?t('試映','Screen'):t('剪輯','Cut'))+' '+letters[cut]
  if(!blind)$('.musicdesk').outerHTML=control(s)
  else if(!revealed)$('.audience').outerHTML=viewer.form(s,cut)

 }
 function change(s,stay=false){
  revealed=false
  if(!stay)now=start(s,scene)
  return set(s)
 }
 function action(a,v){
  const s=get(),f=s.frames[scene],q=trackAt(s,scene,cut)
  if(exporting){
   if(a==='play'||a==='cancelMovie'){
    ac.stop()
    if(recordings.has(cut))recordings.open(cut,true)
    else say(word('takeCancelled'))
   }
   return
  }
  if(a==='listen')return ear.open(bank)
  if(a.startsWith('ear'))return ear.action(a,v)
  if(a.startsWith('trim'))return files.action(a,v)
  if(a==='restart')return play()
  if(a==='play'){
   if(ac.playing())return ac.stop()
   if(s.mix)return play(now>=total(s)-.05?0:now)
   const from=seek!==null&&seek<total(s)-.05?seek:0;return play(from)
  }
  if(a==='preview'||a==='shotPlay'){
   if(a==='preview'&&s.mix)return play()
   if(a==='shotPlay')close()
   const from=start(s,scene);return play(from,from+f.seconds)
  }
  if(s.mix&&(a==='mix'||a==='cut'))return switchMix(s,+v)
  if(a==='cut'){
   const run=ac.playing();ac.stop()
   if(blind){cut=+v;now=0;render()}else select(scene,+v)
   if(run)play()
   return
  }
  if(a==='scene')return select(+v)
  if(a==='slot')return select(+v%4,Math.floor(+v/4))
  if(a==='bank'){bank=+v;return render()}
  if(a==='track')return useTrack(+v,q.track===+v?q.offset:0)
  if(a==='convert'&&!s.mix&&!c.idx()){
   ac.stop()
   if(!confirm(word('confirmWhole')))return
   wholeFilm(s,scene);scene=0
   return change(s)
  }
  if(a==='all'&&!s.mix){
   spreadCue(s,cut,q,info(q.track).duration-.04)
   if(change(s))play()
   return
  }
  if(a==='shot'){ac.stop();seek=null;progress(start(s,scene),false);paintSelection(s);return editShot(s)}
  if(['shotImg','duration','shift','light','transition'].includes(a)){
   const scroll=c.dialog.scrollTop
   if(a==='light'||a==='transition')f[a]=+v
   if(a==='shotImg'){f.image=+v;f.custom='';delete f.clip}
   if(a==='duration')duration(f,+v)
   if(a==='shift'){
    [s.frames[scene],s.frames[scene+(+v)]]=[s.frames[scene+(+v)],f];scene+=+v
    if(s.frames[0].transition===2)s.frames[0].transition=1
   }
   change(s);editShot(s)
   c.dialog.scrollTop=scroll
   const focus=a==='duration'?'#shot-seconds':`[data-a="${a}"][data-v="${v}"]`
   $(focus,c.dialog)?.focus({preventScroll:true})
   return
  }
  if(a==='blind'){
   if(!blind)return screen()
   blind=false;cut=previousCut;now=start(s,scene);bank=Math.floor(trackAt(s,scene,cut).track/12)
   revealed=false;render();window.scrollTo(0,0);return
  }
  if(a==='nextViewer'&&revealed)return screen()
  if(a==='vote'&&blind&&!revealed)return viewer.choose(cut,+v)
  if(a==='mark'&&blind&&!revealed){
   compareAt=Math.round(now*10)/10
   return viewer.pin(cut,now)
  }
  if(a==='clearPin'&&blind&&!revealed){
   compareAt=null
   return viewer.pin(+v,null,cut)
  }
  if(a==='point'&&revealed)return viewer.score(+v)
  if((a==='moment'||a==='evidencePlay')&&blind){
   const source=a==='moment'?+v:Math.floor(+v/2)
   const at=viewer.sheet(s).moments[source]
   if(at===null||at===undefined)return
   ac.stop();cut=+v%2;compareAt=Math.min(total(s),at)
   const [from,to]=comparison(s)
   now=from;render()
   return play(from,to)
  }
  if(a==='cuePlay'&&revealed){
   if(s.mix){
    const [from,to]=comparison(s)
    ac.stop();cut=+v;now=from;render()
    return play(from,to)
   }
   const k=+v%4
   ac.stop();cut=Math.floor(+v/4);now=start(s,k);compareAt=now;seek=null;render()
   play(now,now+s.frames[k].seconds)
   return
  }
  if(a==='other'){cut=1-cut;now=0;render();play();return}
  if(a==='reveal'&&blind){
   compareAt=compareAt??viewer.sheet(s).moments.find(n=>n!==null)??now
   revealed=true;render()
   $('.cue-look').focus({preventScroll:true})
   if($('.cue-pair').getBoundingClientRect().bottom>innerHeight)$('.report').scrollIntoView({block:'start',behavior:'instant'})
   return
  }
  if(a==='movieJump')return recordings.jump(cut,v)
  if(a==='downloadMovie')return recordings.save(cut)
  if(a==='reviewMovie')return recordings.open(cut)
  if(a==='retake'){const fps=recordings.rate(cut);close();return play(0,total(s),'video',fps)}
  if(a==='export'){
   ac.stop()
   return show(t('匯出版本 ','Export cut ')+letters[cut],`<div class="flow"><p>${recorderSupported()?t('錄影按原速進行。請保持分頁開啟，完成後可回放、重錄或下載。','Stay on this tab while the film records in real time. Review it before saving or recording again.'):t('此瀏覽器未能錄影。請下載 WAV 混音或儲存整份作品。','Video recording is unavailable here. Download the WAV mix or save your project.')}</p>
   ${recordings.has(cut)?b('reviewMovie',art('eye',word('lastTake')),'light'):''}
   ${b('render',art('play',t('有聲影片','Video with audio'))+' · '+total(s)+'s','primary','video',off(!recorderSupported()))}
   ${b('render',art('note',t('只下載混音','Download mix'))+' · WAV','','wav')}
   ${b('$save',art('save',t('兩版可編輯作品','Editable project with both cuts')))}
   <p class="sub">${t('影片格式視乎瀏覽器而定。僅供課堂試用，公開分享前請先核實錄音及影像使用權。','Format depends on your browser. Classroom use only. Verify media rights before sharing.')}</p></div>`)
  }
  if(a==='render'){close();return play(0,total(s),v)}
 }
 return {
 render(s){
  return `<div class="block-cap"><div class="row story-name">${blind?'<span class="chip">'+t('盲看試映會','Blind screening')+'</span>':tabs([t('黃昏碼頭','At the pier')])}<strong class="sub"><span class="shot-count">${t('四鏡短片','4 shots')}　·　</span>${total(s)}s</strong>
   ${blind?'':`<span class="question">${c.idx()?t('起步前突然安靜下來，感覺如何？','What if the music stops before the race?'):t('船快靠岸，她等到人了嗎？','Will they meet when the ferry docks?')}</span>`}</div>
   <div class="row tight film-actions">
    ${blind?'':b('listen',art('note',word('guessGenre')),'ear-start')}
    ${b('blind',art(blind?'left':'eye',blind?word('backToEdit'):t('盲看試映','Screen')),'light')}
    ${blind?'':b('export',art('save',t('匯出','Export')),'primary')}</div></div>
   ${blind?screening(s):`<div class="rows"><div class="flow">${viewport(s)}${timeline(s)}${viewer.history(s,true)}</div>${control(s)}</div>`}`
 },
 action,screen,screening:()=>blind,busy:()=>exporting,
 leaveScreen(){if(blind){blind=revealed=false;cut=previousCut;bank=Math.floor(trackAt(get(),scene,cut).track/12);now=start(get(),scene)}},
 before(){seek=null;ac.stop()},enter(index,type){
  const keep=type==='undo'||type==='redo'
  const s=type==='reset'?initial(index):get()
  if(!keep){scene=index?2:s.mix?0:3;cut=index?1:0;ear.reset()}
  recordings.clear();compareAt=null
  if(keep&&blind){
   if(viewer.fresh(s)||JSON.stringify(timing.frames)!==JSON.stringify(s.frames)||JSON.stringify(timing.mix)!==JSON.stringify(s.mix)){revealed=false}
   now=0;return
  }
  bank=Math.floor(trackAt(s,scene,cut).track/12)
  now=start(s,scene);blind=revealed=false
 },
 mount(s){
  timing=s;paintSelection(s)
  for(const shot of area.querySelectorAll('.shot')){
   const k=+shot.dataset.frame
   paint($('canvas',shot),s,start(s,k)+s.frames[k].seconds*.5,true)
  }
 },
 input(el){
  if(el.id?.startsWith('trim-'))return files.input(el)
  const s=get(),f=s.frames[scene]
  if(el.id==='movie-time'){
   const position=+el.value
   ac.stop();seek=position;progress(position,false);paint($('#film'),s,position,true)
   if(blind&&revealed){compareAt=position;$('.cue-look').outerHTML=replay(s)}
  }
  if(['offset','gain'].includes(el.id)){
   ac.stop();$('#out-'+el.id).value=el.id==='gain'?el.value+'%':Number(el.value).toFixed(1)+'s'
  }
  if(el.id==='shot-seconds')$('#shot-clock').value=el.value+'s'
  if(el.id==='reason'&&blind&&!revealed)viewer.editNote(cut,el.value)
  if(el.id==='shot-caption'){
   f.caption=el.value;set(s,false)
   $('#char-count').textContent=el.value.length+' / 38'
   previewStill(s);paintSelection(s)
   const thumb=$(`.shot[data-frame="${scene}"] canvas`)
   paint(thumb,s,start(s,scene)+f.seconds*.5,true)
  }
 },
 async change(el){
  const s=get(),f=s.frames[scene]
  if(['offset','gain'].includes(el.id)){
   const active=el===document.activeElement
   trackAt(s,scene,cut)[el.id]=+el.value;change(s,!!s.mix)
   if(active)$('#'+el.id)?.focus({preventScroll:true})
  }
  if(el.id==='shot-seconds')return action('duration',el.value)
  if(el.id==='shot-upload'&&el.files[0])return files.choose(el,f)
 },
 reading(s){return blind&&!revealed?'':viewer.reading(s,blind)},
 steps:()=>blind?(revealed?[
  ['.cue-look',word('guideEvidence'),word(timing.mix?'guideMatch':'guideAround')],
  ['.peer',word('guideScore'),word('guideCriteria')]
 ]:[
  ['.transport',word('guideBoth'),word(timing.mix?'guideFirstLong':'guideFirst')],
  ['.evidence-mark',word('guideMark'),word('guideSeek')],
  ['.audience-actions',word('guideRespond'),word('guideListen')]
 ]):
 [['.transport',word('guideScene'),word(c.idx()?'guideRace':timing.mix?'guidePier':'guideLegacy')],
 ['.tracks',word(timing.mix?'guideTracks':'guideSlot'),word(timing.mix?'guidePickB':c.idx()?'guidePickRace':'guideLegacy')],
 ['.strip-head',word('guideCut'),word('guidePicture')],
 ['.ear-start',word('guessGenre'),word('guideGuess')],
 ['.records',word(timing.mix?'allMusic':'guideMusic'),word(timing.mix?'guideFullMix':'guideMix')],
 ['.film-actions',word('guideDeliver'),word('guideOutput')]]
 }
}
