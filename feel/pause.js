// Escape: the pause screen. Resume, save, the controls, how to play, and back to the title.
import {save} from './state.js'
import {Options} from './options.js'
import {name as keyName} from './keys.js'
const $=s=>document.querySelector(s)
const CONTROLS=[
 ['Move','W A S D'],['Cut','Click'],['Lunge','Hold click'],['Block','F, just before the blow'],['Dash','Space'],
 ['Stance','Hold right click, then click'],['Dash cut','Shift and click'],['The Rift','Shift and right click, or T'],
 ['Finish him','Q'],['Sword magic','R, when the bar is full'],['Choose sword magic','Shift and R'],
 ['Techniques','1  2  3'],['Items','Wheel to choose, X to use'],['Sneak','Shift'],['Interact','E'],
 ['Eagle eye','V'],['Hide your face','H'],['Gear','I'],['Map','M'],['Menu','Tab'],['Camera','C'],['Music','N'],['Pause','Esc']]
// The controls as they are bound now (keys.js), so a changed key shows here too.
const controls=()=>{const k=keyName,w=k('up')+' '+k('left')+' '+k('down')+' '+k('right');return [
 ['Move',w],['Cut','Click'],['Lunge','Hold click'],['Block',k('block')+', just before the blow'],['Dash',k('dash')],
 ['Stance','Hold right click, then click'],['Dash cut','Shift and click'],['The Rift','Shift and right click, or '+k('rift')],
 ['Finish him',k('finish')],['Sword magic',k('magic')+', when the bar is full'],['Choose sword magic','Shift and '+k('magic')],
 ['Techniques',k('tech1')+'  '+k('tech2')+'  '+k('tech3')],['Items','Wheel to choose, '+k('item')+' to use'],['Sneak',k('sneak')],['Interact',k('interact')],
 ['Eagle eye',k('eagle')],['Hide your face',k('hide')],['Gear',k('gear')],['Map',k('map')],['Menu',k('menu')],['Camera',k('camera')],['Music',k('music')],['Pause','Esc']]}
const HOW=[
 ['The land','Eight lands, each held by one of the seven commanders, and the temple at the centre. Go anywhere. The far lands are the hardest.'],
 ['Fighting','Cut, block at the last moment, dash out. A blocked man opens up. Q finishes a man when he is open and you have Resolve.'],
 ['Resolve','The diamonds under your health. Kills and clean blocks fill them. Executions and techniques spend them.'],
 ['Bosses','They strike in quick strings, then tire. Watch the ground: red marks where they will land. Hit them when they are winded.'],
 ['Sneaking','Shift to crouch. In tall grass you are hard to see. Come from behind and click to kill without a sound.'],
 ['Growing','Points from kills and freed villages buy skills in the menu. Put techniques on 1, 2 and 3 there.'],
 ['Magic','Bring what you find to the Black Rock on the lake and kneel. Each ritual asks for something different.'],
 ['The way','Press M, click a place to mark it, and follow the trail. Press V to see what is hidden.']]
export class Pause{
 constructor({onExit,toast}){
  this.open=false;this.onExit=onExit;this.toast=toast
  const d=document.createElement('div');d.id='pause';d.hidden=true
  d.innerHTML='<nav><h2>Paused</h2><button data-a="resume">Resume</button><button data-a="save">Save game</button><button data-a="controls">Controls</button><button data-a="how">How to play</button><button data-a="options">Options</button><button data-a="exit">Exit to main menu</button></nav><section></section>'
  document.body.append(d);this.el=d;this.page=d.querySelector('section')
  d.addEventListener('click',e=>{const a=e.target.closest('button')?.dataset.a;if(a)this.act(a)})
  d.addEventListener('mouseover',e=>{const b=e.target.closest('button');if(b)this.focus([...this.buttons].indexOf(b))})
  this.buttons=d.querySelectorAll('nav button');this.at=0
 }
 toggle(on=!this.open){this.open=on;this.el.hidden=!on;document.body.classList.toggle('paused',on);if(on){this.show(null);this.focus(0)}}
 focus(i){this.at=(i+this.buttons.length)%this.buttons.length;this.buttons.forEach((b,k)=>b.classList.toggle('on',k===this.at))}
 show(what){
  this.page.className=what||'';this.opts=null;if(!what){this.page.innerHTML='';return}
  if(what==='options'){this.opts=new Options(this.page,{where:'pause',back:()=>this.show(null),toast:t=>this.toast(t)});return}
  const rows=what==='controls'?controls().map(([a,b])=>`<p><span>${a}</span><kbd>${b}</kbd></p>`):HOW.map(([a,b])=>`<p><b>${a}</b>${b}</p>`)
  this.page.innerHTML=`<h3>${what==='controls'?'Controls':'How to play'}</h3>`+rows.join('')
 }
 act(a){
  if(a==='resume')this.toggle(false)
  else if(a==='save'){save();this.toast('Saved.')}
  else if(a==='controls'||a==='how'||a==='options')this.show(this.page.className===a?null:a)
  else if(a==='exit'){save();this.onExit()}
 }
 key(e){
  // In Options the arrows and W/S move through its rows; Esc closes it.
  if(this.opts&&this.opts.key(e))return
  if(e.code==='Escape'){if(this.page.className)this.show(null);else this.toggle(false)}
  else if(['ArrowUp','KeyW'].includes(e.code))this.focus(this.at-1)
  else if(['ArrowDown','KeyS'].includes(e.code))this.focus(this.at+1)
  else if(['Enter','Space','KeyE'].includes(e.code))this.act(this.buttons[this.at].dataset.a)
 }
}

// The opening card: any key or click skips it, and coming back from "Exit to main menu" skips it too.
const card=$('#splash')
if(card){
 if(sessionStorage.getItem('skipCard')){sessionStorage.removeItem('skipCard');card.classList.add('gone')}
 const skip=()=>{card.classList.add('skip');removeEventListener('keydown',skip,true);removeEventListener('pointerdown',skip,true)}
 addEventListener('keydown',skip,true);addEventListener('pointerdown',skip,true)
 card.addEventListener('animationend',e=>{if(e.target===card)card.classList.add('gone')})
}
