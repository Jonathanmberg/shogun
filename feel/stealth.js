// Tall grass. Crouched in it you are gone to the eye: a man has to nearly step on you, and he is slow to believe it.
// Walking a road, nobody looks into the grass at all. Once they lose you they let it go quickly.
import {follow} from './fighter.js'

// ---- tuning ----
export const STEALTH={
 tall:.4,       // grass height (world.data channel 1) that hides a crouched player: plains .5, fields .8, forest .42
 stumble:1.2,   // meters [1.5]: the only way to find a crouched player in tall grass is to come this close
 slow:.25,      // [.35] ...and then the alarm rises this much slower
 forget:2.6,    // [2.2] alarm drains this many times faster while you are hidden in the grass (normally .5 a second)
 stand:.6,      // [.75] standing in tall grass: sight range times this (a small bonus)
 road:.25,      // road strength (world.data channel 3) at which a walker counts as on the road
 look:.1,       // how much of the player's letters drop out while hidden (fx.gone), kept small
 veil:.55,      // how much of the dim fill between strokes goes see-through while hidden (fx.veil); outlines stay
 ease:.15       // seconds to fade in and out of that look
}
const cell=(w,x,z)=>((Math.floor(z)&255)*256+(Math.floor(x)&255))*4
export const grassAt=(w,x,z)=>w?.data?w.data[cell(w,x,z)+1]:0
export const roadAt=(w,x,z)=>w?.data?w.data[cell(w,x,z)+3]:0
// Called once a step from the game. Sets player.concealed and the faded look.
export function conceal(player,world,real){
 const tall=grassAt(world,player.pos.x,player.pos.z)>=STEALTH.tall
 player.inGrass=tall&&!player.boat
 player.concealed=player.inGrass&&player.crouch&&!player.dead
 const g=player.fx.gone,v=player.fx.veil,on=player.concealed?1:0
 if(Math.abs(v.value-on*STEALTH.veil)>.001||player.hidLook){const k=follow(STEALTH.ease,real);v.value+=(on*STEALTH.veil-v.value)*k;g.value+=(on*STEALTH.look-g.value)*k;player.hidLook=v.value>.001;if(!player.hidLook)g.value=v.value=0}
}
// How an unaware enemy perceives the player right now. see/hear in meters; rate/decay scale the alarm.
export function sense(e,player,world,see,hear){
 if(!player.concealed){if(player.inGrass)see*=STEALTH.stand;return {see,hear,rate:1,decay:1}}
 // On the road nobody looks into the grass.
 if(roadAt(world,e.pos.x,e.pos.z)>=STEALTH.road)return {see:0,hear:0,rate:1,decay:STEALTH.forget}
 return {see:0,hear:Math.min(Math.max(hear,STEALTH.stumble),STEALTH.stumble),rate:STEALTH.slow,decay:STEALTH.forget}
}
