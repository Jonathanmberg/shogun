// Options: sound, keybindings and the four save slots. The same panel opens from the title (title.js) and from
// the Esc pause screen (pause.js). Music and sound effects keep their own settings (music.js, sfx.js); voice level
// and subtitles are kept here; keys in keys.js; slots in state.js.
import * as music from './music.js'
import * as sfx from './sfx.js'
import {volume as voiceVol} from './voice.js'
import {ACTIONS,K,bind,reset,label,RESERVED} from './keys.js'
import {SLOTS,slot,useSlot,peek,erase,freeze,save,state} from './state.js'
import {look} from './cam.js'
import {device,setFamily,onPad,name as keyName} from './keys.js'
import {padOpts} from './pad.js'
import {padRows} from './padrows.js'
const FAMS=[['pc','PC'],['ps','PlayStation'],['xbox','Xbox']]
// Text size for the couch: one variable scales the HUD, subtitles, prompts and menus (Large is for a TV across the room).
document.head.append(Object.assign(document.createElement('style'),{textContent:`
:root{--ui:1}body.bigtext{--ui:1.35}
#hud,#task,#use,#hint,#toasts,#gains,#sub,#talk,#mercy,#refuse,#say,#place,#boss,#timer,#skip,#padlost,#tags .tag>*,#goal>*,#menu>header,#menu>footer,#pause>nav,#pause>section,#title .tmenu,#title .tnote{zoom:var(--ui)}
#pause>section{max-height:calc(80vh / var(--ui))}
`}))

const BASE={voice:voiceVol.voice,vox:voiceVol.vox}
const num=(k,d)=>{const v=parseFloat(localStorage.getItem(k));return Number.isFinite(v)?v:d}
const muted=k=>localStorage.getItem(k)==='1'
// Applied once at start, so a saved voice level and the subtitle switch hold from the first line.
function apply(){
 const v=num('voice.volume',1);voiceVol.voice=BASE.voice*v;voiceVol.vox=BASE.vox*v
 document.body.classList.toggle('nosubs',localStorage.getItem('subs.off')==='1')
 document.body.classList.toggle('bigtext',localStorage.getItem('ui.text')==='large')
 document.body.classList.toggle('fps',localStorage.getItem('ui.fps')==='1')
}
apply()
const tick=(n='ui_open',v=.45)=>{try{sfx.play(n,{volume:v})}catch{}}
let heard=0
function sample(id){const t=performance.now();if(t-heard<160)return;heard=t;if(id==='sfx')try{sfx.play('clash',{volume:.5})}catch{}}
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))

// ---- What a save slot says about itself.
function played(s){const t=s.played||0,h=Math.floor(t/3600),m=Math.floor(t/60)%60;return h?h+' h '+m+' min':m+' min'}
function placeOf(s){const p=s.pos,m=window.feel?.map;if(!p||!m)return 'Aoba Village';const w=m.where(p[0],p[1]);if(w)return w.name
 const near=(m.sites||[]).slice().sort((a,b)=>Math.hypot(a.x-p[0],a.y-p[1])-Math.hypot(b.x-p[0],b.y-p[1]))[0];return near?'Near '+near.name:'On the road'}
