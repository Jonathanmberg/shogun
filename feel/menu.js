// The menu: gear, map, skills and journal. Black, quiet, and only what is needed.
import {KEPT,told} from './kept.js'
import {state,has,rank,cost,blocked,learn,changed,FIRST,magic,save} from './state.js'
import {skills,tabs_ as branches,MASTERY,items,armors,swords,magics,LESS} from './data.js'
import {weak,need,next} from './strength.js'
import {picture,frame,hanging} from './icons.js'
import {SIGN} from './stare.js'
import {held,letter,inkOf} from './letters.js'
import {looked} from './points.js'
import {CLANS} from './clanmen.js'
import {Chart} from './chart.js'
import {Stage} from './stage.js'
import {is as keyIs,onPad,padName as P,name as keyName,sayKeys,keyCap} from './keys.js'
import {ARTS,RIFT,ABOUT,owned} from './arts.js'
import {PRICE,price as asks,open as openArt,art as wanted} from './heads.js'
const where=n=>!PRICE[n]?(state.sins>=5?'The rock does not have it. A man in the Far West does. He is on your map.':'The rock does not have it. Somebody else does. He shows himself when five Sins are dead.'):'The black rock teaches it for '+asks(n)+'. '+(!openArt(n)?'It is open once '+{3:'three',5:'five'}[PRICE[n].sins]+' Sins are dead.':wanted()?.name===n?'You have '+wanted().n+' of '+PRICE[n].n+'.':'Choose it there first.')
import {STANCES,unlocked as knowsStance,current as stanceNow,equip as takeStance} from './stances.js'
import {seven,heading} from './missions.js'
const $=s=>document.querySelector(s),E=(t,c,x='')=>{const e=document.createElement(t);if(c)e.className=c;if(x)e.textContent=x;return e}
// The number is the page (map is 1 everywhere, letters.js counts on it); ORDER is how they stand in the bar.
const tabs=['Gear','Map','Skills','Journal','Arts','Stances'],ORDER=[0,1,2,5,4,3]
document.head.append(Object.assign(document.createElement('style'),{textContent:`
/* The map is ready before you ask for it: open fast (QA r1 #11). */
#menu.in{animation-duration:.2s}

#page.map .now b{display:block;font-weight:400;font-size:16px;color:#f4ecd8}#page.map .now span{display:block;margin-top:2px;font-size:13px;color:#b9b09c}
.about.seven,.about.now{align-self:center;max-height:78vh;overflow:auto;scrollbar-width:none}
.about h3{margin:18px 0 4px;font-weight:400;font-size:12px;letter-spacing:3px;color:#7d7667;text-transform:uppercase}.about p.also{margin:3px 0;color:#a39b88}.about p.small{font-size:12px;margin-top:16px}
#page.notes .about.seven{grid-column:2/4;max-height:none;overflow:visible;justify-self:center}
.flags{display:flex;gap:min(1.5vw,24px);justify-content:center}.flag{position:relative;width:min(8.2vw,17vh,122px);text-align:center;transition:filter .3s,opacity .3s}.flag canvas{display:block;width:100%;height:auto;transform-origin:50% 0;animation:hangs .7s cubic-bezier(.2,.7,.2,1) calc(var(--i)*.06s) backwards,sways calc(5s + var(--i)*.7s) ease-in-out calc(1s + var(--i)*.3s) infinite alternate}
@keyframes hangs{from{clip-path:inset(0 0 100% 0)}to{clip-path:inset(0 0 -2% 0)}}@keyframes sways{from{transform:rotate(-.55deg)}to{transform:rotate(.65deg)}}
.flag b{position:absolute;left:-1vw;right:-1vw;top:88%;font:400 clamp(13px,1.15vw,19px)/1.2 "Spectral SC",Copperplate,serif;letter-spacing:.14em;color:var(--c);opacity:.75;transition:opacity .2s}.flag.dead b{color:#8d8778;text-decoration:line-through;text-decoration-color:#e2362a;text-decoration-thickness:1.5px}.flag.far b{color:#8d8778;opacity:.5}
.flag.on canvas{filter:drop-shadow(0 0 14px var(--c))}.flag.told b{opacity:1;text-shadow:0 0 16px var(--c)}.flag.told canvas{filter:brightness(1.25) drop-shadow(0 0 10px color-mix(in srgb,var(--c) 45%,transparent))}
.about .who{margin:min(3.4vh,30px) auto 0;text-align:center;min-height:118px;max-width:620px}.about .who b{display:block;font:400 clamp(22px,2.1vw,34px)/1.1 "Spectral SC",Copperplate,serif;letter-spacing:.14em;color:var(--c)}.about .who i{display:block;font:400 15px/1.5 "Spectral SC",Copperplate,serif;letter-spacing:.14em;color:#cfc8b6}.about .who span{display:block;font-size:12px;letter-spacing:.5px;color:#8f887a}.about .who p{margin:10px 0 0;font-size:14px;line-height:1.5;color:#ddd6c4}
.paths .gap{margin-bottom:14px}
.looks{position:absolute;inset:0;pointer-events:none}.looks button{position:absolute;top:22%;width:52px;height:64px;font-size:44px;line-height:56px;color:#d9d0bb;pointer-events:auto;transition:color .15s,text-shadow .15s}.looks button:first-child{left:4px}.looks button:nth-child(2){right:4px}.looks button:hover{color:#fff;text-shadow:0 0 18px #fff}
.looks span{position:absolute;left:0;right:0;bottom:14px;text-align:center;font-size:14px;letter-spacing:1px;color:#d9d0bb}
#page.arts{display:grid;grid-template-columns:minmax(300px,1fr) min(38vw,600px);gap:5vw;align-items:center;padding:20px 0}
.arts .slots{display:flex;gap:14px;margin-bottom:34px}.arts .slots button{flex:1;min-height:78px;padding:12px 14px;border:1px solid #4a463e;text-align:left;color:#fff;display:flex;flex-direction:column;justify-content:space-between;transition:border-color .2s,background .2s,box-shadow .2s}
.arts .slots button:hover{border-color:#f4ecd8}.arts .slots button.on{border-color:#fff;box-shadow:0 0 18px #ffffff30}.arts .slots kbd{align-self:flex-start;font:600 12px/1 Inter,sans-serif;padding:4px 7px;border:1px solid #8d877a;border-radius:3px;color:#d9d0bb}.arts .slots span{font-size:14px;letter-spacing:.5px}.arts .slots .empty span{color:#6f6a5f}.arts .slots button.at{border-color:#f4ecd8;outline:1px solid #f4ecd8;outline-offset:3px}
.arts .art{display:flex;align-items:center;gap:18px;width:100%;padding:13px 6px;text-align:left;font-size:18px;letter-spacing:.5px;color:#fff;border-top:1px solid #ffffff12}.arts .art b{flex:none;width:11px;height:11px;transform:rotate(45deg);border:1px solid #fff}.arts .art.own b{background:#fff;box-shadow:0 0 14px #ffffff90}.arts .art.shut{opacity:.36}.arts .art.shut:hover,.arts .art.shut.on{opacity:.75}.arts .art.on{text-shadow:0 0 16px #f4ecd866}.arts .art kbd{margin-left:auto;font:600 11px/1 Inter,sans-serif;padding:4px 7px;border:1px solid currentColor;border-radius:3px}
.node em.cost{display:block;margin-top:1px;font:400 10px/1 "Game Mono",Menlo,monospace;letter-spacing:1px;color:#8d877a;font-style:normal}.node.can em.cost{color:#e4b65c}
.about .unlock{display:flex;align-items:center;gap:16px;width:min(360px,100%);margin:18px 0 0;padding:13px 18px;border:1px solid #f4ecd8;background:#f4ecd8;color:#0a0b0a;letter-spacing:1px;cursor:pointer;transition:background .15s,box-shadow .15s,transform .08s}
.about .unlock b{font:600 16px/1 inherit;font-family:inherit}.about .unlock span{font-size:13px;opacity:.75}.about .unlock kbd{margin-left:auto;font:600 11px/1 Inter,sans-serif;padding:4px 7px;border:1px solid currentColor;border-radius:3px;opacity:.7}
.about .unlock:hover{background:#fff;box-shadow:0 0 22px #f4ecd866;text-shadow:none}.about .unlock:active{transform:scale(.98)}
.about .unlock.no{border:1px solid #4a463e;background:none;color:#8d877a;cursor:default}.about .unlock.no:hover{box-shadow:none}.about p.got{margin-top:18px;color:#fff;letter-spacing:1px}.about p.got::before{content:"";display:inline-block;width:9px;height:9px;margin:0 12px 1px 4px;transform:rotate(45deg);background:#fff;box-shadow:0 0 12px #fff}
/* Locked is faded, next in line is plain, ready to unlock is bright, unlocked is filled white. */
.node{transition:color .3s,opacity .3s}.node.shut{opacity:.36}.node.shut:hover,.node.shut.on{opacity:.75}.node.next{color:#a49b88}.node.can{color:#fff}.node.can b{border-width:2px;animation:ready 1.8s ease-in-out infinite}
/* The tree (Jonathan, 2026-12-23): every path has its own color, and the line between two skills lights up when both are yours. */
.web{position:relative;background:none}.web svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none}.web path{fill:none;stroke:#3a372f;stroke-width:1;stroke-dasharray:2 5}.web path.near{stroke:#8d877a;stroke-dasharray:4 4}.web path.lit{stroke:var(--c);stroke-width:1.6;stroke-dasharray:none;filter:drop-shadow(0 0 5px var(--c))}
.web .node{position:relative;z-index:1}.web .node.core b{width:15px;height:15px}.web .node.core span{font-size:14px}.paths button i{display:block;height:2px;width:100%;margin-top:7px;background:#ffffff14;position:relative}.paths button i::after{content:"";position:absolute;inset:0 auto 0 0;width:calc(var(--p)*100%);background:var(--c);box-shadow:0 0 8px var(--c)}
.web.clans{grid-template-columns:repeat(4,1fr);grid-template-rows:auto repeat(3,1fr)}.web .sign{display:flex;flex-direction:column;align-items:center;gap:8px;padding-bottom:18px;color:var(--c);text-align:center;font-size:12px;letter-spacing:2px;text-transform:uppercase}.web .sign b{font:400 54px/1 "Yuji Syuku","Hiragino Mincho ProN",serif;text-shadow:0 0 26px var(--c)}.web .sign.unknown{color:#4a463e}.web .sign.unknown b{text-shadow:none}.web .sign u{display:flex;gap:6px;text-decoration:none}.web .sign u s{width:7px;height:12px;border:1px solid currentColor}.web .sign u s.on{background:currentColor}.web .sign em{font:400 11px/1.2 "Game Mono",Menlo,monospace;letter-spacing:.5px;text-transform:none;color:#b9b09c}
.web.mastery{grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr}.web.mastery .node{gap:12px}.web .ring{width:118px;height:118px}.web .ring text{font:400 34px "Spectral SC",Copperplate,serif;fill:#fff;text-anchor:middle}.web.mastery .node span{font-size:16px;letter-spacing:1px}.web.mastery svg.ring{position:static;overflow:visible}
.node.own{color:#fff}.node.own b,.node.sealed.own b{background:var(--c,#fff);border-color:#fff;box-shadow:0 0 16px var(--c,#ffffff90)}.node.own.on b,.node.own:hover b{box-shadow:0 0 0 4px #040505,0 0 0 5px #fff,0 0 18px 5px #ffffff70}.node.fresh b{animation:filled .7s ease-out}
@keyframes ready{50%{box-shadow:0 0 14px 2px #ffffff80}}@keyframes filled{0%{background:#040505;transform:rotate(45deg) scale(.6)}45%{background:#fff;transform:rotate(45deg) scale(1.9);box-shadow:0 0 40px 10px #fff}}
`}))
// The skill before it is yours and nothing but points stands in the way.
const reach=s=>/skill points/.test(blocked(s.name))||!blocked(s.name)
// A folded letter for the inventory: paper in letters, its sign in the color of what it leads to.
function folded(id){const c=document.createElement('canvas');c.width=c.height=160;const g=c.getContext('2d');g.translate(80,80);g.rotate(-.1);g.font='bold 13px "Game Mono",Menlo,monospace';g.textAlign='center';g.textBaseline='middle'
 for(let y=-5;y<=5;y++)for(let x=-4;x<=4;x++){const e=Math.abs(y)===5||Math.abs(x)===4;g.fillStyle=e?'#8a6236':'#d9b67e';g.fillRect(x*10-5,y*12-6,10.5,12.5);g.fillStyle=e?'#e2bf86':'#a87c46';g.globalAlpha=e?.9:.45;g.fillText('#%&=-:;+'[Math.abs(x*7+y*5+id.length)%8],x*10,y*12);g.globalAlpha=1}
 g.fillStyle='#1a120b';g.beginPath();g.arc(0,0,27,0,7);g.fill();g.fillStyle=inkOf(id);g.font='38px "Yuji Syuku","Hiragino Mincho ProN",serif';g.fillText(letter(id).order?'令':'文',0,2);return c}
