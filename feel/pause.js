// Escape: the pause screen. Resume, save, the controls, how to play, and back to the title.
import {save} from './state.js'
import {Options} from './options.js'
import {name as keyName,onPad,sayKeys} from './keys.js'
import {padRows} from './padrows.js'
import {page as stancePage} from './stances.js'
const $=s=>document.querySelector(s)
const CONTROLS=[
 ['Move','W A S D'],['Cut','Click, four in a row'],['Lunge','Hold click'],['Guard breaker','Click, then hold click'],['Cut through','Space, then click'],['Point, after a block','F in time, then click'],['Step back cut','S and click, mid-string'],['Block','F, just before the blow'],['Dash','Space'],
 ['Stance','Hold right click, then click'],['Dash cut','Shift and click'],
 ['Finish him','Q'],['A man on his knees','Q kill, T humiliate or interrogate'],['Blood magic','R, when the bar is full'],
 ['Combat arts','1  2  3'],['Items','Wheel to choose, X to use'],['Sneak','Shift'],['Interact','E'],
 ['Eagle eye','V'],['Hide your face','H'],['Gear','I'],['Map','M'],['Menu','Tab'],['Camera','C'],['Music','N'],['Pause','Esc']]
// The controls as they are bound now (keys.js), so a changed key shows here too.
const controls=()=>{if(onPad())return padRows();const k=keyName,w=k('up')+' '+k('left')+' '+k('down')+' '+k('right');return [
 ['Move',w],['Cut','Click, four in a row'],['Lunge','Hold click'],['Guard breaker','Click, then hold click'],['Cut through',k('dash')+', then click'],['Point, after a block',k('block')+' in time, then click'],['Step back cut',k('down')+' and click, mid-string'],['Block',k('block')+', just before the blow'],['Dash',k('dash')],
 ['Stance','Hold right click, then click'],['Dash cut','Shift and click'],
 ['Finish him',k('finish')],['Kill from behind','Sneak, then '+k('finish')],['A man on his knees',k('finish')+' kill, '+k('rift')+' humiliate or interrogate'],['Sword magic',k('magic')+', when the bar is full'],['Choose sword magic','Shift and '+k('magic')],
 ['Combat arts',k('tech1')+'  '+k('tech2')+'  '+k('tech3')],['Items','Wheel to choose, '+k('item')+' to use'],['Sneak',k('sneak')],['Interact',k('interact')],
 ['Eagle eye',k('eagle')],['Change stance',k('stance')],['Hide your face',k('hide')],['Gear',k('gear')],['Map',k('map')],['Menu',k('menu')],['Camera',k('camera')],['Music',k('music')],['Pause','Esc']]}
const HOW=[
 ['The land','Eight lands, each held by one of the seven commanders, and the temple at the centre. Go anywhere. The far lands are the hardest.'],
 ['Fighting','Cut, block at the last moment, dash out. A blocked man opens up, and then your cuts go deep.'],
 ['Sword strings','Four cuts, and the fourth turns all the way round. Hold the second or third to break a guard. Cut out of a dash and you go through him. Cut right after a clean block and he gets the point.'],
 ['Finish him','The strokes under your health. Every man you kill lights one, a captain two, a samurai or a Sin three. When all of them are lit, Q finishes whoever stands in front of you. A captain loses half his life to it, or goes to his knees if he has no more than that, and then you decide. Everybody else stands still while you do.'],
 ['Bosses','They strike in quick strings, then tire. A blade that flashes red cannot be blocked: dash. Your sword always hurts them, and most of all when they are winded.'],
 ['Sneaking','Shift to crouch. In tall grass you are hard to see. Come up behind a man who has not seen you, or wait for him in the grass, and Q kills him without a sound. A captain only loses half his health, and then he fights you.'],
 ['People','Press E to talk. You are never held there: walk away whenever you like. Whoever you save is not gone.'],
 ['Growing','Points from kills and freed villages buy skills in the menu, and a skill always works. Combat arts are taught by people out in the land. Choose three for 1, 2 and 3 on the Arts page. Die, and you lose half the points you have not spent.'],
 ['Dying','You wake close to where you fell. Once five Sins are dead it is the last village you were in. A Sin who beat you waits on his own ground, and you are back there at once.'],
 ['Magic','Bring what you find to the Black Rock on the lake and kneel. Each ritual asks for something different. Then it works by itself. Only Blood on a sword is called with a key.'],
 ['The way','Press M, click a place to mark it, and follow the trail. Press V to see what is hidden.']]
export class Pause{
 constructor({onExit,toast,saving}){
  this.open=false;this.onExit=onExit;this.toast=toast;this.saving=saving
  const d=document.createElement('div');d.id='pause';d.hidden=true
  d.innerHTML='<nav><h2>Paused</h2><button data-a="resume">Resume</button><button data-a="save">Save game</button><button data-a="controls">Controls</button><button data-a="stances">Stances</button><button data-a="how">How to play</button><button data-a="options">Options</button><button data-a="exit">Exit to main menu</button></nav><section></section>'
  document.body.append(d);this.el=d;this.page=d.querySelector('section')
  d.addEventListener('click',e=>{const a=e.target.closest('button')?.dataset.a;if(a)this.act(a)})
  d.addEventListener('mouseover',e=>{const b=e.target.closest('button');if(b)this.focus([...this.buttons].indexOf(b))})
  this.buttons=d.querySelectorAll('nav button');this.at=0
 }
 toggle(on=!this.open){this.open=on;this.el.hidden=!on;document.body.classList.toggle('paused',on);if(on){this.show(null);this.focus(0)}}
 focus(i){this.at=(i+this.buttons.length)%this.buttons.length;this.buttons.forEach((b,k)=>b.classList.toggle('on',k===this.at))}
 show(what){
  this.page.className=what||'';this.opts=this.sub=null;if(!what){this.page.innerHTML='';return}
  if(what==='stances'){this.sub=stancePage(this.page,t=>this.toast(t));return}
  if(what==='options'){this.opts=new Options(this.page,{where:'pause',back:()=>this.show(null),toast:t=>this.toast(t)});return}
  const rows=what==='controls'?controls().map(([a,b])=>`<p><span>${a}</span><kbd>${b}</kbd></p>`):HOW.map(([a,b])=>`<p><b>${a}</b>${sayKeys(onPad()?b.replace('1, 2 and 3',[1,2,3].map(i=>keyName('tech'+i)).join(' ')).replace('click a place to mark it','choose a place to mark it'):b)}</p>`)
  this.page.innerHTML=`<h3>${what==='controls'?'Controls':'How to play'}</h3>`+rows.join('')
 }
 act(a){
  if(a==='resume')this.toggle(false)
  // saving(): null when you may save here (it also notes where you will wake), or the reason you may not.
  else if(a==='save'){const no=this.saving?.();if(no)return this.toast(no);save();this.toast('Saved. You will wake here.')}
  else if(a==='controls'||a==='how'||a==='options'||a==='stances')this.show(this.page.className===a?null:a)
  else if(a==='exit'){if(!this.saving?.())save();this.onExit()}
 }
 key(e){
  // In Options the arrows and W/S move through its rows; Esc closes it.
  if(this.opts&&this.opts.key(e)||this.sub?.key(e))return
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
