// Voices and subtitles. Every line goes through say(): a subtitle at the bottom, "Name: line",
// the name gold for You and dark red for everyone else, and the Japanese voice when its file exists.
// Without audio files the game works the same: the line simply stays up for its reading time.
// Old call sites (hud.sub, hud.say, film pictures) are routed here by their English text, so they need no ids.
import {Hud} from './hud.js'
import {Fight} from './fight.js'
import {Enemy} from './enemy.js'
import {Film,startOf} from './film.js'
import * as sfx from './sfx.js'
import {lines,exchanges,kinds,voxOf,speakers,women,kuso,kusoFile} from './lines.js'

const norm=s=>String(s||'').replace(/[‘’]/g,"'").replace(/\s+/g,' ').trim()
const byText=new Map(),byId=new Map()
for(const l of lines){byId.set(l.id,l);const k=norm(l.en);if(!byText.has(k))byText.set(k,[]);byText.get(k).push(l)}
// Which files exist. voices/have.js is written when audio is generated: export default ['intro_01',...].
let have=new Set()
import('./voices/have.js').then(m=>{have=new Set(m.default||[])}).catch(()=>{})
const feel=()=>window.feel||{}
// For tests and tools: pretend these files exist, or list what does.
export const files={add:ids=>{for(const i of [].concat(ids))have.add(i)},has:id=>have.has(id)}
const now=()=>performance.now()/1000

// ---- Music ducking. music.js belongs to the music department; it may not exist.
let duckFn,ducked=0,asked=false
function duck(on){
 if(!asked){asked=true;import('./music.js').then(m=>{duckFn=typeof m.duck==='function'?m.duck:null;if(ducked>0)duckFn?.(true)}).catch(()=>{duckFn=null})}
 ducked=Math.max(0,ducked+(on?1:-1));try{duckFn?.(ducked>0)}catch{}
}

// ---- Playing a file. Resolves with its length in seconds, or 0 when there is nothing to play.
export const volume={voice:1,vox:.75}
// True while a spoken line (say, talk box, narration, kuso, news, exchange) is playing. sfx.js reads it: no grunts, sfx ducked.
export const speaking=()=>ducked>0
// Everyone else falls silent in the other world (sharingan.js). A line with clean is still heard.
const live=new Set();let mute_=false
export function still(v){mute_=!!v;for(const a of live)fade(a)}
const fade=a=>{clearInterval(a.fade_);a.fade_=setInterval(()=>{const to=mute_&&!a.clean_?0:a.full_;a.volume=Math.max(0,Math.min(1,a.volume+(to-a.volume)*.3));if(Math.abs(a.volume-to)<.02){a.volume=to;clearInterval(a.fade_)}},30)}
// Whoever is in the middle of a word stops, and his words go (stare.js: from here on it is a film).
export function hush(){for(const a of live){clearInterval(a.fade_);a.fade_=setInterval(()=>{a.volume*=.6;if(a.volume<.03){clearInterval(a.fade_);a.pause();a.dispatchEvent(new Event('ended'))}},30)}show('','')}
// Somebody who calls from out there (storm.js). from(): [which side, -1 to 1, how loud], asked again while it lasts. The wind takes the edge off it and it comes back once.
function placed(a,from){try{
 const c=sfx.audio();if(!c)return;const src=c.createMediaElementSource(a),low=c.createBiquadFilter(),pan=c.createStereoPanner(),g=c.createGain(),late=c.createDelay(1),back=c.createGain();low.type='lowpass';low.frequency.value=2600;late.delayTime.value=.31;back.gain.value=.34
 src.connect(low);low.connect(pan);low.connect(late);late.connect(back);back.connect(late);back.connect(pan);pan.connect(g);g.connect(c.destination)
 const set=()=>{const [x,v]=from();pan.pan.value=Math.max(-1,Math.min(1,x));g.gain.value=Math.max(0,v)};set();const t=setInterval(set,60);a.addEventListener('ended',()=>setTimeout(()=>{clearInterval(t);pan.disconnect();g.disconnect()},1600))}catch{}}