function dateOf(s){if(!s.savedAt)return '';return new Date(s.savedAt).toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'})}
export function slotText(n){const s=peek(n);if(!s)return {empty:true,label:'Slot '+n,note:'Empty'}
 return {label:'Slot '+n,note:[placeOf(s),'Day '+((s.days|0)+1),played(s),dateOf(s)].filter(Boolean).join(' · ')}}
// Switch to another slot: the page reloads into it and the title starts it at once. Nothing is saved on the way out.
export function switchTo(n,how='continue'){useSlot(n);freeze();sessionStorage.setItem('skipCard','1');sessionStorage.setItem('titleGo',how);location.reload()}

// One panel. host: the element to fill. where: 'title' or 'pause'. back: called when leaving the first page.
// start: the first page ('root', 'sound', 'keys' or 'slots'). go(kind): the title's own start (continue/new). toast(text).
export class Options{
 constructor(host,{back,where='pause',start='root',header=true,go,toast}={}){
  this.host=host;this.back=back;this.where=where;this.header=header;this.go=go;this.toast=toast||(()=>{});this.stack=[];this.at=0;this.wait=null
  host.addEventListener('pointermove',e=>this.drag(e))
  this.open(start,true)
 }
 // ---- pages
 pages(name,arg){
  const on=k=>!muted(k)
  if(name==='root')return {title:'Options',rows:[
   {label:'Sound',go:()=>this.open('sound')},{label:'Controls',go:()=>this.open('controls')},{label:'Display',go:()=>this.open('display')},{label:'Mouse and camera',go:()=>this.open('mouse')},{label:onPad()?'Button layout':'Keybindings',go:()=>this.open('keys')},{label:'Save slots',go:()=>this.open('slots')},{label:'Back',back:true}]}
  if(name==='sound')return {title:'Sound',rows:[
   {label:'Music',kind:'toggle',get:()=>on('music.mute'),set:v=>music.mute(!v)},
   {label:'Music volume',kind:'slider',id:'music',get:()=>num('music.volume',.6),set:v=>{music.setVolume(v);if(v>0&&muted('music.mute'))music.mute(false)}},
   {label:'Sound effects',kind:'toggle',get:()=>on('sfx.mute'),set:v=>sfx.mute(!v)},
   {label:'Effects volume',kind:'slider',id:'sfx',get:()=>num('sfx.volume',.8),set:v=>{sfx.setVolume(v);if(v>0&&muted('sfx.mute'))sfx.mute(false)}},
   {label:'Voices',kind:'slider',id:'voice',get:()=>num('voice.volume',1),set:v=>{localStorage.setItem('voice.volume',v);apply()}},
   {label:'Subtitles',kind:'toggle',get:()=>localStorage.getItem('subs.off')!=='1',set:v=>{localStorage.setItem('subs.off',v?'0':'1');apply()}},
   {label:'Back',back:true}]}
  if(name==='mouse')return {title:'Mouse and camera',rows:[
   {label:'Mouse sensitivity',kind:'slider',id:'sens',get:()=>look.sens,set:v=>{look.sens=v}},
   {label:'Invert up and down',kind:'toggle',get:()=>look.invert,set:v=>{look.invert=v}},
   {label:'Camera follows when you walk',kind:'toggle',get:()=>look.follow,set:v=>{look.follow=v}},
   {label:keyName('camera')+' switches near and far',kind:'info'},
   {label:'Back',back:true}]}
  if(name==='controls')return {title:'Controls',cls:'famsel',rows:[
   {label:'Controls',kind:'pick',values:FAMS,get:()=>device.family,set:v=>{if(v!=='pc')localStorage.setItem('controls.pad',v);setFamily(v)}},
   {label:'Touching a pad or the keyboard switches this',kind:'info'},
   {label:'Stick look speed',kind:'slider',id:'look',get:()=>padOpts.look,set:v=>{padOpts.look=v}},
   {label:'Invert stick up and down',kind:'toggle',get:()=>padOpts.invert,set:v=>{padOpts.invert=v}},
   {label:'Vibration',kind:'toggle',get:()=>padOpts.rumble,set:v=>{padOpts.rumble=v}},
   {label:'Button layout',go:()=>this.open('keys')},
   {label:'Back',back:true}]}
  if(name==='display')return {title:'Display',rows:[
   {label:'Fullscreen',kind:'toggle',get:()=>localStorage.getItem('fullscreen')==='1',set:v=>{localStorage.setItem('fullscreen',v?'1':'0')}},
   {label:/Mac/.test(navigator.platform)?'Cmd + F also switches fullscreen':'F11 also switches fullscreen',kind:'info'},
   {label:'Graphics',kind:'pick',values:[['auto','Auto'],['high','High'],['low','Low (weak computers)']],get:()=>localStorage.getItem('gfx')||'auto',set:v=>{localStorage.setItem('gfx',v);dispatchEvent(new Event('graphics'))}},
   {label:'Frame counter',kind:'toggle',get:()=>localStorage.getItem('ui.fps')==='1',set:v=>{localStorage.setItem('ui.fps',v?'1':'0');apply()}},
   {label:'Text size',kind:'pick',values:[['normal','Normal'],['large','Large (TV)']],get:()=>localStorage.getItem('ui.text')==='large'?'large':'normal',set:v=>{localStorage.setItem('ui.text',v);apply()}},
   {label:'Back',back:true}]}
  if(name==='keys'&&onPad())return {title:(device.family==='ps'?'PlayStation':'Xbox')+' buttons',cls:'keys pad',rows:[
   ...padRows().map(([a,b])=>({label:a,kind:'info',note:b})),{label:'Back',back:true}]}
  if(name==='keys')return {title:'Keybindings',cls:'keys',rows:[
   ...ACTIONS.map(([a,l])=>({label:l,kind:'key',action:a})),
   {label:'Mouse: look around, click cut, right click stance',kind:'info'},
   {label:'Reset to default',go:()=>{reset();this.toast('Keys reset.',true);this.draw();tick()}},{label:'Back',back:true}]}
  if(name==='slots'){const rows=[];for(let n=1;n<=SLOTS;n++){const t=slotText(n);rows.push({label:t.label+(n===slot?' · in use':''),note:t.note,dim:t.empty,go:()=>this.open('slot',n)})}
   rows.push({label:'Back',back:true});return {title:'Save slots',rows}}
  if(name==='slot'){const n=arg,t=slotText(n),rows=[],here=this.where==='pause',mine=n===slot
   if(!t.empty&&!(here&&mine))rows.push({label:'Load this journey',go:()=>here?this.confirm('Load slot '+n+'? Anything you have not saved is lost.',()=>switchTo(n)):mine&&this.go?this.go('continue'):switchTo(n)})
   if(t.empty&&!here)rows.push({label:'Start a new journey here',go:()=>{useSlot(n);this.go?this.go('new'):switchTo(n,'new')}})
   if(here)rows.push({label:mine?'Save here':'Save here and play on in this slot',go:()=>{const done=()=>{useSlot(n);save();this.toast('Saved in slot '+n+'.',true);this.pop();this.redraw()};t.empty||mine?done():this.confirm('Save over slot '+n+'? The journey in it is lost.',done)}})
   if(!t.empty&&!(here&&mine))rows.push({label:'Delete',go:()=>this.confirm('Delete slot '+n+'? It cannot be undone.',()=>{erase(n);this.toast('Slot '+n+' deleted.',true);if(mine&&!here){sessionStorage.setItem('skipCard','1');freeze();location.reload();return}this.pop();this.redraw()})})
   if(here&&mine&&!t.empty)rows.push({label:'This is the journey you are playing',kind:'info'})
   rows.push({label:'Back',back:true});return {title:t.label+(t.empty?'':' · '+t.note),rows}}
  if(name==='confirm')return {title:arg.text,rows:[{label:'No',back:true},{label:'Yes',go:()=>{this.pop();arg.yes()}}]}
 }
 confirm(text,yes){this.open('confirm',{text,yes})}
 open(name,arg,first){if(!first)tick();this.stack.push({name,arg,at:0});this.render()}
 pop(){if(this.stack.length<=1){this.back?.();return false}this.stack.pop();tick('ui_close');this.render();return true}
 redraw(){this.render()}
 render(){
  const top=this.stack[this.stack.length-1],p=this.pages(top.name,top.arg);this.page=p;this.rows=p.rows
  this.host.innerHTML=(this.header?`<h3>${esc(p.title)}</h3>`:'')+`<div class="opts ${this.where} ${p.cls||''}">`+p.rows.map((r,i)=>`<div class="opt${r.dim?' dim':''}${r.kind==='info'?' info':''}" data-i="${i}"><i class="brush"></i><span class="l">${esc(r.label)}</span>`+
   (r.kind==='slider'?`<span class="bar"><u></u><b></b></span><span class="v"></span>`:r.kind==='toggle'||r.kind==='key'||r.kind==='pick'?`<span class="v"></span>`:'')+(r.note&&r.kind!=='info'?`<small>${esc(r.note)}</small>`:r.note?`<span class="v">${esc(r.note)}</span>`:'')+`</div>`).join('')+'</div>'
  this.els=[...this.host.querySelectorAll('.opt')]
  this.els.forEach((el,i)=>{el.addEventListener('mouseenter',()=>this.focus(i));el.addEventListener('click',e=>{this.focus(i,true);this.press(i,e)})})
  this.onRender?.(this)
  this.draw();this.at=-1;this.focus(Math.min(top.at,this.rows.length-1),true)
  this.host.classList.remove('swap');void this.host.offsetWidth;this.host.classList.add('swap')
 }
 draw(){this.rows.forEach((r,i)=>{const el=this.els[i],v=r.get?.()
  if(r.kind==='slider'){el.style.setProperty('--f',(v*100).toFixed(0)+'%');el.querySelector('.v').textContent=Math.round(v*100)}
  else if(r.kind==='toggle')el.querySelector('.v').textContent=v?'On':'Off'
  else if(r.kind==='pick')el.querySelector('.v').textContent='‹ '+(r.values.find(x=>x[0]===v)||r.values[0])[1]+' ›'
  else if(r.kind==='key')el.querySelector('.v').textContent=this.wait===r.action?'Press a key…':label(K[r.action])})}
 focus(i,quiet){const n=this.rows.length;i=(i+n)%n;let k=0;while(this.rows[i].kind==='info'&&k++<n)i=(i+1)%n;if(i===this.at)return;this.at=i;this.stack[this.stack.length-1].at=i;this.els.forEach((r,k)=>r.classList.toggle('on',k===i));if(!quiet)tick()}
 set(r,v){r.set(v);this.draw();if(r.kind==='slider')sample(r.id);else tick()}
 press(i,e){const r=this.rows[i];if(!r)return
  if(r.back)return this.pop()
  if(r.go)return r.go()
  if(r.kind==='toggle')return this.set(r,!r.get())
  if(r.kind==='pick')return this.cycle(r,1)
  if(r.kind==='slider'){const bar=this.els[i].querySelector('.bar');if(e&&bar&&e.target.closest('.bar'))this.fromX(r,bar,e.clientX);return}
  if(r.kind==='key'){this.wait=r.action;this.draw();tick();this.capture()}
 }
 cycle(r,d){const i=r.values.findIndex(x=>x[0]===r.get()),n=r.values.length;this.set(r,r.values[((i<0?0:i)+d+n)%n][0])}
 fromX(r,bar,x){const b=bar.getBoundingClientRect();this.set(r,Math.round(Math.max(0,Math.min(1,(x-b.left)/b.width))*20)/20)}
 drag(e){if(!(e.buttons&1))return;const el=e.target.closest?.('.opt'),bar=el?.querySelector('.bar');if(!bar||!e.target.closest('.bar'))return;const r=this.rows[+el.dataset.i];if(r?.kind==='slider')this.fromX(r,bar,e.clientX)}
 // Waiting for the new key. Esc cancels. A key already in use is swapped with this one.
 capture(){
  const take=e=>{e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return
   removeEventListener('keydown',take,true);removeEventListener('mousedown',cancel,true)
   const a=this.wait;this.wait=null;this.skip=performance.now()
   if(e.code==='Escape'||RESERVED.has(e.code)){this.draw();return}
   const other=bind(a,e.code);if(other){const n=ACTIONS.find(x=>x[0]===other)[1];this.toast(n+' moved to '+label(K[other])+'.',true)}
   this.draw();tick()}
  const cancel=e=>{if(e.target.closest?.('.opt')&&this.rows[+e.target.closest('.opt').dataset.i]?.action===this.wait)return;removeEventListener('keydown',take,true);removeEventListener('mousedown',cancel,true);this.wait=null;this.draw()}
  addEventListener('keydown',take,true);addEventListener('mousedown',cancel,true)
 }
 // Keys from the owner. Returns true when the key was used. Esc goes back a page (or out, through back()).
 key(e){
  if(this.wait||performance.now()-(this.skip||0)<80)return true
  const c=e.code,r=this.rows[this.at]
  if(c==='Escape'){this.pop();return true}
  if(c==='ArrowUp'||c==='KeyW'){this.step(-1);return true}
  if(c==='ArrowDown'||c==='KeyS'){this.step(1);return true}
  if(c==='ArrowLeft'||c==='KeyA'||c==='ArrowRight'||c==='KeyD'){const d=c==='ArrowLeft'||c==='KeyA'?-1:1;if(r?.kind==='slider')this.set(r,Math.round(Math.max(0,Math.min(1,r.get()+d*.05))*20)/20);else if(r?.kind==='toggle')this.set(r,d>0);else if(r?.kind==='pick')this.cycle(r,d);return true}
  if(c==='Enter'||c==='Space'||c==='KeyE'){this.press(this.at);return true}
  return false
 }
 step(d){const n=this.rows.length;let i=this.at;for(let k=0;k<n;k++){i=(i+d+n)%n;if(this.rows[i].kind!=='info')break}this.focus(i)}
}
