import {exact,integer} from './work.mjs'
import {maxIn} from './score.mjs'
import {validJourney} from './journey.mjs'
import media from './media.json' with {type:'json'}
export const key=id=>media.tracks[id%12].id+(id>=12?'-b':'-a')
export const info=id=>media.times[key(id)]
export const cue=(track,offset=0,gain=78)=>({track,offset,gain})
// Pier has a single picture edit and two independent full-length soundtracks.
// Old projects and the silence exercise keep their original per-shot cues.
export const initial=i=>({
 frames:(i?[3,4,2,5]:[6,3,1,0]).map((image,k)=>({
   image,custom:'',seconds:i?3:6+k,caption:'',
   ...(i?{cues:[cue(2,3*k),cue(2,3*k,k===2?0:78)]}:{}),
   ...(!i&&k>=2?{light:2}:{}),...(!i&&k%2?{transition:2}:{})
 })),
 ...(i?{}:{mix:[cue(0),cue(8)]}),
 notes:['',''],vote:['','']})
export const trackAt=(s,k,cut)=>(s.mix??s.frames[k].cues)[cut]
// Opt in only. The notebook records this as one reversible edit.
export function wholeFilm(s,k){
 if(s.mix)return
 s.mix=s.frames[k].cues.map(q=>cue(q.track,0,q.gain))
 for(const f of s.frames)delete f.cues
}
const pair=(v,n)=>Array.isArray(v)&&v.length===2&&v.every(t=>typeof t==='string'&&t.length<=n)
const marks=a=>Array.isArray(a)&&a.length===2&&a.every(t=>t===null||Number.isFinite(t)&&integer(t*10,0,480))
function validReview(r){
 return !!(exact(r,['moments','score','past'])&&marks(r.moments)&&integer(r.score,0,7)&&Array.isArray(r.past)&&
   r.past.every(p=>exact(p,['notes','vote','moments','score'])&&pair(p.notes,360)&&pair(p.vote,40)&&marks(p.moments)&&integer(p.score,0,7)))
}
const validCues=a=>Array.isArray(a)&&a.length===2&&a.every(c=>
 exact(c,['track','offset','gain'])&&integer(c.track,0,23)&&Number.isFinite(c.offset)&&c.offset>=0&&c.offset<=120&&integer(c.gain,0,100))
export function valid(s,task=0){
 const review=Object.hasOwn(s||{},'review'),whole=Object.hasOwn(s||{},'mix')
 const journey=Object.hasOwn(s||{},'journey')
 return !!(exact(s,['frames','notes','vote',...(whole?['mix']:[]),...(review?['review']:[]),...(journey?['journey']:[])])&&
   (!journey||task===0&&validJourney(s.journey))&&
   (!review||validReview(s.review))&&(!whole||task===0&&validCues(s.mix)&&s.mix.every(q=>q.offset<=maxIn(info(q.track).duration)))&&
   pair(s.notes,360)&&pair(s.vote,40)&&Array.isArray(s.frames)&&s.frames.length===4&&
   s.frames.every(f=>validFrame(f,whole)))
}
function validFrame(f,whole){
 if(!f||typeof f!=='object')return false
 const extra=['clip','light','transition'].filter(k=>Object.hasOwn(f,k))
 return exact(f,['image','custom','seconds','caption',...(whole?[]:['cues']),...extra])&&
   integer(f.image,0,7)&&typeof f.custom==='string'&&f.custom.length<515000&&
   (!f.custom||/^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/=]+$/.test(f.custom))&&
   integer(f.seconds,2,12)&&typeof f.caption==='string'&&f.caption.length<=38&&
   (whole||validCues(f.cues))&&(!extra.includes('clip')||!!f.custom&&integer(f.clip,2,12))&&
   (!extra.includes('light')||integer(f.light,0,4))&&
   (!extra.includes('transition')||integer(f.transition,0,2))
}
export const total=s=>s.frames.reduce((a,f)=>a+f.seconds,0)
export const start=(s,k)=>total({frames:s.frames.slice(0,k)})

