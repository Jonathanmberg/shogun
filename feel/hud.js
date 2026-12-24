// Everything drawn over the world: bars, names, dialogue, letters and timers.
import {state} from './state.js'
import {keyText,onPad,padName,is} from './keys.js'
import {seal} from './icons.js'
const $=s=>document.querySelector(s),el=(tag,cls,text='')=>{const e=document.createElement(tag);e.className=cls;e.textContent=text;return e}
// The goal line and the card. A soft dark wash behind them keeps them readable over snow and lantern light.
document.head.append(Object.assign(document.createElement('style'),{textContent:`
#task{left:0;top:32px;padding:10px 60px 12px 28px;max-width:640px;background:linear-gradient(90deg,#040606c8 0,#04060690 60%,#04060600);text-shadow:0 1px 3px #000,0 0 10px #000}
#task:not(.on){display:none}
#task b{display:block;font-weight:400;font-size:17px;letter-spacing:.4px;color:#f2eee2}
#task b::before{content:"";display:inline-block;width:8px;height:8px;margin:0 11px 2px 1px;transform:rotate(45deg);background:var(--c,#e6e3d6);box-shadow:0 0 8px var(--c,#e6e3d6)}
#task span{display:block;margin:3px 0 0 21px;font-size:13px;color:#b9b3a3}
#task .count{margin-top:7px;font-size:15px;letter-spacing:.3px;color:#f2eee2}#task .count em{font-style:normal;margin-left:10px;color:var(--c,#e6e3d6);font-variant-numeric:tabular-nums}#task .count+.count{margin-top:4px}#task .count.full{color:#fff}
#task .count.up em{animation:counted .9s ease-out}@keyframes counted{0%{color:#fff;text-shadow:0 0 14px #fff}100%{text-shadow:none}}
#task .note{margin-top:8px;font-size:12px;color:#97917f}
#task .side{position:relative;margin:5px 0 0 21px;padding-left:17px;color:#a8a293}#task span:not(.side)+.side,#task b+.side{margin-top:12px}#task .side::before{content:"";position:absolute;left:1px;top:5px;width:5px;height:5px;transform:rotate(45deg);border:1px solid var(--k,#97917f)}#task .side em{font-style:normal;margin-left:8px;color:var(--k,#97917f);font-variant-numeric:tabular-nums}#task .side.up em{animation:counted .9s ease-out}
#goalcard{position:fixed;left:0;top:104px;padding:16px 90px 18px 49px;max-width:560px;pointer-events:none;opacity:0;transform:translateX(-12px);transition:opacity .9s,transform .9s;background:linear-gradient(90deg,#040606ea 0,#040606d0 72%,#04060600);text-shadow:0 1px 3px #000,0 0 8px #000}
#goalcard.on{opacity:1;transform:none}
#goalcard b{display:block;font:400 30px/1.15 "Spectral SC",Copperplate,serif;letter-spacing:6px;color:var(--c);text-shadow:0 0 18px #000,0 2px 6px #000}
#goalcard i{display:block;font-style:normal;margin:2px 0 10px;font:400 14px/1.4 "Spectral SC",Copperplate,serif;letter-spacing:3px;color:#cfc8b6}
#goalcard p{margin:4px 0 0;font-size:14px;line-height:1.45;color:#ddd6c4}#goalcard p:last-child{color:#9f9a8b;margin-top:8px}
.menu #goalcard,.scene #goalcard,.paused #goalcard{visibility:hidden}
/* The camera puts the player low on screen, so prompts sit at the very bottom, on the line of the health bars, never on him. */
#hint{bottom:22px}#place{z-index:4}body.titled #marks,body.titled #tags{opacity:.25;transition:opacity .3s}body.fallen #marks,body.fallen #tags,body.fallen #goal{visibility:hidden}#hint.yield{visibility:hidden}body.dark #marks,body.dark #tags,body.dark #charms,body.dark #use,body.dark #goal,body.dark #hint,body.dark #task,body.dark #goalcard{visibility:hidden}#use{bottom:max(74px,7.4vh);transition:bottom .16s}
/* While somebody speaks, the prompt stands above the words. */
body:has(#sub.on) #use{bottom:max(116px,12.2vh)}
#sub{bottom:max(62px,6.5vh)}
/* Boss fights: only the boss name and bar on top, his lines, and your own bars. No goal, no key hints. */
body.bossfight #hint,body.bossfight #goal,body.bossfight #place,body.bossfight:not(.told) #task,body.bossfight #goalcard{visibility:hidden!important}
#sub,#sub p{font-size:15px}
#say b{display:block;font:400 24px/1.3 "Spectral SC",Copperplate,serif;letter-spacing:4px;color:#cfc6b2;text-shadow:0 0 18px #000,0 2px 6px #000}#say small{display:block;margin-top:16px;font:500 11px/1 Inter,sans-serif;letter-spacing:2.5px;color:#7f7a6e;text-transform:uppercase}
/* Round 3: no key hints in any fight, bosses or not. The marks over heads, your bars and your item slot stay. */
body.infight #hint,body.bossfight #hint{visibility:hidden!important}
/* The talk key over a person's head: the enemy mark, smaller and still, with the name under it. */
.tag.talkmark .mark{scale:.6;top:-70px;animation:none}.tag.talkmark u{transform:translate(-50%,-14px);font:500 11px/1 Inter,sans-serif;letter-spacing:1px;color:#d8d2c2;text-shadow:0 1px 3px #000}.menu .tag.talkmark,.scene .tag.talkmark,.paused .tag.talkmark,body.dark .tag.talkmark{visibility:hidden}
/* Every question (his sketch, 2026-12-22): the answers stand alone at the left of the screen, middle height, plain text, no box.
   What is said stays a subtitle at the bottom middle. */
#talk:not(.letter){z-index:4;background:none;border:0;padding:0 15vw;box-sizing:border-box;left:0;right:0;width:auto;max-width:none;transform:none;pointer-events:none;bottom:max(62px,6.5vh);text-align:center;text-shadow:0 1px 5px #000,0 0 14px #000;font:500 15px/1.35 Inter,"Helvetica Neue",Arial,sans-serif;color:#efe9dc}
#talk:not(.letter) #who{display:inline;font-weight:600;color:#b3282c}#talk:not(.letter) #who.you{color:#e4b65c}#talk:not(.letter) #who:not(:empty)::after{content:": ";color:#efe9dc;font-weight:500}
#talk:not(.letter) #words{display:inline;margin:0}#talk:not(.letter) #words:empty{display:none}#talk #more{display:none}
#talk:not(.letter) #options,#mercy,#refuse{position:fixed;left:13%;top:51%;transform:translateY(-50%);margin:0;display:flex;flex-direction:column;align-items:flex-start;gap:20px;max-width:30vw;text-align:left}
#mercy[hidden]{display:none}
#talk:not(.letter) .option,#mercy .option,#refuse{padding:0;border:0;background:none;font:500 17px/1.3 Inter,"Helvetica Neue",Arial,sans-serif;letter-spacing:.01em;color:#dcd6c8;text-shadow:0 0 3px #000,0 1px 5px #000,0 0 10px #000,0 0 18px #000;transition:color .12s,translate .12s;pointer-events:auto;cursor:pointer}
#talk:not(.letter) .option.on,#mercy .option.on,#refuse{color:#fffdf6;background:none}#talk:not(.letter) .option.on,#mercy .option.on{translate:8px 0}
/* Not to be had yet: a line through it. Press it and the message at the top right says when. */
#talk:not(.letter) .option.barred{color:#9a9486}#talk:not(.letter) .option.barred s{text-decoration:line-through;text-decoration-thickness:1.5px;text-decoration-color:#b8b2a2}#talk:not(.letter) .option.barred.on{color:#d8d2c3}#talk:not(.letter) .option.barred.on s{text-decoration-color:#ff5f4d}
#talk:not(.letter) .option.no{animation:barred .28s}@keyframes barred{25%{transform:translateX(-5px)}60%{transform:translateX(4px)}}#talk:not([hidden])~#toasts,#toasts{z-index:6}
#talk:not(.letter) .option small{margin-left:14px;font-size:13px;font-weight:500;color:#a49e8f}#talk:not(.letter) .option.on small{color:#e4b65c}
#talk:not(.letter) #options .head{font:500 12px/1 Inter,"Helvetica Neue",Arial,sans-serif;letter-spacing:3px;text-transform:uppercase;color:#a49e8f;margin:10px 0 -6px;text-shadow:0 0 4px #000,0 0 12px #000}#talk:not(.letter) #options .head:first-child{margin-top:0}
#talk:not(.letter) #options.long{gap:9px;max-width:46vw;left:max(13%,218px)}#talk:not(.letter) #options.long .option{font-size:16px;line-height:1.2}#talk:not(.letter) #options.long .head{margin:9px 0 1px}#talk:not(.letter) #options.long .option:last-child{margin-top:9px}
.option i,#refuse i{font-style:normal;font-size:12px;color:#bdb8ab;margin-right:12px}.option.on i,#refuse i{color:#e4b65c}
#mercy{pointer-events:none;z-index:5}#mercy .option{pointer-events:none}
body.menu #mercy,.paused #mercy{visibility:hidden}
`}))
export class Hud{
 constructor(){this.next=null;this.option=0;this.timers={};
  // One defence instruction at a time: while a block key shows over an enemy, the bottom hint steps aside (QA r1 #15).
  setInterval(()=>{document.body.classList.toggle('fallen',!!window.feel?.player?.dead);{const F=window.feel?.fight,P=window.feel?.player;document.body.classList.toggle('clashing',!!window.feel?.land?.bounty?.duel);document.body.classList.toggle('infight',!!this.foe||!!window.feel?.land?.bounty?.duel||!!(F&&P&&F.hostile?.some(e=>e.aware&&e.dead===undefined&&e.pos.distanceTo(P.pos)<18)))};const h=$('#hint');if(!h||h.hidden)return;const due=[...document.querySelectorAll('#tags .tag .mark')].some(b=>!b.hidden&&!b.closest('.tag').hidden&&b.said&&b.said!=='Q');h.classList.toggle('yield',due)},150);this.pain_=0
  addEventListener('keydown',e=>{if(!this.next)return;const n=this.choices?.length
   // A talk with somebody (land.chat): you keep your legs. E goes on or takes the choice; arrows, the wheel or a number pick it. Every other key stays yours.
   if(this.free){const ok=['Enter','KeyE'].includes(e.code)||is(e.code,'interact');if(n&&e.code==='ArrowUp')this.turn(-1);else if(n&&e.code==='ArrowDown')this.turn(1);else if(n&&+e.key>=1&&+e.key<=n)this.done(+e.key-1);else if(n&&this.outs&&e.code==='Escape'){if(!e.repeat)this.done(n-1)}else if(ok){if(!e.repeat)this.done(n?this.option:undefined)}else return;e.preventDefault();e.stopImmediatePropagation();return}
   if(n){if(['ArrowUp','KeyW'].includes(e.code))this.turn(-1);else if(['ArrowDown','KeyS'].includes(e.code))this.turn(1);else if(['Enter','KeyE','Space'].includes(e.code)&&!e.repeat)this.done(this.option);else if(+e.key>=1&&+e.key<=n)this.done(+e.key-1)
    // Where the last line only means that you leave: Esc, or ○ on a pad, is that line.
    else if(e.code==='Escape'&&(this.outs||$('#talk').classList.contains('shop'))){if(!e.repeat)this.done(n-1)}else return}
   else if(['Enter','KeyE','Space','KeyF'].includes(e.code)&&!e.repeat)this.done();else return
   e.preventDefault();e.stopImmediatePropagation()},true)
  addEventListener('wheel',e=>{const n=this.choices?.length;if(!n||!this.free||performance.now()-(this.wheelAt||0)<90)return;this.wheelAt=performance.now();this.turn(e.deltaY>0?1:-1)},{passive:true})
  $('#talk').addEventListener('click',()=>{if(this.next&&!this.choices)this.done()})
 }
 get talking(){return !!this.next}
 // A talk you can walk out of. scene: it has turned into something that holds you (a fade, a letter in your hands).
 get free(){return !!this.chat&&!this.chat.scene}
 scene(){const c=this.chat;if(c&&!c.scene&&!c.left){c.scene=true;c.hold?.()}}
 done(v){if(performance.now()-this.shown<(this.choices?320:140)&&!this.fast)return;if(this.choices?.[v]?.off_)return this.deny(this.choices[v]);const n=this.next;this.next=null;this.choices=null;$('#talk').hidden=true;n(v)}
 // Crossed out: it stays, shakes its head, and the message at the top right says when it opens. Pressed again, the same message, not a second one.
 deny(c){if(!c.why_)return;[...$('#toasts').children].find(t=>t.textContent===c.why_)?.remove();this.toast(c.why_);c.classList.remove('no');void c.offsetWidth;c.classList.add('no')}
 select(i){this.option=i;this.choices.forEach((c,k)=>c.classList.toggle('on',k===i))}
 // The next one, up (-1) or down (1).
 turn(d){const n=this.choices.length;this.select((this.option+d+n)%n)}
 show(who,text,options,letter){
  const t=$('#talk');t.hidden=false;t.className=letter?'letter':'';$('#who').textContent=who||'';$('#words').textContent=text;const box=$('#options');box.replaceChildren();this.choices=null;this.shown=performance.now()
  // An option is a word, or {text, small, off, head}: off has a line through it and cannot be taken, head is a small title above it.
  this.outs=!!options&&(!!options.at(-1).back||/^(Leave|Nothing)$/.test(options.at(-1).text||options.at(-1)))
  if(options){const names=options.filter(o=>!o.off).length;let k=0;box.classList.toggle('long',options.length>6);this.choices=options.map((o,i)=>{const q=typeof o==='string'?{text:o}:o,b=el('div','option'+(q.off?' barred':''));b.append(el(q.off?'s':'span','',q.text));if(q.small)b.append(el('small','',q.small));b.off_=!!q.off;b.why_=q.why;if(q.head)box.append(el('div','head',q.head));if(!onPad()&&names===options.length)b.prepend(el('i','',++k));b.onclick=e=>{e.stopPropagation();this.done(i)};b.onmouseenter=()=>this.select(i);box.append(b);return b});this.option=0;const first=options.findIndex(o=>o.at&&!o.off);this.select(first>=0?first:Math.max(0,options.findIndex(o=>!o.off)))}
  $('#more').textContent=options?'':onPad()?padName('ok'):'E';return new Promise(r=>this.next=r)
 }
 say(who,text){return this.show(who,text)}
 ask(who,text,options){return this.show(who,text,options)}
 letter(title,text){return this.show(title,text,null,true)}
 // Something held up to the light: a poster, a letter, a drawing.
 inspect(node,text=''){this.scene();const b=$('#inspect');b.replaceChildren(node,el('p','',text));b.hidden=false;document.body.classList.add('inspecting');this.shown=performance.now();return new Promise(r=>this.next=r).then(()=>{b.hidden=true;document.body.classList.remove('inspecting')})}
 close(){if(!this.next)$('#talk').hidden=true}
 // Short lines over the action that do not stop the game.
 sub(who,text,seconds=3.6){const s=$('#sub');s.textContent=(who?who+': ':'')+text;s.classList.add('on');clearTimeout(this.timers.sub);this.timers.sub=setTimeout(()=>s.classList.remove('on'),seconds*1000)}
 // While somebody great dies nothing is written on the picture (lastcut.js). What there was to say comes when the colour is back.
 held(f){if(!document.body.classList.contains('lastcut'))return false;(this.notes_||=[]).push(f);this.timers.notes||=setInterval(()=>{if(document.body.classList.contains('lastcut'))return;clearInterval(this.timers.notes);this.timers.notes=null;const l=this.notes_;this.notes_=[];for(const f of l)f()},120);return true}
 toast(text){if(this.held(()=>this.toast(text)))return;const t=el('div','toast',text);$('#toasts').append(t);setTimeout(()=>t.classList.add('off'),7500);setTimeout(()=>t.remove(),8200);while($('#toasts').children.length>4)$('#toasts').firstChild.remove()}
 float(text){if(this.held(()=>this.float(text)))return;const t=el('div','gain','+ '+text.replace(/^\+/,''));$('#gains').append(t);setTimeout(()=>t.remove(),2400)}
 // over: the small line stands above the big one, as the beginning of it, and the big one may have its own color.
 title(big,small,cls='',over=null){if(cls!=='sin'&&this.naming())return this.wait(()=>this.title(big,small,cls));if(this.cardOn&&cls==='sin'){clearTimeout(this.timers.card);$('#goalcard').className='';this.carding=null;this.cardOn=false}if(this.cardOn){this.pendingTitle=[big,small,cls,$('#place').style.getPropertyValue('--land')];return}this.titleAt=performance.now();document.body.classList.add('titled');clearTimeout(this.timers.titled);this.timers.titled=setTimeout(()=>document.body.classList.remove('titled'),this.fast?1:5000);if(cls==='land')this.landShown=this.titleAt;if(cls==='sin')this.sinShown=this.titleAt;const p=$('#place');p.className='';void p.offsetWidth;$('#place b').textContent=big;{const q=/^<s>(.*)<\/s>$/.exec(small||'');$('#place span').replaceChildren(q?el('s','gone',q[1]):small||'')}p.className='on '+cls+(over?' over':'');if(over)p.style.setProperty('--own',over)}
 // A place name is dropped during a boss fight and just after it, and when it was shown in the last three minutes.
 place(name,trust){const t=performance.now(),seen=this.placeAt||(this.placeAt={});if(this.foe||t-(this.bossAt??-1e9)<8000||t-(seen[name]??-1e9)<180000)return;seen[name]=t;this.title(name,trust||'')}
 // The big name card (#name, e.g. SHOGUN at world start) holds every other title back until it is gone.
 naming(){const n=$('#name');return !!n&&!n.hidden}
 wait(f){clearTimeout(this.timers.naming);this.timers.naming=setTimeout(f,500)}
 // fear: how much of it you have there, 0 to 100, as a bar under the name.
 land(name,who,color,fear){if(this.naming())return this.wait(()=>this.land(name,who,color,fear));if(this.cardOn){this.pendingTitle=[name,who,'land',color,fear];return}this.title(name,who,'land')
  let q=$('#place .fear');if(!q){q=el('div','fear');$('#place').append(q)}q.hidden=fear===undefined;if(fear!==undefined){const n=Math.round(fear/5);q.replaceChildren(el('i','','Fear'),el('u','','|'.repeat(n)),el('s','','·'.repeat(20-n)))}
  $('#place').style.setProperty('--land','#ff5f4d')}
 sin(name,text){this.title(name,text,'sin')}
 // A village is free: its name in the middle, and a red seal pressed down beside it. It waits for any other title to go first.
 freed(name){clearTimeout(this.timers.free);if(this.naming()||performance.now()-(this.titleAt||-1e9)<4600||document.body.classList.contains('scene')||document.body.classList.contains('menu')){this.freeing=true;this.timers.free=setTimeout(()=>this.freed(name),300);return}
  if(this.cardOn){clearTimeout(this.timers.card);$('#goalcard').className='';this.carding=null;this.cardOn=false}this.freeing=false;this.title(name,'Free','free');this.landShown=this.titleAt;const s=seal('解放'),q=s.cloneNode();q.getContext('2d').drawImage(s,0,0);q.className='seal';$('#place b').append(q)}
 // One big title at a time: a village name waits while a land banner (or one queued behind the goal card) is up, and for 6 s after it.
 titleBusy(){const t=performance.now();return !!(this.freeing||this.cardOn||this.pendingTitle||this.naming()||this.talking||t-(this.landShown??-1e9)<6000||t-(this.sinShown??-1e9)<6000)}
 timer(text,part=1){const t=$('#timer');t.hidden=!text;if(text){t.firstElementChild.textContent=text;t.lastElementChild.style.setProperty('--p',Math.max(0,Math.min(1,part))*100+'%')}}
 boss(e,s){if(e){const p=$('#place');if(!p.classList.contains('sin'))p.className=''}else if(this.foe)this.bossAt=performance.now();this.foe=e;$('#boss').hidden=!e;document.body.classList.toggle('bossfight',!!e);if(e)$('#boss b').textContent=s?s.name+' · '+s.title:e.name}
 pain(){this.pain_=1}
 fade(on){if(on)this.scene();$('#fade').style.opacity=on;document.body.classList.toggle('dark',on>=.5);return new Promise(r=>setTimeout(r,this.fast?1:650))}
 // Black at once, or black that lifts slowly.
 dark(on){const f=$('#fade');f.style.transition='none';f.style.opacity=+on;void f.offsetWidth;f.style.transition=''}
 slow(to,seconds){const f=$('#fade');f.style.transition='opacity '+seconds+'s';f.style.opacity=to;setTimeout(()=>f.style.transition='',seconds*1000+60)}
 name(text){const n=$('#name');n.textContent=text;n.hidden=false;n.className='';void n.offsetWidth;n.className='on';setTimeout(()=>n.hidden=true,7100)}
 vista(on){if(on)this.scene();this.wide=on;return new Promise(r=>setTimeout(r,this.fast?1:900))}
 goal(at,text){this.target=at;$('#goal').hidden=!at;if(at)$('#goal span').textContent=text||''}
 // The goal, top left: what to do, and under it, smaller, where or why.
 // more: what is being counted, as {text,n,of}. side: what you may do besides, small, each with the color it has on the map. note: one last line of news.
 task(text,sub,color,more=[],note='',side=[]){const t=$('#task');if(this.carding&&this.carding!==text){clearTimeout(this.timers.card);this.carding=null;const c=$('#goalcard');if(c)c.className='';this.cardDone()}t.replaceChildren();t.classList.toggle('on',!!text);const was=this.counts_||{},now=this.counts_={};if(!text)return;const b=el('b','',text);if(color)t.style.setProperty('--c',color);else t.style.removeProperty('--c');t.append(b);if(sub)t.append(el('span','',sub))
  for(const m of more){const s=el('span','count'+(m.n>=m.of?' full':'')+(was[m.text]!==undefined&&was[m.text]<m.n?' up':''),m.text);s.append(el('em','',m.n+' / '+m.of));t.append(s);now[m.text]=m.n}
  for(const m of side){const s=el('span','side'+(m.of&&was[m.text]!==undefined&&was[m.text]<m.n?' up':''),m.text);if(m.color)s.style.setProperty('--k',m.color);if(m.of){s.append(el('em','',m.n+' / '+m.of));now[m.text]=m.n}t.append(s)}
  if(note)t.append(el('span','note',note))}
 // A banner held back while the card showed comes once the card has gone.
 cardDone(){if(!this.cardOn)return;this.cardOn=false;const q=this.pendingTitle;this.pendingTitle=null;if(q)setTimeout(()=>{if(q[2]==='land')this.land(q[0],q[1],q[3],q[4]);else this.title(q[0],q[1],q[2])},this.fast?1:1000)}
 // A new target: who he is, what he holds, where. Shown under the goal for a few seconds, never over a scene or a talk.
 card(c){
  if(!c)return;clearTimeout(this.timers.card);this.carding=c.goal||null;const box=$('#goalcard')||document.body.appendChild(el('div','',''));box.id='goalcard'
  const show=()=>{if(performance.now()-(this.titleAt||-1e9)<5200||document.body.classList.contains('scene')||document.body.classList.contains('menu')||this.next||this.cardWait?.()||+getComputedStyle($('#fade')).opacity>.4){this.timers.card=setTimeout(show,400);return}
   box.replaceChildren(el('b','',c.big||''),el('i','',c.small||''),...(c.lines||[]).map(l=>el('p','',l)));box.style.setProperty('--c',c.color||'#e6e3d6');box.style.top=Math.round(($('#task').getBoundingClientRect().bottom||90)+6)+'px';box.className='';void box.offsetWidth;box.className='on';this.cardOn=true
   this.timers.card=setTimeout(()=>{box.className='';this.carding=null;this.cardDone()},this.fast?10:(c.seconds||10)*1000)}
  this.timers.card=setTimeout(show,this.fast?1:900)
 }
 hint(html){const h=$('#hint');h.hidden=!html;this.hintRaw=html;if(html)h.innerHTML=keyText(html)}
 // Three marks close in. Strike as each one meets the edge.
 async strikes(){
  this.scene()
  const box=$('#strike');box.hidden=false;let good=0
  for(let i=0;i<3;i++){const speed=1.15+.25*i,at=performance.now();const t=await new Promise(r=>{let raf;const loop=()=>{const q=(performance.now()-at)/1000*speed/1.3;box.style.setProperty('--r',Math.max(0,1.9-q*1.3));if(q>1.12)return end(q);raf=requestAnimationFrame(loop)},end=q=>{cancelAnimationFrame(raf);removeEventListener('keydown',key,true);removeEventListener('pointerdown',key,true);r(q)},key=e=>{if(e.repeat)return;e.stopImmediatePropagation();e.preventDefault();end((performance.now()-at)/1000*speed/1.3)};addEventListener('keydown',key,true);addEventListener('pointerdown',key,true);loop()})
   const radius=1.9-t*1.3,ok=Math.abs(radius-1)<.13;if(ok)good++;box.classList.add(ok?'good':'bad');this.onStrike?.(ok);await new Promise(r=>setTimeout(r,380));box.classList.remove('good','bad')}
  box.hidden=true;return good
 }
}
