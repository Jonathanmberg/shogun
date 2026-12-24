// What is over his mouth. The eight masters, the heads of the clans and the men in the armors speak with voices the game already has; this makes them
// somebody else: lower, and through a basket, a mask, bandages, gold or water.
//   node voices/masks.mjs [prefix]     reads ../voice-raw/<file>.mp3 (untouched takes), writes voices/<file>.mp3
// Long pauses are shortened, and every line lands at the loudness of the bosses (voices/deep.sh).
import {execFile} from 'child_process'
import fs from 'fs'
import {promisify} from 'util'
import {clips} from '../lines.js'
const run=promisify(execFile),RAW=new URL('../../voice-raw/',import.meta.url).pathname,OUT=new URL('./',import.meta.url).pathname,GAP=.5,TAIL=.35
// [semitones, what the sound goes through]
const CHEST='bass=g=4:f=110,equalizer=f=350:t=q:w=1:g=-2',GRIT='volume=2dB,asoftclip=type=tanh:param=1.1'
export const MASK={
 m0:[-2.5,CHEST+',lowpass=f=3300,equalizer=f=540:t=q:w=1.1:g=5,equalizer=f=1500:t=q:w=1.4:g=3,aecho=0.9:0.8:7|12|19:0.3|0.22|0.15'],
 m1:[-1.6,CHEST+','+GRIT+',equalizer=f=2600:t=q:w=1:g=2'],
 m2:[-1.2,CHEST+',lowpass=f=4600,equalizer=f=950:t=q:w=1:g=3,aecho=0.9:0.75:6|11:0.26|0.17'],
 m3:[-1,'highpass=f=110,highshelf=f=6500:g=-2,aecho=1:0.88:23|41:0.12|0.08'],
 m4:[-3,CHEST+','+GRIT+',aecho=1:0.85:88|172:0.15|0.08'],
 m5:[-.6,'highpass=f=150,highshelf=f=4500:g=3,aecho=1:0.82:61|127:0.13|0.07'],
 m6:[-1.6,CHEST+',lowpass=f=2900,equalizer=f=430:t=q:w=1:g=3,equalizer=f=1700:t=q:w=1.2:g=2'],
 m7:[-1.2,CHEST+',aecho=0.9:0.78:4|7|10:0.4|0.3|0.22,equalizer=f=1900:t=q:w=1.3:g=3,lowpass=f=7500'],
 lord_crow:[-1.6,CHEST+','+GRIT],
 lord_ox:[-2.6,CHEST+','+GRIT],
 lord_fox:[-.4,'highpass=f=110,chorus=0.7:0.85:36|49:0.32|0.26:0.35|0.28:2.2|1.7'],
 lord_eel:[-1,'lowpass=f=3400,equalizer=f=600:t=q:w=1:g=3,aecho=0.9:0.82:34|71|113:0.26|0.18|0.1'],
 worn_red:[-2.2,CHEST+','+GRIT+',equalizer=f=2600:t=q:w=1:g=2'],
 worn_moon:[-1.2,CHEST+',lowpass=f=2700,equalizer=f=620:t=q:w=1:g=3,aecho=0.9:0.82:38|79|131:0.28|0.2|0.12'],
 worn_violet:[-2,CHEST+','+GRIT+',aecho=1:0.86:29|53:0.12|0.08']}
if(process.argv[1]===new URL(import.meta.url).pathname){
 const list=clips().filter(c=>MASK[c.role]&&c.file.startsWith(process.argv[2]||'')&&fs.existsSync(RAW+c.file+'.mp3')),q=[...list]
 await Promise.all([1,2,3,4].map(async()=>{while(q.length){const {file,role}=q.shift(),src=RAW+file+'.mp3',[st,chain]=MASK[role],r=2**(st/12)
  const {stderr:o}=await run('ffmpeg',['-i',src,'-af','silencedetect=n=-40dB:d=0.3','-f','null','-']),D=+(await run('ffprobe',['-v','error','-show_entries','format=duration','-of','csv=p=0',src])).stdout
  const a=[...o.matchAll(/silence_start: ([\d.]+)/g)].map(m=>+m[1]),b=[...o.matchAll(/silence_end: ([\d.]+)/g)].map(m=>+m[1]),cut=[]
  a.forEach((s,i)=>{const e=b[i]??D;if(e>=D-.04){if(e-s>TAIL)cut.push([s+TAIL,D+1])}else if(s<.01){if(e>.08)cut.push([0,e-.05])}else if(e-s>GAP)cut.push([s+GAP/2,e-GAP/2])})
  const af=(cut.length?"aselect='not("+cut.map(([x,y])=>`between(t,${x.toFixed(3)},${y.toFixed(3)})`).join('+')+")',asetpts=N/SR/TB,":'')+`aresample=44100,asetrate=${Math.round(44100*r)},aresample=44100,atempo=${(1/r).toFixed(5)},highpass=f=45,`+chain+',loudnorm=I=-17:TP=-1.5:LRA=11'
  await run('ffmpeg',['-loglevel','error','-y','-i',src,'-af',af,'-ar','44100','-b:a','160k',OUT+file+'.mp3'])}}))
 console.log('through a mask',list.length)}