function play(file,{vol=volume.voice,ducks=true,onLength,clean=false,from}={}){
 if(!have.has(file))return {done:Promise.resolve(0),stop(){}}
 const a=new Audio('voices/'+file+'.mp3');a.volume=Math.max(0,Math.min(1,vol));let over=false,end;a.full_=a.volume;a.clean_=clean;live.add(a);if(from)placed(a,from);if(mute_&&!clean)a.volume=0
 const done=new Promise(r=>{end=r})
 const finish=()=>{if(over)return;over=true;live.delete(a);clearInterval(a.fade_);if(ducks)duck(false);end(a.duration||0)}
 a.addEventListener('loadedmetadata',()=>onLength?.(a.duration));a.addEventListener('ended',finish);a.addEventListener('error',finish)
 if(ducks)duck(true);a.play().catch(finish)
 return {done,stop(){a.pause();finish()},audio:a}
}

// ---- Which line, which file.
export function find(text,who){
 const list=byText.get(norm(text));if(!list)return null
 const same=l=>l.who&&who&&l.who.toLowerCase()===String(who).toLowerCase()
 return list.find(same)||list.find(l=>!l.strict)||null
}
function fileFor(l,who){if(!l)return null;if(l.role==='villager'&&women.has(who))return l.id+'_w';return l.file||l.id}
// Only spoken words are shown (Jonathan, round 3): a line with no recorded voice is not shown or said at all.
export const voiced=(text,who)=>{const l=find(text,who),f=l&&fileFor(l,who);return !!f&&have.has(f)}
// Every line a talk function can say: its own string literals, and the pools it picks from (talk.lines).
// Someone worth walking up to: he says something with a voice, or his talk does something (a choice, a trade, a quest).
const DOES=/\b(ask|shop|give|take|learn|letter|paper|read|strikes|point|befriend|note|fade)\(|state\.|flags|quests|\.coins/
export const talkable=q=>{const t=q?.talk;if(!t)return false;if(t.does_===undefined)t.does_=DOES.test(String(t));return t.does_||speaks(t,q.name)}
export function speaks(talk,who){if(!talk)return false;if(talk.speaks_!==undefined&&talk.have_===have.size)return talk.speaks_
 const own=[...String(talk).matchAll(/'((?:[^'\\]|\\.){2,})'|"((?:[^"\\]|\\.){2,})"/g)].map(m=>(m[1]??m[2]).replace(/\\'/g,"'")),all=[...own,...(talk.lines||[])]
 talk.have_=have.size;return talk.speaks_=all.some(t=>voiced(t,who))}
const reading=text=>Math.max(1.6,.8+.33*norm(text).split(' ').length)

// ---- The subtitle. One or two lines stacked at the bottom.
const box=()=>document.querySelector('#sub')
function show(who,text,seconds){
 const s=box();if(!s)return {gone(){}}
 if(!text){s.replaceChildren();s.classList.remove('on');return {gone(){}}}
 const p=document.createElement('p'),you=who==='You'
 if(who){const b=document.createElement('b');b.className=you?'you':'them';b.textContent=/^bounty hunter$/i.test(who)?'Samurai':who;p.append(b,document.createTextNode(': '))}
 p.append(document.createTextNode(text));s.append(p);s.classList.add('on')
 while(s.children.length>2)s.firstChild.remove()
 let t=setTimeout(()=>gone(),seconds*1000)
 const gone=()=>{clearTimeout(t);p.classList.add('off');setTimeout(()=>{p.remove();if(!s.children.length)s.classList.remove('on')},300)}
 return {gone,hold(sec){clearTimeout(t);t=setTimeout(gone,sec*1000)}}
}

