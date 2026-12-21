// Prop audit. Builds every place in a hidden window and lists everything that floats, sinks, overlaps or blocks.
// Run from feel/:  env -u ELECTRON_RUN_AS_NODE npx electron tools/check-props.cjs [out.json] [name filter]
// Prints a summary per kind and per place, and writes the full list (with coordinates and the line that placed it) to out.json.
const {app,BrowserWindow}=require('electron'),fs=require('fs'),path=require('path')
const out=process.argv.find(a=>a.endsWith('.json'))||path.join(__dirname,'..','shots','props','audit.json')
const only=process.argv.slice(2).find(a=>!a.endsWith('.json')&&!a.startsWith('-')&&!a.endsWith('.cjs'))
setTimeout(()=>{console.log('timeout');app.exit(1)},900000)
app.whenReady().then(async()=>{try{
 const w=new BrowserWindow({width:1280,height:720,show:false,webPreferences:{backgroundThrottling:false,partition:'persist:props-audit-'+Date.now()}}),J=c=>w.webContents.executeJavaScript(c)
 w.webContents.on('console-message',e=>e.level>=3&&console.log('[page]',String(e.message).slice(0,240)))
 await w.loadFile(path.join(__dirname,'..','index.html'));await J('new Promise(r=>{const t=setInterval(()=>{if(window.feel)clearInterval(t),r()},100)})')
 await J(`document.querySelector('#splash')?.remove();feel.state.flags.prologue='silent';feel.state.flags.stances=true;feel.opening?.(()=>{});0`)
 await new Promise(r=>setTimeout(r,1500))
 // Park the player at sea so nothing streams in while we work.
 const ids=JSON.parse(await J(`(async()=>{const m=await import('./tools/check-props-page.js');window.__audit=m;m.hook();feel.land.clear();feel.player.pos.set(6,0,6);return JSON.stringify(feel.land.defs.map(d=>d.id))})()`))
 const list=ids.filter(id=>!only||id.toLowerCase().includes(only.toLowerCase())),res=[]
 for(const id of list){const r=JSON.parse(await J(`(()=>{feel.player.pos.set(6,0,6);return JSON.stringify(__audit.audit(feel,${JSON.stringify(id)}))})()`));res.push(r);if(r.err)console.log('ERR',id,r.err)}
 const extra=JSON.parse(await J(`JSON.stringify(__audit.canoes(feel))`))
 const all=res.flatMap(r=>r.issues).concat(extra),kinds={}
 for(const i of all)kinds[i.kind]=(kinds[i.kind]||0)+1
 fs.mkdirSync(path.dirname(out),{recursive:true});fs.writeFileSync(out,JSON.stringify({when:new Date().toISOString(),places:res.length,objects:res.reduce((a,r)=>a+r.objects,0),kinds,issues:all,places_:res.map(r=>({id:r.id,x:r.x,z:r.z,r:r.r,objects:r.objects,houses:r.houses,issues:r.issues.length,err:r.err}))},null,1))
 console.log('places',res.length,'objects',res.reduce((a,r)=>a+r.objects,0),'issues',all.length)
 for(const [k,n] of Object.entries(kinds).sort((a,b)=>b[1]-a[1]))console.log(String(n).padStart(5),k)
 console.log('worst places:',res.filter(r=>r.issues.length).sort((a,b)=>b.issues.length-a.issues.length).slice(0,12).map(r=>r.id+' '+r.issues.length).join(', '))
 console.log('written',out)
}catch(e){console.log('ERR',e.stack)}app.exit(0)})
