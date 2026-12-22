// Mangekyō Sharingan. The last thing a man learns (Jonathan, 2026-12-21, new look 2026-12-22): from one frame to the next there is
// only red and black (lens.js), every sound is gone except a rattling bell, everyone else is held in slow time,
// and for five seconds he is the only one who moves. Executions come faster while it lasts.
import {say as voice,voiced} from './voice.js'
import * as sfx from './sfx.js'
import {still as musicStill} from './music.js'
import {still as voiceStill} from './voice.js'
// Another world: nothing from this one is heard in it.
const still=on=>{sfx.still(on);musicStill(on);voiceStill(on)}
export const NAME='Mangekyō Sharingan'
export const EYE={
 toll:2,        // seconds between two rattles of the bells while it is open; the first comes after one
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
export function openEye(F){
 if(eye.on)return false
 eye.on=1;eye.t=EYE.lasts;eye.bell=1;eye.open=eye.red.value=1;still(true);document.body.classList.add('eye');sfx.play('sharingan',{clean:true});F.shake=Math.max(F.shake,.08)
 if(voiced(NAME,'You'))voice({who:'You',text:NAME+'.',clean:true});return true
}
export function shutEye(){if(!eye.on)return;eye.on=0;eye.t=0;eye.open=eye.red.value=0;still(false);document.body.classList.remove('eye')}
export function tickEye(real,F){
 const p=F.player
 if(eye.on){// It rattles every two seconds: how long he has left.
  if((eye.bell-=real)<=0&&eye.t>.3){eye.bell+=EYE.toll;sfx.play('rattle_bell',{clean:true,jitter:.03})}
  if((eye.t-=real)<=0)shutEye();else if(p.dead)shutEye()}
 if(eye.open)eye.time.value+=real
 p.keen_=eye.on?EYE.meter:1
}
