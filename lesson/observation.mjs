// Hillman accepts at most 240 UTF-16 units per observation. Keep both cuts
// and the operator's original text. Only the copy sent to the card is short.
const limit=240
const segments=typeof Intl.Segmenter==='function'?new Intl.Segmenter(undefined,{granularity:'grapheme'}):null
function excerpt(text,n){
 if(text.length<=n)return text
 if(n<=0)return ''
 let kept=''
 // Older browsers can keep a whole word or a CJK character. A run of emoji
 // stays together there too, even if the run is too long to include at all.
 const groups=segments?segments.segment(text):text.match(/[\p{Script=Han}\s]|[^\p{Script=Han}\s]+/gu)??[]
 for(const part of groups){
  const token=typeof part==='string'?part:part.segment
  if(kept.length+token.length>=n)break
  kept+=token
 }
 return kept.trimEnd()+'…'
}
export function observation(lines,suffix=''){
 // Every heading (cut, time and feeling) is reserved first. Unused room from
 // a short note is available to a longer answer.
 const heads=lines.map(([heading])=>heading)
 let remaining=limit-heads.join('\n').length-suffix.length
 const order=lines.map(([_,body],i)=>({body,i})).sort((a,b)=>a.body.length-b.body.length)
 order.forEach(({body,i},j)=>{
  const piece=excerpt(body,Math.floor(remaining/(lines.length-j)))
  heads[i]+=piece
  remaining-=piece.length
 })
 return heads.join('\n')+suffix
}

export function missionReading(entries,place,word,ticket=false){
 const lines=entries.flatMap((r,i)=>{
  if(place>=0&&i!==place)return []
  const row=r.best&&(ticket||r.feelings.every(n=>n<0))?r.best:r
  return row.feelings.some(n=>n>=0)?[{i,row}]:[]
 })
 const brief=lines.length>1
 return observation(lines.map(({i,row})=>{
  const details=row.feelings.map((n,j)=>{
   if(n<0)return ''
   const label=word('feeling'+i+n)
   // Every choice starts with a mood, followed by the reason.
   return 'AB'[j]+' '+(brief?label.split(/[\s，]/u,1)[0]:label)
  }).filter(Boolean)
  if(row.story>=0)details.push(word((brief?'closing':'coda')+i+row.story))
  return [word('stop'+i)+' · ',details.join(' · ')]
 }))
}
