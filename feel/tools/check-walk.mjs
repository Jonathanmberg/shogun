// Can the player walk everywhere they should, and back out again?
// Run: node tools/check-walk.mjs [--picture out.ppm] [--json out.json] [--verbose]
// Uses the game's own map.js and the movement rule of world.js can() on a 1 m grid (see tools/walk.mjs).
// Prints a pass/fail summary. Exit code 1 when something fails.
import fs from 'node:fs'
import path from 'node:path'
import {pathToFileURL} from 'node:url'
import {load,analyze,moorings,root} from './walk.mjs'
import {checkAll} from './village-walk.mjs'
const {settle}=await import(pathToFileURL(path.join(root,'territories.js')))
const map=settle(await load())
// A road crosses a creek only on a bridge (its deck is built in game, not in the map): the no-entry channel there is not a
// block. Anywhere else a road over a creek fails.
const overCreek=(x,z)=>map.creeks.some(c=>(c.bridges||[]).some(([a,b])=>Math.hypot(a-x,b-z)<c.half+3))
const args=process.argv.slice(2),arg=n=>args.includes(n)?args[args.indexOf(n)+1]:null,verbose=args.includes('--verbose')
const aoba=map.site('Aoba Village'),start=[aoba.x-9,aoba.y+7]
const t0=Date.now(),A=analyze(map,start),{W,D,N,open,wet,R,E,comp,touchesWater,traps,tc,nearestOpen}=A
const fails=[],warns=[],islands=[]
const reach=k=>R[k]&&E[k]?'main':R[k]?'trap':touchesWater[comp[k]]?'island':'unreached'
// 1. Every place stands on open ground you can walk to and back from, or on an island shore you sail to.
// The Lone Pine (campfire.js) and the Aoba start (game.js) live in code, not in map.json.
const places=[...map.sites.map(s=>[s.name,s.x,s.y,s.r]),['The Lone Pine',855,599,5.5],['Aoba start',...start,3]]
let placesOk=0
for(const [name,x,y,r] of places){
 const near=Math.max(3,Math.round(Math.min(r||6,8)*.5)),k=nearestOpen(x,y,near)
 if(k==null){fails.push(`place "${name}" (${x},${y}): no open ground within ${near} m of its centre`);continue}
 const how=reach(k)
 if(how==='main')placesOk++
 else if(how==='island'){placesOk++;islands.push(name)}
 else fails.push(`place "${name}" (${x},${y}): ${how==='trap'?'you can walk in but not out':'cannot be walked to and is not by the water'}`)
}
// 2. Every road and mountain trail is open along its whole length (bridges count) and on ground you can walk back from.
let roadsOk=0
for(const r of map.roads){
 const bad=[],pts=r.points
 for(let i=1;i<pts.length;i++){const [ax,az]=pts[i-1],[bx,bz]=pts[i],n=Math.ceil(Math.hypot(bx-ax,bz-az)/.5);for(let q=0;q<=n;q++){const x=ax+(bx-ax)*q/n,z=az+(bz-az)*q/n;if((!map.open(x,z)||map.stop(x,z))&&!overCreek(x,z))bad.push([x,z])}}
 const how=new Set(pts.map(([x,z])=>{const k=nearestOpen(x,z,2);return k==null?'none':reach(k)}))
 if(bad.length)fails.push(`road "${r.name||'road'}": ${bad.length} blocked spots, first at (${bad[0].map(v=>v.toFixed(0))})`)
 else if(how.has('trap')||how.has('none'))fails.push(`road "${r.name||'road'}" is not all on ground you can walk back from (${[...how]})`)
 else roadsOk++
}
// 3. Traps. Inland ones fail. By the water they only warn: a canoe gets you out, if one is there.
const big=traps.filter(t=>t.n>=4).sort((a,b)=>b.n-a.n),inland=big.filter(t=>!t.water),shore=big.filter(t=>t.water)
// A canoe lies on the shore of a trap (way.js puts one on every piece of land by big water): you can row away.
const moor=moorings(map);for(const t of shore)t.canoe=moor.some(m=>{for(let dz=-3;dz<=3;dz++)for(let dx=-3;dx<=3;dx++){const k=A.cell(m.x+dx,m.z+dz);if(tc[k]===t.id)return true}return false})
for(const t of inland)fails.push(`trap ${t.n} m² at (${t.x},${t.z}), x ${t.box[0]}-${t.box[2]} z ${t.box[1]}-${t.box[3]}: you can slide in and not climb out`)
for(const t of shore)(t.canoe||t.n<20?warns:fails).push(`shore trap ${t.n} m² at (${t.x},${t.z}), x ${t.box[0]}-${t.box[2]} z ${t.box[1]}-${t.box[3]}: ${t.canoe?'a canoe lies there to row away':'only a canoe gets you out, and none lies there'}`)
// 4. Ground faults that show: spikes and pits, land running off the edge of the world.
const H=(i,j)=>map.height(i,j),spikes=[],edge=[]
for(let j=2;j<D-2;j++)for(let i=2;i<W-2;i++){const h=H(i,j),a=(H(i+1,j)+H(i-1,j)+H(i,j+1)+H(i,j-1))/4;if(Math.abs(h-a)>1.2)spikes.push([i,j,+(h-a).toFixed(2)])}
for(let i=0;i<W;i+=4)for(const j of [1,D-2])if(H(i,j)>-.6)edge.push([i,j])
for(let j=0;j<D;j+=4)for(const i of [1,W-2])if(H(i,j)>-.6)edge.push([i,j])
if(spikes.length)warns.push(`${spikes.length} spike/pit cells (more than 1.2 m off their neighbours), e.g. ${spikes.slice(0,4).map(s=>`(${s[0]},${s[1]}) ${s[2]}`).join(' ')}`)
if(edge.length)fails.push(`${edge.length} spots where land or shallows reach the edge of the world, e.g. ${edge.slice(0,4).map(s=>`(${s})`).join(' ')}`)
// Summary
let reached=0,back=0,unreached=0;for(let k=0;k<N;k++){if(R[k])reached++;if(R[k]&&E[k])back++;if(open[k]&&!R[k]&&!touchesWater[comp[k]])unreached++}
console.log(`check-walk  ${map.width}x${map.depth} m world, ${reached} m² reached on foot from Aoba, ${back} m² of it walkable back (${Date.now()-t0} ms)`)
console.log(`  places on reachable ground   ${placesOk}/${places.length}   (by boat: ${islands.join(', ')})`)
console.log(`  roads and trails open        ${roadsOk}/${map.roads.length}`)
console.log(`  inland traps (>=4 m²)        ${inland.length}`)
console.log(`  shore traps (>=4 m²)         ${shore.length}, ${shore.filter(t=>t.canoe).length} with a canoe; ones under 20 m² only warn`)
console.log(`  tiny 1-3 m² nooks            ${traps.length-big.length}`)
let stopped=0;for(let k=0;k<N;k++)if(A.stop[k])stopped++
console.log(`  no-entry ground (bake-marked) ${stopped} m² (drops that lead nowhere: you stop at their edge)`)
console.log(`  summit ground never reached  ${unreached} m² (fine: nobody gets up there)`)
// 5. The laid-out villages, on the reshaped ground with the colliders and decks the game registers (tools/village-walk.mjs):
// doors, anchors and stairs reachable there and back, street widths, no dead pockets, no wall you can climb.
const tv=Date.now(),vill=args.includes('--no-villages')?[]:checkAll(map)
let vOk=0;for(const v of vill){if(v.errors.length)for(const e of v.errors)fails.push(`village ${v.key}: ${e}`);else vOk++;for(const w of v.warns)warns.push(`village ${v.key}: ${w}`)}
if(vill.length)console.log(`  laid-out villages walkable   ${vOk}/${vill.length}   (${vill.map(v=>v.key+(v.errors.length?'✗':'')).join(' ')}; ${Date.now()-tv} ms)`)
for(const f of fails)console.log('  FAIL '+f)
for(const f of verbose?warns:warns.slice(0,12))console.log('  warn '+f)
if(!verbose&&warns.length>12)console.log(`  ... ${warns.length-12} more warnings (--verbose)`)
console.log(fails.length?`FAIL  ${fails.length} problem${fails.length>1?'s':''}`:'PASS')
if(arg('--picture')){
 // White: walk there and back. Khaki: steep, but you can slide back down to the road. Red: traps. Cyan: islands. Purple: summits nobody reaches.
 const px=Buffer.alloc(N*3);for(let k=0;k<N;k++){const c=tc[k]>=0?[255,40,40]:R[k]&&E[k]?(open[k]?[200,200,200]:[140,140,110]):open[k]&&touchesWater[comp[k]]?[80,200,220]:wet[k]?[30,50,90]:open[k]?[90,60,90]:[20,20,20];px.set(c,k*3)}
 fs.writeFileSync(arg('--picture'),Buffer.concat([Buffer.from(`P6 ${W} ${D} 255\n`),px]))
}
if(arg('--json'))fs.writeFileSync(arg('--json'),JSON.stringify({traps:big.map(({cells,...t})=>t),fails,warns,spikes:spikes.slice(0,2000)}))
process.exitCode=fails.length?1:0
