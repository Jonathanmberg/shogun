// The wandering music: an original, seeded, hour-long night piece. Koto (a plucked string model), shakuhachi, two low strings, wind, a far drum.
// node tools/compose.mjs part <out.f32> <i> <parts> <seconds>     one stretch of it (stretches can run side by side)
// node tools/compose.mjs join <out.wav> <parts> <in0.f32> ...      put together; the last echo runs into the beginning, so the loop has no seam
import fs from 'node:fs'
const SR=44100,TAIL=9*SR,[,,mode,...A]=process.argv
if(mode==='join'){
 const [out,n,...f]=A,L=f.map(x=>{const b=fs.readFileSync(x);return new Float32Array(b.buffer,b.byteOffset,b.length/4)}),len=L[0].length/2-TAIL,N=len*+n,y=new Float32Array(N*2)
 L.forEach((p,i)=>{for(let k=0;k<p.length;k++)y[(i*len*2+k)%y.length]+=p[k]})
 let pk=0,sq=0;for(const v of y){pk=Math.max(pk,Math.abs(v));sq+=v*v}console.log('seconds',N/SR,'peak',pk.toFixed(3),'mean dB',(20*Math.log10(Math.sqrt(sq/y.length)/pk*.85)).toFixed(1))
 const o=Buffer.alloc(44+y.length*2);o.write('RIFF',0);o.writeUInt32LE(36+y.length*2,4);o.write('WAVEfmt ',8);o.writeUInt32LE(16,16);o.writeUInt16LE(1,20);o.writeUInt16LE(2,22);o.writeUInt32LE(SR,24);o.writeUInt32LE(SR*4,28);o.writeUInt16LE(4,32);o.writeUInt16LE(16,34);o.write('data',36);o.writeUInt32LE(y.length*2,40)
 for(let i=0;i<y.length;i++)o.writeInt16LE(Math.round(y[i]/pk*.85*32767),44+i*2);fs.writeFileSync(out,o);process.exit()
}
const [out,part,parts,total]=[A[0],+A[1],+A[2],+A[3]];let seed=1600+part*7919
const R=()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},U=(a,b)=>a+(b-a)*R(),I=n=>Math.floor(R()*n),P=l=>l[I(l.length)],noise=()=>R()*2-1
const SCALE=[0,1,5,7,8],hz=d=>146.83*2**(Math.floor(d/5)+SCALE[((d%5)+5)%5]/12),PI2=Math.PI*2   // miyako-bushi: D Eb G A Bb
const biquad=(type,f,q=.707)=>{const w=PI2*Math.min(f,19000)/SR,c=Math.cos(w),a=Math.sin(w)/2/q,k=1+a,b=type==='low'?[(1-c)/2,1-c,(1-c)/2]:type==='band'?[a,0,-a]:[(1+c)/2,-1-c,(1+c)/2];let x1=0,x2=0,y1=0,y2=0;return x=>{const y=(b[0]*x+b[1]*x1+b[2]*x2+2*c*y1-(1-a)*y2)/k;x2=x1;x1=x;y2=y1;y1=y;return y}}
function koto(f,sec,vel,bend=0){
 const n=Math.floor(sec*SR),per=SR/f-.5,N=Math.floor(per),fr=per-N,buf=new Float64Array(N+2),b=Array.from({length:N},noise),lo=biquad('low',2600+3800*vel);let s=b.map(lo);const k=Math.max(2,Math.floor(N*.13));s=s.map((v,i)=>v-s[(i-k+N)%N])
 const y=new Float64Array(n+4),g=f<200?.9975:f<400?.996:.993;let m=0
 for(let i=0;i<n;i++){let v=i<N?s[i]:0;if(i>N+1){const a=y[i-N],c=y[i-N-1],d=y[i-N-2];v+=g*(.5*(a*(1-fr)+c*fr)+.5*(c*(1-fr)+d*fr))}y[i]=v;m=Math.max(m,Math.abs(v))}
 const o=new Float64Array(n);let at=0;for(let i=0;i<n;i++){const t=i/SR,j=Math.floor(at);if(j>=n-1)break;o[i]=(y[j]+(y[j+1]-y[j])*(at-j))/m*vel*Math.min(1,(n-i)/3000);at+=bend?2**(bend*Math.exp(-(((t-.55)/.28)**2))/12):1}return o}
function flute(f,sec,vel,scoop){
 const n=Math.floor(sec*SR),o=new Float64Array(n),a1=biquad('band',f*1.9,.6),a2=biquad('band',f*3.6,.8),q=U(0,6);let ph=0
 for(let i=0;i<n;i++){const t=i/SR,u=t/sec,env=Math.min(1,t/.5)**1.4*Math.max(0,Math.min(1,(sec-t)/1.1))**1.2*(.75+.25*Math.sin(Math.PI*u)),w=Math.sin(PI2*(4.3+.5*u)*t),pit=scoop*Math.exp(-t/.16)+Math.min(1,Math.max(0,(t-1.1)/1.6))*.17*w+.05*Math.sin(1.3*t+q)
  ph+=PI2*f*2**(pit/12)/SR;const z=noise(),air=(a1(z)*1.3+a2(z)*.8)*(.2+.85*Math.exp(-t/.13));o[i]=((Math.sin(ph)+.34*env*Math.sin(2*ph+.4)+.13*env*env*Math.sin(3*ph+1)+.05*env*env*Math.sin(4*ph))*(1+.13*Math.min(1,Math.max(0,(t-1)/2))*w)+air)*env*vel}return o}