export class Menu{
 constructor(land,{renderer,kit,lens}){this.land=land;this.tab=0;this.open=false;this.branch=0;this.skill=0;this.entry=0;this.pick=null;this.stage=new Stage(renderer,kit,lens);this.chart=new Chart(land);this.ready()
  // Draw the map sheet while the title is up, so M opens it at once.
  const pre=()=>{if(!this.chart.sheet)this.chart.build()};(window.requestIdleCallback||setTimeout)(pre,{timeout:2500})}
 ready(){
  const nav=$('#menu nav');ORDER.forEach(i=>{const b=E('button','',tabs[i]);b.onclick=()=>this.go(i);nav.append(b)})
  addEventListener('keydown',e=>{if(!this.open)return
   const k=e.code,n=tabs.length;const kk=keyIs(k,'gear')?0:keyIs(k,'map')?1:undefined;if(k==='Tab'||k==='Escape'||keyIs(k,'menu')||kk===this.tab)this.toggle(false);else if(kk!==undefined)this.go(kk);else if(k==='KeyQ'||k==='KeyE')this.go(ORDER[(ORDER.indexOf(this.tab)+(k==='KeyE'?1:n-1))%n])
   else if(this.tab===1){const d={KeyA:[-1,0],ArrowLeft:[-1,0],KeyD:[1,0],ArrowRight:[1,0],KeyW:[0,-1],ArrowUp:[0,-1],KeyS:[0,1],ArrowDown:[0,1]}[k];if(d)this.chart.pan(...d);else if(k==='Equal')this.chart.nudge(.27);else if(k==='Minus')this.chart.nudge(-.27);else if(k==='Backspace'||k==='KeyX')this.chart.forget();else if(k==='Enter'||k==='Space'){const c=this.chart;if(c.W)c.click(onPad()&&c.cross||[c.W/2,c.H/2],0)}else return}
   else if(this.tab===4&&/^(Digit|Numpad)[1-3]$/.test(k))this.put(+k.slice(-1)-1)
   // Left and right choose the key, Enter puts the art on it. (A pad has no 1 2 3 here.)
   else if(this.tab===4&&/^(ArrowLeft|ArrowRight|KeyA|KeyD)$/.test(k)){this.key_=((this.key_??0)+(k==='ArrowLeft'||k==='KeyA'?2:1))%3;this.draw()}
   else if(this.tab===4&&(k==='Enter'||k==='Space'))this.put(this.key_??0)
   else if(this.tab===2&&['ArrowLeft','KeyA'].includes(k)){this.branch=(this.branch+branches.length-1)%branches.length;this.aim();this.draw()}else if(this.tab===2&&['ArrowRight','KeyD'].includes(k)){this.branch=(this.branch+1)%branches.length;this.aim();this.draw()}
   else if(this.tab===3&&this.pages()[this.entry]?.seven&&/^(ArrowLeft|ArrowRight|KeyA|KeyD)$/.test(k))this.turn?.(k==='ArrowLeft'||k==='KeyA'?-1:1)
   else if(this.tab===0&&(k==='BracketLeft'||k==='BracketRight'||k==='Comma'||k==='Period'))this.looks(k==='BracketLeft'||k==='Comma'?-1:1)
   else if(this.tab===0&&/^(Arrow|Key[WASD])/.test(k))this.move({ArrowLeft:-1,KeyA:-1,ArrowRight:1,KeyD:1,ArrowUp:-4,KeyW:-4,ArrowDown:4,KeyS:4}[k]||0)
   else if(['ArrowUp','KeyW'].includes(k))this.step(-1);else if(['ArrowDown','KeyS'].includes(k))this.step(1);else if(k==='Enter'||k==='Space')this.tab===0?this.act():$('#menu .act')?.click();else return
   e.preventDefault();e.stopImmediatePropagation()},true)
  addEventListener('resize',()=>{if(this.open&&this.tab!==1)this.draw()})
 }
 step(d){if(this.tab===5){this.guard=((this.guard||0)+d+STANCES.length)%STANCES.length;return this.draw()}if(this.tab===4){this.art=((this.art||0)+d+ARTS.length)%ARTS.length;return this.draw()}const n=this.tab===2?skills.filter(s=>s.branch===branches[this.branch]).length:this.pages().length;if(!n)return;const k=this.tab===2?'skill':'entry';this[k]=(this[k]+d+n)%n;this.draw()}
 toggle(on=!this.open,tab){
  if(on&&(this.land.busy||this.land.quiet&&this.land.hud.talking))return;if(on&&tab===undefined&&performance.now()<(this.land.callSkills||0))tab=2;this.land.callSkills=0;this.open=on;const m=$('#menu');if(tab!==undefined)this.tab=tab;if(on)this.aim()
  document.body.classList.toggle('menu',on);m.hidden=!on;if(on){m.classList.remove('in');void m.offsetWidth;m.classList.add('in');this.pick=null;this.stage.open();this.draw()}else{this.stage.rehearse(null);this.chart.rest();save()}
 }
 both(){this.toggle(true,0)}
 go(i){if(i===this.tab)return;this.tab=i;this.pick=null;if(i===2)this.aim();if(i===0||i===5)this.stage.open();if(i===5)this.guard=STANCES.findIndex(s=>s.id===stanceNow());this.draw()}
 // Called every frame while the menu is open.
 frame(dt){
  dt=Math.min(.05,dt);this.stage.step(dt,this.tab);const f=$('#menu .figure')||$('#menu .scene');let at=null;if(f){const r=f.getBoundingClientRect();at={x:r.left+r.width/2,y:r.top+r.height*.5,h:r.height}}
  f?.style.setProperty('--aura','#'+this.stage.air.color.value.getHexString());// Behind the map there is only dust in the air: it does not need every picture, and the map wants them all.
  if(this.tab!==1||(this.dust=(this.dust||0)-dt)<=0){this.dust=.04;this.stage.draw(at,dt)}if((this.tab===2||this.tab===4)&&this.stage.play?.on)this.hints();if(this.tab===1)this.chart.draw(dt)
 }
 draw(){
  this.stage.bare=false
  const b=$('#page');b.replaceChildren();b.className=['gear','map','tree','notes','arts','arts stand'][this.tab];document.querySelectorAll('#menu nav button').forEach((x,i)=>x.classList.toggle('on',ORDER[i]===this.tab));$('#menu').dataset.tab=this.tab
  $('#menu .points').textContent=this.tab===2?state.points+(state.points===1?' point':' points'):this.tab===0?state.coins+' coins':'';$('#menu footer').textContent=onPad()?[P('ok')+' wear or use',P('move')+' cursor   ·   '+P('look')+' map   ·   D-pad: next point   ·   '+P('ok')+' go there   ·   '+P('block')+' take your mark away   ·   '+P('out')+' '+P('in')+' zoom','← → change path   ·   '+P('ok')+' unlock','↑ ↓ choose','↑ ↓ choose   ·   ← → which button   ·   '+P('ok')+' put it there',P('ok')+' take the stance   ·   '+P('stance')+' changes it in play'][this.tab]+'   ·   '+P('prev')+' '+P('next')+' change page   ·   '+P('back')+' back':['Click to wear or use   ·   Drag him to turn','Click: set your mark   ·   Right click: take it away   ·   Scroll: closer   ·   Drag: move','A and D change path   ·   Enter: unlock','','W and S choose   ·   1 2 3, or A and D and Enter: put it on that key','W and S choose   ·   Enter: take it   ·   '+keyName('stance')+' changes it in play'][this.tab]
  ;[this.gear,this.map,this.tree,this.journal,this.arts,this.stances][this.tab].call(this,b);for(const e of b.querySelectorAll('.frame'))frame(e,e.classList.contains('slot')?.8:1)
 }
 // ---- gear: you on the left, what you wear in the middle, what you carry on the right ----
 get things(){return [...state.armors.filter(n=>n!==state.armor).map(n=>['armor',n]),...state.swords.filter((n,i,a)=>n!==state.sword&&a.indexOf(n)===i).map(n=>['sword',n]),...Object.keys(state.bag).map(n=>['thing',n]),...(state.kept||[]).filter(n=>KEPT[n]).map(n=>['kept',n]),...held().map(n=>['letter',n])].filter(([k,n],i,a)=>a.findIndex(o=>o[0]===k&&o[1]===n)===i)}
 slot(kind,name){const s=E('button','slot frame');if(name){s.append(kind==='letter'?folded(name):kind==='kept'?picture('thing','kept:'+name):picture(kind,name));s.dataset.kind=kind;s.dataset.name=name;const m=(kind==='armor'||kind==='sword')&&name!==FIRST?magic():null;if(m){s.classList.add('bound');s.style.setProperty('--c',magics[m].color)}if(kind==='thing'&&state.bag[name]>1)s.append(E('i','',state.bag[name]))}return s}
 // The First Shogun's armor is worn three ways: the straw hat, the hood, the helmet and mask.
 looks(d){if(this.tab||state.armor!==FIRST)return;state.shogunLook=((state.shogunLook??2)+d+3)%3;changed();this.land.refreshLook();this.stage.worn=null;this.stage.wear(state.armor,state.sword);this.stage.surge=1;save();this.draw()}
 gear(b){
  const f=E('div','figure frame');b.append(f);f.onpointerdown=e=>{this.stage.grab=true;f.setPointerCapture(e.pointerId);let x=e.clientX;f.onpointermove=q=>{this.stage.turn+=(q.clientX-x)*.011;this.stage.spin=(q.clientX-x)*.4;x=q.clientX}};f.onpointerup=()=>{this.stage.grab=false;f.onpointermove=null}
  if(state.armor===FIRST){const k=E('div','looks'),n=state.shogunLook??2;for(const [t,d] of [['‹',-1],['›',1]]){const x=E('button','',t);x.setAttribute('aria-label',d<0?'Previous look':'Next look');x.onpointerdown=e=>e.stopPropagation();x.onclick=()=>this.looks(d);k.append(x)}k.append(E('span','',(onPad()?P('block')+' ':'')+['Hat','Hood','Helmet and mask'][n]));f.append(k)}
  const w=E('div','worn');b.append(w);for(const [label,kind,name] of [['Armor','armor',state.armor],['Sword','sword',state.sword]]){const s=this.slot(kind,name);w.append(E('h2','',label),s);s.onpointerenter=()=>{this.tell(kind,name);if(kind==='sword')this.stage.hand(2.5)};s.onpointerleave=()=>this.tell()}
  const g=E('div','carried frame'),grid=E('div','grid'),list=this.things,n=Math.max(16,Math.ceil(list.length/4)*4);g.append(E('h2','','Inventory'),grid);b.append(g)
  for(let i=0;i<n;i++){const t=list[i],s=this.slot(...(t||[]));grid.append(s);if(!t){s.disabled=true;continue}s.onpointerenter=()=>{this.pick=i;this.mark()};s.onpointerleave=()=>{this.pick=null;this.mark()};s.onclick=()=>{this.pick=i;this.act()}}
  b.append(this.line=E('div','line'));this.mark()
 }
 mark(){const t=this.things[this.pick];document.querySelectorAll('#menu .grid .slot').forEach((s,i)=>s.classList.toggle('on',i===this.pick));this.tell(...(t||[]));clearTimeout(this.try_);this.try_=setTimeout(()=>{if(!this.open||this.tab)return;const t=this.things[this.pick];this.stage.wear(t?.[0]==='armor'?t[1]:state.armor,t?.[0]==='sword'?t[1]:state.sword)},t?110:260)}
 move(d){const n=this.things.length;if(!n||!d)return;this.pick=this.pick===null?0:Math.max(0,Math.min(n-1,this.pick+d));this.mark();document.querySelectorAll('#menu .grid .slot')[this.pick]?.scrollIntoView({block:'nearest'})}
 tell(kind,name){
  const l=this.line;if(!l)return;l.replaceChildren()
  // Nothing picked: here it says when what you wear is too weak for the next one, and what to do about it.
  if(!kind){const w=weak();if(!w)return l.classList.remove('on');l.append(E('b','low','Your armor is too weak for '+next()+'.'),E('p','',w));l.classList.add('on');return}
  if(kind==='letter'){const L=letter(name);l.append(E('b','',L.title),E('p','',L.to),E('p','','Read it again, or go where it leads.'));l.classList.add('on');return}
  if(kind==='kept'){const [n,t]=told(name);l.append(E('b','',n),E('p','',t));l.classList.add('on');return}
  // What the rock put in is in all of them.
  const in_=(kind==='armor'||kind==='sword')&&name!==FIRST?state.rites:[]
  l.append(E('b','',name+(kind==='thing'?'':kind==='armor'?' armor':' sword')),E('p','',(kind==='armor'?armors:kind==='sword'?swords:items)[name].text));if(kind==='armor'&&name!==FIRST){const t=armors[name].tier,low=t<need();if(t>1)l.lastChild.append(' Soldiers hurt you '+Math.round(100*LESS*(t-1))+'% less.');if(low)l.lastChild.append(E('span','low',' Too weak for '+next()+'.'))}if(in_.length){const p=E('p','');for(const m of in_){const s=E('span','',m);s.style.color=magics[m].color;p.append(s,' ')}l.append(p);const n=in_.at(-1),q=E('p','',magics[n].set);q.style.color=magics[n].color;l.append(q)}l.classList.add('on')
 }
 act(){
  const t=this.things[this.pick];if(!t)return;const [kind,n]=t,land=this.land
  if(kind==='letter'){land.readLetter(n).then(v=>{if(v==='track')this.toggle(false);else if(this.open)this.draw()});return}
  if(kind==='kept')return
  if(kind==='thing'){if(items[n].use&&land.use(n))this.toggle(false);return}
  if(land.fight.near(land.player.pos,12)){this.line.replaceChildren(E('b','','Not while they are watching you.'));this.line.classList.add('on');return}
  state[kind]=n;this.pick=null;changed();land.refreshLook();this.stage.wear(state.armor,state.sword);this.stage.surge=1;if(kind==='sword')this.stage.hand(3);save();this.draw()
 }
 // ---- map ----
 map(b){looked();const s=E('div','sheet');b.append(s);const now=E('p','now'),say=()=>{const [t,,g]=this.land.goalStep();now.replaceChildren(E('b','',t||''));if(g?.why)now.append(E('span','',g.why))};say();this.chart.onPick=say;b.append(now);this.chart.open(s)}
 // ---- skills ----
 // The page opens on the first skill you can unlock now; else the next one in line; else the first.
 aim(){const l=skills.filter(s=>s.branch===branches[this.branch]),i=l.findIndex(s=>!blocked(s.name)),j=l.findIndex(s=>!has(s.name)&&reach(s));this.skill=i>=0?i:j>=0?j:0}
 unlock(s){if(!learn(s.name)){this.land.hud.toast(blocked(s.name),true);return}this.stage.surge=1;this.fresh=s.name;save();this.draw();this.fresh=null}
 tree(b){
  const HUE={Combat:'#ff6a50',Execution:'#e0343a',Stealth:'#6f9bff',Survival:'#7fd08a',Hunting:'#ffcf5a',Clans:'#e6dcc6',Mastery:'#ffffff'},of=n=>skills.filter(s=>s.branch===n),name=branches[this.branch],clans=name==='Clans',master=name==='Mastery'
  const l=E('div','paths');b.append(l);branches.forEach((n,i)=>{const r=E('button',i===this.branch?'on':'',n),q=of(n),p=n==='Mastery'?q.reduce((a,s)=>a+rank(s.name),0)/(q.length*MASTERY):q.filter(s=>has(s.name)).length/q.length,bar=E('i');bar.style.setProperty('--p',p);bar.style.setProperty('--c',HUE[n]);r.append(bar);r.onclick=()=>{this.branch=i;this.aim();this.draw()};l.append(r)})
  const list=of(name),t=E('div','web'+(clans?' clans':master?' mastery':''));t.style.setProperty('--c',HUE[name]);b.append(t);const at=new Map()
  if(clans)Object.entries(CLANS).forEach(([id,c],k)=>{const q=state.clans?.[id],h=E('div','sign'+(q?.known?'':' unknown')),u=E('u');h.style.setProperty('--c',q?.known?c.color:'#4a463e');h.style.gridColumn=k+1;h.style.gridRow=1;for(let i=0;i<5;i++)u.append(E('s',i<(q?.n||0)?'on':''));h.append(E('b','',c.mark),E('span','',q?.known?c.name:'Unknown'),u,E('em','',q?.head==='dead'?'Broken':q?.head==='sworn'?'Sworn to you':' '));t.append(h)})
  list.forEach((s,i)=>{const why=blocked(s.name),r=rank(s.name),e=E('button','node '+s.kind+(has(s.name)||r?' own':!why?' can':reach(s)?' next':' shut')+(master&&!why?' can':'')+(this.fresh===s.name?' fresh':'')+(i===this.skill?' on':'')),mates=list.filter(o=>o.kind==='side'&&o.tier===s.tier),all=list.filter(o=>o.kind==='side'),n=all.indexOf(s)
   if(clans){const k=Object.keys(CLANS).indexOf(s.clan);e.style.gridColumn=k+1;e.style.gridRow=s.tier+1;e.style.setProperty('--c',CLANS[s.clan].color)}
   else if(!master){e.style.gridRow=s.tier;e.style.gridColumn=s.kind==='side'?(mates.indexOf(s)?mates.indexOf(s)===1?(all.indexOf(mates[0])%2?1:3):n%2?3:1:n%2?3:1):2}
   if(master){const L=2*Math.PI*52;e.insertAdjacentHTML('beforeend','<svg class="ring" viewBox="0 0 118 118"><circle cx="59" cy="59" r="52" fill="none" stroke="#ffffff1c" stroke-width="3"/><circle cx="59" cy="59" r="52" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="'+(L*r/MASTERY)+' '+L+'" transform="rotate(-90 59 59)"/><text x="59" y="70">'+r+'</text></svg>');e.append(E('span','',s.name))}
   else e.append(E('b'),E('span','',s.name));const c=cost(s.name);if(!has(s.name)&&s.kind!=='sealed'&&c)e.append(E('em','cost',c+' pt'));e.onclick=()=>{this.skill=i;this.draw()};t.append(e);at.set(s.name,e)})
  // The lines, from the middle of one mark to the middle of the next.
  if(!master){const box=t.getBoundingClientRect(),svg=document.createElementNS('http://www.w3.org/2000/svg','svg'),mid=e=>{const r=e.querySelector('b').getBoundingClientRect();return [r.left+r.width/2-box.left,r.top+r.height/2-box.top]}
   for(const s of list){const from=clans?list.find(o=>o.clan===s.clan&&o.tier===s.tier-1)?.name:s.needs;if(!from||!at.get(from))continue;const [x,y]=mid(at.get(from)),[u,v]=mid(at.get(s.name)),p=document.createElementNS(svg.namespaceURI,'path'),dx=u-x;p.setAttribute('d',Math.abs(dx)<4?`M${x} ${y}V${v}`:`M${x} ${y}C${x+dx*.5} ${y-16} ${u-dx*.3} ${v-16} ${u} ${v}`);p.setAttribute('class',has(from)&&has(s.name)?'lit':has(from)?'near':'');if(clans)p.style.setProperty('--c',CLANS[s.clan].color);svg.append(p)}t.prepend(svg)}
  const s=list[this.skill],d=E('div','about'),why=blocked(s.name),c=cost(s.name);b.append(d);d.append(E('h2','',s.name),E('p','',sayKeys(s.text)));if(s.kind==='sealed')d.append(E('p','dim',s.site+'. '+s.rite));if(clans)d.append(E('p','dim',s.of));if(master)d.append(E('p','dim','Rank '+rank(s.name)+' of '+MASTERY))
  if(has(s.name))d.append(E('p','got','Unlocked'));else{const u=E('button','act unlock'+(why?' no':''));u.append(E('b','',why?'Locked':master?'Go further':'Unlock'),E('span','',why||c+' points'));if(!why)u.append(E('kbd','',onPad()?P('ok'):'Enter'));u.onclick=()=>this.unlock(s);d.append(u)}
  this.scene(d,s.name)
 }
 scene(d,name){
  const v=E('div','scene');v.innerHTML='<div class="over"></div><div class="pips"></div><kbd hidden></kbd><div class="pockets" hidden></div>';v.querySelector('.pockets').innerHTML='<i></i>'.repeat(28);d.append(v);this.stage.rehearse(name)
 }
 // ---- stances: the guard you stand in, on you as you read ----
 stances(b){
  const now=stanceNow(),s=STANCES[this.guard??=Math.max(0,STANCES.findIndex(s=>s.id===now))],ok=knowsStance(s.id),l=E('div');b.append(l)
  STANCES.forEach((q,i)=>{const x=E('button','art'+(knowsStance(q.id)?' own':' shut')+(i===this.guard?' on':''));x.append(E('b'),E('span','',q.name+(q.sign?'  '+q.sign:'')));if(q.id===now)x.append(E('kbd','','Worn'));x.onclick=()=>{this.guard=i;this.draw()};l.append(x)})
  const d=E('div','about');l.append(d);d.append(E('h2','',s.name),E('p','',s.text));if(!ok)d.append(E('p','dim',s.how))
  else if(s.id===now)d.append(E('p','got','You stand in it now'));else{const u=E('button','act unlock');u.append(E('b','','Take it'),E('kbd','',onPad()?P('ok'):'Enter'));u.onclick=()=>{if(takeStance(s.id)){this.stage.surge=1;save();this.draw()}};d.append(u)}
  const f=E('div','figure frame');b.append(f);f.onpointerdown=e=>{this.stage.grab=true;f.setPointerCapture(e.pointerId);let x=e.clientX;f.onpointermove=q=>{this.stage.turn+=(q.clientX-x)*.011;this.stage.spin=(q.clientX-x)*.4;x=q.clientX}};f.onpointerup=()=>{this.stage.grab=false;f.onpointermove=null}
  this.stage.guard=s.id
 }
 // ---- arts: five, learned out in the world, three of them on 1, 2 and 3 ----
 put(i){const n=ARTS[this.art];if(!owned(n)){this.land.hud.toast(where(n),true);return}this.tech.pick(this,n,i)}
 arts(b){
  const on=this.tech.slots,own=ARTS.map(owned);if(this.art===undefined)this.art=Math.max(0,own.indexOf(true));const pad=onPad(),keys=[1,2,3].map(i=>pad?P('tech'+i):keyName('tech'+i))
  const l=E('div'),w=E('div','slots');b.append(l);l.append(w)
  on.forEach((n,i)=>{const x=E('button',(n?'':'empty')+(n&&n===ARTS[this.art]?' on':'')+(i===(this.key_??0)?' at':''));x.append(E('kbd','',keys[i]),E('span','',n||'Empty'));x.onclick=()=>this.put(i);w.append(x)})
  ARTS.forEach((n,i)=>{const x=E('button','art'+(own[i]?' own':' shut')+(i===this.art?' on':''));x.append(E('b'),E('span','',n));const k=on.indexOf(n);if(k>=0)x.append(E('kbd','',keys[k]));x.onclick=()=>{this.art=i;this.draw()};l.append(x)})
  const n=ARTS[this.art],d=E('div','about');b.append(d);d.append(E('h2','',n),E('p','',sayKeys(ABOUT[n])))
  if(own[this.art]){const k=on.indexOf(n);d.append(E('p','dim',k>=0?'On '+keys[k]+'.':'Choose a key for it.'))}else d.append(E('p','dim',where(n)))
  if(n===RIFT)this.stage.rehearse(null);else this.scene(d,n)
 }
 // What the small scene needs written over it: the key, the marks and the prompts.
 hints(){
  const v=$('#menu .scene'),p=this.stage.play;if(!v||!p)return;const [over,pips,key,bag]=v.children,P=p.P,w=p.show||'',fill=(n,max,c)=>Array.from({length:Math.round(max)},(_,i)=>'<i class="'+c+'" style="--f:'+Math.max(0,Math.min(1,n-i)).toFixed(2)+'"></i>').join('')
  p.words(this.stage.camera,innerWidth,innerHeight,over);const s=(w.includes('hp')?'<p>'+fill(P.hp,p.most?.hp||4,'hp')+'</p>':'')+(w.includes('stamina')?'<p>'+fill(P.stamina,p.most?.stamina||3,'st')+'</p>':'')+(w.includes('lives')&&p.lives?'<p class="lives">'+Array.from({length:p.lives[1]},(_,i)=>'<i class="li'+(i<Math.floor(p.lives[0]+1e-6)?' on':'')+'">/</i>').join('')+'</p>':'');if(pips.innerHTML!==s)pips.innerHTML=s
  key.hidden=!p.pressed;if(p.pressed){const t=keyCap(p.pressed.text);if(key.textContent!==t)key.textContent=t}bag.hidden=!p.pockets
 }
 // What you are doing, why, where, and what else waits.
 nowPage(d){
  const land=this.land,[t,,g]=land.goalStep(),p=land.player.pos;d.classList.add('now')
  d.append(E('h2','',t||'Nothing asks for you'));if(g?.why)d.append(E('p','',g.why))
  if(g?.at){const w=heading(p,g.at),q=E('p','dim',(g.where||g.name||'')+(w==='close'?' · close by':' · '+w+' of here'));d.append(q)}
  const rest=land.goals().filter(o=>o!==g&&o.id!==g?.id).slice(0,6);if(rest.length){d.append(E('h3','','Also'));for(const o of rest)d.append(E('p','also',o.text))}
  d.append(E('p','dim small','Pick another on the map to follow it.'))
 }
 // Seven banners. The ones you have been to are cut through.
 sevenPage(d){
  const l=seven(),row=E('div','flags'),who=E('div','who'),first=l.find(s=>s.tracked)||l.find(s=>!s.dead)||l[l.length-1];d.classList.add('seven');d.append(row,who)
  const tell=s=>{this.told=s.sin;who.style.setProperty('--c',s.color);who.replaceChildren(E('b','',s.name),E('i','',s.title),E('span','',s.sin+' · '+s.land+(s.tracked?' · ◆ following':'')),E('p','',s.line));for(const q of row.children)q.classList.toggle('told',q.sin===s.sin)}
  l.forEach((s,i)=>{const q=E('div','flag'+(s.dead?' dead':'')+(s.tracked?' on':'')+(s.far?' far':''));q.sin=s.sin;q.style.setProperty('--c',s.color);q.style.setProperty('--i',i);const c=hanging(SIGN[s.sin],s.color,{cut:s.dead,far:s.far}),v=c.cloneNode();v.getContext('2d').drawImage(c,0,0);q.append(v,E('b','',s.name));q.onmouseenter=()=>tell(s);row.append(q)})
  this.turn=n=>{const i=l.findIndex(s=>s.sin===this.told);tell(l[(i+n+l.length)%l.length])}
  tell(first)
 }
 // ---- journal ----
 // Two pages that are always there once the story starts: what you are doing now and why, and the seven. Then what was written down.
 pages(){return [...(state.flags.prologue?[{title:'Now',now:true},{title:'The Seven',seven:true}]:[]),...state.journal]}
 journal(b){
  const all=this.pages();if(this.entry>=all.length)this.entry=0
  const l=E('div','paths');b.append(l);all.forEach((j,i)=>{const r=E('button',(i===this.entry?'on':'')+(i===1&&j.seven?' gap':''),j.title);r.onclick=()=>{this.entry=i;this.draw()};l.append(r)})
  const j=all[this.entry],d=E('div','about');b.append(d);this.stage.bare=!!j?.seven
  if(j?.now)this.nowPage(d);else if(j?.seven)this.sevenPage(d)
  else{d.append(E('h2','',j?.title||'Nothing written yet'));if(j)d.append(E('p','',sayKeys(j.text)),E('p','dim','Day '+j.day));if(j?.paper&&this.land.readLetter){const r=E('button','act','Read the letter');r.onclick=()=>this.land.readLetter(j.paper);d.append(r)}}
  const m=state.rivals||[];if(m.length){const k=E('div','killers');k.append(E('h3','','Men who killed you'));for(const o of [...m].sort((a,b)=>b.wins-a.wins))k.append(E('p','',o.name+' '+o.title+'  '+'/'.repeat(o.wins)));b.append(k)}
 }
}
