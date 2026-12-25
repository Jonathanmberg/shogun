// Builds the folder that gets packaged: ../dist/app. Run by `npm run dist:mac` / `npm run dist:win` before electron-builder.
// Allow-list only. Nothing is copied unless the game reaches it: the JavaScript import graph from game.js, the files
// index.html and fonts.css name, the music in music.js, the sound takes in sfx.js and the voice ids in voices/have.js.
// Audio is re-encoded to Opus (.ogg) here, in the copy only; the source folders keep their mp3 files.
// .env, tools/, shots/, notes, tests and the rest of node_modules can never get in because they are never listed.
import fs from 'node:fs';import path from 'node:path';import {execFileSync} from 'node:child_process';import {fileURLToPath} from 'node:url'
const SRC=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),ROOT=path.resolve(SRC,'..'),OUT=path.join(ROOT,'dist','app'),CACHE=path.join(ROOT,'dist','.audio-cache')
const read=f=>fs.readFileSync(path.join(SRC,f),'utf8'),files=new Map() // stage path -> {from} or {text}
const add=(to,from=to)=>{if(!fs.existsSync(path.join(SRC,from)))throw new Error('missing '+from);files.set(to,{from})}
const text=(to,t)=>files.set(to,{text:t})
// Replace an exact piece of text a known number of times, or stop the build.
function swap(t,a,b,n=1){const c=t.split(a).length-1;if(c!==n)throw new Error(`expected ${n}× ${JSON.stringify(a)}, found ${c}`);return t.split(a).join(b)}

// ---- JavaScript: follow every import from game.js and main.js.
const THREE='node_modules/three/'
function resolve(spec,from){
 if(spec==='three')return THREE+'build/three.module.js'
 if(spec.startsWith('three/addons/'))return THREE+'examples/jsm/'+spec.slice(13)
 if(spec.startsWith('.'))return path.posix.normalize(path.posix.join(path.posix.dirname(from),spec))
 if(spec.startsWith('node:')||spec==='electron')return null
 throw new Error(`unknown import ${spec} in ${from}`)
}
const seen=new Set(),queue=['game.js','main.js']
while(queue.length){
 const f=queue.pop();if(seen.has(f))continue;seen.add(f)
 const src=read(f).replace(/\/\*[\s\S]*?\*\//g,'').replace(/^\s*\/\/.*$/gm,'')
 for(const m of src.matchAll(/(?:import|export)\s[^'"`;]*?from\s*['"]([^'"]+)['"]|import\s*['"]([^'"]+)['"]|import\(\s*['"]([^'"]+)['"]\s*\)/g)){const r=resolve(m[1]||m[2]||m[3],f);if(r)queue.push(r)}
}
for(const f of seen)add(f.startsWith(THREE)?'three/'+f.slice(THREE.length):f,f)
add('node_modules/three/LICENSE'.replace('node_modules/three/','three/'),'node_modules/three/LICENSE')

// ---- Page, styles, fonts, world.
let html=read('index.html');html=swap(html,'./node_modules/three/','./three/',2);text('index.html',html)
add('style.css');add('map.json');add('map.bin');add('book.json');add('character.glb');add('fonts/fonts.css')
for(const m of read('fonts/fonts.css').matchAll(/url\(([^)]+)\)/g))add('fonts/'+m[1])
for(const f of fs.readdirSync(path.join(SRC,'fonts')))if(/^(OFL|LICENSE).*\.txt$/.test(f))add('fonts/'+f)
for(const m of read('style.css').matchAll(/url\(['"]?([^'")]+)['"]?\)/g))if(!m[1].startsWith('data:'))add(m[1])

