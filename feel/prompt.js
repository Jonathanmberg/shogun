import {keyText,device} from './keys.js'
// The mark over a head that tells you which button answers what is coming.
// Drawn once: a thin glowing arc with a glint on its crown, a soft dark breath behind. The key sits under the arc.
const R=n=>{let s=n;return ()=>(s=(s*16807)%2147483647)/2147483647}
// A thin bright arc over the key, like a horizon at dawn, with one long glint standing on its crown.
function star(ring,glow){
 const S=240,c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d'),m=S/2,PI=Math.PI
 const cy=m+44,r=108,a0=PI+.5,a1=2*PI-.5,top=cy-r
 g.lineCap='round';g.strokeStyle=ring;g.shadowColor=glow
 // The arc: thickest at the crown, fading to nothing at both ends.
 for(let pass=0;pass<2;pass++){g.shadowBlur=pass?6:16;const n=60
  for(let i=0;i<n;i++){const u=i/n,v=(i+1)/n,k=Math.sin(PI*(u+v)/2);g.globalAlpha=(pass?.95:.5)*k;g.lineWidth=(pass?.8:1.6)+3.4*k*k
   g.beginPath();g.arc(m,cy,r,a0+(a1-a0)*u,a0+(a1-a0)*v);g.stroke()}}
 // The glint: a long needle up, a short one down, short arms to the side.
 g.globalAlpha=1;g.fillStyle=ring;g.shadowBlur=12
 const spike=(dx,dy,len,w)=>{g.beginPath();g.moveTo(m-w*dy,top-w*dx);g.lineTo(m+dx*len,top+dy*len);g.lineTo(m+w*dy,top+w*dx);g.closePath();g.fill()}
 spike(0,-1,104,5);spike(0,1,26,5);spike(1,0,24,4);spike(-1,0,24,4)
 g.beginPath();g.arc(m,top,5.5,0,2*PI);g.fill()
 return 'url('+c.toDataURL()+')'
}
function smoke(){
 const S=240,c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d'),m=S/2
 // A faint dark breath behind the key mark, just enough to read on bright ground (the red crest goes without: style.css).
 const k=g.createRadialGradient(m,m+10,4,m,m+10,m);k.addColorStop(0,'rgba(2,3,4,.46)');k.addColorStop(.5,'rgba(2,3,4,.16)');k.addColorStop(1,'rgba(2,3,4,0)');g.fillStyle=k;g.fillRect(0,0,S,S)
 return 'url('+c.toDataURL()+')'
}
let made=false
// Drawing them takes a tenth of a second: done behind the title (ahead.js, soon), not when the first blow of the first fight comes.
export const make=()=>{if(made)return;made=true;const s=document.documentElement.style;s.setProperty('--smoke',smoke());s.setProperty('--star',star('#ece0c4','#f3e6c8aa'));s.setProperty('--star-blue',star('#7fd0ff','#3fb2ffee'));s.setProperty('--star-red',star('#ff3a2c','#ff3326cc'))}
// what: {key, due, hit, left, mark}. Nothing hides it.
export function mark(b,what){
 if(!made)make()
 b.hidden=!what;if(!what){b.said='';return}
 if(b.said!==what.key||b.fam!==device.family){b.said=what.key;b.fam=device.family;b.innerHTML='<i></i><kbd></kbd>';b.lastChild.textContent=keyText('<b>'+what.key+'</b>').slice(3,-4)}
 const c='mark'+(what.hit?' hit':what.due===false?' soon':' due')+(what.mark?' longer':'')+(what.kill?' kill':'')+(what.also?' also':'')+(what.red?' red':what.blue?' blue':'')
 if(b.className!==c)b.className=c
 if(what.mark){b.style.setProperty('--p',what.left);b.style.setProperty('--m',what.mark)}
}
