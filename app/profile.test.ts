import {it,expect} from 'vitest'
it('uses one cut list, distinct audio, exact limits and playable PCM',async()=>{
 const file='../lesson/profile.mjs'
 const {initial,valid,total,at,start,wavePCM}=await import(file)
 const s=initial(0)
 expect(valid(s)).toBe(true)
 expect(total(s)).toBe(30)
 expect(at(s,6)).toEqual([1,0])
 expect(at(s,30)).toEqual([3,9])
 s.frames[0].seconds=5
 expect(start(s,3)).toBe(20)
 s.mix[0].gain=33
 expect(s.mix[1].gain).toBe(78)
 s.frames[0].custom='javascript:alert(1)'
 expect(valid(s)).toBe(false)
 const out=wavePCM({numberOfChannels:2,length:3,sampleRate:44100,getChannelData:()=>[-1,0,1]})
 expect(out.byteLength).toBe(56)
 expect(new DataView(out).getUint32(40,true)).toBe(12)
})

it('isolates audible differences for a blind comparison',async()=>{
 const path='../lesson/profile.mjs'
 const {initial,cueChanges}=await import(path)
 const s=initial(1)
 expect(cueChanges(s)).toEqual([{i:2,fields:['silence']}])
 s.frames[2].cues[0].gain=0
 s.frames[2].cues[0].track=7
 expect(cueChanges(s)).toEqual([])
 s.frames[1].cues[0].offset+=1
 expect(cueChanges(s)).toEqual([{i:1,fields:['offset']}])
})


it('keeps four listening questions distinct and covers the artwork of all twelve genres',async()=>{
 const file='../lesson/profile.mjs'
 const {rounds}=await import(file)
 for(const set of [0,1]){
  const game=rounds(set)
  expect(game).toHaveLength(4)
  const deck=game.flatMap((r:{cards:number[]})=>r.cards)
  expect(new Set(deck).size).toBe(12)
  for(const round of game){
   expect(round.cards).toHaveLength(3)
   expect(round.cards).toContain(round.answer)
   expect(round.answer).toBeGreaterThanOrEqual(set*12)
   expect(round.answer).toBeLessThan((1+set)*12)
  }
 }
})

it('accepts legacy projects, bounded film strips and effects, and rejects unsafe media fields',async()=>{
 const file='../lesson/profile.mjs'
 const {initial,valid,cell}=await import(file)
 const state=initial(0),f=state.frames[0]
 expect(valid(state)).toBe(true)
 Object.assign(f,{seconds:3,clip:3,light:2,transition:1})
 expect(valid(state)).toBe(false)
 f.custom='data:image/jpeg;base64,/9j/2Q=='
 expect(valid(state)).toBe(true)
 expect(cell(f,0)).toEqual([0,0,5,6])
 expect(cell(f,1.1)).toEqual([1,2,5,6])
 expect(cell(f,3)).toEqual([4,5,5,6])
 f.seconds=5
 expect(cell(f,2.5)).toEqual([0,3,5,6])
 for(const prop of [{light:6},{clip:1},{clip:13},{clip:3.1},{transition:3},{clipURL:'https://outside.invalid'},{custom:'data:video/mp4;base64,AAAA'}]){
  const bad=structuredClone(state)
  Object.assign(bad.frames[0],prop)
  expect(valid(bad)).toBe(false)
 }
})

it('fills a cut with consecutive in-points and leaves the other mix alone',async()=>{
 const file='../lesson/profile.mjs'
 const {initial,spreadCue}=await import(file)
 const state=initial(1)
 const other=state.frames.map((f:{cues:object[]})=>f.cues[1])
 spreadCue(state,0,{track:5,gain:71,offset:5.4},13)
 expect(state.frames.map((f:{cues:{offset:number}[]})=>f.cues[0].offset)).toEqual([1,4,7,10])
 expect(state.frames.map((f:{cues:object[]})=>f.cues[1])).toEqual(other)
 state.frames.forEach((f:{seconds:number})=>f.seconds=5)
 spreadCue(state,0,{track:5,gain:71,offset:5.4},13)
 expect(state.frames.map((f:{cues:{offset:number}[]})=>f.cues[0].offset)).toEqual([0,5,0,5])
})

