// Small water can be walked through (Jonathan, 2026-12-22: "should be able to walk over small water"). A pond or a river no wider than
// WIDE never gets deeper than your knees; the lakes and the sea stay deep. Works on the baked heights (cm), before anything reads them.
export const WIDE=24,KNEE=-42
export function shallows(H,w,h,step,wide=WIDE){
 const n=w*h,deep=k=>H[k]<=-45,far=(from)=>{ // distance in cells to the nearest cell where from() is true
  const D=new Float32Array(n),a=1,b=1.414;for(let k=0;k<n;k++)D[k]=from(k)?0:1e4
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){const k=j*w+i;let d=D[k];if(!d)continue;if(i)d=Math.min(d,D[k-1]+a);if(j){d=Math.min(d,D[k-w]+a);if(i)d=Math.min(d,D[k-w-1]+b);if(i<w-1)d=Math.min(d,D[k-w+1]+b)}D[k]=d}
  for(let j=h;j--;)for(let i=w;i--;){const k=j*w+i;let d=D[k];if(!d)continue;if(i<w-1)d=Math.min(d,D[k+1]+a);if(j<h-1){d=Math.min(d,D[k+w]+a);if(i<w-1)d=Math.min(d,D[k+w+1]+b);if(i)d=Math.min(d,D[k+w-1]+b)}D[k]=d}
  return D}
 // Wide water is what a disc of that size fits into; everything else that is deep is narrow.
 const r=wide/2/step,shore=far(k=>!deep(k)),open=far(k=>shore[k]>r);let changed=0
 for(let k=0;k<n;k++)if(deep(k)&&open[k]>r+.7){H[k]=KNEE;changed++}
 return changed
}
