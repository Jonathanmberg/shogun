import fs from 'fs'
const F='/Users/jonathanberg/projects/ascii-game/feel/'
export const info=JSON.parse(fs.readFileSync(F+'map.json','utf8'))
const buf=fs.readFileSync(F+'map.bin');const {w,h,step,types}=info,n=w*h
const ab=buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.byteLength)
const H=new Int16Array(ab,0,n),T=new Uint8Array(ab,2*n,n),R=new Uint8Array(ab,3*n,n),K=new Uint8Array(ab,4*n,n),X=ab.byteLength>=6*n?new Uint8Array(ab,5*n,n):null
const clamp=(v,m)=>v<0?0:v>m?m:v,cell=(x,z)=>clamp(Math.round(z/step),h-1)*w+clamp(Math.round(x/step),w-1)
const blend=(A,x,z)=>{x=clamp(x/step,w-1.001);z=clamp(z/step,h-1.001);const i=x|0,j=z|0,u=x-i,v=z-j,k=j*w+i;return (A[k]*(1-u)+A[k+1]*u)*(1-v)+(A[k+w]*(1-u)+A[k+w+1]*u)*v}
export const map={height:(x,z)=>blend(H,x,z)/100,road:(x,z)=>blend(R,x,z)/255,kind:(x,z)=>K[cell(x,z)],stop:(x,z)=>X?X[cell(x,z)]:0,type:(x,z)=>types[T[cell(x,z)]],
 slope(x,z){const a=1.2;return Math.hypot(this.height(x+a,z)-this.height(x-a,z),this.height(x,z+a)-this.height(x,z-a))/(2*a)}}