it('opens the same 30 s film with two uninterrupted scores, each independent of the pictures',async()=>{
 const path='../lesson/profile.mjs'
 const {initial,cueChanges,start,total,valid,trackAt}=await import(path)
 const film=initial(0)
 expect(film.frames.map((f:{image:number})=>f.image)).toEqual([6,3,1,0])
 expect(film.frames[1].transition).toBe(2)
 expect(film.frames[3]).toMatchObject({light:2,transition:2,seconds:9})
 expect(film.mix).toEqual([{track:0,offset:0,gain:78},{track:8,offset:0,gain:78}])
 expect([0,1,2,3].map(k=>start(film,k))).toEqual([0,6,13,21])
 expect(total(film)).toBe(30)
 expect(cueChanges(film)).toEqual([{i:-1,fields:['track']}])
 expect(valid(film)).toBe(true)
 expect(valid(film,1)).toBe(false)
 const impossible=structuredClone(film)
 impossible.mix[1].offset=100
 expect(valid(impossible)).toBe(false)
 const before=structuredClone(film.mix)
 film.frames.reverse()
 film.frames[0].seconds=12
 expect(trackAt(film,2,1)).toEqual(before[1])
 expect(film.mix).toEqual(before)
 film.mix[0].gain=0
 expect(cueChanges(film)).toEqual([{i:-1,fields:['silence']}])
 film.mix[1].gain=0
 expect(cueChanges(film)).toEqual([])
 film.frames[0].cues=before
 expect(valid(film)).toBe(false)
 delete film.frames[0].cues
 film.mix=[before[0]]
 expect(valid(film)).toBe(false)
})

it('preserves old edits and supports a reversible whole-film conversion',async()=>{
 const path='../lesson/profile.mjs'
 const {initial,valid,wholeFilm,trackAt}=await import(path)
 const old=initial(1)
 old.frames[3].cues[1]={track:8,gain:52,offset:1.2}
 old.notes[1]='long sound'
 const saved=structuredClone(old)
 expect(valid(old)).toBe(true)
 expect(trackAt(old,3,1)).toEqual(saved.frames[3].cues[1])
 wholeFilm(old,3)
 expect(old.mix).toEqual([{track:2,gain:78,offset:0},{track:8,gain:52,offset:0}])
 expect(old.notes).toEqual(saved.notes)
 expect(old.frames.some((f:object)=>'cues' in f)).toBe(false)
 expect(valid(old)).toBe(true)
})

it('retimes a 120-frame clip, retains the final frame and validates a 48 s film',async()=>{
 const file='../lesson/profile.mjs'
 const {initial,valid,cell,markMoment}=await import(file)
 const movie=initial(0)
 for(const f of movie.frames)Object.assign(f,{clip:12,seconds:12,custom:'data:image/jpeg;base64,/9j/2Q=='})
 markMoment(movie,0,47.94);markMoment(movie,1,49)
 expect(movie.review.moments).toEqual([47.9,48])
 expect(valid(movie)).toBe(true)
 const f=movie.frames[0]
 expect(cell(f,11.99)).toEqual([4,23,5,24])
 f.seconds=3
 expect(cell(f,1.5)).toEqual([0,12,5,24])
 expect(cell(f,3)).toEqual([4,23,5,24])
 f.seconds=13;expect(valid(movie)).toBe(false)
})

it('keeps continuous source time at every picture cut and when seeking into a loop',async()=>{
 const file='../lesson/score.mjs'
 const {soundtrack,sliceScore,weight,maxIn}=await import(file)
 const {default:media}=await import('../lesson/media.json')
 const cues=Object.values(media.times)
 expect(cues).toHaveLength(24)
 for(const duration of [32.4922,31.36]){
  const plan=soundtrack(duration,0,30)
  expect(plan).toHaveLength(1)
  for(const t of [0,6,13,21,24.4,29.98]){
   const [segment]=sliceScore(plan,t,30)
   expect(segment.offset).toBeCloseTo(t)
   expect(segment.levels).toEqual([[t,1],[30,1]])
  }
 }
 for(const {duration} of cues){
  for(const offset of [0,1.2,maxIn(duration)]){
   const plan=soundtrack(duration,offset,48)
   let worst=0
   for(let i=0;i<4800;i++){
    const t=i*.01
    const sum=plan.reduce((a:number,p:object)=>a+weight(p,t),0)
    worst=Math.max(worst,Math.abs(sum-1))
   }
   expect(worst).toBeLessThan(1e-10)
   for(const p of plan.slice(1)){
    const t=p.start+p.attack/2
    const both=sliceScore(plan,t,t+.1)
    expect(both).toHaveLength(2)
    for(const segment of both){
     expect(segment.levels[0][1]).toBeCloseTo(.5)
     expect(segment.offset+.1).toBeLessThanOrEqual(duration+.00001)
    }
    expect(both[1].offset).toBeCloseTo(offset+p.attack/2)
   }
  }
 }
})