// say('kuroda_1') or say({who,text,seconds,file,role}). Resolves when the line is over.
export function say(x,o={}){
 const q=typeof x==='string'?(byId.get(x)?{who:byId.get(x).who,text:byId.get(x).en,line:byId.get(x)}:{who:'',text:x}):{...x}
 const l=q.line||(q.file?null:find(q.text,q.who)),file=q.file||fileFor(l,q.who)
 const who=q.who===undefined?(l?.who||''):q.who,base=q.seconds||reading(q.text)
 // No voice, no words: nothing is shown, and the scene waits only a breath.
 if(!o.force&&!(file&&have.has(file)))return new Promise(r=>setTimeout(r,Math.min(base,1)*1000))
 const sub=o.silent?{gone(){},hold(){}}:show(q.label||who,q.text,base+.9)
 const p=play(file,{clean:!!q.clean,from:o.from,onLength:d=>sub.hold?.(Math.max(base*.6,d)+1.2)})
 return p.done.then(d=>new Promise(r=>{const left=d?.25:base;setTimeout(()=>{if(d)sub.hold?.(.9);r()},left*1000)}))
}
export const subtitle=show

// ---- Old call sites.
const sub0=Hud.prototype.sub
Hud.prototype.sub=function(who,text,seconds=3.6){
 if(!text){show('','');return}
 if(!document.querySelector('#sub'))return sub0.call(this,who,text,seconds)
 say({who,text,seconds})
}
// The talk box keeps its look. The voice plays while it is open and stops when it closes.
let talking=null
const show0=Hud.prototype.show,done0=Hud.prototype.done
// A line made of several takes (news.js: a village name, then what happened there). Played back to back.
let primed=null
export function prime(text,list){primed={text,list}}
function chain(list){let cur=null,stopped=false;const done=(async()=>{let t=0;for(const f of list){if(stopped)break;cur=play(f);t+=await cur.done}return t})();return {done,stop(){stopped=true;cur?.stop()}}}
// The talk box is gone (round 3). A spoken line is the same small subtitle as every other line, held while the voice
// plays and closed when it ends (E skips it). A line without a voice shows nothing. A choice keeps a short list of
// options at the bottom, with no box; its question shows only when it is spoken.
let talkSub=null
const endTalk=()=>{talking?.stop();talking=null;talkSub?.gone();talkSub=null}
Hud.prototype.show=function(who,text,options,letter){
 endTalk()
 // You walked off (land.leave): what he still had to say goes by unheard, and a choice nobody is there to make ends it.
 if(this.chat?.left){if(!options)return Promise.resolve();this.chat.over?.();return new Promise(()=>{})}
 if(letter)this.scene()
 if(this.chat)this.chat.speaker=who
 if(letter)return show0.call(this,who,text,options,letter)
 let list=null;if(primed&&primed.text===text){list=primed.list.filter(f=>have.has(f));primed=null}
 const l=list?null:find(text,who),file=l&&fileFor(l,who),spoken=list?list.length>0:!!file&&have.has(file)
 if(options){const r=show0.call(this,spoken?who:'',spoken?text:'',options);const t=document.querySelector('#talk');t.classList.add('choice');const w=document.querySelector('#who');if(w)w.className=who==='You'?'you':'';if(spoken)talking=list?chain(list):play(file);return r}
 if(!spoken)return Promise.resolve()
 talkSub=show(who,text,600);const me=talking=list?chain(list):play(file)
 const r=new Promise(res=>{this.next=res});this.choices=null;this.shown=performance.now();const mine=this.next
 me.done.then(()=>setTimeout(()=>{if(this.next===mine)this.done()},380))
 return r
}
// Walking out of a talk: the voice stops in the middle of the word.
Hud.prototype.leave=function(){const c=this.chat;if(!c||c.scene||c.left)return;c.left=true;const n=this.next,had=!!this.choices;this.next=null;this.choices=null;const t=document.querySelector('#talk');if(t)t.hidden=true;endTalk();if(had)c.over?.();else n?.()}
Hud.prototype.done=function(v){const was=this.next;done0.call(this,v);if(was&&!this.next)endTalk()}

