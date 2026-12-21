// The baked ground. One unit is one meter, x east and z south, exactly as in the atlas.
export const KIND={dirt:0,paved:1,planks:2,trail:3,earth:4} // earth: trodden village ground, no slabs
export async function loadMap(){
 const [info,buffer]=await Promise.all([fetch('./map.json').then(r=>r.json()),fetch('./map.bin').then(r=>r.arrayBuffer())])
 const {w,h,step,types}=info,n=w*h,H=new Int16Array(buffer,0,n),T=new Uint8Array(buffer,2*n,n),R=new Uint8Array(buffer,3*n,n),K=new Uint8Array(buffer,4*n,n)
 const clamp=(v,m)=>v<0?0:v>m?m:v
 const cell=(x,z)=>clamp(Math.round(z/step),h-1)*w+clamp(Math.round(x/step),w-1)
 const blend=(A,x,z)=>{
  x=clamp(x/step,w-1.001);z=clamp(z/step,h-1.001);const i=x|0,j=z|0,u=x-i,v=z-j,k=j*w+i
  return (A[k]*(1-u)+A[k+1]*u)*(1-v)+(A[k+w]*(1-u)+A[k+w+1]*u)*v
 }
 const map={
  ...info,width:w*step,depth:h*step,
  height:(x,z)=>blend(H,x,z)/100,
  road:(x,z)=>blend(R,x,z)/255,
  kind:(x,z)=>K[cell(x,z)],
  type:(x,z)=>types[T[cell(x,z)]],
  slope(x,z){const a=1.2;return Math.hypot(map.height(x+a,z)-map.height(x-a,z),map.height(x,z+a)-map.height(x,z-a))/(2*a)},
  site:name=>info.sites.find(s=>s.name===name),
  // Nearest named place, if the point is inside its area.
  where:(x,z)=>info.sites.filter(s=>Math.hypot(s.x-x,s.y-z)<s.r*1.5+6).sort((a,b)=>Math.hypot(a.x-x,a.y-z)-Math.hypot(b.x-x,b.y-z))[0],
  // A drawn map for the menu: ink lines, terrain marks and hill shading.
  picture(){
   const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d'),im=g.createImageData(w,h),tint=[[9,17,21],[14,30,36],[38,48,42],[26,44,35],[70,62,38],[78,50,62],[120,128,132],[66,36,33],[36,60,38]]
   for(let k=0;k<n;k++){const z=H[k]/100,t=T[k],a=z<0?tint[0]:tint[t],s=z<0?1:Math.max(.45,Math.min(1.7,1+((H[k+1]-H[k])+((H[k+w]??H[k])-H[k]))/220)),r=R[k]/255,dots=((k%w)%4===0&&(k/w|0)%4===0)?1.35:1;for(let e=0;e<3;e++)im.data[k*4+e]=(a[e]*s*dots)*(1-r)+r*[176,164,134][e];im.data[k*4+3]=255}
   g.putImageData(im,0,0);return c
  },
  // Can someone stand here? Roads and trails cross anything. Steep rock and deep water stop you.
  open:(x,z)=>x>4&&z>4&&x<w*step-4&&z<h*step-4&&(map.road(x,z)>.35||(map.height(x,z)>-.45&&map.slope(x,z)<.66))
 }
 return map
}
