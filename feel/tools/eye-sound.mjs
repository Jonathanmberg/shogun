// The sound of the eye opening, made from nothing: a swell sucked backwards, three quick turns, steel, and the floor dropping away.
// node tools/eye-sound.mjs out.wav
import fs from 'node:fs'
const SR=44100,L=3.4,N=Math.floor(SR*L),HIT=.46,TAU=Math.PI*2;let seed=77
const R=()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},noise=()=>R()*2-1
const svf=()=>{let lo=0,bd=0;return (x,f,q)=>{const g=2*Math.sin(Math.PI*Math.min(f,9000)/SR);lo+=g*bd;const hi=x-lo-q*bd;bd+=g*hi;return {lo,bd,hi}}}
const METAL=[[611,1,.55],[1187,.8,.8],[1893,.62,.5],[2741,.5,.34],[3980,.34,.2],[5230,.2,.12]]
const dry=[new Float64Array(N),new Float64Array(N)],wet=[new Float64Array(N),new Float64Array(N)]
for(let c=0;c<2;c++){
 const a=svf(),b=svf(),k=svf(),e=c?1.004:.997;let sub=0,v=0
 for(let i=0;i<N;i++){
  const t=i/SR,u=t/HIT,h=t-HIT;let d=0,w=0
  if(h<0){ // drawn in: air rising, and the ring of the steel heard backwards
   const g=u**3.2,air=a(noise(),350+4600*u**2.4,.5).bd;d+=air*.5*g
   for(const [f,m,l] of METAL)d+=.11*m*Math.sin(TAU*f*e*(1+.012*u)*t)*Math.exp(h/(l*.45))
   for(const [s,m] of [[.10,.5],[.235,.7],[.345,.95]]){const q=t-s;if(q>0&&q<.12){const x=b(noise(),1400+5200*Math.min(1,q/.05),.35).bd*Math.sin(Math.PI*Math.min(1,q/.1))*m*.55;d+=x*(c===(s===.235?1:0)?1:.55)}}
  }else{
   sub+=TAU*(33+74*Math.exp(-h/.085))/SR;d+=.95*Math.sin(sub)*Math.exp(-h/.62)*Math.min(1,h/.003)
   d+=k(noise(),2600*Math.exp(-h/.05)+300,.7).lo*.9*Math.exp(-h/.028)
   for(const [f,m,l] of METAL){const x=.15*m*Math.sin(TAU*f*e*t+m*9)*Math.exp(-h/l);d+=x*.7;w+=x}
   // What is left in the room: two low notes a half step apart that never settle.
   const s=Math.min(1,h/.35)*Math.exp(-h/1.05),y=.012*Math.sin(TAU*4.6*t);v+=1
   w+=s*(.2*Math.sin(TAU*110*e*t+y*40)+.2*Math.sin(TAU*116.5*t)+.09*Math.sin(TAU*220*e*t+y*70)+.08*Math.sin(TAU*233.1*t))
   d+=.16*s*Math.sin(TAU*55*t)
  }
  dry[c][i]=d;wet[c][i]=w+d*.18
 }
}
// A stone room.
const D=[1433,1741,2089,2539],out=[0,1].map(c=>{const o=new Float64Array(N),ls=D.map(d=>({b:new Float64Array(d+c*37),i:0,l:0}));for(let i=0;i<N;i++){let s=0;for(const q of ls){const y=q.b[q.i];q.l+=.38*(y-q.l);q.b[q.i]=wet[c][i]+q.l*.8;q.i=(q.i+1)%q.b.length;s+=y}o[i]=Math.tanh((dry[c][i]+s*.17)*1.15)*Math.min(1,(N-i)/(SR*.5))}return o})
let pk=0;for(const o of out)for(const v of o)pk=Math.max(pk,Math.abs(v))
const b=Buffer.alloc(44+N*4);b.write('RIFF',0);b.writeUInt32LE(36+N*4,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(2,22);b.writeUInt32LE(SR,24);b.writeUInt32LE(SR*4,28);b.writeUInt16LE(4,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(N*4,40)
for(let i=0;i<N;i++)for(let c=0;c<2;c++)b.writeInt16LE(Math.round(out[c][i]/pk*.89*32767),44+i*4+c*2)
fs.writeFileSync(process.argv[2],b);console.log('peak',pk.toFixed(2),'seconds',L)
