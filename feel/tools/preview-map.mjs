// Writes a shaded overhead picture of the baked map, for checking. Usage: node tools/preview-map.mjs out.png
import fs from 'node:fs';import {createRequire} from 'node:module'
const {createCanvas}=createRequire(import.meta.url)('../../node_modules/@napi-rs/canvas')
const {w,h,sites}=JSON.parse(fs.readFileSync(new URL('../map.json',import.meta.url))),b=fs.readFileSync(new URL('../map.bin',import.meta.url)),n=w*h,H=new Int16Array(b.buffer,b.byteOffset,n)
const col=[[16,30,44],[24,60,78],[70,84,56],[38,60,42],[128,108,52],[120,66,90],[170,178,184],[88,44,40],[52,88,48]],cv=createCanvas(w,h),c=cv.getContext('2d'),im=c.createImageData(w,h)
for(let k=0;k<n;k++){const t=b[2*n+k],r=b[3*n+k]/255,z=H[k]/100,s=Math.max(.3,Math.min(1.8,1+((H[k+1]-H[k])+(H[k+w]||0)-H[k])/180)),q=z<0?[20,48,66]:col[t];for(let e=0;e<3;e++)im.data[k*4+e]=(q[e]*(1-r)+[190,170,130][e]*r)*(z<0?1:s);im.data[k*4+3]=255}
c.putImageData(im,0,0);c.fillStyle='#fff';c.font='9px Arial';for(const s of sites){c.fillRect(s.x/2-1,s.y/2-1,3,3);c.fillText(s.name+' '+s.h.toFixed(0),s.x/2+4,s.y/2+3)}
fs.writeFileSync(process.argv[2],cv.toBuffer('image/png'))
