// What the clans teach (data.js, the Clans branch), and mastery. They work by themselves, like every skill, also on the skill page.
import * as THREE from 'three'
import {Fight} from './fight.js'
import {moves} from './player.js'
import {state,has,rank} from './state.js'
import * as sfx from './sfx.js'
const V=THREE.Vector3,F=Fight.prototype,flat=v=>v.clone().setY(0),plain=e=>!e.rank.boss&&!e.duel
const ahead=(F,r)=>{const p=F.player,f=new V(Math.sin(p.goal),0,Math.cos(p.goal));return F.hostile.filter(e=>{if(e.kneels||e.fake)return false;const d=flat(e.pos.clone().sub(p.pos)),a=d.dot(f);return a>-.3&&a<r&&d.addScaledVector(f,-a).length()<1.5})}
// What one cut is worth (fight.js wound).
F.mul_=function(){const l=[1+.02*rank('Edge')];if(has('Carrion')&&this.crow_>0){l.push(1.35);this.crowHit_=true}if(this.fox_>0){l.push(1.8);this.foxHit_=true}if(has('Still Water'))l.push(1+Math.min(.3,.03*(this.water_||0)));return l}
F.fills_=()=>1+.03*rank('Spirit')
const {update,land,hurt,meet,dodge,block,died,reset}=F
F.reset=function(){for(const k of ['fox_','wide_','face_','under_','flood_','crow_','water_'])this[k]=0;return reset.call(this)}
F.update=function(dt){
 const p=this.player;for(const k of ['fox_','wide_','face_','under_','flood_'])if(this[k]>0)this[k]-=dt
 if(p.dashing>0)this.crow_=.9;else if(this.crow_>0)this.crow_-=dt
 return update.call(this,dt)}
F.died=function(e,...a){const r=died.call(this,e,...a);if(has('The Last Shovel')&&!e.fake)this.wide_=4;if(state.sword==='Yonaki'&&!e.fake&&!e.ally){const p=this.player;p.hp=Math.min(p.maxHp,p.hp+.35);this.effects.burst(this.chest(p),{count:12,color:'#9fd8ff',speed:1.4,fall:-.6,life:.9})}return r}
F.land=function(m){
 const p=this.player,full=m.fall&&p.full,third=m.nth===2,wide=this.wide_>0&&!m.lethal&&!m.silent,was=m.wide;this.crowHit_=this.foxHit_=false
 if(wide){m.wide=Math.max(m.wide||0,3.1);this.wide_=0}this.round_=wide
 let r;try{r=land.call(this,m)}finally{m.wide=was;this.round_=false}
 if(this.crowHit_)this.crow_=0;if(this.foxHit_)this.fox_=0
 if(wide){const at=this.chest(p);this.effects.ring(at.clone().setY(p.pos.y+.9),'#b9c9ec',3.1,.35);for(let i=0;i<6;i++)this.effects.slash(at.clone().add(new V(Math.sin(i*1.05)*1.9,-.1,Math.cos(i*1.05)*1.9)),.1,{length:1.5,width:.09,color:'#b9c9ec',life:.22});this.effects.burst(at,{count:26,color:'#8fa0c4',speed:5,life:.7,size:.1})}
 // The hammer comes down and the ground answers.
 if(full&&has('Anvil')){this.effects.ring(p.pos.clone().setY(p.pos.y+.1),'#ff9a5c',5.4,.5);this.shake=Math.max(this.shake,.26);sfx.play('slam',{at:p,volume:.8});for(const e of this.hostile)if(e.pos.distanceTo(p.pos)<5.2&&!e.kneels){if(!plain(e))e.strain?.(.2);else if(e.solid){e.stun(1.7);e.reach?.(.9,flat(e.pos.clone().sub(p.pos)).normalize(),0,.25)}}}
 if(third&&has('Nine Tails')){const l=ahead(this,2.9);if(l.length)this.later(.2,()=>{if(p.dead)return;const at=p.pos.clone().add(new V(Math.sin(p.goal)*1.4,1.2,Math.cos(p.goal)*1.4));for(const a of [-.7,.6])this.effects.slash(at,a,{length:3.6,width:.13,color:'#fff4ee',life:.3});this.effects.burst(at,{count:20,color:'#9fd8ff',speed:2.4,life:.8});for(const e of l)if(e.dead===undefined&&!e.kneels)this.wound(e,{...m,second:null,breaks:false},{amount:.9*this.damage})})}
 if(third&&has('The Flood')&&!(this.flood_>0)){const l=ahead(this,9.5);if(l.length){this.flood_=5;const f=new V(Math.sin(p.goal),0,Math.cos(p.goal)),from=p.pos.clone();sfx.play('splash',{at:p,volume:.8});for(let i=0;i<9;i++)this.later(i*.035,()=>{const at=from.clone().addScaledVector(f,1+i);at.y=(this.player.constructor.world?.height?.(at.x,at.z)??from.y)+.35;this.effects.burst(at,{count:26,color:i%2?'#7be0e6':'#d4f6f6',speed:3.2,up:1.3,fall:2.4,life:.7,size:.12,spread:.6})});for(const e of l)this.later(.05+.035*e.pos.distanceTo(from),()=>{if(e.dead===undefined&&!e.kneels){this.wound(e,{...m,second:null,breaks:false},{amount:1.2*this.damage});if(plain(e)&&e.dead===undefined&&e.solid)e.stun(.8)}})}}
 return r}
