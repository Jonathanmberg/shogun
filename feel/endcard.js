// The last cut. The screen is black before the steel lands; all that is left is the line it drew,
// then the name, the same card the game opens with, and two ways on.
// endCard([x1,y1],[x2,y2]) takes two points on screen (px) that the cut passes through. Resolves 'play' or 'menu'.
import * as sfx from './sfx.js'
const wait=s=>new Promise(r=>setTimeout(r,s*1000))
export async function endCard(a,b){
 const W=innerWidth,H=innerHeight,dx=b[0]-a[0],dy=b[1]-a[1],n=Math.hypot(dx,dy)||1,ux=dx/n,uy=dy/n,L=Math.hypot(W,H)
 const m=[(a[0]+b[0])/2,(a[1]+b[1])/2],p=[m[0]-ux*L,m[1]-uy*L],q=[m[0]+ux*L,m[1]+uy*L]
 const card=document.createElement('div');card.id='endcard'
 card.innerHTML=`<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}" pathLength="1"/></svg><div class="name"><i>将軍</i><b>SHOGUN</b></div><nav><button data-go="play">Continue playing</button><button data-go="menu">Main menu</button></nav>`
 document.body.append(card);sfx.play('rift_cut',{volume:1})
 await wait(2.2);card.classList.add('named');await wait(2.6);card.classList.add('ask')
 const buttons=[...card.querySelectorAll('button')];let at=0
 const show=()=>buttons.forEach((x,i)=>x.classList.toggle('on',i===at));show()
 const go=await new Promise(done=>{
  const key=e=>{if(['KeyW','ArrowUp','KeyS','ArrowDown'].includes(e.code)){at=1-at;show();sfx.play('ui_open',{volume:.4})}else if(['Enter','Space','KeyE'].includes(e.code))finish(buttons[at].dataset.go);e.stopPropagation();e.preventDefault()}
  const finish=v=>{removeEventListener('keydown',key,true);done(v)}
  addEventListener('keydown',key,true)
  buttons.forEach((x,i)=>{x.onmouseenter=()=>{at=i;show()};x.onclick=()=>finish(x.dataset.go)})
 })
 if(go==='menu')return 'menu'
 card.classList.add('out');await wait(1.2);card.remove();return 'play'
}
