// electron-builder writes bzip2 disk images. LZMA (ULMO, macOS 10.15 and later; the game needs macOS 12 anyway) is about 20 MB smaller.
import fs from 'node:fs';import path from 'node:path';import {execFileSync} from 'node:child_process';import {fileURLToPath} from 'node:url'
const DIST=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..','..','dist')
for(const f of fs.readdirSync(DIST).filter(f=>f.includes('-'+JSON.parse(fs.readFileSync(path.join(DIST,'..','feel','package.json'))).version+'-')&&f.endsWith('.dmg'))){
 const p=path.join(DIST,f),tmp=p.replace(/\.dmg$/,'.lzma.dmg');fs.rmSync(tmp,{force:true})
 execFileSync('hdiutil',['convert',p,'-format','ULMO','-o',tmp],{stdio:'ignore'});fs.renameSync(tmp,p)
 console.log(f,(fs.statSync(p).size/1048576).toFixed(1)+' MB')
}
