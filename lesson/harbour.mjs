// The mission map is drawn from geometry. It does not embed the film stills,
// use a mapping provider or download artwork.
const repeat=(count,draw)=>Array.from({length:count},(_,i)=>draw(i)).join('')
const cloud=(x,y,scale)=>`<g transform="translate(${x} ${y}) scale(${scale})" fill="#ffdfcf" opacity=".11"><path d="M0 20h190c-14-8-32-9-58-9C107-6 87-2 74 10 46 9 18 12 0 20"/><path d="M50 25h105l-18 3H66z"/></g>`
function skyline(){
 return repeat(47,i=>{
  const x=i*28-13,h=30+(41*i%75)+(i%9===2?42:0),w=21+i%11
  return `<g transform="translate(${x} ${399-h})"><path d="M0 0h${w}v${h}H0z" fill="${['#514461','#403f60','#573e58','#303d5b'][i%4]}"/>
    <rect x="4" y="-5" width="10" height="7" fill="#463d58"/>
    <path d="M2 0h${w-2}" stroke="#e3a581" opacity=".5"/>
    ${repeat(Math.floor(h/12),j=>`<path d="M${(j*5+i*3)%13+3} ${j*12+7}h${4+(j+i)%6}" stroke="${(j+i)%3?'#ffd593':'#ff9f7e'}" stroke-width="3" opacity="${.25+(j*7+i*9)%62/100}"/>`)}</g>`
 })
}
export function harbour(){
 return `<svg class="harbour" aria-hidden="true" viewBox="0 0 1280 600" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
 <defs>
  <linearGradient id="dusk009" x2="0" y2="1"><stop stop-color="#112545"/><stop offset=".35" stop-color="#5b5489"/><stop offset=".58" stop-color="#e68887"/><stop offset=".74" stop-color="#ffba7b"/></linearGradient>
  <linearGradient id="sea009" x2="0" y2="1"><stop stop-color="#445075"/><stop offset=".45" stop-color="#203c5f"/><stop offset="1" stop-color="#11273f"/></linearGradient>
  <radialGradient id="sun009"><stop stop-color="#ffe29b" stop-opacity=".85"/><stop offset="1" stop-color="#ff996f" stop-opacity="0"/></radialGradient>
  <radialGradient id="edge009"><stop offset=".53" stop-color="#051428" stop-opacity="0"/><stop offset="1" stop-color="#070d20" stop-opacity=".54"/></radialGradient>
  <pattern id="glass009" width="14" height="12" patternUnits="userSpaceOnUse"><path d="M3 0v7" stroke="#ffd487" stroke-width="6"/></pattern>
 </defs>
 <path d="M0 0h1280v600H0z" fill="url(#dusk009)"/>
 <circle cx="882" cy="270" r="227" fill="url(#sun009)"/>
 <circle cx="882" cy="272" r="67" fill="#ffe7b1"/>
 ${repeat(65,i=>`<circle cx="${i*159%1280}" cy="${(i*227)%190+10}" r="${i%7?1:2}" fill="#d8eaff" opacity="${.18+i%6/10}"/>`)}
 ${cloud(129,196,1.7)+cloud(1007,126,1.1)+cloud(612,245,1.45)+cloud(780,185,.8)}
 <path d="M0 313l76-23 50 5 86-36 69 17 34-6 85 16 90-60 21 2 23-15 45 33 37-4 37 29 71 7 42 42 51-27 42 4 87-33 32 4 66-48 42 11 40 25 55-6 36 21 112-72v221H0z" fill="#685482" opacity=".82"/>
 <path d="M0 276l85-18 64 39 63 9 78 33 112-12 27-18 54-7 36-27 36 10 65 34 80-9 99 17 45 32 70-41 76-12 69-43 45 12 73-25 54 22 65-48v189H0z" fill="#46456a"/>
 <g class="atlas-buildings">${skyline()}</g>
 <path fill="#272e4c" d="M0 391h38v-37h33v16h32v-75h25v-14h17v87h31v-25h35v37h58v-21h15v-72h21v-16h13v88h16v12h74v-34h30v-22h22v65h51v-40h39v20h82v-61h19v-14h10v73h26v16h68v-11h94v-27h11v-25h9v-23h12v76h17v-15h103v-48h22v-18h17v71h26v-15h82v-58h54v31h56v-37h45v124H0z"/>
 <g transform="translate(594 275)"><path d="M0 110h40L37 0 23 -16H12L1 1Z" fill="#21334c"/><path d="M10 -17l8-24 8 24M5 3h26" stroke="#25304e" stroke-width="4" fill="#25304e"/><circle cx="19" cy="17" r="9" fill="#ffcc88"/><path d="M19 10v7l6 3" stroke="#473d51" stroke-width="2" fill="none"/><path d="M10 37h18v55H10z" fill="url(#glass009)" opacity=".55"/></g>
 <path d="M0 380H1280" stroke="#f7b087" stroke-dasharray="8 16 2 5 6 2 3 28" stroke-width="4"/>
 <path d="M0 388H1280V600H0z" fill="url(#sea009)"/>
 ${repeat(170,i=>`<path d="M${i*67%1297-30} ${393+i*57%190}h${18+i*19%57}" stroke="${i%4?'#8ed1db':'#b780b1'}" stroke-width="${i%3+1}" opacity="${.08+i%8/45}"/>`)}
 ${repeat(36,i=>`<path d="M${876+i*97%64-42-(i*19%28)} ${390+4*i}h${24+i*23%52}" stroke="#ffaf79" stroke-width="3" opacity="${.65-i/70}"/>`)}
 <g transform="translate(492 434) scale(.9)" stroke-linejoin="round">
  <path d="M-15 32h178l-12 21H8z" fill="#132439"/><path d="M8 12h134l10 23H0z" fill="#f2e2ae"/>
  <path d="M1 17h140v10H1z" fill="#215367"/><path d="M19 -6h105l6 18H13z" fill="#283c57"/>
  <path d="M13 11h120" stroke="#ffce8c" stroke-width="3"/><path d="M22 -2h101v7H22zM11 19h122v7H11z" fill="url(#glass009)"/>
  <path d="M69 -6v-21m0 4 22 6-22 6Z" stroke="#ffb280" stroke-width="3" fill="#fd8378"/>
  <path d="M-34 54h193m-214 6h88m18 0h57" stroke="#83c3ce" stroke-width="3" opacity=".8"/>
 </g>
 <g fill="#102336"><path d="M0 471l103 24 105 7 96 50 76 10 111 38H0z"/><path d="M1280 440l-96 34-91 56-142 20-72 50h401z"/></g>
 <g fill="none" stroke="#0b1b30" stroke-width="11"><path d="M0 398q50 106 109 42 61 110 137 62M1280 372q-67 115-151 96-44 75-106 63"/>
  <path d="M106 425v95m139-34v78m884-118v81m-108-21v61" stroke-width="21"/></g>
 <path fill="url(#edge009)" d="M0 0h1280v600H0z"/>
 <g fill="none" stroke="#ffedd2" stroke-linecap="round" stroke-width="3" opacity=".87"><path d="M763 181q9-4 16 5 7-12 17-10M820 207q10-4 15 3 6-10 14-8M738 162q5-3 10 1 5-7 11-7"/></g>
 </svg>`
}
const pictograms=[
 `<g stroke="#392744" stroke-width="3.3" stroke-linecap="round" stroke-linejoin="round">
  <path fill="none" d="M10 63h21m-14 8h27M7 54h8"/>
  <circle cx="48" cy="42" r="32" fill="#f6753f"/>
  <path d="M70 19q14 42-46 44C57 96 101 51 70 19" fill="#d65334" stroke="none"/>
  <path fill="none" d="m25 19 46 46M25 65l46-46M16 40c11 1 31-9 31-30M51 74c-1-17 12-28 29-31"/>
  <path d="M24 33q3-8 10-12" stroke="#ffdca2"/></g>`,
 `<g stroke="#232447" stroke-width="3.3" stroke-linejoin="round" stroke-linecap="round">
  <path d="M42 28v35m-18 9 18-9 18 9M32 78l10-15" fill="none"/>
  <path d="M37 30h10v19H37z" fill="#f1cb80"/>
  <g transform="rotate(27 44 28)"><path d="M24 15h39q7 9 0 19H24z" fill="#525070"/>
   <path d="M25 17h31" stroke="#bcdde8"/><rect x="11" y="11" width="24" height="28" rx="10" fill="#fff2d6"/>
   <path d="M68 25q15 0 12 19T60 64M22 15v20m7-20v20" fill="none" stroke-width="2.5"/></g>
  <path d="m9 46 8-2m-5 11 7-6M69 8l-5 7" fill="none" stroke="#fffee2"/></g>`,
 `<g stroke="#17294c" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
  <path d="M8 42Q48 53 80 36L69 58Q38 71 18 57Z" fill="#ee473d"/>
  <path d="M6 44Q40 52 81 35" fill="none" stroke="#fff2af" stroke-width="4"/>
  <path d="M60 47q10-6 5-18l-9-7 9 1 2-12 6 11 9-1-3 9 7 10-13-2q2 14-12 17z" fill="#ffdf69"/>
  <path d="m31 29-9 36m29-36-8 36" stroke-width="5" stroke="#232d56"/>
  <path d="m26 50-5 16m25-16-4 16" stroke-width="9" stroke="#232d56"/>
  <path d="m26 50-5 16m25-16-4 16" stroke-width="4" stroke="#fdca7c"/>
  <path d="M6 70q10-7 19 0t19 0 19 0 19 0" fill="none" stroke="#21638b" stroke-width="5"/>
  <circle cx="73" cy="30" r="1.5"/><path fill="none" stroke="#fff9d7" d="M6 65q10-6 19 0t19 0 19 0 19 0"/></g>`,
 `<g transform="rotate(15 44 44)" stroke="#412744" stroke-linejoin="round" stroke-width="3"><path d="M44 7v61q0 10-9 10-7 0-8-8" fill="none" stroke-linecap="round" stroke-width="5"/><path d="M5 50C5 0 83 0 83 50Q73 42 61 50 44 41 27 50 15 42 5 50Z" fill="#ee444e"/><path d="M27 50Q25 21 44 13 62 25 61 50 44 41 27 50Z" fill="#ff7567"/><path d="M12 37q3-11 13-15" fill="none" stroke="#ffbb8a" stroke-linecap="round"/></g>`
]
const inks=['#ffd06e','#9addcd','#8adbf4','#c4afff']
export const stopArt=i=>`<svg class="station-art" aria-hidden="true" width="90" height="90" viewBox="0 0 100 100">
 <circle cx="50" cy="50" r="48" fill="#182439" stroke="#e9d9bd" stroke-width="2"/>
 <circle cx="50" cy="50" r="41" fill="${inks[i]}" stroke="#352d50" stroke-width="2"/>
 <circle cx="50" cy="50" r="45" fill="none" stroke="#e8dbbe" stroke-width="2.2" stroke-dasharray="2 6"/>
 <g transform="translate(11 9) scale(.89)">${pictograms[i]}</g></svg>`
export function journeyLine(){
 const path=mobile=>mobile?'M236 290C467 188 499 398 750 402S802 566 235 594 449 802 754 738':'M132 537C184 344 244 357 373 393S474 733 619 572 737 262 864 381'
 return [false,true].map(phone=>`<svg class="port-route ${phone?'tall':'wide'}" aria-hidden="true" viewBox="0 0 1000 1000" preserveAspectRatio="none"><path d="${path(phone)}" vector-effect="non-scaling-stroke" stroke="#192337" stroke-width="8" opacity=".65" fill="none"/><path d="${path(phone)}" vector-effect="non-scaling-stroke" stroke="#ffe3a0" stroke-width="4" stroke-linecap="round" stroke-dasharray="6 10" fill="none"/></svg>`).join('')
}