// ---- The gold screens. The text is already on the picture; only the narrator is added.
// A picture holds at least as long as its line (start + voice + 0.9 s), as gold.js asks.
let told=null
Film.prototype.sound=(name,o)=>sfx.play(name,o)
const stage0=Film.prototype.stage,play0=Film.prototype.play
Film.prototype.stage=function(picture){
 told?.stop();told=null;stage0.call(this,picture)
 const l=picture&&find(picture.text);if(!l||!have.has(fileFor(l)))return
 const start=(picture.hold||0)+(picture.voice?startOf(picture):l.at?.start??1.3),me=picture;setTimeout(()=>{if(this.picture!==me||!this.on)return
  told=play(fileFor(l),{onLength:d=>{const need=start-(me.hold||0)+d+(me.breath??.9);if(need>(me.seconds||8)){me.seconds=need}}})
  // If the file starts late (first load), the picture waits for the whole line: it holds until the voice ends plus the breath.
  const au=told.audio;au?.addEventListener('playing',()=>{if(this.picture!==me)return;const need=(this.age||0)+Math.max(0,(au.duration||0)-au.currentTime)+(me.breath??.9);if(need>(me.seconds||8))me.seconds=need},{once:true})},start*1000)
}
Film.prototype.play=async function(list,o){try{return await play0.call(this,list,o)}finally{told?.stop();told=null}}

// ---- Boss lines when a fight starts and when the body falls.
const bossLine=(name,when)=>lines.find(l=>l.boss===name&&l.when===when)
const boss0=Hud.prototype.boss
Hud.prototype.boss=function(e,s){const was=this.foe;boss0.call(this,e,s);if(e&&e!==was&&!e.spoke_){const l=bossLine(e.name||e.rank?.name,'start');if(l){e.spoke_=true;say(l.id)}}}

// ---- Sounds without words.
let voices=0
// The ElevenLabs vocals (effort, pain, death, cry, kill) were removed on Jonathan's word: grunts and deaths are his own files, played by sfx.js.
export function vocal(kind,set,{at,vol=1,chance=1}={}){
 if(Math.random()>chance||voices>=4||ducked>0)return
 // Only the takes that are still on disk: removed ones are never picked.
 const list=lists[kind]?.[set];if(!list)return;const ok=[];for(let n=1;n<=list;n++)if(have.has('vox/'+kind+'/'+set+'_'+n))ok.push(n);if(!ok.length)return
 const file='vox/'+kind+'/'+set+'_'+ok[Math.floor(Math.random()*ok.length)]
 const P=feel().player,far=at&&P?at.distanceTo(P.pos):0,v=vol*volume.vox*Math.max(.15,1-far/32)
 voices++;play(file,{vol:v,ducks:false}).done.then(()=>voices--)
}
import {vox} from './lines.js'
import './news.js'
const lists=Object.fromEntries(Object.entries(vox).map(([k,v])=>[k,Object.fromEntries(Object.entries(v).filter(([,l])=>Array.isArray(l)).map(([s,l])=>[s,l.length]))]))
const human=e=>!e.fake&&!e.rank?.ghost&&!e.rank?.spirit&&!e.rank?.wet&&!e.rank?.jerks&&!e.rank?.echoes&&!e.rank?.wails
const loud=(e,set,chance)=>{const t=now();if((e.voiced_||0)>t)return;e.voiced_=t+.45;vocal(voxOf(e),set,{at:e.pos,chance})}

const struck0=Enemy.prototype.struck
Enemy.prototype.struck=function(...a){const r=struck0.apply(this,a);return r}
const die0=Enemy.prototype.die
Enemy.prototype.die=function(...a){const alive=this.dead===undefined;const r=die0.apply(this,a)
 if(alive&&!this.fake){const l=bossLine(this.name||this.rank?.name,'death');if(l)setTimeout(()=>say(l.id),600)}
 return r}
