// Mangekyō Sharingan. The last thing a man learns (Jonathan, 2026-12-21): the world goes red, everyone else is held in slow time,
// and for five seconds he is the only one who moves. Executions come faster while it lasts.
import {say as voice,voiced} from './voice.js'
import * as sfx from './sfx.js'
export const NAME='Mangekyō Sharingan'
export const EYE={
 toll:1,        // seconds between two strokes of the bell while it is open
 lasts:5,       // seconds
 cooldown:90,   // seconds before it can be opened again
 foe:.14,       // how fast everyone else moves
 boss:.28,      // a Sin or a Shogun is held less
 world:.3,      // wind, grass, cloth
 meter:3,       // the execution meter and Resolve fill this many times faster
 execute:1.7,   // his own executions run this much faster
 sins:5         // how many Sins must be dead before it can be learned
}
// How open the eye is: 0 shut, 1 all red. game.js slows the others by it and lens.js colours the picture with it.
export const eye={on:0,open:0,t:0,bell:0,red:{value:0},time:{value:0}}
export const pace=e=>eye.on?(e.rank?.boss||e.duel?EYE.boss:EYE.foe):1
const spin=()=>{ // The eye itself, written in letters: a ring, a pupil and three curved blades. Drawn once.
 const n=440,c=document.createElement('canvas');c.width=c.height=n;const s=document.createElement('canvas');s.width=s.height=110;const g=s.getContext('2d',{willReadFrequently:true})
 g.translate(55,55);g.fillStyle='#fff';g.beginPath();g.arc(0,0,53,0,7);g.arc(0,0,47,0,7,true);g.fill();g.beginPath();g.arc(0,0,9,0,7);g.fill()
 for(let i=0;i<3;i++){g.rotate(Math.PI*2/3);g.beginPath();g.moveTo(0,-8);g.bezierCurveTo(30,-14,40,-34,14,-46);g.bezierCurveTo(22,-34,12,-22,-7,-12);g.closePath();g.fill()}
 const d=g.getImageData(0,0,110,110).data,q=c.getContext('2d');q.font='bold 9.5px "Game Mono",Menlo,monospace';q.textAlign='center';q.textBaseline='middle';const set='#@%8&*'
 for(let y=4;y<n;y+=8)for(let x=3;x<n;x+=6){const a=d[(Math.floor(y/4)*110+Math.floor(x/4))*4+3];if(a<90)continue;q.fillStyle=a>200?'#ff2418':'#a30f0c';q.fillText(set[(x*7+y*13)%6],x,y)}
 return c}
let box=null
const show=()=>{if(!box){box=spin();box.id='mangekyo';document.body.append(box);const s=document.createElement('style');s.textContent=`#mangekyo{position:fixed;left:50%;top:46%;width:min(46vh,440px);height:min(46vh,440px);margin:calc(min(46vh,440px)/-2) 0 0 calc(min(46vh,440px)/-2);pointer-events:none;opacity:0;z-index:6}
#mangekyo.go{animation:mangekyo 1.3s cubic-bezier(.2,.7,.2,1) both,mangekyo2 9s 1.3s linear infinite}@keyframes mangekyo2{0%{opacity:.17;transform:scale(1.5)}50%{opacity:.26}100%{opacity:.17;transform:scale(1.5) rotate(360deg)}}@keyframes mangekyo{0%{opacity:0;transform:scale(.25) rotate(-220deg)}28%{opacity:.95;transform:scale(1) rotate(0)}65%{opacity:.9;transform:scale(1.06) rotate(26deg)}100%{opacity:.17;transform:scale(1.5) rotate(0)}}`;document.head.append(s)}
 box.classList.remove('go');void box.offsetWidth;box.classList.add('go')}
export function openEye(F){
 if(eye.on)return false
 const p=F.player;eye.on=1;eye.t=EYE.lasts;eye.bell=EYE.toll;show();sfx.play('sharingan');F.shake=Math.max(F.shake,.08)
 F.effects.ring(p.pos.clone().setY(p.pos.y+.1),'#ff3a26',14,1.1);F.effects.burst(F.chest(p),{count:50,color:'#ff3a26',speed:3.4,up:1.6,fall:-.6,life:1.1,size:.12})
 if(voiced(NAME,'You'))voice({who:'You',text:NAME+'.'});return true
}
export function shutEye(quiet,p){if(!eye.on)return;eye.on=0;eye.t=0;box?.classList.remove('go');if(!quiet)sfx.play('bell',{volume:1.3,rate:.62})}
export function tickEye(real,F){
 const p=F.player
 if(eye.on){// Slow and low, one stroke a second: how long he has left.
  if((eye.bell-=real)<=0&&eye.t>.3){eye.bell+=EYE.toll;sfx.play('bell',{volume:1.5,rate:.8})}
  if((eye.t-=real)<=0)shutEye(false,p);else if(p.dead)shutEye(true)}
 if(eye.open)eye.time.value+=real
 eye.open+=((eye.on?1:0)-eye.open)*(1-Math.exp(-real*(eye.on?16:9)));if(eye.open<.002)eye.open=0;eye.red.value=eye.open
 p.keen_=eye.on?EYE.meter:1
}