// ---- Audio, re-encoded. Rewrites the three places that name a file type.
function opus(from,to,kbps,mono){
 const st=fs.statSync(path.join(SRC,from)),key=`${from}|${st.size}|${st.mtimeMs}|${kbps}|${mono}`.replace(/[^a-z0-9]+/gi,'_')
 const cached=path.join(CACHE,key+'.ogg')
 if(!fs.existsSync(cached)){fs.mkdirSync(CACHE,{recursive:true});execFileSync('ffmpeg',['-v','error','-y','-i',path.join(SRC,from),'-map_metadata','-1','-vn',...(mono?['-ac','1']:[]),'-c:a','libopus','-b:a',kbps+'k','-vbr','on','-compression_level','10',cached+'.tmp.ogg']);fs.renameSync(cached+'.tmp.ogg',cached)}
 files.set(to,{abs:cached})
}
let music=read('music.js')
for(const f of new Set([...music.matchAll(/'(music\/[^']+\.(?:mp3|ogg))'/g)].map(m=>m[1]))){
 const to=f.replace(/\.(mp3|ogg)$/,'.ogg'),ch=+execFileSync('ffprobe',['-v','error','-select_streams','a:0','-show_entries','stream=channels','-of','csv=p=0',path.join(SRC,f)]).toString().trim()
 const kbps=+execFileSync('ffprobe',['-v','error','-show_entries','format=bit_rate','-of','csv=p=0',path.join(SRC,f)]).toString().trim()/1000
 if(f.endsWith('.ogg')&&kbps<=110)add(f)          // Already compact Opus (the hour-long piece): copied as it is.
 else opus(f,to,96,ch<2)
 if(to!==f)music=swap(music,`'${f}'`,`'${to}'`)
}
// The four pieces for the road share one track; music.js puts their file names together itself.
for(const n of Object.keys(Function('return '+music.match(/ROADS=(\{[^}]*\})/)[1])()))add('music/road-'+n+'.ogg')
text('music.js',music)
let sfx=read('sfx.js')
const takes=Function('return '+sfx.match(/const TAKES=(\{[\s\S]*?\})\n/)[1])()
for(const [name,n] of Object.entries(takes))for(let i=0;i<n;i++){
 const f='sfx/'+(n>1?name+'_'+(i+1):name)+'.mp3',ch=+execFileSync('ffprobe',['-v','error','-select_streams','a:0','-show_entries','stream=channels','-of','csv=p=0',path.join(SRC,f)]).toString().trim()
 opus(f,f.replace(/\.mp3$/,'.ogg'),ch>1?96:64,ch<2)
}
text('sfx.js',swap(sfx,"+'.mp3'","+'.ogg'"))
const have=JSON.parse(read('voices/have.js').match(/export default (\[[\s\S]*?\])/)[1])
add('voices/have.js')
for(const id of have){const f='voices/'+id+'.mp3';if(!fs.existsSync(path.join(SRC,f)))throw new Error('voices/have.js lists a missing file '+f);opus(f,'voices/'+id+'.ogg',48,true)}
text('voice.js',swap(read('voice.js'),"+'.mp3'","+'.ogg'"))
// The opening reads each narration's length before the first gold screen (gold.js timeScreens). Missing this cost 0.2.0 its timing.
text('gold.js',swap(read('gold.js'),"+'.mp3'","+'.ogg'"))

// ---- package.json for the app inside the package.
const pkg=JSON.parse(read('package.json'))
text('package.json',JSON.stringify({name:'shogun',productName:'Shogun',version:pkg.version,description:'Shogun, a dark samurai ASCII action game.',author:'Jonathan Berg',main:'main.js',type:'module'},null,1))

// ---- Write it.
fs.rmSync(OUT,{recursive:true,force:true})
for(const [to,f] of files){
 if(/(^|\/)\.env|\.md$|(^|\/)(tools|shots|tests?)\//.test(to))throw new Error('refusing to ship '+to)
 const p=path.join(OUT,to);fs.mkdirSync(path.dirname(p),{recursive:true})
 if(f.text!==undefined&&!files.get(to).from)fs.writeFileSync(p,f.text);else fs.copyFileSync(f.abs||path.join(SRC,f.from),p)
}
// Nothing staged may still ask for an mp3.
// Nothing staged may still ask for an mp3, and every asset a staged script names in full must be in the package. Loud: the build stops.
const bad=[]
for(const [to] of files){if(!to.endsWith('.js')||to.startsWith('three/')||to==='main.js')continue // main.js runs in Node: its paths are the player's own files
 const src=fs.readFileSync(path.join(OUT,to),'utf8').replace(/\/\*[\s\S]*?\*\//g,'').replace(/^\s*\/\/.*$/gm,'')
 if(/['"`]\.mp3['"`]|\.mp3['"`]/.test(src))bad.push(to+' still names an .mp3')
 for(const m of src.matchAll(/['"`](\.?\/?(?:[\w-]+\/)*[\w-]+\.(?:ogg|mp3|wav|png|jpe?g|json|bin|glb|gltf|woff2?|ttf|otf|css))['"`]/g)){const f=path.posix.normalize(path.posix.join(path.posix.dirname(to),m[1]));if(!files.has(f)&&!files.has(m[1].replace(/^\.\//,'')))bad.push(to+' loads '+m[1]+', which is not staged')}
 // A folder prefix joined at run time ('voices/'+id): the folder must be staged and non-empty.
 for(const m of src.matchAll(/['"`]\.?\/?((?:voices|sfx|music|fonts|arenas)\/)['"`]/g))if(![...files.keys()].some(k=>k.startsWith(m[1])))bad.push(to+' reads from '+m[1]+', and nothing is staged there')
}
if(bad.length){console.error('stage: missing assets\n  '+bad.join('\n  '));process.exit(1)}
let bytes=0;for(const [to] of files)bytes+=fs.statSync(path.join(OUT,to)).size
console.log(`staged ${files.size} files, ${(bytes/1048576).toFixed(1)} MB in ${path.relative(ROOT,OUT)}`)