F.hurt=function(e,amount){
 const p=this.player,sure=amount===Infinity
 if(!sure&&has('Second Face')&&!(this.face_>0)&&!p.dead){this.face_=60;p.safe=1.1;p.hidden=Math.max(p.hidden||0,.7);const at=this.chest(p);this.effects.burst(at,{count:80,color:'#efe7d8',speed:3.4,fall:-.3,life:1,size:.14,spread:.6});this.effects.burst(at,{count:30,color:'#9fd8ff',speed:4.4,life:.7});sfx.play('knife',{at:p,volume:.6});return}
 this.water_=0;if(!sure){amount*=1+.25*(state.again||0);if(has('Thick Hide'))amount*=.88;amount*=1-.015*rank('Hide')}
 return hurt.call(this,e,amount)}
F.meet=function(c){
 const e=c.e,r=meet.call(this,c);this.water_=(this.water_||0)+1
 if(c.counter&&has('Fox Step')){this.fox_=2.4;this.player.hidden=Math.max(this.player.hidden||0,1);this.effects.burst(this.chest(this.player),{count:40,color:'#efe7d8',speed:2.4,fall:-.3,life:.8,size:.12})}
 else if(!c.counter&&has('Undertow')&&!(this.under_>0)&&plain(e)&&e.dead===undefined&&e.solid){this.under_=4;e.stun(1.1);const d=flat(this.player.pos.clone().sub(e.pos)),l=d.length();if(l>1.6)e.reach?.(l-1.4,d.normalize(),0,.18);this.effects.burst(this.chest(e),{count:24,color:'#7be0e6',speed:3,fall:2,life:.6})}
 return r}
F.dodge=function(){const was=this.dodged;const r=dodge.call(this);if(has('Black Feathers')&&this.dodged===3&&was!==3){const p=this.player;this.effects.burst(this.chest(p),{count:36,color:'#262a35',speed:4,fall:.3,life:1.1,size:.13});for(const e of this.hostile)if(e.pos.distanceTo(p.pos)<7){e.slowed=Math.max(e.slowed||0,3);if(plain(e))e.wait=Math.max(e.wait,.8)}}return r}
F.block=function(){
 if(!has('Iron Rhythm'))return block.call(this);const p=this.player,s=p.stamina;if(s<1)p.stamina=1;const r=block.call(this),spent=Math.max(s,1)-p.stamina;p.stamina=Math.max(0,s-spent*.5);return r}
