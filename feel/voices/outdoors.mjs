// The old man's takes, made to stand a few steps away outdoors instead of close to a microphone (Jonathan's pick, 2026-12-22).
//   node voices/outdoors.mjs [prefix]     reads ../voice-raw-akio/<file>.mp3 (untouched takes), writes voices/<file>.mp3
// Long pauses are shortened, the chest boom and the bright top come down, a few faint early reflections go in, and every line lands at one loudness.
import {execFile} from 'child_process'
import fs from 'fs'
import {promisify} from 'util'
import {clips} from '../lines.js'
const run=promisify(execFile),RAW=new URL('../../voice-raw-akio/',import.meta.url).pathname,OUT=new URL('./',import.meta.url).pathname,GAP=.45,TAIL=.3,LOUD=-14
const AIR='highpass=f=130,equalizer=f=220:t=q:w=1:g=-4,highshelf=f=6500:g=-4,aecho=1:0.9:17|29|47:0.16|0.11|0.07'
// Loudness of the spoken part: the 90th percentile of 20 ms steps.
const loud=async(src,af)=>{const {stdout:b}=await run('ffmpeg',['-loglevel','error','-i',src,'-af',af,'-f','s16le','-ac','1','-ar','22050','-'],{encoding:'buffer',maxBuffer:1e8}),n=441,r=[];for(let i=0;i+n*2<=b.length;i+=n*2){let e=0;for(let k=0;k<n;k++)e+=b.readInt16LE(i+k*2)**2;r.push(10*Math.log10(e/n/32768**2+1e-9))}return r.sort((x,y)=>x-y)[Math.floor(r.length*.9)]}
const list=clips().filter(c=>/^(elder|old)$/.test(c.role)&&c.file.startsWith(process.argv[2]||'')&&fs.existsSync(RAW+c.file+'.mp3')).map(c=>c.file),q=[...list]
await Promise.all([1,2,3,4].map(async()=>{while(q.length){const f=q.shift(),src=RAW+f+'.mp3',{stderr:o}=await run('ffmpeg',['-i',src,'-af','silencedetect=n=-40dB:d=0.3','-f','null','-'])
 const D=+(await run('ffprobe',['-v','error','-show_entries','format=duration','-of','csv=p=0',src])).stdout,st=[...o.matchAll(/silence_start: ([\d.]+)/g)].map(m=>+m[1]),en=[...o.matchAll(/silence_end: ([\d.]+)/g)].map(m=>+m[1]),cut=[]
 st.forEach((s,i)=>{const e=en[i]??D;if(e>=D-.04){if(e-s>TAIL)cut.push([s+TAIL,D+1])}else if(e-s>GAP)cut.push([s+GAP/2,e-GAP/2])})
 const af=(cut.length?"aselect='not("+cut.map(([a,b])=>`between(t,${a.toFixed(3)},${b.toFixed(3)})`).join('+')+")',asetpts=N/SR/TB,":'')+AIR,db=Math.max(-12,Math.min(12,LOUD-await loud(src,af)))
 await run('ffmpeg',['-loglevel','error','-y','-i',src,'-af',af+`,volume=${db.toFixed(1)}dB,alimiter=limit=0.9:level=0`,'-ar','44100','-b:a','128k',OUT+f+'.mp3'])}}))
console.log('placed outdoors',list.length)
