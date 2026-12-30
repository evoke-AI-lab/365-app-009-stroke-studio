// Keep only the re-encoded visual selection. Neither original filenames nor
// soundtrack, location data or unselected parts of the source enter a save.
const maxMedia=515000
function surface(width,height){
 const canvas=document.createElement('canvas')
 canvas.width=width;canvas.height=height
 return canvas
}
function place(canvas,source,n=0,columns=1,rows=1,fit=false){
 const w=canvas.width/columns,h=canvas.height/rows
 const x=n%columns*w,y=Math.floor(n/columns)*h
 const iw=source.videoWidth||source.naturalWidth,ih=source.videoHeight||source.naturalHeight
 const ratio=fit?Math.min(w/iw,h/ih):Math.max(w/iw,h/ih)
 const context=canvas.getContext('2d')
 context.save()
 context.beginPath();context.rect(x,y,w,h);context.clip()
 context.fillStyle='#111523';context.fillRect(x,y,w,h)
 context.drawImage(source,x+(w-iw*ratio)/2,y+(h-ih*ratio)/2,iw*ratio,ih*ratio)
 context.restore()
}
function jpeg(canvas,columns=1,rows=1){
 for(const ratio of [1,.8,.6,.4,.25]){
  const unit=Math.max(1,Math.round(canvas.width*ratio/columns/16))
  const copy=ratio===1?canvas:surface(unit*16*columns,unit*9*rows)
  if(copy!==canvas)copy.getContext('2d').drawImage(canvas,0,0,copy.width,copy.height)
  for(const quality of [.84,.69,.52]){
   const data=copy.toDataURL('image/jpeg',quality)
   if(data.startsWith('data:image/jpeg;base64,')&&data.length<maxMedia)return data
  }
 }
 throw Error('Media too large')
}
function ready(video,kind,signal,trigger){
 return new Promise((resolve,reject)=>{
  const end=(ev)=>{
   if(ev?.type==='seeked'&&video.seeking)return
   clearTimeout(timer)
   video.removeEventListener(kind,end);video.removeEventListener('error',end)
   signal.removeEventListener('abort',end)
   if(ev?.type===kind)resolve()
   else reject(Error('No video frame'))
  }
  const timer=setTimeout(end,8000)
  video.addEventListener(kind,end);video.addEventListener('error',end)
  signal.addEventListener('abort',end)
  if(signal.aborted)end()
  else try{trigger()}catch{end()}
 })
}
export function importer(c,commit){
 const {t,b,$,off,show,icon,dialog}=c
 let trim=null
 async function choose(el,frame){
  const file=el.files[0]
  if(!file)return
  el.value=''
  const rev=c.rev(),task=c.idx(),still=()=>c.still(rev,task)
  const movie=/^video\//.test(file.type)||!file.type&&/\.(mp4|mov|webm|m4v)$/i.test(file.name)
  const status=$('#media-status',dialog)
  if(!status)return
  if(file.size>(movie?80:20)*1024**2){
   status.textContent=t('請選擇 20 MB 以內的相片或 80 MB 以內的短片。','Choose a photo up to 20 MB or a video up to 80 MB.')
   return
  }
  const src=URL.createObjectURL(file)
  if(!movie){
   el.disabled=true;status.textContent=t('正在處理相片…','Preparing photo…')
   try{
    const image=new Image();image.src=src;await image.decode()
    if(!el.isConnected||!dialog.open||!still())return
    const canvas=surface(960,540)
    place(canvas,image,0,1,1,image.naturalHeight>image.naturalWidth)
    commit(jpeg(canvas))
   }catch{status.textContent=t('未能讀取相片，請選用 JPEG、PNG 或 WebP。','Choose a readable JPEG, PNG or WebP image.')}
   finally{el.disabled=false;URL.revokeObjectURL(src)}
   return
  }
  const controller=new AbortController()
  const session=trim={controller,still,seconds:frame.seconds,fit:false,busy:false}
  show(t('選取無聲片段','Trim a silent clip'),`<div class="trim flow">
    <video id="clip-source" muted playsinline preload="auto" aria-label="${t('入點預覽','Start frame')}"></video>
    <p id="trim-status" role="status">${t('正在讀取短片…','Reading clip…')}</p>
    <div id="trim-controls" class="flow" hidden>
     <label class="flow"><span>${t('開始時間','Start time')} <output id="trim-stamp"></output></span>
      <input id="trim-start" type="range" min="0" step=".1" value="0"></label>
     <label class="shot-length"><b>${t('長度','Length')}</b><input id="trim-seconds" type="range" min="2" max="12" step="1"><output id="trim-length"></output></label>
     <label class="row"><input id="trim-fit" type="checkbox">${t('保留完整畫面，空位填上深色','Fit the whole picture with dark borders')}</label>
     <p class="sub">${t('只保留所選畫面，每秒取十格。原聲會移除，配樂沿用 A、B 兩軌。','We keep ten frames per second from this selection. The original sound is removed. Both scores stay editable.')}</p>
    </div>
    <div class="row">${b('$close',t('取消','Cancel'))}${b('trimUse',icon('check')+t('加入片段','Use clip'),'primary push','',off(true))}</div>
    </div>`,{done:()=>{
     controller.abort()
     const video=session.video
     if(video){video.pause();video.removeAttribute('src');video.load()}
     URL.revokeObjectURL(src);trim=null
    }})
  const video=session.video=$('#clip-source',dialog)
  const message=$('#trim-status',dialog)
  try{
   video.muted=true;video.playsInline=true
   await ready(video,'loadeddata',controller.signal,()=>{video.src=src;video.load()})
   if(session!==trim||!still())return
   if(!Number.isFinite(video.duration)||video.duration<2||video.duration>60||!video.videoWidth||!video.videoHeight){
    message.textContent=t('請選擇長度為 2 至 60 秒的影片。','Choose a video between 2 and 60 seconds long.')
    return
   }
   session.seconds=Math.min(frame.seconds,Math.floor(video.duration))
   session.fit=video.videoHeight>video.videoWidth
   $('#trim-fit').checked=session.fit
   $('#trim-controls').hidden=false
   update()
  }catch{
   if(session===trim)message.textContent=t('此裝置未能讀取影片。請改用 H.264 格式的 MP4 或選擇相片。','Try an H.264 MP4 or use a photo. This device could not read the video.')
  }
 }
 function update(){
  if(!trim||trim.busy)return
  const {video,seconds,fit}=trim,range=$('#trim-start')
  range.max=Math.max(0,Math.floor((video.duration-seconds)*10)/10)
  range.value=Math.min(+range.value,+range.max)
  range.disabled=+range.max===0
  $('#trim-stamp').textContent=Number(range.value).toFixed(1)+'s – '+(+range.value+seconds).toFixed(1)+'s'
  $('#trim-status').textContent=t('原片長度 ','Source length ')+video.duration.toFixed(1)+'s'
  const length=$('#trim-seconds')
  length.max=Math.min(12,Math.floor(video.duration))
  length.disabled=+length.max===2
  length.value=seconds
  $('#trim-length').value=seconds+'s'
  video.style.objectFit=fit?'contain':'cover'
  video.currentTime=+range.value
  $('[data-a=trimUse]',dialog).disabled=false
 }
 async function capture(){
  if(!trim||trim.busy)return
  const session=trim,{controller,video,seconds,fit,still}=session
  const from=+$('#trim-start').value,frames=seconds*10
  // Keep 120 frames within a 4096-pixel canvas edge. Every frame is 16:9
  // and every encoded cell stays aligned to a whole pixel after compression.
  const unit=Math.min(30,Math.floor(4096/(18*seconds)))
  const sheet=surface(16*unit*5,9*unit*seconds*2)
  const status=$('#trim-status')
  session.busy=true;$('#trim-controls').hidden=true
  $('[data-a=trimUse]',dialog).disabled=true
  try{
   for(let n=0;n<frames;n++){
    if(!still()||session!==trim)return
    const moment=from+n/10+.02
    await ready(video,'seeked',controller.signal,()=>{video.currentTime=moment})
    if(!still()||session!==trim)return
    place(sheet,video,n,5,seconds*2,fit)
    status.textContent=t('正在擷取畫面 ','Taking frames ')+(n+1)+' / '+frames
   }
   const data=jpeg(sheet,5,seconds*2)
   if(session===trim&&still())commit(data,seconds)
  }catch{
   if(session===trim){
    session.busy=false;$('#trim-controls').hidden=false
    $('[data-a=trimUse]',dialog).disabled=false
    status.textContent=t('未能取出這段畫面，請試用較短片段。','Try a shorter selection. We could not capture this clip.')
   }
  }finally{sheet.width=sheet.height=1}
 }
 function action(a){
  if(!trim||trim.busy)return
  if(a==='trimUse')return capture()
 }
 function input(el){
  if(!trim||trim.busy)return
  if(el.id==='trim-seconds'){trim.seconds=+el.value;return update()}
  if(el.id==='trim-fit')trim.fit=el.checked
  if(el.id==='trim-start'||el.id==='trim-fit')update()
 }
 return {action,input,choose}
}
