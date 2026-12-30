import {rounds} from './profile.mjs'
import media from './media.json' with {type:'json'}

const english=[
 'Listen for piano and saxophone colours trading phrases over a walking bass.',
 'Listen for the crisp snaps between rounded keyboard and bass sounds.',
 'Pick out a repeating, distorted guitar figure against the drums and cymbals.',
 'A repeating kick and snare frame short, scratch-like sounds.',
 'Follow the long, singable tune over sustained chords and a slow drum beat.',
 'Listen for the piano bass alternating with lighter chords under a rising and falling tune.',
 'Compare high and low bowed strings. Short, shared notes alternate with longer strokes.',
 'A clear pluck dies away. Listen for quick repeated plucks between longer notes.',
 'A sustained, wavering bowed sound slides between pitches.',
 'Listen for soft guitar chords offset against the bass and a light flute sound.',
 'Listen for the prominent bass and clipped chords between beats.',
 'Count a kick on each of four beats, with electronic bass and offbeat hi-hat.'
]
export const clue=(t,id)=>t(media.tracks[id%12].clue,english[id%12])
const offsets=[6,4,4,4,6,3,5,2,3,4,3,5]
const inPoint=n=>offsets[n%12]

// Listening is rehearsal. Only an explicit "Use" writes into the project.
export function listening(c,ac,title,target,apply){
 const {b,t,asset,icon,show,close,off,$,dialog}=c
 let game=null,position=0,bank=0,playing=-1
 const card=(n,caption)=>`<img src="${asset('disc'+n%12+'.webp')}" alt=""><b>${n%12===1?t('當代節奏藍調','R&B'):title(n)}</b><span>${caption}</span>`
 const current=()=>game[position]
 function reset(){game=null;position=0;playing=-1}
 function open(set){
  ac.stop()
  if(!game||bank!==set){bank=set;position=0;game=rounds(bank)}
  page()
 }
 function page(focus){
  const r=current()
  const count=game.filter(q=>q.guess===q.answer).length
  const header=`<div class="ear-head row"><strong>${t('答對','Matched')} ${count} / 4</strong>
    <span>${bank?t('第二輯','Set 2'):t('第一輯','Set 1')}</span>
    <div class="ear-marks push" aria-hidden="true">${game.map((q,i)=>`<i class="${i===position?'current':''}">${q.guess===null?i+1:icon(q.guess===q.answer?'check':'x',16)}</i>`).join('')}</div></div>`
  const replay=(track,label)=>b('earListen',icon('play')+'<span>'+label+'</span>','ear-player',track)
  let body
  if(r){
   const answered=r.guess!==null
   const instruction=t('先聽六秒音樂，再選最相近的一張唱片。','Listen to six seconds, then pick the closest match.')
   body=`<div class="ear-prompt">
      <h3>${answered?(r.guess===r.answer?t('聽出來了！','You got it!'):t('再聽聽兩者的分別','Listen for the difference')):t('你聽到哪種曲風或音色？','Which genre or sound do you hear?')}</h3>
      <p class="sub">${answered?(c.get().mix?c.word('quizResult'):t('點選唱片可重聽和比較。','Tap any cover to compare excerpts.')):instruction}</p>
    </div>
    <div class="ear-controls row">${replay(r.answer,answered||r.heard?t('重聽題目','Replay mystery'):t('播放題目','Play mystery'))}
     <div class="ear-meter" aria-hidden="true"><i></i></div>
     ${!answered?b('earHint',t('提示','Hint'),'small') :''}
    </div>
    <p id="ear-status" role="status" class="sub" hidden></p>
    <div class="ear-cards">${r.cards.map((n,i)=>{
     const result=n===r.answer?t('示例配對','Match'):n===r.guess?t('你的選擇','Your pick'):t('比較','Compare')
     return `<button data-a="${answered?'earListen':'earGuess'}" data-v="${n}" ${off(!r.heard)} class="${answered?(n===r.answer?'match':n===r.guess?'picked':''):''}">
       ${card(n,answered?icon('play',16)+result:'ABC'[i])}</button>`
    }).join('')}</div>
    ${answered?`<div class="ear-feedback flow" role="status"><div><strong>${title(r.answer)}　</strong>${clue(t,r.answer)}</div>
      ${r.answer===r.guess?'':`<div><strong>${title(r.guess)}　</strong>${clue(t,r.guess)}</div>`}</div>
      <div class="row ear-actions">${b('earUse',t('配到 ','Use on ')+target(),'light',r.answer)}
      ${b('earNext',(position===3?t('查看結果','Results'):t('下一題','Next'))+icon('arrow'),'primary push')}</div>`:
     `<p class="inset ear-clue" id="ear-clue" ${r.hint?'':'hidden'}>${clue(t,r.answer)}</p>`}`
  }else{
   body=`<div class="ear-prompt"><h3>${t('哪一段最適合你的故事？','Which track fits your story?')}</h3>
    <p class="sub">${c.get().mix?c.word('quizMusic'):t('重聽四段，再為一個鏡頭選配樂。','Review the four excerpts and score one shot.')}</p></div>
    <p id="ear-status" role="status" class="sub" hidden></p>
    <div class="ear-results flow">${game.map(q=>`<div class="row nowrap">
      <img src="${asset('disc'+q.answer%12+'.webp')}" alt="">
      <div class="stretch"><strong>${title(q.answer)}</strong><p class="sub">${q.guess===q.answer?t('答對了','Matched'):t('你選了 ','You chose ')+title(q.guess)}</p></div>
      ${b('earListen',icon('play'),'ico',q.answer,'aria-label="'+t('重聽 ','Replay ')+title(q.answer)+'"')}
      ${b('earUse',t('選用','Use'),'light small',q.answer,'aria-label="'+t('選用 ','Use ')+title(q.answer)+'"')}
    </div>`).join('')}</div>
    <div class="row ear-actions"><span>${t('選用後配到 ','Use on ')}${target()}</span>${b('earAgain',t('再玩一次','Play again'),'primary push')}</div>`
  }
  show(t('聽歌猜曲風','Guess the genre')+(r?'　'+(position+1)+' / 4':''),`<div class="ear flow">${header}${body}
    <p class="sub">${t('合成錄音可能混合多種風格。答案依照這套唱片的標籤。','Synthetic recordings can blend styles. Matches use the labels of this collection.')}</p></div>`,
    {wide:true,focus:focus||'[data-a=earListen]',done:()=>ac.stop()})
 }
 function sample(n){
  if(playing===n)return ac.stop()
  const r=current()
  ac.sample(n,inPoint(n),(state,amount)=>{
   const root=$('.ear',dialog)
   if(!root)return
   playing=state==='stop'||state==='error'?-1:n
   const button=$('.ear-player',root),meter=$('.ear-meter i',root)
   if(meter)meter.style.width=(amount*100)+'%'
   const status=$('#ear-status',root)
   status.hidden=state!=='error'&&state!=='loading'
   if(!status.hidden)status.textContent=state==='error'?t('未能播放，請檢查聲音設定後再試。','Check audio settings and try again.'):t('正在讀取音樂…','Loading audio…')
   for(const el of root.querySelectorAll('[data-a=earListen]')){
    const active=+el.dataset.v===playing
    if(el.getAttribute('aria-pressed')!==String(active)){
     el.setAttribute('aria-pressed',active)
     if(el.classList.contains('ico')||el===button)el.querySelector('svg').outerHTML=icon(active?'stop':'play')
    }
   }
   if(button){
    const label=playing===r.answer?t('停止','Stop'):r.heard?t('重聽題目','Replay mystery'):t('播放題目','Play mystery')
    const span=button.querySelector('span')
    if(span.textContent!==label)span.textContent=label
   }
   if(r&&!r.heard&&state==='playing'&&amount>=.075){
    r.heard=true
    for(const el of root.querySelectorAll('[data-a=earGuess]'))el.disabled=false
   }
  })
 }
 function action(a,v){
  if(!game)return
  const r=current(),n=Number(v)
  if(a==='earListen')return sample(n)
  if(a==='earHint'&&r){
   r.hint=!r.hint
   $('#ear-clue',dialog).hidden=!r.hint
   $('[data-a=earHint]',dialog).setAttribute('aria-pressed',r.hint)
  }
  if(a==='earGuess'&&r?.heard&&r.guess===null&&r.cards.includes(n)){
   r.guess=n
   page('[data-a=earNext]')
  }
  if(a==='earNext'&&r&&r.guess!==null){position++;page()}
  if(a==='earAgain'){reset();open(bank)}
  if(a==='earUse'&&game.some(q=>q.guess!==null&&q.answer===n)){close();apply(n,inPoint(n))}
 }
 return {open,action,reset}
}
