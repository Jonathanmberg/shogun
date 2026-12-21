import path from 'node:path';import {pathToFileURL} from 'node:url'
const root='/Users/jonathanberg/projects/ascii-game/feel'
const {load}=await import(pathToFileURL(path.join(root,'tools/walk.mjs')))
const {settle}=await import(pathToFileURL(path.join(root,'territories.js')))
const map=settle(await load())
const [n,x0,x1,z0,z1,st]=process.argv.slice(2);const s=map.site(n)
let h='     ';for(let x=+x0;x<=+x1;x+=+st)h+=String(x).padStart(5);console.log(h)
for(let z=+z0;z<=+z1;z+=+st){let l=String(z).padStart(5);for(let x=+x0;x<=+x1;x+=+st){const X=s.x+x,Z=s.y+z,v=map.height(X,Z);l+=(v.toFixed(1)+(v<0?'~':map.road(X,Z)>.3?'=':map.slope(X,Z)>.66?'^':' ')).padStart(5)}console.log(l)}
