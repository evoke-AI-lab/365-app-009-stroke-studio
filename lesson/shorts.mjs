import {stops} from './journey.mjs'
import {cue} from './profile.mjs'

// These camera plans exist only in the player. Each row is a shot's opening
// and closing centre and width in the 833 × 467 illustration. The edit never
// depends on the soundtrack, a wall clock, a random seed or the viewer's answer.
const lens=[
 [[430,202,667, 479,176,522],[441,245,739, 580,364,359],[251,225,475, 263,241,574],[419,173,638, 354,135,466]],
 [[317,326,492, 290,364,360],[404,231,818, 630,249,399],[383,213,673, 439,245,519],[471,273,344, 438,233,802]],
 [[562,342,417, 661,303,340],[581,226,501, 417,233,828],[450,209,718, 296,206,495],[432,288,389, 416,233,820]],
 [[581,217,468, 416,233,826],[323,209,589, 237,238,357],[502,236,358, 257,245,492],[325,255,554, 417,233,826]]
]
const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n))
const ease=n=>clamp(n)**2*(3-2*clamp(n))
const lerp=(a,b,t)=>a+(b-a)*t
const {sin,cos,PI}=Math
function camera(x,im,shot,f){
 const w=lerp(shot[2],shot[5],f),h=w*9/16
 const left=clamp(lerp(shot[0],shot[3],f)-w/2,0,im.naturalWidth-w)
 const top=clamp(lerp(shot[1],shot[4],f)-h/2,0,im.naturalHeight-h)
 x.scale(1280/w,1280/w);x.translate(-left,-top)
 x.drawImage(im,0,0)
}
function gleam(x,cx,cy,r,color){
 const dot=x.createRadialGradient(cx,cy,0,cx,cy,r)
 dot.addColorStop(0,color);dot.addColorStop(1,'transparent')
 x.fillStyle=dot;x.fillRect(cx-r,cy-r,2*r,2*r)
}
function birds(x,t,cx,cy,size){
 x.save();x.strokeStyle='#2c2338dc';x.lineCap='round'
 for(let i=0;i<3;i++){
  const bx=cx+t*(31-i*3)-i*21,by=cy+i*9-t*(5+i)+5*sin(t*1.8+i)
  const spread=size*(1-i*.14),lift=spread*(sin(t*9+i)*.4-.3)
  x.lineWidth=spread*.21;x.beginPath()
  x.moveTo(bx-spread,by+lift)
  x.quadraticCurveTo(bx-.23*spread,by-.32*spread,bx,by)
  x.quadraticCurveTo(bx+.3*spread,by-.35*spread,bx+spread,by+lift*.9);x.stroke()
 }
 x.restore()
}
const skies=new WeakMap()
function shooting(x,im,t){
 // A small, feathered piece of the same sky sits behind the rotating ball
 // during its flight. Resolve back to the unmodified drawing at the hold.
 if(t>=24)return
 if(!skies.has(im)){
  const layer=document.createElement('canvas')
  layer.width=174;layer.height=149
  const c=layer.getContext('2d'),mask=c.createRadialGradient(87,62.5,46,87,62.5,86)
  c.drawImage(im,493,0,174,149,0,0,174,149)
  c.globalCompositeOperation='destination-in'
  mask.addColorStop(0,'#fff');mask.addColorStop(.12,'#ffffffe5');mask.addColorStop(1,'transparent')
  c.fillStyle=mask;c.fillRect(0,0,174,149)
  skies.set(im,layer)
 }
 x.save()
 x.globalAlpha*=1-ease((t-23.8)/.2)
 x.drawImage(skies.get(im),344,0)
 const u=clamp((t-18.5)/5.5)
 const distance=429*(1-u)**1.6
 const cx=431+distance,cy=62.5-.245*distance+.00146*distance**2
 x.save();x.translate(cx,cy);x.rotate(distance/52)
 x.beginPath();x.arc(0,0,44.9,0,2*PI);x.clip()
 x.drawImage(im,384,15.5,94,94,-47,-47,94,94)
 x.restore();x.restore()
}
function school(x,im,k,t){
 if(k<2){
  birds(x,t,336,125,8)
  // Petals crossing the rail give a sense of the height of the court.
  for(let i=0;i<9;i++){
   const f=(t*.12+i*.243)%1
   x.save();x.translate(265+351*f+35*sin(3*f+i),134+i*18+158*f+12*sin(t*2+i))
   x.rotate(i+t*2);x.fillStyle=i%2?'#eda36b9e':'#ffdf9bcb';x.beginPath()
   x.ellipse(0,0,3.3,1.2,0,0,2*PI);x.fill();x.restore()
  }
 }else{
  shooting(x,im,t)
  gleam(x,174,100,117,'#fff0a51c')
 }
}
function wings(x,k,t){
 if(k<2){
  // A shadow crosses the shaft of light towards the open classroom.
  const q=ease((t-3)/9),displace=q*339
  x.save();x.globalAlpha*=.54*sin(q*PI);x.fillStyle='#16152e'
  x.beginPath();x.moveTo(114+displace,469);x.lineTo(270+displace,371)
  x.quadraticCurveTo(288+displace,353,304+displace,369)
  x.lineTo(338+displace,365);x.lineTo(378+displace,373)
  x.lineTo(249+displace,471);x.fill()
  x.restore()
  gleam(x,719,240,142,'#ffda7d23')
  return
 }
 // A pool of light eases away from the seats and settles on the microphone.
 const drift=ease((t-13)/9),focus=lerp(294,464,drift)
 x.fillStyle='rgba(11,8,32,'+(.35-.28*drift)+')';x.fillRect(0,0,834,468)
 const beam=x.createLinearGradient(579,16,focus,394)
 beam.addColorStop(0,'#fff6b494');beam.addColorStop(1,'#ffdc781a')
 x.save();x.globalAlpha*=.105;x.fillStyle=beam
 for(let i=0;i<10;i++){
  const spread=49+i*10
  x.beginPath();x.moveTo(576,21);x.lineTo(focus-spread,376)
  x.quadraticCurveTo(focus,403,focus+spread*.84,376);x.lineTo(592,21);x.fill()
 }
 x.restore()
 x.save();x.globalCompositeOperation='screen'
 gleam(x,focus,364,86,'#ffd57274')
 for(let i=0;i<54;i++){
  const v=((421+i*391-t*(5+i%7))%352)/352
  const u=lerp(583,focus,v)+v*((i*97)%201-107)+4*sin(t+i)
  x.fillStyle='rgba(255,243,185,'+(.45+.25*cos(t*2+i))+')'
  x.beginPath();x.arc(u,23+v*354,.52+i%4*.23,0,PI*2);x.fill()
 }
 x.restore()
 if(k===3){
  const step=ease((t-22)/7)
  x.save();x.globalAlpha*=step*.68;x.fillStyle='#372445'
  x.beginPath();x.moveTo(27,468);x.lineTo(223+step*106,401)
  x.quadraticCurveTo(256+step*106,395,275+step*106,406)
  x.lineTo(137,468);x.fill();x.restore()
 }
}
function surf(x,t){
 // Project successive crests along the shoreline, with a slower retreat.
 const coast=[[58,476],[268,435],[406,386],[507,354],[547,321],[516,297],[599,278],[708,245],[847,224]]
 for(let j=0;j<3;j++){
  const phase=(t*.215+.31*j)%1,advance=sin(phase*PI)**2
  x.save();x.globalAlpha*=.7*advance;x.beginPath()
  const line=[]
  for(let i=1;i<coast.length;i++){
   const a=coast[i-1],b=coast[i]
   for(let n=0;n<12;n++){
    const d=n/12,u=lerp(a[0],b[0],d),v=lerp(a[1],b[1],d)
    const curl=advance*(20+7*sin(u*.051+t*2))+1.7*sin(u*.35+t)-j*10
    const px=u+curl*.55,py=v+curl*.33
    x.lineTo(px,py);line.push([px,py])
   }
  }
  x.lineCap='round';x.lineWidth=2;x.strokeStyle='#fff9ee';x.stroke()
  x.lineTo(900,210);x.lineTo(0,300);x.lineTo(0,475)
  x.fillStyle='#beeef131';x.fill()
  x.fillStyle='#ffffffca'
  for(const [i,[a,b]] of line.entries())x.fillRect(a-4*sin(i),b-i%6,1+i%4,.8+i%2)
  x.restore()
 }
}
function glints(x,t,y,d,seed){
 x.save();x.globalCompositeOperation='screen'
 for(let i=0;i<60;i++){
  const strength=Math.max(0,sin(i*3.32+t*3.28))
  x.fillStyle='rgba(255,242,204,'+strength*.77+')'
  x.fillRect((seed+197*i+2*sin(t))%833,y+((i*71)%d)+1.3*cos(t*2+i),1+strength*(2+i%8),.55+i%2)
 }
 x.restore()
}
function regatta(x,k,t){
 if(k<2){
  surf(x,t);glints(x,t,189,36,9);birds(x,t,151,109,5)
  return
 }
 glints(x,t,125,23,21)
 // White spray follows each row of paddles. Each droplet travels on its own
 // short arc and falls back at water level in perspective.
 const alpha=x.globalAlpha
 x.save();x.globalCompositeOperation='screen'
 for(let lane=0;lane<2;lane++)for(let i=0;i<10;i++){
  const d=i/10,u=lane?412+289*d:287+225*d,v=lane?363-131*d:247-48*d
  const f=(t*1.36+.37*lane+.017*i)%1
  for(let p=0;p<6;p++){
   const phase=(f+p*.053)%1,L=1-d*.5
   const px=u+L*(phase*(22+p*5)+sin(i+p)*8),py=v-L*phase*(1-phase)*(63+9*p)
   x.globalAlpha=alpha*L*(1-phase)*.87;x.fillStyle='#ecfeff'
   x.beginPath();x.ellipse(px,py,L*2.1,L*.9,.25,0,PI*2);x.fill()
  }
 }
 x.restore()
}
function parasol(x,t){
 // Wet fabric enters as a near foreground element, leaving the tram and red
 // light in view. The canopy and ribs move together, without stretching.
 const q=ease((t-20.9)/4.8)
 if(q===0)return
 x.save();x.translate(108+63*q,559-234*q+2*sin(t*3));x.rotate(-.13+.035*cos(t*1.5))
 x.strokeStyle='#321e36';x.lineWidth=3.8;x.lineJoin='round'
 x.beginPath();x.moveTo(0,-10);x.lineTo(0,17);x.stroke()
 for(let i=0;i<4;i++){
  const a=-228+114*i,b=a+114
  const dome=u=>u*.86
  const color=x.createLinearGradient(0,0,0,168)
  color.addColorStop(0,i%2?'#fe6467':'#e74b51');color.addColorStop(1,i%2?'#8f253e':'#711f37')
  x.fillStyle=color;x.beginPath();x.moveTo(0,0)
  x.quadraticCurveTo(dome(a),4,a,163)
  x.quadraticCurveTo((a+b)/2,128,b,163)
  x.quadraticCurveTo(dome(b),4,0,0)
  x.fill();x.stroke()
 }
 x.save();x.beginPath();x.moveTo(-217,139);x.quadraticCurveTo(-175,4,0,3)
 x.quadraticCurveTo(172,4,210,130);x.closePath();x.clip()
 x.fillStyle='#ffe4c3a6'
 for(let k=0;k<83;k++){
  const u=k*47%436-218,v=(k*73+t*(17+k%5))%142
  x.beginPath();x.ellipse(u,v,1.7,.9,.22,0,PI*2);x.fill()
 }
 x.restore()
 x.lineWidth=2;x.strokeStyle='#ffac93'
 x.beginPath();x.moveTo(2,3);x.quadraticCurveTo(-152,9,-207,116);x.stroke()
 x.restore()
}
function street(x,k,t){
 if(k<2){
  x.save();x.beginPath();x.rect(2,249,133,120);x.rect(141,311,262,46);x.rect(345,248,182,45);x.clip()
  glints(x,t,245,119,471);x.restore()
  birds(x,t,16,101,6);gleam(x,778,45,59,'#ffda6482')
  return
 }
 gleam(x,512,274,46+6*cos(t*2),'#fff0a5b0');gleam(x,662,153,22,'#ff4835bd')
 x.strokeStyle='#dce8ff77';x.lineWidth=1;x.beginPath()
 for(let i=0;i<147;i++){
  const d=(i%8)/7,py=((i*173+t*(415+d*138))%523)-26,px=(i*173.6)%965-py*.16
  x.moveTo(px,py);x.lineTo(px-2,py+4+d*8)
 }
 x.stroke()
 for(let i=0;i<27;i++){
  const d=(i*11.6+t*2)%1
  x.strokeStyle='rgba(241,221,177,'+(.58*(1-d))+')'
  x.beginPath();x.ellipse(75+(i*403)%735,338+(i*167)%138,d*12,d*2,0,0,2*PI);x.stroke()
 }
 parasol(x,t)
}
const scenes=[(x,k,t,im)=>school(x,im,k,t),wings,regatta,street]
function subtitle(x,line,upper,opacity){
 x.save();x.globalAlpha*=opacity
 x.font='650 51px system-ui';x.textAlign='center';x.textBaseline='middle'
 const lines=[line]
 if(x.measureText(line).width>1140){
  const mid=line.length/2,at=line.includes(' ')?line.split('').reduce((a,c,i)=>c===' '&&Math.abs(i-mid)<Math.abs(a-mid)?i:a,0):Math.round(mid)
  lines.splice(0,1,line.slice(0,at),line.slice(at).trim())
 }
 const y=upper?100:674-(lines.length-1)*59
 const width=Math.min(1190,Math.max(...lines.map(s=>x.measureText(s).width))+58)
 x.fillStyle='rgba(7,14,28,.82)';x.beginPath();x.roundRect(640-width/2,y-40,width,78+59*(lines.length-1),15);x.fill()
 x.fillStyle='#fffaf2';lines.forEach((text,k)=>x.fillText(text,640,y+59*k,1140))
 x.restore()
}
export function shortFilm(i,word){
 const {pictures,seconds,tracks}=stops[i]
 const frames=seconds.map((duration,k)=>({
  image:pictures[Number(k>1)],seconds:duration,caption:'',custom:'',
  // A small mixture of hard and matched cuts. The frame clock drives both
  // atmosphere and camera so seeking and A/B switching recreate the same shot.
  transition:(i===2&&k===2||i===1&&k===1||i===3&&k===3)?2:0,
  lens(x,im,elapsed,time,moving){
   const phase=elapsed/duration
   const exposure=Math.min(k===0?1:ease(elapsed/.45),ease((duration-elapsed)/.48))
   x.save()
   camera(x,im,lens[i][k],moving?ease(phase):.56)
   const t=moving?time:seconds.slice(0,k).reduce((a,b)=>a+b,0)+duration*.58
   scenes[i](x,k,t,im)
   x.restore()
   if(exposure>0)subtitle(x,word('frame'+i+k),i===1&&k===0||i===2&&k===0,exposure)
  }
 }))
 return {frames,mix:tracks.map(track=>cue(track))}
}
