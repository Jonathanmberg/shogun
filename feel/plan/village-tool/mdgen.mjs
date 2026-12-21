import fs from 'node:fs'
import {resolve,check} from './lib.mjs'
const files=fs.readdirSync('./v').filter(f=>f.endsWith('.mjs')).sort();let o=''
const order=['aoba','yuzen','kurohama','sazanami','kiyomi','karasawa','nonaka','sakaida','sugimori','kiso','hanada','shiori','isohama','shirane','okuyuki']
const Vs={};for(const f of files){const V=(await import('./v/'+f)).default;resolve(V);V.res=check(V);Vs[V.key]=V}
for(const k of order){const V=Vs[k],r=V.res,a=V.anchors
 o+=`\n### ${V.name}  (\`plan/${k}.png\`)\n\n**Character.** ${V.char}\n\n`
 o+=`**Streets.** ${V.notes?.street||''}\n\n**Landmark.** ${V.notes?.landmark||''}\n\n`
 if(V.notes?.elevation)o+=`**Elevation.** ${V.notes.elevation}\n\n`
 o+='| street | kind | width | length | min clear |\n|---|---|---|---|---|\n'+r.streets.map(s=>`| ${s.id} | ${s.kind} | ${s.w} | ${s.len} | ${s.minClear} |`).join('\n')+'\n\n'
 if((V.terraces||[]).length){o+='| terrace | height | polygon |\n|---|---|---|\n'+V.terraces.map(t=>`| ${t.id} | ${t.h} | ${JSON.stringify(t.poly)} |`).join('\n')+'\n\n'}
 if((V.stairs||[]).length){o+='| stair | foot | dir° | width | steps | run | from → to |\n|---|---|---|---|---|---|---|\n'+V.stairs.map(s=>`| ${s.id} | ${s.at} | ${s.dir} | ${s.w} | ${s.steps??Math.ceil(Math.abs(s.h1-s.h0)/.18)} | ${s.run} | ${s.h0} → ${s.h1} |`).join('\n')+'\n\n'}
 if((V.ramps||[]).length)o+='Ramps: '+V.ramps.map(r=>`${r.id||'ramp'} ${JSON.stringify(r.from)}→${JSON.stringify(r.to)}`).join('; ')+'\n\n'
 if((V.bridges||[]).length)o+='Bridges/decks: '+V.bridges.map(b=>`${b.id||'bridge'} h ${b.h}${b.arched?' (arched)':''}`).join('; ')+'\n\n'
 o+='| id | type | x | z | face | w×d | floors | roof | street | floorY | notes |\n|---|---|---|---|---|---|---|---|---|---|---|\n'
 o+=V.houses.map(h=>`| ${h.id} | ${h.type} | ${h.x} | ${h.z} | ${h.face} | ${h.w}×${h.d} | ${h.floors} | ${h.roof} | ${h.street||'—'} | ${h.floorY} | ${[h.burn?'**burns**':'',h.smoke?'smoke':'',h.id===V.restHouse?'rest (Sleep here at the door)':'',h.role||''].filter(Boolean).join('; ')} |`).join('\n')+'\n\n'
 // dressing per street
 const by={};for(const q of V.props||[]){if(q.auto)continue;const s=q.street||'open ground';(by[s]||=[]).push(q.kind)}
 o+='**Dressing (per street/alley).** '+Object.entries(by).map(([s,l])=>{const c={};for(const x of l)c[x]=(c[x]||0)+1;return `*${s}*: `+Object.entries(c).map(([k,n])=>n>1?`${k}×${n}`:k).join(', ')}).join(' · ')+'\n\n'
 if((V.fields||[]).length)o+='Edges: '+V.fields.map(f=>f.kind).join(', ')+(V.water?.length?'; water: '+V.water.map(w=>w.id||'stream').join(', '):'')+'\n\n'
 o+=`**Anchors.** entries ${JSON.stringify(a.entries)}; well ${JSON.stringify(a.well)}; fire ${JSON.stringify(a.fire)}; poster ${JSON.stringify(a.poster)}; bell ${JSON.stringify(a.bell?.at)} rung from ${JSON.stringify(a.bell?.door)}; runner ${JSON.stringify(a.runner)}${a.arrive?'; ferry arrive '+JSON.stringify(a.arrive):''}; burn order ${JSON.stringify(V.burnOrder)}; rest house ${V.restHouse}.\n`
 o+=`Held: ${(a.guards||[]).map((g,i)=>`${i?'':'officer (letter drops here) '}${g[0]} [${g[1]},${g[2]}]${g[3]&&g[3].length>1?' patrol':''}`).join(', ')}; kneeling ${JSON.stringify(a.kneel||[])}.`
 if(a.npcs?.length)o+=` Named: ${a.npcs.map(n=>`${n.name} ${n.ref||JSON.stringify(n.at)}`).join('; ')}.`
 o+=`\n\n**Walk check.** ${r.errors.length?'FAIL':'pass'} — ${V.houses.length} houses (${V.houses.filter(h=>h.floors>1).length} two-storey), ${(V.props||[]).length} props; warnings: ${r.warns.length?r.warns.join('; '):'none'}.\n`}
fs.writeFileSync('villages-body.md',o);console.log(o.length)
