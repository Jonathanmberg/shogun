// Writes down every kind of surface there is in the game: book.json, which parade.js plays once behind the title.
//   npx electron tools/book.cjs            looks through every place there is and adds what the book does not have yet (half a minute)
//   npx electron tools/book.cjs --fresh    starts from an empty book (what only shows in a fight or a mission is then missing until it is recorded again)
//   npx electron tools/book.cjs a.json b.json --later c.json ...   adds lists recorded elsewhere: window.BOOK_ of a game that played something with
//                                          recorder() below in it. What is named before --later is for the first hours and stands first in the book
// Run it after a new material, a new boss or a change of ascii.js. A line too many or too few in the book does no harm, it only costs a moment.
const {app,BrowserWindow}=require('electron'),fs=require('fs'),path=require('path'),FEEL=path.join(__dirname,'..'),OUT=path.join(FEEL,'book.json')
app.commandLine.appendSwitch('mute-audio')
// Runs in the game's page. Every twelfth step (and whenever LOOK_ is called) it looks through the land for kinds it has not seen.
async function recorder(){
 const T=await import('three'),f=window.feel,B=window.BOOK_=new Set(),plain={},PLAIN=T.Material.prototype.onBeforeCompile
 const KEEP=['side','transparent','blending','blendSrc','blendDst','blendEquation','depthWrite','depthTest','vertexColors','flatShading','alphaTest','premultipliedAlpha','fog','toneMapped','alphaToCoverage','wireframe','sizeAttenuation','dithering','forceSinglePass','colorWrite']
 const KIND=new Map([[Float32Array,'f'],[Uint8Array,'b'],[Int8Array,'c'],[Uint16Array,'h'],[Int16Array,'s'],[Uint32Array,'i'],[Uint8ClampedArray,'b']])
 const props=m=>{const d=plain[m.type]??=new T[m.type](),o={};for(const k of KEEP)if(m[k]!==undefined&&m[k]!==d[k]&&typeof m[k]!=='object')o[k]=m[k];if(m.map)o.map=m.map.colorSpace==='srgb'?2:1;return o}
 const shape=g=>{const o={};for(const [n,a] of Object.entries(g.attributes)){const q=o[n]=[a.itemSize,KIND.get(a.array.constructor)];if(a.normalized||a.isInstancedBufferAttribute)q.push(a.normalized?1:0);if(a.isInstancedBufferAttribute)q.push(a.meshPerAttribute||1)}return o}
 const ink=g=>{const o={},u=g.uniforms||{};for(const k of ['cell','space','gap','clear','leafy','hill','land','grey','page','line','exact','vertexHead','vertex','fragmentHead','fragment','whole'])if(g[k]!==undefined&&g[k]!==false&&g[k]!=='')o[k]=g[k];if('gone' in u||'cut' in u||'wcut' in u||'veil' in u)o.alive=1;return o}
 const put=(o,m)=>{if(!m||!T[m.type]||m.isMeshNormalMaterial||!m.ink&&m.onBeforeCompile!==PLAIN)return
  const e={t:m.type,p:props(m)};if(m.isShaderMaterial){e.v=m.vertexShader;e.f=m.fragmentShader;if(Object.keys(m.defines||{}).length)e.d=m.defines}else if(m.ink)e.g=ink(m.ink)
  if(!o.isSprite){e.a=shape(o.geometry);if(o.geometry.index)e.i=o.geometry.index.array instanceof Uint32Array?32:16}
  e.o=o.isSkinnedMesh?3:o.isInstancedMesh?(o.instanceColor?2:1):o.isPoints?4:o.isSprite?5:o.isLine?6:0;if(o.castShadow)e.s=1;B.add(JSON.stringify(e))}
 const seen=new WeakMap();window.LOOK_=()=>f.scene.traverse(o=>{if(!(o.isMesh||o.isPoints||o.isLine||o.isSprite)||!o.material)return
  for(const m of [o.material].flat()){const v=(o.castShadow?1:0)+(o.instanceColor?2:0)+Object.keys(o.geometry?.attributes||{}).length*4;let s=seen.get(m);if(!s)seen.set(m,s=new Set());if(s.has(v))continue;s.add(v);const q=m.holed||m;put(o,q);if(q.twin)put(o,q.twin())}})
 let n=0;const step=f.step;f.step=dt=>{step(dt);if(++n%12===0)LOOK_()};LOOK_()
}
// Into every place once, with a few steps in each, so that what moves there is made too.
async function tour(){
 const f=window.feel,L=f.land;let n=0
 for(const d of L.defs){const on=L.live.has(d.id);try{if(!on)L.enter(d)}catch{continue}LOOK_();for(let k=0;k<3;k++)f.step(1/60);LOOK_();if(!on)L.leave(d.id);if(++n%20===0)await new Promise(r=>setTimeout(r))}
 return n+' places, '+BOOK_.size+' kinds'
}
// Numbers that only change a value in the program and not the program itself (ascii.js, nums) are all written the same.
const same=s=>{const e=JSON.parse(s),g=e.g;if(g){g.cell=[.02,.034];if(g.gap!==undefined){g.gap=g.gap>=1?1:g.gap>=.5?.5:.2;if(g.gap===.2)delete g.gap}if(g.page)g.page=1;if(g.grey)g.grey=1;delete g.line;delete g.exact;if(g.space==='uv')delete g.space}return JSON.stringify(e)}
const LONG=['v','f'],LONGER=['vertex','fragment','vertexHead','fragmentHead'],each=(e,f)=>{for(const w of LONG)if(e[w]!==undefined)e[w]=f(e[w]);if(e.g)for(const w of LONGER)if(e.g[w]!==undefined)e.g[w]=f(e.g[w]);return e}
const read=()=>{const b=JSON.parse(fs.readFileSync(OUT,'utf8'));return [b.first||0,b.kinds.map(e=>JSON.stringify(each(e,s=>typeof s==='number'?b.words[s]:s)))]}
const write=(set,first)=>{const words=[],at=new Map(),kinds=[...set].map(s=>each(JSON.parse(s),t=>{if(typeof t!=='string'||t.length<40)return t;if(!at.has(t)){at.set(t,words.length);words.push(t)}return at.get(t)}))
 fs.writeFileSync(OUT,'{"first":'+first+',\n"words":'+JSON.stringify(words)+',\n"kinds":[\n'+kinds.map(k=>JSON.stringify(k)).join(',\n')+'\n]}\n')}
