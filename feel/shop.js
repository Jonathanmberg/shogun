// Shops (Jonathan, 2026-12-22: "we must make like shops. so we can buy bandages etc. so we can use the gold"). Every village you free gets
// a real stall by its well: a roof, a counter, two lamps, a sign, and somebody behind it. The list says what a thing does, what it costs
// and how many you have, and it stays open until you are done. Every other trader in the game (land.shop) uses the same list.
import * as THREE from 'three'
import {items} from './data.js'
import {state,give,laden,count,price,save,changed} from './state.js'
import {picture} from './icons.js'
import {glyphs} from './ascii.js'
import * as sfx from './sfx.js'
export const GOODS={
 // What a stall has on the day a village is free, and what it adds once people have come back.
 first:['Linen Bandage','Rice Ball','Bitter Root','Whetstone','Ash Powder'],
 later:['Prayer Tag','Straw Hat','Sake','Binding Cord','Star Iron','Lacquer Plate'],
 settled:480 // seconds after the village was freed
}
const css=`#talk.shop .option:last-child{display:block!important;white-space:nowrap;margin-top:12px}
#talk.shop:not(.letter) #options{gap:4px!important;max-width:none!important}
#talk.shop #who{color:#ffcf8a}#talk.shop{width:min(620px,44vw)}
#talk.shop .option{box-sizing:border-box;width:min(560px,42vw)!important;display:grid;grid-template-columns:34px 1fr auto;column-gap:14px;align-items:center;padding:6px 10px}#talk.shop .option>i{display:none}
#talk.shop .option canvas{width:34px;height:34px}#talk.shop .option b{font-weight:500}#talk.shop .option small{display:block;color:#8d9995;font-size:12px;line-height:1.35}
#talk.shop .option em{font-style:normal;color:#ffcf8a;text-align:right;white-space:nowrap}#talk.shop .option em small{color:#8d9995}#talk.shop .option.dear em{color:#8a5a4e}#talk.shop .option.dear b{color:#8d9995}`
export function shops(land){
 const {hud}=land;{const s=document.createElement('style');s.textContent=css;document.head.append(s)}
 const el=(t,x,c)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e}
 land.shop=async(v,stock)=>{
  const list=stock.filter(i=>items[i]);let at=0
  for(;;){
   const wait=hud.ask('Shop',state.coins+' coins',[...list,'Leave · '+state.coins+' coins']),T=document.querySelector('#talk')
   // You walked away while he was still talking: there is nothing to choose from.
   if(!hud.choices)return
   T.classList.add('shop')
   list.forEach((n,i)=>{const o=hud.choices[i],p=price(n,v),t=el('div'),m=el('em',p+' coins');t.append(el('b',n),el('small',items[n].text));m.append(el('small','you have '+count(n)));o.replaceChildren(picture('item',n),t,m);o.classList.toggle('dear',p>state.coins)})
   hud.select(at);const i=await wait;T.classList.remove('shop');if(i===undefined||i>=list.length)return;at=i;const n=list[i],p=price(n,v)
   if(state.coins<p){hud.toast('Not enough coins.',true);sfx.play('ui_close');continue}
   if(!give(n)){hud.toast(laden(n)?'You cannot carry more of those.':'Your satchel is full.',true);continue}
   state.coins-=p;sfx.play('coins',{volume:.7});hud.float(n);changed();save()
  }
 }
 // A stall, facing the well. at: [x,z,angle], where the counter's front looks.
 const wood=new THREE.MeshStandardMaterial({color:'#8a6a45',roughness:1});glyphs(wood,{cell:[.04,.066],space:'rest',gap:.2})
 land.stall=(c,at,v,dress)=>{
  const [x,z,a]=at,b=c.b,X=c.X,Z=c.Z;c.at(x-X,z-Z,a).stall('#8a3a30');b.lamp(-1.2,1.75,1,'#ffcf8a');b.lamp(1.2,1.75,1,'#ffcf8a')
  // The sign over the counter, and a cloth on each side of it, so you see from across the square what it is.
  b.box(0,2.02,1.12,1.5,.42,.06,'#c9a86a');b.box(-.42,2.12,1.16,.22,.2,.03,'#2b1d14');b.box(0,2.12,1.16,.22,.2,.03,'#2b1d14');b.box(.42,2.12,1.16,.22,.2,.03,'#2b1d14')
  for(const s of [-1,1])b.box(s*1.05,1.5,1.12,.5,.72,.03,'#b9452f');for(const [dx,h] of [[-1.75,.5],[1.8,.62],[1.8,.2]]){b.box(dx,h===.62?.44:0,.1,.6,.44,.55,'#7a5f3f')}b.round(-1.75,.1,.42);b.round(1.8,.1,.42)
  const p=b.to(0,-.25),q=c.person({name:'a merchant',look:dress('hat',4,{robe:'#8a5a3c'}),x:p.x,z:p.z,yaw:a,work:'Idle_FoldArms_Loop',brave:true}),f=b.to(0,1.55);c.merchant=q
  const old=(state.played||0)-(state.flags['freedAt:'+v]||0)>GOODS.settled
  c.use({x:f.x,z:f.z,r:1.9,label:()=>'Buy',when:()=>q.dead===undefined&&!land.fight.near(land.player.pos,12),act:()=>land.shop(v,old?[...GOODS.first,...GOODS.later]:GOODS.first)});return q
 }
}
