import {studio as editing} from './view.mjs'
import {missions} from './missions.mjs'
import {previousJourney} from './journey.mjs'

export function studio(c){
 const {b,art,word,on,render,idx,get,assigned}=c
 const options=new URLSearchParams(location.search)
 const edit=editing(c)
 let game=!idx()&&!options.has('prepare')&&options.get('studio')!=='1'&&options.get('screen')!=='1'&&
   (!assigned||options.get('ddstep')==='1')
 let switchToMap=false,returnRace=false,known=JSON.stringify(get().journey)
 const offer=()=>!assigned&&!returnRace&&!idx()&&!!get().mix
 function applyPair(mix){
  if(!offer()||edit.busy())return
  const project=get()
  if(JSON.stringify(project.mix)!==JSON.stringify(mix)){
   project.mix=mix
   if(!c.set(project,false))return
   edit.enter(0,'pair')
  }
  go('studio')
 }
 const trail=missions(c,()=>{known=JSON.stringify(get().journey)},offer,applyPair)
 const active=()=>game?trail:edit
 function modes(){
  const choose=(v,key,asset,pressed)=>b('mode',art(asset,word(key)),'',v,on(pressed))
  return assigned&&idx()?'':`<nav class="mode-strip" aria-label="${word('modeLabel')}"><div class="seg">
   ${choose('game','missionMode','flag',game)}${choose('studio','studioMode','film',!game)}</div>
   ${game?trail.nav():''}</nav>`
 }
 function go(target){
  if(edit.busy())return
  c.stopTour()
  if(target==='game'){
   if(assigned&&idx())return
   if(game){trail.home();return}
   returnRace=!!idx()
   if(returnRace){switchToMap=true;c.switchTo(0);return}
   game=true
  }else{
   if(!game){if(edit.screening())edit.action('blind','');return}
   game=false
   if(target==='screen'){returnRace=false;edit.screen();return}
   if(returnRace){returnRace=false;c.switchTo(1);return}
   edit.leaveScreen()
  }
  render();window.scrollTo(0,0)
 }
 return {
  render(s){return `<div class="wrap mc${game?' journey-mode':''}">${modes()}${active().render(s)}</div>`},
  before(){edit.before();trail.before()},
  mount(s){active().mount(s)},
  resetPrompt:()=>word(game?'resetMissions':'resetFilm'),
  fresh(s,base){
   if(game){
    const previous=previousJourney(s.journey)
    if(previous)s.journey=previous
    else delete s.journey
    return s
   }
   if(s.journey)base.journey=s.journey
   return base
  },
  action(a,v){
   if(a==='mode')return go(v)
   return active().action(a,v)
  },
  enter(index,type){
   const data=get(),latest=JSON.stringify(data.journey)
   const history=type==='undo'||type==='redo'
   const onlyGame=history&&latest!==known&&!index
   known=latest
   if(onlyGame){game=true;trail.restore(data);return}
   if(type==='reset'&&game){known=undefined;trail.reset();return}
   if(type==='open'||type==='exercise'){
    game=game&&!index&&!!data.journey
    returnRace=false;trail.reset()
   }else if(type==='task'){
    game=switchToMap&&!index;switchToMap=false
   }else if(history)game=false
   edit.enter(index,type)
  },
  input(el){active().input(el)},
  change(el){if(!game)return edit.change(el)},
  reading(s){return active().reading(s)},
  steps(){return active().steps()}
 }
}