it('gives the next viewer a clean sheet and preserves earlier listening evidence only when a new response starts',async()=>{
 const path='../lesson/profile.mjs'
 const {initial,response,hasResponse,beginResponse,markMoment,rate,points,valid}=await import(path)
 const film=initial(0)
 const unchanged=JSON.stringify(film)
 expect(hasResponse(film)).toBe(false)
 expect(response(film,true).moments).toEqual([null,null])
 expect(JSON.stringify(film)).toBe(unchanged)
 film.notes[0]='low sound'
 film.vote[1]='失落'
 markMoment(film,0,10.48)
 markMoment(film,1,9.36)
 rate(film,1);rate(film,2)
 expect(points(response(film).score)).toBe(2)
 rate(film,1)
 expect(points(response(film).score)).toBe(1)
 const a=response(film)
 expect(a.moments).toEqual([10.5,9.4])
 expect(response(film,true)).toEqual({notes:['',''],vote:['',''],moments:[null,null],score:0})
 beginResponse(film)
 expect(film.review.past).toEqual([a])
 expect(hasResponse(film)).toBe(false)
 film.notes[1]='a different answer'
 expect(a.notes[1]).toBe('')
 expect(valid(film)).toBe(true)
})

it('keeps old projects readable and rejects bad evidence, invalid timestamps and nested histories',async()=>{
 const path='../lesson/profile.mjs'
 const {initial,valid,markMoment,response,beginResponse}=await import(path)
 const film=initial(1)
 expect(valid(film)).toBe(true)
 markMoment(film,0,-1);markMoment(film,1,22)
 expect(response(film).moments).toEqual([0,12])
 beginResponse(film)
 const entry=film.review.past[0]
 for(const v of [null,{moments:[-1,1]},{moments:[49,null]},{moments:[0.35,1]},{moments:['3',2]},{moments:[1]},{score:8},{score:-1},{past:[{...entry,past:[]}]},{past:[{...entry,notes:['a'.repeat(361),'']}]},{trackUrl:'x'}]){
  const bad=structuredClone(film)
  bad.review=v===null?null:{...bad.review,...v}
  expect(valid(bad)).toBe(false)
 }
})

// Synthetic timing boxes only. No encoded audio or picture data.
function movieBoxes(){
 const u=(...numbers:number[])=>numbers.flatMap(n=>[n>>>24,n>>>16&255,n>>>8&255,n&255])
 const box=(tag:string,...args:number[][])=>[...u(8+args.flat().length),...Array.from(tag,x=>x.charCodeAt(0)),...args.flat()]
 const track=(id:number,kind:string)=>box('trak',box('tkhd',u(0,0,0,id)),box('mdia',box('mdhd',u(0,0,0,1000)),box('hdlr',u(0,0),Array.from(kind,x=>x.charCodeAt(0)))))
 const run=(id:number,durations:number[],base=0)=>box('traf',box('tfhd',u(0,id)),box('tfdt',u(0,base)),box('trun',u(256,durations.length,...durations)))
 const times=(n:number)=>Array.from({length:n},()=>100)
 return {box,track,run,times,u}
}