function drum(vel){const n=Math.floor(2.6*SR),o=new Float64Array(n),l=biquad('low',420);let ph=0;for(let i=0;i<n;i++){const t=i/SR;ph+=PI2*(46+34*Math.exp(-t/.05))/SR;o[i]=(Math.sin(ph)*Math.exp(-t/.62)+.9*l(noise())*Math.exp(-t/.03))*vel}return o}
const length=total/parts,n=Math.floor(length*SR),M=n+TAIL,dry=[new Float64Array(M),new Float64Array(M)],wet=[new Float64Array(M),new Float64Array(M)]
const put=(y,t,pan,d,w)=>{const s=Math.floor(t*SR),g=[Math.cos((pan+1)*Math.PI/4),Math.sin((pan+1)*Math.PI/4)];for(let c=0;c<2;c++)for(let i=0;i<y.length&&s+i<M;i++){dry[c][s+i]+=y[i]*g[c]*d;wet[c][s+i]+=y[i]*g[c]*w}}
// Short figures in steps of the scale. Every section picks three, turns them round, and leaves long holes between them.
const MOT=[[5,6,5],[9,8,7,5],[5,3,2,0],[7,8,7,5,3],[10,9,7],[2,3,5,6],[5,5,6,3],[12,10,9,8,7],[0,5,6],[8,7,5,3,2]]
let t=3,sec=0
while(t<length-16){
 const mood=part+sec?P(['bare','koto','flute','low','koto','both']):'bare',end=Math.min(length-16,t+U(75,135)),own=[P(MOT),P(MOT),P(MOT)],low=mood==='low'?-5:0;sec++
 while(t<end){const r=R()
  if((mood==='flute'&&r<.62)||(mood==='both'&&r<.34)){for(const d of P(own).slice(0,1+I(3))){const L=U(2.6,5.4);put(flute(hz(d%8+2),L,.17,P([-1.2,-.8,.5])),t,.22,.45,.6);t+=L*U(.8,.95)}t+=U(3,7)}
  else if(r<.72){let m=[...P(own)];if(R()<.3)m.reverse();const gap=U(.5,.95);m.forEach((d,k)=>{const v=U(.4,.75)*(1-.06*k);put(koto(hz(d+low),7,v,P([0,0,0,.9])),t+U(-.015,.015),-.3+.03*d,.46,.3);if(!k&&R()<.45)put(koto(hz(d+low-5),8,v*.7),t+.03,-.4,.42,.32);t+=gap*P([1,1,1.5,.5,2])});t+=mood==='bare'?U(6,12):U(3.5,9)}
  else if(r<.86){const d=P([5,7,3,8]);let g=U(.62,.85),k=0,q=t;while(g>.075&&k<22){put(koto(hz(d+low),3.5,(.24+.4*Math.sin(Math.PI*Math.min(1,k/20)))*.8),q,-.2,.4,.34);q+=g;g*=.85;k++}t=q+U(4,8)}   // one string, faster and faster, then let go
  else{const a=8+I(5);for(let k=0;k<8;k++)put(koto(hz(a-k+low),5,.34-.02*k),t+k*.085*(1+.05*k),-.45+.1*k,.36,.36);t+=U(5,9)}}   // the hand drawn across the strings
 if(R()<.6)for(let k=0,m=1+I(3);k<m;k++)put(drum(U(.28,.5)),t+k*U(1.6,2.4),.1,.35,.5)
 t+=U(4,10)
}
// A big dark hall: eight crossed delays (Hadamard), each losing its top as it goes round.
const D=[1557,1933,2281,2617,3089,3571,4127,4793].map(d=>new Float64Array(d)),ptr=D.map(()=>0),lp=D.map(()=>0),pre=[new Float64Array(1400),new Float64Array(1400)],o=new Float32Array(M*2),w1=[biquad('band',400,.4),biquad('band',430,.4)]
const fb=D.map(d=>10**(-3*d.length/SR/4.6))
for(let i=0;i<M;i++){
 const v=D.map((d,k)=>{lp[k]+=.34*(d[ptr[k]]-lp[k]);return lp[k]*fb[k]});let h=v;for(let s=1;s<8;s*=2){const q=h.slice();for(let k=0;k<8;k++)q[k]=(k&s)?h[k^s]-h[k]:h[k]+h[k^s];h=q}
 const j=i%1400,x=[pre[0][j],pre[1][j]];pre[0][j]=wet[0][i];pre[1][j]=wet[1][i];for(let k=0;k<8;k++){D[k][ptr[k]]=h[k]*.353553+x[k&1]*.42;ptr[k]=(ptr[k]+1)%D[k].length}
 const T=(i/SR+part*length)%total,edge=i<n?1:1-(i-n)/TAIL,inn=Math.min(1,i/TAIL),fade=Math.min(edge,inn),sw=.5+.5*Math.sin(PI2*T/48)*Math.sin(PI2*T/72)
 for(let c=0;c<2;c++){const e=c*.6,g=(.5*Math.sin(PI2*73.42*T+e*73)+.4*Math.sin(PI2*73.61*T+e*70)+.16*Math.sin(PI2*110.1*T+e)+.07*Math.sin(PI2*146.6*T)+.3*Math.sin(PI2*36.7*T))*.05*(.35+.65*sw)+w1[c](noise())*.03*(.3+.9*(1-sw));const y=dry[c][i]+(v[c]+v[c+2]-v[c+4]+v[c+6])*.55+g*fade;o[i*2+c]=Math.tanh(y*1.1)/1.1}
}
fs.writeFileSync(out,Buffer.from(o.buffer))
