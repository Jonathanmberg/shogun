import fs from 'node:fs'
import {resolve,check,svg} from './lib.mjs'
const which=process.argv.slice(2)
const files=fs.readdirSync('./v').filter(f=>f.endsWith('.mjs')).sort()
const all=[]
for(const f of files){const mod=await import('./v/'+f+'?'+Date.now());const V=mod.default;if(which.length&&!which.some(w=>f.includes(w)))continue
 resolve(V);let res;try{res=check(V)}catch(e){console.log(V.name,'CHECK FAILED',e.message);res=null}
 fs.writeFileSync('out/'+f.replace('.mjs','.svg'),svg(V,res))
 console.log(`== ${V.name}: ${V.houses.length} houses, ${(V.props||[]).length} props, errors ${res?.errors.length}, warns ${res?.warns.length}`)
 for(const e of res?.errors||[])console.log('  E',e);for(const w of res?.warns||[])console.log('  w',w)
 all.push({file:f,V,res})}
const jf='out/jobs-'+(which.join('_')||'all')+'.json';fs.writeFileSync(jf,JSON.stringify(all.map(a=>({svg:process.cwd()+'/out/'+a.file.replace('.mjs','.svg'),png:process.cwd()+'/out/'+a.file.replace('.mjs','.png')}))))