// A WebKit recording with a 600 Hz picture clock and 48 kHz audio. Only timing
// metadata. Reproduce the observed 18,067-tick final frame and 1,412 AAC packets.
function tailMovie({flags=0x301,last=0xffffffff,base=26,rate=600,packets=1412,
                    earlier=false,stall=false,defaultStep=false,audioFault=false}={}){
 const {u,box}=movieBoxes()
 const track=(id:number,kind:string,hz:number)=>box('trak',box('tkhd',u(0,0,0,id)),
  box('mdia',box('mdhd',u(0,0,0,hz)),box('hdlr',u(0,0),Array.from(kind,x=>x.charCodeAt(0)))))
 const first=Array.from({length:901},()=>20)
 if(earlier)first[502]=0xffffffff
 if(stall)first.splice(100,7,140)
 const durations=[...first,21,last]
 const entries=durations.flatMap(n=>[...(flags&256?[n]:[]),2,...(flags&1024?[0]:[])])
 const video=box('traf',box('tfhd',u(0x20038,1,defaultStep?0xffffffff:20,2,0)),box('tfdt',u(0,base)),
   box('trun',u(flags,durations.length,0,...entries)))
 const sound=box('traf',box('tfhd',u(8,2,audioFault?0xffffffff:1024)),box('tfdt',u(0,0)),box('trun',u(0,packets)))
 const moov=box('moov',track(1,'vide',rate),track(2,'soun',48000))
 return new Uint8Array([...moov,...box('moof',video,sound),...box('mdat',u(0xffffffff,71))])
}

it('repairs just one explicit invalid final duration using the recorded audio clock',async()=>{
 const path='../lesson/recording.mjs'
 const {inspectMovie,finishRecording}=await import(path)
 for(const flags of [0x301,0x701]){
  const original=tailMovie({flags})
  const padded=new Uint8Array(original.length+13).fill(123)
  const bytes=padded.subarray(8,-5)
  bytes.set(original)
  expect(inspectMovie(bytes).video).toBe(7158308.9367)
  const {tracks,field}=finishRecording(bytes,30,false)
  expect(tracks).toEqual({video:30.1233,audio:30.1227,gap:.035})
  expect([...bytes.keys()].filter(i=>bytes[i]!==original[i])).toEqual([field,field+1,field+2,field+3])
  expect(new DataView(bytes.buffer,bytes.byteOffset).getUint32(field)).toBe(7)
  expect(padded.at(-1)).toBe(123)
  expect(finishRecording(bytes,30,false)).toEqual({tracks})
  expect(inspectMovie(bytes)).toEqual(tracks)
 }
})

it('does not modify ordinary recordings, unknown formats or recoverable load warnings',async()=>{
 const path='../lesson/recording.mjs'
 const {inspectMovie,finishRecording}=await import(path)
 for(const bytes of [tailMovie({last:1}),tailMovie({last:7,stall:true}),tailMovie({last:180}),
                      tailMovie({flags:0x201,last:20}),new Uint8Array([1,2,3])]){
  const before=bytes.slice()
  expect(finishRecording(bytes,30,true)).toEqual({tracks:inspectMovie(bytes)})
  expect(bytes).toEqual(before)
 }
})

it('rejects ambiguous timing instead of rewriting another frame or a shared duration',async()=>{
 const path='../lesson/recording.mjs'
 const {finishRecording}=await import(path)
 for(const options of [{earlier:true,last:1},{earlier:true},{stall:true},{packets:1411},{packets:1417},
                       {base:300},{rate:1000},{flags:0x201,defaultStep:true},{last:1,audioFault:true}]){
  const bytes=tailMovie(options),before=bytes.slice()
  expect(finishRecording(bytes,30,false).unusable).toBe(true)
  expect(bytes).toEqual(before)
 }
 for(const [length,skipped] of [[30,true],[29,false],[31,false],[NaN,false]] as const){
  const bytes=tailMovie(),before=bytes.slice()
  expect(finishRecording(bytes,length,skipped).unusable).toBe(true)
  expect(bytes).toEqual(before)
 }
})