const swing0=Enemy.prototype.swing
Enemy.prototype.swing=function(...a){const b=this.pattern?.[this.beat];const r=swing0.apply(this,a);if(b&&!b.bow&&this.dead===undefined&&human(this))sfx.grunt(this,{chance:b.big||b.red||b.slam?.12:this.rank?.boss?.06:.02,rate:.87,delay:Math.max(0,(b.contact||.3)/(this.rate||1)-.18)});return r}
// Men who break and run after an execution, or from Fear.
let fled=0
// The First Shogun only ever says the cold one.
function kusoOf(e){e.kuso_=true;const v=voxOf(e),k=kuso[v];if(!k)return
 let ok=k.takes.map((t,i)=>i).filter(i=>have.has(kusoFile(v,i)));if(e.rank.sin==='First'&&ok.includes(0))ok=[0];const i=ok.length?ok[Math.floor(Math.random()*ok.length)]:0
 say({who:e.name||e.rank.name,text:k.takes[i][0],file:ok.length?kusoFile(v,i):null})}
const update0=Enemy.prototype.update
Enemy.prototype.update=function(...a){
 // A boss under a fifth of his life spits it out once: くそ.
 if(this.rank?.boss&&!this.kuso_&&!this.fake&&!this.ending&&this.dead===undefined&&this.max&&this.hp>0&&this.hp<=this.max*.2)kusoOf(this)
 if(this.fleeing>0&&!this.fled_&&this.dead===undefined){this.fled_=true;const t=now();if(t-fled>.7&&human(this)){fled=t}}
 else if(!(this.fleeing>0))this.fled_=false
 return update0.apply(this,a)}

// The player: pain, death, effort on heavy cuts and executions. Stoic: grunts, never screams.
const hurt0=Fight.prototype.hurt
Fight.prototype.hurt=function(e,amount){const p=this.player,hp=p.hp,dead=p.dead;const r=hurt0.call(this,e,amount)
 if(!p.dead&&p.hp<hp)sfx.grunt(p,{chance:.1});return r}
const land0=Fight.prototype.land
Fight.prototype.land=function(m){const p=this.player;return land0.call(this,m)}
const exec0=Fight.prototype.finishExecution
if(exec0)Fight.prototype.finishExecution=function(...a){return exec0.apply(this,a)}

// ---- A few cold words when a fight starts. Rare, so it stays special.
export const barks={chance:.22,gap:75,last:-1e9,used:[],on:false}
const pickExchange=e=>{
 const name=e.rank?.name,ok=exchanges.filter(x=>x.kinds.includes(name))
 let fresh=ok.filter(x=>!barks.used.includes(x.id));if(!fresh.length){barks.used=barks.used.filter(id=>!ok.some(x=>x.id===id));fresh=ok}
 return fresh[Math.floor(Math.random()*fresh.length)]
}
export async function exchange(e,x=pickExchange(e)){
 if(!x||barks.on)return false
 const [label,role]=kinds[e.rank?.name]||['Soldier','soldier'];barks.on=true;barks.last=now();barks.used.push(x.id);if(barks.used.length>24)barks.used.shift()
 try{for(const p of x.parts){
   if(e.dead!==undefined||e.fleeing>0||feel().player?.dead)break
   if(p.w==='p')await say({who:'You',text:p.en,file:p.id,seconds:reading(p.en)+.2})
   else await say({who:x.label||label,text:p.en,file:p.id+'.'+(x.role||role),seconds:reading(p.en)+.2})
   await new Promise(r=>setTimeout(r,220))}}
 finally{barks.on=false}
 return true
}
const alert0=Fight.prototype.alert
Fight.prototype.alert=function(e){
 const fresh=!e.aware;alert0.call(this,e);if(!fresh)return
 const L=feel().land,st=feel().state
 const calm=L&&!L.staged&&!L.busy&&!L.quiet&&st?.flags?.prologue&&!this.player.dead
 if(calm&&human(e)&&!feel().land?.hud?.foe&&!e.rank?.boss&&!e.rival&&!e.greet&&kinds[e.rank?.name]&&now()-barks.last>barks.gap&&Math.random()<barks.chance){exchange(e);return}
}
