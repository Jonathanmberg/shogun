import {keyText} from './keys.js'
// The mark over a head that tells you which button answers what is coming.
// Drawn once by hand: brushed ring, four thorns, black smoke behind. The key sits in the middle.
const R=n=>{let s=n;return ()=>(s=(s*16807)%2147483647)/2147483647}
function star(ring,glow){
 const S=240,c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d'),r=R(77),m=S/2,PI=Math.PI
 g.lineCap='butt'
 // One ring made of many dry strokes.
 for(let i=0;i<130;i++){const a=r()*PI*2,l=.15+r()*.9;g.strokeStyle=ring;g.globalAlpha=.16+.34*r();g.lineWidth=.8+1.9*r();g.beginPath();g.arc(m,m,71+(r()-.5)*7.5,a,a+l);g.stroke()}
 g.globalAlpha=.28;g.lineWidth=1.4;for(let i=0;i<9;i++){const a=r()*PI*2;g.beginPath();g.arc(m,m,57+(r()-.5)*1.5,a,a+.3+r()*.9);g.stroke()}
 g.globalAlpha=1;g.shadowColor=glow;g.shadowBlur=9
 for(let i=0;i<4;i++){
  g.save();g.translate(m,m);g.rotate(i*PI/2);g.fillStyle=ring
  g.beginPath();g.moveTo(0,-113);g.quadraticCurveTo(3,-87,9,-80);g.quadraticCurveTo(18,-76,31,-69);g.quadraticCurveTo(13,-74,7,-71);g.quadraticCurveTo(2,-66,0,-51);g.quadraticCurveTo(-2,-66,-7,-71);g.quadraticCurveTo(-13,-74,-31,-69);g.quadraticCurveTo(-18,-76,-9,-80);g.quadraticCurveTo(-3,-87,0,-113);g.fill();g.restore()
 }
 g.shadowBlur=0;g.globalCompositeOperation='source-atop'
 for(let i=0;i<900;i++){const a=r()*PI*2,d=50+r()*62;g.fillStyle=`rgba(4,5,6,${(.1+.35*r()).toFixed(2)})`;g.fillRect(m+Math.cos(a)*d,m+Math.sin(a)*d,1+r()*2.4,1+r()*1.6)}
 return 'url('+c.toDataURL()+')'
}
function smoke(){
 const S=240,c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d'),r=R(31),m=S/2
 // Smoke in coarse blocks, torn at the edge.
 for(let y=0;y<S;y+=5)for(let x=0;x<S;x+=5){const d=(Math.abs(x+3-m)+Math.abs(y+3-m))/m,a=Math.max(0,Math.min(1,(1-d+(r()-.5)*.14)*2.6));g.fillStyle=`rgba(2,3,4,${(.9*a).toFixed(3)})`;g.fillRect(x,y,5,5)}
 return 'url('+c.toDataURL()+')'
}
let made=false
const make=()=>{made=true;const s=document.documentElement.style;s.setProperty('--smoke',smoke());s.setProperty('--star',star('#f1f0ea','#ffffffaa'))}
// what: {key, due, hit, left, mark}. Nothing hides it.
export function mark(b,what){
 if(!made)make()
 b.hidden=!what;if(!what){b.said='';return}
 if(b.said!==what.key){b.said=what.key;b.innerHTML='<i></i><kbd></kbd>';b.lastChild.textContent=keyText('<b>'+what.key+'</b>').slice(3,-4)}
 const c='mark'+(what.hit?' hit':what.due===false?' soon':' due')+(what.mark?' longer':'')+(what.kill?' kill':'')
 if(b.className!==c)b.className=c
 if(what.mark){b.style.setProperty('--p',what.left);b.style.setProperty('--m',what.mark)}
}