it('checks independent movie track clocks and catches a missing ending even when the total file looks long enough',async()=>{
 const path='../lesson/recording.mjs'
 const {inspectMovie,recordingIssue}=await import(path)
 const {box,track,run,times}=movieBoxes()
 const file=(d:number[],audioCount=120)=>new Uint8Array([...box('moov',track(1,'vide'),track(2,'soun')),...box('moof',run(1,d),run(2,times(audioCount)))])
 const ok=inspectMovie(file(times(120)))
 expect(ok).toEqual({video:12,audio:12,gap:.1})
 expect(recordingIssue(ok,false,12)).toBe('')
 const short=inspectMovie(file(times(113)))
 expect(short.video).toBe(11.3)
 expect(recordingIssue(short,false,12)).toBe('end')
 const stall=inspectMovie(file([500,...times(115)]))
 expect(stall.gap).toBe(.5)
 expect(recordingIssue(stall,false,12)).toBe('gap')
 // An encoder can extend its last frame to fill the movie while audio keeps
 // running. All preceding frame intervals and both track ends look normal.
 const held=inspectMovie(file([...times(152),14800],300))
 expect(held).toEqual({video:30,audio:30,gap:14.8})
 expect(recordingIssue(held,false,30)).toBe('gap')
 expect(recordingIssue(ok,true,12)).toBe('gap')
 expect(inspectMovie(file(times(120)).slice(0,23))).toBe(null)
 expect(inspectMovie(new Uint8Array([1,2,3,4]))).toBe(null)
 expect(recordingIssue(null,false,12)).toBe('unchecked')
 expect(recordingIssue(null,true,12)).toBe('gap')
})

it('checks the very last picture across independently timed MP4 fragments',async()=>{
 const path='../lesson/recording.mjs'
 const {inspectMovie,recordingIssue}=await import(path)
 const {box,track,run,times}=movieBoxes()
 const head=box('moov',track(1,'vide'),track(2,'soun'))
 const part=(t:number,v:number[],a:number[])=>box('moof',run(1,v,t),run(2,a,t))
 const first=Array.from({length:37},(_,i)=>part(800*i,times(8),times(8))).flat()
 const finish=(last:number[])=>inspectMovie(new Uint8Array([...head,...first,...part(29600,last,times(4))]))
 expect(finish(times(4))).toEqual({video:30,audio:30,gap:.1})
 const held=finish([400])
 expect(held).toEqual({video:30,audio:30,gap:.4})
 expect(recordingIssue(held,false,30)).toBe('gap')
 expect(recordingIssue(finish([100]),false,30)).toBe('end')
})

it('edits four distinct 30-second shorts and uses eight separate continuous recordings',async()=>{
 const path='../lesson/journey.mjs',source='../lesson/profile.mjs'
 const {stops}=await import(path)
 const {info}=await import(source)
 expect(stops).toHaveLength(4)
 expect(stops[3]).toMatchObject({tracks:[0,8],pictures:[0,1]})
 expect(new Set(stops.flatMap((v:{pictures:number[]})=>v.pictures)).size).toBe(8)
 expect(new Set(stops.flatMap((v:{tracks:number[]})=>v.tracks)).size).toBe(8)
 for(const stage of stops){
  expect(stage.seconds).toHaveLength(4)
  expect(stage.seconds.reduce((a:number,b:number)=>a+b)).toBe(30)
  expect(stage.left+6).toBeLessThanOrEqual(30)
  expect(stage.left).toBeGreaterThan(stage.seconds[0]+stage.seconds[1])
  expect(stage.right).toBeUndefined()
  for(const id of stage.tracks)expect(info(id).duration).toBeGreaterThan(30)
 }
})

it('awards equal, opposite and revised readings equally, with no star for an unplayed cut',async()=>{
 const path='../lesson/journey.mjs'
 const {newJourney,updateStop,stageStars,bestStars,journeyTotal,validJourney}=await import(path)
 for(const a of [0,1,2])for(const b of [0,1,2])for(const ending of [0,1]){
  const data=newJourney(),route=data.stages
  expect(validJourney(data)).toBe(true)
  for(const [i,r] of route.entries()){
   updateStop(r,'feel',0,0)
   updateStop(r,'story',0,1)
   expect(stageStars(r)).toBe(0)
   updateStop(r,'hear',1)
   updateStop(r,'hear',1)
   updateStop(r,'feel',1,b)
   updateStop(r,'story',1,1)
   expect(stageStars(r)).toBe(1)
   expect(r.story).toBe(-1)
   updateStop(r,'hear',0)
   updateStop(r,'feel',0,a)
   expect(stageStars(r)).toBe(2)
   updateStop(r,'story',0,ending)
   expect(stageStars(r)).toBe(3)
   expect(r.best).toEqual({feelings:[a,b],story:ending,cut:0})
   updateStop(r,'feel',1,(b+1)%3)
   expect(r.feelings).toEqual([a,(b+1)%3])
   expect(r.story).toBe(ending)
   updateStop(r,'story',1,1-ending)
   expect(r.best).toEqual({feelings:r.feelings,story:1-ending,cut:1})
   expect(validJourney(data)).toBe(true)
   updateStop(r,'again')
   expect(stageStars(r)).toBe(0)
   expect(bestStars(r)).toBe(3)
   expect(journeyTotal(route)).toBe((i+1)*3)
   expect(validJourney(data)).toBe(true)
  }
  expect(journeyTotal(route)).toBe(12)
 }
})