// A new listener sees a blank sheet without mutating a saved file. Archive the
// previous response only on the first actual edit, never on opening a screening.
export function response(s,blank=false){
 if(blank)return {notes:['',''],vote:['',''],moments:[null,null],score:0}
 return {notes:s.notes.slice(),vote:s.vote.slice(),moments:s.review?.moments.slice()??[null,null],score:s.review?.score??0}
}
export function hasResponse(s){
 return !!(s.notes.some(Boolean)||s.vote.some(Boolean)||s.review?.moments.some(v=>v!==null)||s.review?.score)
}
const ensure=s=>s.review??={moments:[null,null],score:0,past:[]}
export function beginResponse(s){
 if(!hasResponse(s))return
 const old=response(s)
 s.review={moments:[null,null],score:0,past:[...(s.review?.past??[]),old]}
 s.notes=['',''];s.vote=['','']
}
export function markMoment(s,cut,time){
 if(integer(cut,0,1)&&Number.isFinite(time))ensure(s).moments[cut]=Math.round(Math.max(0,Math.min(time,total(s)))*10)/10
}
export function clearMoment(s,cut){
 if(s.review&&integer(cut,0,1))s.review.moments[cut]=null
}
export function rate(s,i){
 if(integer(i,0,2))ensure(s).score^=1<<i
}
export const points=score=>[1,2,4].filter(bit=>score&bit).length
export function at(s,seconds){
 let t=Math.max(0,seconds),i=0
 while(i<3&&t>=s.frames[i].seconds){t-=s.frames[i++].seconds}
 return [i,Math.min(t,s.frames[i].seconds)]
}
export function wavePCM(audio){
 const ch=audio.numberOfChannels,l=audio.length,n=44+l*2*ch,b=new ArrayBuffer(n),w=new DataView(b)
 const label=(i,a)=>[...a].forEach((x,k)=>w.setUint8(i+k,x.charCodeAt(0)))
 const u=(i,x)=>w.setUint32(i,x,true),v=(i,x)=>w.setUint16(i,x,true)
 label(0,'RIFF');u(4,n-8);label(8,'WAVEfmt ');u(16,16);v(20,1);v(22,ch);u(24,audio.sampleRate);u(28,audio.sampleRate*2*ch);v(32,ch*2);v(34,16);label(36,'data');u(40,n-44)
 for(let c=0;c<ch;c++){const data=audio.getChannelData(c);for(let i=0;i<l;i++)w.setInt16(44+2*(i*ch+c),Math.round(Math.min(1,Math.max(-1,data[i]))*32767),true)}
 return b
}

// A second recording of the same genre is still a different sound.
// Differences between two silent cues are inaudible.
export function cueChanges(s){
 const pairs=s.mix?[s.mix]:s.frames.map(f=>f.cues)
 return pairs.flatMap(([a,b],index)=>{
  const i=s.mix?-1:index
  if(!a.gain&&!b.gain)return []
  if(!a.gain||!b.gain)return [{i,fields:['silence']}]
  const fields=['track','offset','gain'].filter(k=>a[k]!==b[k])
  return fields.length?[{i,fields}]:[]
 })
}

// A local clip is a JPEG contact sheet at 10 frames/s, five cells across.
// Retiming the shot changes its speed, preserving the selected source interval.
export function cell(f,elapsed){
 if(!f.clip)return [0,0,1,1]
 const n=Math.max(0,Math.min(10*f.clip-1,Math.floor(elapsed*f.clip*10/f.seconds)))
 return [n%5,Math.floor(n/5),5,f.clip*2]
}

export function rounds(bank){
 const deck=Array.from({length:12},(_,i)=>i+bank*12)
 for(let n=deck.length;n>1;n--){
  const j=Math.floor(Math.random()*n)
  ;[deck[n-1],deck[j]]=[deck[j],deck[n-1]]
 }
 return Array.from({length:4},(_,i)=>{
  const cards=deck.slice(i*3,i*3+3)
  return {cards,answer:cards[Math.floor(Math.random()*3)],heard:false,guess:null}
 })
}

// Shift back if a late in-point would force an avoidable jump in playback.
export function spreadCue(s,cut,q,available){
 let offset=Math.min(q.offset,Math.max(0,Math.floor((available-total(s))*10)/10))
 for(const f of s.frames){
  if(offset+f.seconds>available)offset=0
  f.cues[cut]={...q,offset}
  offset=Math.round((offset+f.seconds)*10)/10
 }
}
