// Shortens long pauses in the raw takes: every pause longer than gap is cut down to gap; the tail is cut to tail.
import {execFileSync} from 'child_process'
import fs from 'fs'
import path from 'path'
const RAW=new URL('../../voice-raw/',import.meta.url).pathname,OUT=new URL('./',import.meta.url).pathname
const files=execFileSync('find',[RAW,'-name','*.mp3']).toString().trim().split('\n').map(f=>f.slice(RAW.length).replace(/\.mp3$/,''))
const dur=f=>+execFileSync('ffprobe',['-v','error','-show_entries','format=duration','-of','csv=p=0',f]).toString()
let n=0
// Only takes that are still in voices/ (removed ones stay removed), and only those starting with the given prefix.
const only=process.argv[2]||''
for(const f of files){if(!f.startsWith(only)||!fs.existsSync(OUT+f+'.mp3'))continue
 const [gap,tail]=/^(intro_|years_|rock_|mem_|storm_)/.test(f)?[.85,.4]:f.startsWith('vox/')?[.3,.15]:[.45,.3]
 const src=RAW+f+'.mp3',D=dur(src),o=execFileSync('sh',['-c',`ffmpeg -i "${src}" -af silencedetect=n=-40dB:d=0.3 -f null - 2>&1`]).toString()
 const st=[...o.matchAll(/silence_start: ([\d.]+)/g)].map(m=>+m[1]),en=[...o.matchAll(/silence_end: ([\d.]+)/g)].map(m=>+m[1])
 const cut=[];st.forEach((s,i)=>{const e=en[i]??D;if(e>=D-.01){if(e-s>tail)cut.push([s+tail,D+1]);return}if(s<.01){if(e>.08)cut.push([0,e-.05]);return}if(e-s>gap)cut.push([s+gap/2,e-gap/2])})
 if(!cut.length){fs.copyFileSync(src,OUT+f+'.mp3');continue}
 const expr=cut.map(([a,b])=>`between(t,${a.toFixed(3)},${b.toFixed(3)})`).join('+')
 execFileSync('ffmpeg',['-loglevel','error','-y','-i',src,'-af',`aselect='not(${expr})',asetpts=N/SR/TB`,'-c:a','libmp3lame','-b:a','128k',OUT+f+'.mp3']);n++
}
console.log('tightened',n,'of',files.length)