it('keeps the original four quiz records separately, with no inferred story or emotion',async()=>{
 const path='../lesson/journey.mjs',source='../lesson/profile.mjs',work='../lesson/work.mjs'
 const {newJourney,readJourney,updateStop,previousStars,journeyTotal,validJourney}=await import(path)
 const {initial,valid}=await import(source)
 const {notebook}=await import(work)
 const classic=[1,2,0,0].map((pick,i)=>({heard:3,pick,story:i%2,kept:i%2}))
 const film={...initial(0),journey:classic}
 expect(valid(film)).toBe(true)
 const old=JSON.stringify({format:'DD365-Work',version:1,key:'sound-cut',data:{Pier:film,Race:initial(1)}})
 const book=notebook({key:'sound-cut',codes:['Pier','Race'],initial,valid})
 expect(book.open(old,book.revision())).toBe(true)
 expect(book.request().text).toBe(old)
 const draft=book.get('Pier')
 draft.journey=readJourney(draft.journey)
 expect(draft.journey.stages).toEqual(newJourney().stages)
 expect(journeyTotal(draft.journey.stages)).toBe(0)
 expect(previousStars(draft.journey.previous)).toBe(12)
 updateStop(draft.journey.stages[1],'hear',0)
 updateStop(draft.journey.stages[1],'feel',0,2)
 expect(draft.journey.previous).toEqual(classic)
 expect(book.set('Pier',draft)).toBe(true)
 const saved=book.request().text
 book.undo()
 expect(book.request().text).toBe(old)
 book.redo()
 expect(book.open(saved,book.revision())).toBe(true)
 expect(book.get('Pier')).toEqual(draft)
 expect(validJourney({...draft.journey,previous:[{...classic[0],pick:2},...classic.slice(1)]})).toBe(false)
 expect(validJourney({...draft.journey,previous:draft.journey})).toBe(false)
})

it('validates saved feelings, preserves clean files, and keeps missions independent of edits and review',async()=>{
 const path='../lesson/journey.mjs',source='../lesson/profile.mjs',work='../lesson/work.mjs'
 const {newJourney,updateStop}=await import(path)
 const {initial,valid,markMoment,clearMoment}=await import(source)
 const {notebook}=await import(work)
 const book=notebook({key:'sound-cut',codes:['Pier','Race'],initial,valid})
 const start=book.request().text
 const film=book.get('Pier'),original=structuredClone(film)
 expect(film.journey).toBeUndefined()
 film.journey=newJourney()
 for(const invalid of [null,[],{},newJourney().stages,{...newJourney(),version:1},{...newJourney(),stages:[]},...[
  {heard:4},{feelings:[-1,0]},{feelings:[0,1,2]},{story:1},{story:-2},{best:2},{heard:.5},{url:'invalid'},
  {best:{story:0,cut:0,feelings:[0,3]}},{best:{story:0,cut:0,feelings:[0,1]},story:0,heard:3,feelings:[1,1]}
 ].map(bad=>{const d=newJourney();Object.assign(d.stages[0],bad);return d})]){
  expect(valid({...film,journey:invalid})).toBe(false)
 }
 expect(valid({...initial(1),journey:newJourney()},1)).toBe(false)
 updateStop(film.journey.stages[2],'hear',0)
 expect(book.set('Pier',film)).toBe(true)
 expect(book.dirty()).toBe(true)
 const saved=book.request().text
 book.undo()
 expect(book.get('Pier')).toEqual(original)
 book.redo()
 expect(book.request().text).toBe(saved)
 expect(book.open(start,book.revision())).toBe(true)
 expect(book.open(saved,book.revision())).toBe(true)
 const ready=book.get('Pier')
 expect(ready.mix).toEqual(original.mix)
 expect(ready.frames).toEqual(original.frames)
 expect(ready.journey.stages[2].heard).toBe(1)
 markMoment(ready,0,24.4)
 markMoment(ready,1,12.3)
 clearMoment(ready,0)
 expect(ready.review.moments).toEqual([null,12.3])
 expect(ready.journey).toEqual(film.journey)
 expect(valid(ready)).toBe(true)
})

