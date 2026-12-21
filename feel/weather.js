// Rain that comes and goes. Dry for a while, then six minutes of rain, then dry again.
// While it rains, lightning now and then: the sky flickers white, the thunder follows a moment later.
// Scripted scenes that set world.rain themselves (the prologue, the cursed samurai, the Black Rock) keep control while they run.
import {state} from './state.js'
import {play} from './sfx.js'
export const WEATHER={rain:6*60,dryMin:12*60,dryMax:28*60,boltMin:25,boltMax:80}
const dry=()=>WEATHER.dryMin+Math.random()*(WEATHER.dryMax-WEATHER.dryMin),rnd=(a,b)=>a+Math.random()*(b-a)
let bolt=null,nextBolt=rnd(12,35)
const sheet=()=>{let d=document.querySelector('#bolt');if(!d){d=document.createElement('div');d.id='bolt';document.body.append(d)}return d}
// A strike: two or three hard flickers, a soft afterglow, then the thunder. Near strikes come quick and loud, far ones late and low.
export function strike(near=Math.random()){
 const d=sheet(),x=rnd(15,85),flick=[[0,.85],[.06,.1],[.11,1],[.2,.25],[.3,.55],[.42,0]]
 if(Math.random()<.4)flick.splice(2,2)
 d.style.setProperty('--x',x+'%');bolt={t:0,flick,glow:.55+.45*near}
 play('thunder',{delay:.25+(1-near)*2.2,volume:.45+.55*near,rate:rnd(.82,1.08),jitter:0})
}
function shine(dt){
 const d=document.querySelector('#bolt');if(!bolt){if(d)d.style.opacity=0;return}
 bolt.t+=dt;let v=0;for(const [at,o] of bolt.flick)if(bolt.t>=at)v=o
 if(bolt.t>.42)v=Math.max(0,.18*bolt.glow*(1-(bolt.t-.42)/1.2))
 d.style.opacity=(v*bolt.glow).toFixed(3);if(bolt.t>1.7)bolt=null
}
export function weather(dt,world,land){
 const w=state.weather||={on:false,left:dry()*.5}
 shine(dt)
 if(land.quiet||land.staged||land.busy)return
 w.left-=dt
 if(w.left<=0){w.on=!w.on;w.left=w.on?WEATHER.rain:dry();nextBolt=rnd(12,35)}
 world.rain=w.on
 if(w.on&&w.left>8){nextBolt-=dt;if(nextBolt<=0){nextBolt=rnd(WEATHER.boltMin,WEATHER.boltMax);strike()}}
}