app.whenReady().then(async()=>{
 const args=process.argv.slice(2),more=args.filter(a=>a.endsWith('.json')),cut=args.indexOf('--later'),early=new Set(cut<0?more:args.slice(0,cut))
 const [n0,old]=!args.includes('--fresh')&&fs.existsSync(OUT)?read():[0,[]],all=new Set(old.map(same)),soon=new Set(old.slice(0,n0).map(same)),had=all.size
 // What was seen in most of the lists stands first: that is what you see first in the game too, if you are quick at the title.
 const often=new Map();for(const f of more)for(const k of new Set(JSON.parse(fs.readFileSync(f,'utf8')).kinds.map(same))){all.add(k);if(early.has(f))soon.add(k);often.set(k,(often.get(k)||0)+1)}
 if(!more.length){
  const w=new BrowserWindow({width:1280,height:800,show:false,webPreferences:{backgroundThrottling:false,partition:'book'}});w.webContents.setAudioMuted(true)
  await w.loadFile(path.join(FEEL,'index.html'),{search:'manual'})
  const run=c=>w.webContents.executeJavaScript(c);await run('new Promise(r=>{const t=setInterval(()=>{if(window.feel){clearInterval(t);r()}},100)})')
  await run('('+recorder+')()');console.log(await run('('+tour+')()'));for(const k of JSON.parse(await run('JSON.stringify([...BOOK_])'))){all.add(same(k));soon.add(same(k))}
 }
 write([...all].sort((a,b)=>soon.has(b)-soon.has(a)||(often.get(b)||0)-(often.get(a)||0)),soon.size);console.log('book.json: '+all.size+' kinds, '+soon.size+' of them for the first hours, '+(all.size-had)+' new, '+Math.round(fs.statSync(OUT).size/1024)+' KB');app.exit(0)
}).catch(e=>{console.error(e);app.exit(1)})