it('fits four film readings in one classroom observation and keeps the selected story in full',async()=>{
 const source='../lesson/observation.mjs'
 const {missionReading}=await import(source)
 const {activity}=await import('../lib/i18n')
 for(const locale of ['zh-HK','en'] as const){
  const word=(key:string)=>activity.words[key][locale]
  const films=Array.from({length:4},()=>({feelings:[-1,-1],story:-1}))
  expect(missionReading(films,-1,word)).toBe('')
  for(let i=0;i<4;i++){
   for(let a=0;a<3;a++)for(let b=0;b<3;b++)for(let k=0;k<2;k++){
    films[i]={feelings:[a,b],story:k}
    const one=missionReading(films,i,word)
    expect(one).toContain('A '+word('feeling'+i+a))
    expect(one).toContain('B '+word('feeling'+i+b))
    expect(one).toContain(word('coda'+i+k))
    expect(one.length).toBeLessThanOrEqual(240)
    const map=missionReading(films,-1,word)
    expect(map.length).toBeLessThanOrEqual(240)
    expect(map).not.toContain('…')
    expect(map.split('\n')).toHaveLength(i+1)
   }
  }
  const summary=missionReading(films,-1,word)
  for(let i=0;i<4;i++){
   expect(summary).toContain(word('stop'+i))
   expect(summary).toContain(word('closing'+i+'1'))
  }
  const again=[{feelings:[0,-1],story:-1,best:{feelings:[1,2],story:1,cut:0}}]
  expect(missionReading(again,0,word)).not.toContain('B ')
  expect(missionReading(again,0,word,true)).toContain(word('coda01'))
 }
})

it('budgets both comments without splitting a grapheme or showing a previous viewer in a fresh screening',async()=>{
 const source='../lesson/listener.mjs',profile='../lesson/profile.mjs'
 const {listener}=await import(source)
 const {activity}=await import('../lib/i18n')
 const {initial,markMoment,beginResponse}=await import(profile)
 for(const locale of ['zh-HK','en'] as const){
  const word=(key:string,lang:'zh-HK'|'en'=locale)=>activity.words[key][lang]
  const viewer=listener({word})
  const s=initial(0)
  s.vote=[word('hope','zh-HK'),word('disappointed','zh-HK')]
  markMoment(s,0,24.4);markMoment(s,1,16.5)
  s.review.score=7
  const cluster='👩🏽‍🚀'
  s.notes=['A draft '+cluster.repeat(44),'B draft '+cluster.repeat(44)]
  const before=JSON.stringify(s)
  const text=viewer.reading(s)
  expect(text.length).toBeLessThanOrEqual(240)
  expect(text).toContain('24.4')
  expect(text).toContain('16.5')
  expect(text).toContain(word('hope'))
  expect(text).toContain(word('disappointed'))
  expect(text).toContain('3 / 3')
  expect(text).toContain('A draft')
  expect(text).toContain('B draft')
  expect(text.match(/…/g)).toHaveLength(2)
  expect(text.replaceAll(cluster,'')).not.toMatch(/[👩🏽🚀\u200d\ud800-\udfff]/u)
  expect(JSON.stringify(s)).toBe(before)
  viewer.enter(s)
  expect(viewer.reading(s,true)).toBe('')
  expect(viewer.reading(s,false)).toBe(text)
  beginResponse(s)
  s.notes[1]='Next viewer'
  expect(viewer.reading(s,true)).toContain('Next viewer')
  expect(viewer.reading(s,true)).not.toContain('draft')
  expect(s.review.past[0].notes).toEqual(JSON.parse(before).notes)
 }
})
