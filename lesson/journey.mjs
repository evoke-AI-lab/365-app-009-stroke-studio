import {exact,integer} from './work.mjs'

// Each short has its own two pictures, four edited shots and a six-second
// review window. Both full-length scores run along the entire 30 s edit.
export const stops=[
 {pictures:[6,2],seconds:[6,6,6,12],tracks:[2,13],left:20,moment:20},
 {pictures:[3,4],seconds:[5,8,7,10],tracks:[7,16],left:19,moment:14},
 {pictures:[7,5],seconds:[7,4,8,11],tracks:[9,6],left:16,moment:12},
 {pictures:[0,1],seconds:[7,7,7,9],tracks:[0,8],left:22,moment:23.6}
]
const blank=()=>({heard:0,feelings:[-1,-1],story:-1,best:null})
export const newJourney=(previous=null)=>({version:2,stages:stops.map(blank),previous})
export const stageStars=r=>r.feelings.filter(n=>n>=0).length+Number(r.story>=0)
export const bestStars=r=>r.best?3:stageStars(r)
export const journeyTotal=entries=>entries.reduce((n,r)=>n+bestStars(r),0)

// The 2026 listening quiz used one factual choice. Keep its complete record
// in a separate field. A previous answer can never become a pupil's feeling.
const oldKey=[1,2,0,0]
const oldStars=(r,i)=>Number(r.heard===3)+Number(r.pick===oldKey[i])+Number(r.story>=0)
const validPrevious=rows=>Array.isArray(rows)&&rows.length===4&&rows.every((r,i)=>
 exact(r,['heard','pick','story','kept'])&&integer(r.heard,0,3)&&integer(r.pick,-1,2)&&integer(r.story,-1,1)&&
 integer(r.kept,-1,1)&&(r.story===-1||r.pick===oldKey[i])&&(oldStars(r,i)<3||r.kept===r.story))
export const previousStars=rows=>rows.reduce((n,r,i)=>n+(r.kept<0?oldStars(r,i):3),0)
export const previousJourney=data=>Array.isArray(data)?data:data?.previous
// Migrate on the first real mission edit. Opening and immediately saving an
// older work preserves its exact data and the existing clean-file state.
export const readJourney=data=>!data||Array.isArray(data)?newJourney(data):data
function validStage(r){
 if(!exact(r,['heard','feelings','story','best'])||!integer(r.heard,0,3)||!integer(r.story,-1,1))return false
 if(!Array.isArray(r.feelings)||r.feelings.length!==2||!r.feelings.every((f,i)=>integer(f,-1,2)&&(f===-1||r.heard&(1<<i))))return false
 const b=r.best
 if(b!==null&&(!exact(b,['feelings','story','cut'])||!integer(b.story,0,1)||!integer(b.cut,0,1)||
     !Array.isArray(b.feelings)||b.feelings.length!==2||!b.feelings.every(f=>integer(f,0,2))))return false
 return r.story<0||!!(b&&b.story===r.story&&r.feelings.every((f,i)=>f===b.feelings[i]))
}
export function validJourney(data){
 return validPrevious(data)||!!(exact(data,['version','stages','previous'])&&data.version===2&&
   (data.previous===null||validPrevious(data.previous))&&Array.isArray(data.stages)&&data.stages.length===4&&data.stages.every(validStage))
}

// A star belongs to each viewed cut and its own response, then one to the
// chosen next shot. Revising one reading cannot reset the other or erase a win.
export function updateStop(r,kind,cut,value){
 if(kind==='again'&&stageStars(r)===3){
  Object.assign(r,{...blank(),best:r.best})
  return
 }
 if(!integer(cut,0,1))return
 if(kind==='hear')r.heard|=1<<cut
 if(kind==='feel'&&integer(value,0,2)&&r.heard&(1<<cut))r.feelings[cut]=value
 if(kind==='story'&&r.feelings.every(i=>i>=0)&&integer(value,0,1))r.story=value
 if(stageStars(r)===3)r.best={feelings:r.feelings.slice(),story:r.story,cut:kind==='story'?cut:r.best.cut}
}
