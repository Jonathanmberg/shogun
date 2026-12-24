// The land pressed together (Jonathan, 2026-12-24: "the map is a little too big. much deadspace where you just walk forever …
// keep map looking like it is. but shrink it a bit"). The drawing in ../world.js stays as it was. fold(x,z) takes a point of
// that drawing to where it lies now: towns, forts, arenas, islands, bridges and every hand-made place move as they are, whole;
// only the empty ground between them gets about a quarter shorter. unfold() goes back.
// fold.json: the places [name,x,z,radius,moved x,moved z], found once by pushing them together until they nearly touch.
import fs from 'node:fs'
const F=JSON.parse(fs.readFileSync(new URL('./fold.json',import.meta.url)))
export const {K,W0,H0,W,H,off,zones}=F
const S=2,w=Math.ceil(W0/S),h=Math.ceil(H0/S),n=w*h
// How far every point moves: fixed inside the places, and as even as possible between them (each point the mean of its neighbours).
const DX=new Float64Array(n),DZ=new Float64Array(n),fixed=new Uint8Array(n)
for(const [,x,z,r,tx,tz] of zones){const R=r+3;for(let j=Math.max(0,Math.ceil((z-R)/S));j<=Math.min(h-1,(z+R)/S);j++)for(let i=Math.max(0,Math.ceil((x-R)/S));i<=Math.min(w-1,(x+R)/S);i++)if(Math.hypot(i*S-x,j*S-z)<=R){const k=j*w+i;fixed[k]=1;DX[k]=tx-((K-1)*i*S+off[0]);DZ[k]=tz-((K-1)*j*S+off[1])}}
{const om=1.965;for(let it=0;it<1400;it++){let most=0;for(let j=0;j<h;j++)for(let i=0;i<w;i++){const k=j*w+i;if(fixed[k])continue
  const l=i?k-1:k+1,r=i<w-1?k+1:k-1,u=j?k-w:k+w,d=j<h-1?k+w:k-w,a=om*((DX[l]+DX[r]+DX[u]+DX[d])/4-DX[k]),b=om*((DZ[l]+DZ[r]+DZ[u]+DZ[d])/4-DZ[k]);DX[k]+=a;DZ[k]+=b;const m=Math.abs(a)+Math.abs(b);if(m>most)most=m}
 if(most<2e-5)break}}
const at=(A,x,z)=>{x=Math.max(0,Math.min(w-1.001,x/S));z=Math.max(0,Math.min(h-1.001,z/S));const i=x|0,j=z|0,u=x-i,v=z-j,k=j*w+i;return (A[k]*(1-u)+A[k+1]*u)*(1-v)+(A[k+w]*(1-u)+A[k+w+1]*u)*v}
export const fold=(x,z)=>[K*x+off[0]+at(DX,x,z),K*z+off[1]+at(DZ,x,z)]
export function unfold(X,Z){
 let x=(X-off[0])/K,z=(Z-off[1])/K
 for(let i=0;i<90;i++){const [a,b]=fold(x,z),ex=X-a,ez=Z-b;x+=ex;z+=ez;if(Math.abs(ex)+Math.abs(ez)<1e-5)break}
 return [x,z]}
// A place that holds this point of the drawing, or null.
export const zoneAt=(x,z)=>zones.find(q=>Math.hypot(q[1]-x,q[2]-z)<=q[3])||null
export const inZone=(x,z)=>{let best=1e9;for(const q of zones){const d=Math.hypot(q[1]-x,q[2]-z)-q[3];if(d<best)best=d}return best} // metres to the nearest one, negative inside
