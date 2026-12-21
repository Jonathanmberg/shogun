// Everything drawn over the world: bars, names, dialogue, letters and timers.
import {state} from './state.js'
import {keyText} from './keys.js'
const $=s=>document.querySelector(s),el=(tag,cls,text='')=>{const e=document.createElement(tag);e.className=cls;e.textContent=text;return e}
export class Hud{
 constructor(){this.next=null;this.option=0;this.timers={};this.pain_=0
  addEventListener('keydown',e=>{if(!this.next)return;const n=this.choices?.length
   if(n){if(['ArrowUp','KeyW'].includes(e.code))this.select((this.option+n-1)%n);else if(['ArrowDown','KeyS'].includes(e.code))this.select((this.option+1)%n);else if(['Enter','KeyE','Space'].includes(e.code)&&!e.repeat)this.done(this.option);else if(+e.key>=1&&+e.key<=n)this.done(+e.key-1);else return}
   else if(['Enter','KeyE','Space','KeyF'].includes(e.code)&&!e.repeat)this.done();else return
   e.preventDefault();e.stopImmediatePropagation()},true)
  $('#talk').addEventListener('click',()=>{if(this.next&&!this.choices)this.done()})
 }
 get talking(){return !!this.next}
 done(v){if(performance.now()-this.shown<(this.choices?320:140)&&!this.fast)return;const n=this.next;this.next=null;this.choices=null;n(v)}
 select(i){this.option=i;this.choices.forEach((c,k)=>c.classList.toggle('on',k===i))}
 show(who,text,options,letter){
  const t=$('#talk');t.hidden=false;t.className=letter?'letter':'';$('#who').textContent=who||'';$('#words').textContent=text;const box=$('#options');box.replaceChildren();this.choices=null;this.shown=performance.now()
  if(options){this.choices=options.map((o,i)=>{const b=el('div','option',o);b.onclick=e=>{e.stopPropagation();this.done(i)};b.onmouseenter=()=>this.select(i);box.append(b);return b});this.select(0)}
  $('#more').textContent=options?'':'E';return new Promise(r=>this.next=r)
 }
 say(who,text){return this.show(who,text)}
 ask(who,text,options){return this.show(who,text,options)}
 letter(title,text){return this.show(title,text,null,true)}
 // Something held up to the light: a poster, a letter, a drawing.
 inspect(node,text=''){const b=$('#inspect');b.replaceChildren(node,el('p','',text));b.hidden=false;this.shown=performance.now();return new Promise(r=>this.next=r).then(()=>{b.hidden=true})}
 close(){if(!this.next)$('#talk').hidden=true}
 // Short lines over the action that do not stop the game.
 sub(who,text,seconds=3.6){const s=$('#sub');s.textContent=(who?who+': ':'')+text;s.classList.add('on');clearTimeout(this.timers.sub);this.timers.sub=setTimeout(()=>s.classList.remove('on'),seconds*1000)}
 toast(text){const t=el('div','toast',text);$('#toasts').append(t);setTimeout(()=>t.classList.add('off'),4200);setTimeout(()=>t.remove(),5000);while($('#toasts').children.length>4)$('#toasts').firstChild.remove()}
 float(text){const t=el('div','gain','+ '+text.replace(/^\+/,''));$('#gains').append(t);setTimeout(()=>t.remove(),2400)}
 title(big,small,cls=''){const p=$('#place');p.className='';void p.offsetWidth;$('#place b').textContent=big;$('#place span').textContent=small;p.className='on '+cls}
 place(name,trust){this.title(name,trust||'')}
 land(name,who,color){this.title(name,who,'land');$('#place').style.setProperty('--land',color)}
 sin(name,text){this.title(name,text,'sin')}
 timer(text,part=1){const t=$('#timer');t.hidden=!text;if(text){t.firstElementChild.textContent=text;t.lastElementChild.style.setProperty('--p',Math.max(0,Math.min(1,part))*100+'%')}}
 boss(e,s){this.foe=e;$('#boss').hidden=!e;if(e)$('#boss b').textContent=s?s.name+' · '+s.title:e.name}
 pain(){this.pain_=1}
 fade(on){$('#fade').style.opacity=on;return new Promise(r=>setTimeout(r,this.fast?1:650))}
 // Black at once, or black that lifts slowly.
 dark(on){const f=$('#fade');f.style.transition='none';f.style.opacity=+on;void f.offsetWidth;f.style.transition=''}
 slow(to,seconds){const f=$('#fade');f.style.transition='opacity '+seconds+'s';f.style.opacity=to;setTimeout(()=>f.style.transition='',seconds*1000+60)}
 name(text){const n=$('#name');n.textContent=text;n.hidden=false;n.className='';void n.offsetWidth;n.className='on';setTimeout(()=>n.hidden=true,7100)}
 vista(on){this.wide=on;return new Promise(r=>setTimeout(r,this.fast?1:900))}
 goal(at,text){this.target=at;$('#goal').hidden=!at;if(at)$('#goal span').textContent=text||''}
 task(text){$('#task').textContent=text||''}
 hint(html){const h=$('#hint');h.hidden=!html;if(html)h.innerHTML=keyText(html)}
 // Three marks close in. Strike as each one meets the edge.
 async strikes(){
  const box=$('#strike');box.hidden=false;let good=0
  for(let i=0;i<3;i++){const speed=1.15+.25*i,at=performance.now();const t=await new Promise(r=>{let raf;const loop=()=>{const q=(performance.now()-at)/1000*speed/1.3;box.style.setProperty('--r',Math.max(0,1.9-q*1.3));if(q>1.12)return end(q);raf=requestAnimationFrame(loop)},end=q=>{cancelAnimationFrame(raf);removeEventListener('keydown',key,true);removeEventListener('pointerdown',key,true);r(q)},key=e=>{if(e.repeat)return;e.stopImmediatePropagation();e.preventDefault();end((performance.now()-at)/1000*speed/1.3)};addEventListener('keydown',key,true);addEventListener('pointerdown',key,true);loop()})
   const radius=1.9-t*1.3,ok=Math.abs(radius-1)<.13;if(ok)good++;box.classList.add(ok?'good':'bad');this.onStrike?.(ok);await new Promise(r=>setTimeout(r,380));box.classList.remove('good','bad')}
  box.hidden=true;return good
 }
}
