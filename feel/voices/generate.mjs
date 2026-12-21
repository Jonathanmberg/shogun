// Phase 2: makes the voice files with the ElevenLabs API. Nothing is sent unless --go is given.
//   node voices/generate.mjs            list what is missing and how many characters it would cost
//   node voices/generate.mjs --go [--only intro_] [--max 20]
// Never remakes takes moved to ../voice-removed, and never makes vocals (screams, grunts) unless --vocals is given.
// Reads ELEVENLABS_API_KEY from feel/.env. Never prints it. Writes voices/<file>.mp3 and voices/have.js.
import fs from 'fs'
import path from 'path'
import {fileURLToPath} from 'url'
import {clips,cast,settings} from '../lines.js'
const here=path.dirname(fileURLToPath(import.meta.url)),arg=k=>{const i=process.argv.indexOf(k);return i<0?null:process.argv[i+1]??true}
const only=arg('--only'),max=+arg('--max')||Infinity,go=!!arg('--go')
const list=clips().filter(c=>!only||c.file.startsWith(only)),removed=f=>fs.existsSync(path.join(here,'..','..','voice-removed',f+'.mp3'))||fs.existsSync(path.join(here,'..','..','voice-removed',f.replace(/^vox\//,'')+'.mp3')),missing=list.filter(c=>!fs.existsSync(path.join(here,c.file+'.mp3'))&&!removed(c.file)&&!(c.vocal&&!process.argv.includes('--vocals')))
const chars=missing.reduce((a,c)=>a+c.text.length,0)
console.log(list.length+' clips, '+missing.length+' missing, '+chars+' characters to generate')
if(!go){const by={};for(const c of missing)by[c.role]=(by[c.role]||0)+c.text.length;console.log(by);process.exit(0)}
const env=fs.readFileSync(path.join(here,'..','.env'),'utf8'),key=(env.match(/^ELEVENLABS_API_KEY=(.*)$/m)||[])[1]?.trim().replace(/^["']|["']$/g,'')
if(!key)throw new Error('ELEVENLABS_API_KEY missing in feel/.env')
let n=0
for(const c of missing){if(n++>=max)break
 const voice=cast[c.role]?.id;if(!voice){console.log('no voice for',c.role);continue}
 const r=await fetch('https://api.elevenlabs.io/v1/text-to-speech/'+voice+'?output_format='+settings.format,{method:'POST',headers:{'xi-api-key':key,'content-type':'application/json'},
  body:JSON.stringify({text:c.text,model_id:settings.model,language_code:'ja',voice_settings:{stability:c.vocal?0:.5}})})
 if(!r.ok){console.log('FAILED',c.file,r.status,(await r.text()).slice(0,200));continue}
 const out=path.join(here,c.file+'.mp3');fs.mkdirSync(path.dirname(out),{recursive:true});fs.writeFileSync(out,Buffer.from(await r.arrayBuffer()));console.log('ok',c.file)
}
const have=clips().map(c=>c.file).filter(f=>fs.existsSync(path.join(here,f+'.mp3')))
// Exchanges are listed by part id too, so voice.js can find the enemy take.
fs.writeFileSync(path.join(here,'have.js'),'// Ids of the audio files that exist in this folder. Written by voices/generate.mjs.\nexport default '+JSON.stringify(have)+'\n')
console.log(have.length+' files in have.js')
