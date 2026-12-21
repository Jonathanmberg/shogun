// Villagers tell you what became of a village near them: still held, free, or given to the black rock.
// One short line, "<Name>. <line>", now and then instead of their usual words. Nothing is explained.
import {Land} from './land.js'
import {state} from './state.js'
import {wilds} from './territories.js'
import {news,newsFile} from './lines.js'
import {prime} from './voice.js'

const held=new Set(wilds.filter(w=>w.kind==='village').map(w=>w.name))
const villages=[...held,'Aoba Village','Sazanami Harbor','Yuzen Village','Kiyomi Harbor','Kurohama Village']
const f=()=>state.flags
// What became of it, or null when there is nothing to tell.
export const fate=n=>f()['cursed:'+n]?'cursed':held.has(n)?(f()['free:'+n]?'free':'held'):null
// Only ordinary people talk about it: "a farmer", "a woman", "an old man". Named people keep their own words.
const plain=q=>/^an? /.test(q?.name||'')
export const tidings={chance:.4,reach:320,on:true}
const pick=a=>Math.floor(Math.random()*a.length)
const freedAt=new Map(),last=new Map()
// When each village was freed: villages already free when the game loads count as long ago.
let first=true;setInterval(()=>{for(const n of villages)if(fate(n)==='free'&&!freedAt.has(n))freedAt.set(n,first?-1e9:performance.now());first=false},1000)
const female=new Set(['a woman','a weaver','a fisher’s wife'])

// The line for this person, or null. Exported so tests can ask without talking.
export function tell(land,q,force){
 if(!tidings.on||!plain(q))return null
 const home=q.village,at=q.pos
 if(home&&f()['cursed:'+home]){const i=pick(news.home);return {text:news.home[i][0],files:[newsFile.line('home',i)+(female.has(q.name)?'_w':'')]}}
 if(!force&&Math.random()>tidings.chance)return null
 // Freed a moment ago: today they talk about their own village, not the next one.
 if(home&&fate(home)==='free'){const t0=freedAt.get(home)??performance.now();if(performance.now()-t0<300000)return null}
 const near=villages.filter(n=>n!==home&&fate(n)&&!(q.said||'').startsWith(n.replace(/ (Village|Harbor)$/,'')+'.')).map(n=>{const s=land.map.site(n);return s&&{n,d:Math.hypot(s.x-at.x,s.y-at.z)}}).filter(o=>o&&o.d>60&&o.d<tidings.reach).sort((a,b)=>a.d-b.d)[0]
 if(!near)return null
 const kind=fate(near.n);let i=pick(news[kind]);if(news[kind].length>1)while(news[kind][i][0]===last.get(near.n))i=pick(news[kind]);last.set(near.n,news[kind][i][0]);const w=female.has(q.name)?'_w':''
 return {text:near.n.replace(/ (Village|Harbor)$/,'')+'. '+news[kind][i][0],files:[newsFile.name(near.n)+w,newsFile.line(kind,i)+w],kind,about:near.n}
}

const converse0=Land.prototype.converse
Land.prototype.converse=async function(q){
 const t=tell(this,q);if(!t||this.player.drawn)return converse0.call(this,q)
 q.talking=true;this.player.goal=Math.atan2(q.pos.x-this.player.pos.x,q.pos.z-this.player.pos.z)
 q.said=t.text;try{prime(t.text,t.files);await this.hud.say(q.name,t.text)}finally{q.talking=false}
}
