// After a build: lists what is inside every packaged app.asar and stops with an error if anything that must not ship is there.
// Also searches every byte of the unpacked apps (and of the Windows installer and zip, unpacked with 7-Zip if it can find it)
// for the name of the voice service's key variable. Run: node tools/check-dist.mjs
// Only the installers of this version are unpacked: the older ones in dist/ were checked when they were built. All of them: --all
import fs from 'node:fs';import path from 'node:path';import os from 'node:os';import {execFileSync} from 'node:child_process';import {fileURLToPath} from 'node:url'
const FEEL=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),DIST=path.resolve(FEEL,'..','dist')
const ALL=process.argv.includes('--all'),VERSION=JSON.parse(fs.readFileSync(path.join(FEEL,'package.json'))).version
const asar=path.join(FEEL,'node_modules','.bin','asar')
const BAD=[/(^|\/)\.env/i,/(^|\/)tools\//,/(^|\/)shots\//,/\.md$/i,/\.mjs$/,/(^|\/)tests?\//,/node_modules/,/(^|\/)preview\.png$/,/speak\.txt$/,/listen/i,/\.mp3$/,/(^|\/)casting/i,/generate|tighten/]
const NEEDLE=Buffer.from('ELEVENLABS'),needle2=Buffer.from('elevenlabs_api'),bad=[]
function walk(d,out=[]){for(const e of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,e.name);if(e.isSymbolicLink())continue;e.isDirectory()?walk(p,out):out.push(p)}return out}
function scan(dir,label){let n=0;for(const f of walk(dir)){n++;const b=fs.readFileSync(f);if(b.includes(NEEDLE)||b.toString('latin1').toLowerCase().includes('elevenlabs_api'))bad.push(`${label}: key name found in ${path.relative(dir,f)}`)}return n}
const asars=walk(DIST).filter(f=>f.endsWith('app.asar')&&!f.includes('.audio-cache'))
if(!asars.length)throw new Error('no packaged app.asar under dist/ - build first')
for(const a of asars){
 const list=execFileSync(asar,['list',a]).toString().trim().split('\n').map(s=>s.replace(/^[\\/]/,'').replace(/\\/g,'/'))
 for(const f of list)if(BAD.some(r=>r.test(f)))bad.push(`${path.relative(DIST,a)} contains ${f}`)
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'shogun-asar-'));execFileSync(asar,['extract',a,tmp]);scan(tmp,path.relative(DIST,a));fs.rmSync(tmp,{recursive:true,force:true})
 console.log(`${path.relative(DIST,a)}: ${list.length} entries, ${(fs.statSync(a).size/1048576).toFixed(1)} MB`)
}
for(const d of fs.readdirSync(DIST))if(/^(mac|mac-arm64|win-unpacked)$/.test(d))console.log(`${d}: ${scan(path.join(DIST,d),d)} files searched`)
// Installers and zips, unpacked with electron-builder's own 7-Zip when it is there.
const z=[path.join(os.homedir(),'Library/Caches/electron-builder')].filter(fs.existsSync).flatMap(d=>walk(d)).find(f=>/\/7zz?a?$/.test(f))
const packs=fs.readdirSync(DIST).filter(f=>/\.(exe|zip)$/.test(f)&&(ALL||f.includes('-'+VERSION)))
if(!packs.length)throw new Error('no installer of '+VERSION+' under dist/')
for(const f of packs){
 if(!z){console.log('7-Zip not found, not unpacked: '+f);continue}
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'shogun-pkg-'));execFileSync(z,['x','-y','-o'+tmp,path.join(DIST,f)],{stdio:'ignore'})
 for(const inner of walk(tmp).filter(p=>p.endsWith('.7z')))execFileSync(z,['x','-y','-o'+inner+'.d',inner],{stdio:'ignore'})
 for(const a of walk(tmp).filter(p=>p.endsWith('app.asar'))){const list=execFileSync(asar,['list',a]).toString().split('\n');for(const l of list)if(BAD.some(r=>r.test(l.replace(/^[\\/]/,'').replace(/\\/g,'/'))))bad.push(`${f} contains ${l}`);const t2=fs.mkdtempSync(path.join(os.tmpdir(),'shogun-asar-'));execFileSync(asar,['extract',a,t2]);scan(t2,f+' asar');fs.rmSync(t2,{recursive:true,force:true})}
 console.log(`${f}: ${scan(tmp,f)} files searched`);fs.rmSync(tmp,{recursive:true,force:true})
}
if(bad.length){console.error('PROBLEMS:\n'+bad.join('\n'));process.exit(1)}
console.log('OK: no .env, tools, shots, notes, tests, mp3 sources, node_modules or dev pages; no ELEVENLABS anywhere.')
