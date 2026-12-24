// Sound effects from ElevenLabs: one clip with several separate hits in it, cut apart afterwards (ffmpeg). Reads ELEVENLABS_API_KEY from feel/.env, never prints it.
//   node voices/effects.mjs <name> <out folder>
import fs from 'node:fs'
import path from 'node:path'
const here=path.dirname(new URL(import.meta.url).pathname),[,,name,out]=process.argv
const WANT={
 wood:{seconds:5,text:'Two solid oak wooden practice swords, bokken, struck hard against each other: single dry sharp wooden clacks, one per second, close microphone, quiet outdoor dojo, no music, no voices, no reverb tail'},
 thump:{seconds:5,text:'A solid wooden stick striking a body through thick cotton clothes: single dull heavy thumps with a short wooden knock, one per second, close microphone, no voices, no music, no reverb'},
 swish:{seconds:5,text:'A thick wooden stick swung very fast through the air: single short low whooshes, one per second, close microphone, no voices, no music, no reverb'}
}
const w=WANT[name];if(!w)throw new Error('which one? '+Object.keys(WANT))
const env=fs.readFileSync(path.join(here,'..','.env'),'utf8'),key=(env.match(/^ELEVENLABS_API_KEY=(.*)$/m)||[])[1]?.trim().replace(/^["']|["']$/g,'')
if(!key)throw new Error('ELEVENLABS_API_KEY missing in feel/.env')
const r=await fetch('https://api.elevenlabs.io/v1/sound-generation?output_format=mp3_44100_128',{method:'POST',headers:{'xi-api-key':key,'content-type':'application/json'},body:JSON.stringify({text:w.text,duration_seconds:w.seconds,prompt_influence:.6})})
if(!r.ok)throw new Error(r.status+' '+(await r.text()).slice(0,300))
fs.writeFileSync(path.join(out,name+'.mp3'),Buffer.from(await r.arrayBuffer()));console.log(name,'done',r.headers.get('character-cost')||'')
