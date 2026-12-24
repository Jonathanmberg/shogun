// Sound effects from ElevenLabs: one clip with several separate hits in it, cut apart afterwards (ffmpeg). Reads ELEVENLABS_API_KEY from feel/.env, never prints it.
//   node voices/effects.mjs <name> <out folder>
import fs from 'node:fs'
import path from 'node:path'
const here=path.dirname(new URL(import.meta.url).pathname),[,,name,out]=process.argv
const WANT={
 wood:{seconds:5,text:'Two solid oak wooden practice swords, bokken, struck hard against each other: single dry sharp wooden clacks, one per second, close microphone, quiet outdoor dojo, no music, no voices, no reverb tail'},
 thump:{seconds:5,text:'A solid wooden stick striking a body through thick cotton clothes: single dull heavy thumps with a short wooden knock, one per second, close microphone, no voices, no music, no reverb'},
 swish:{seconds:5,text:'A thick wooden stick swung very fast through the air: single short low whooshes, one per second, close microphone, no voices, no music, no reverb'},
 // The eight masters (eight.js).
 flute:{seconds:11,text:'A single shakuhachi bamboo flute played very slowly outdoors at night: three long sad breathy notes with silence between them, some distance away, natural valley echo, no other instruments, no percussion, no voices'},
 note:{seconds:9,text:'Shakuhachi bamboo flute: single short strong breathy notes with a hard breath attack, one every two seconds, each at a different pitch, silence between them, dry, close microphone, no other instruments'},
 horn:{seconds:5,text:'One long low note blown on an old animal hunting horn in a dark forest at night, rough and breathy, natural echo between trees, no music, no voices'},
 gallop:{seconds:4,text:'A single large deer running fast over soft forest ground and dry leaves, heavy quick hooves, coming close and passing by, no voices, no music'},
 drip:{seconds:10,text:'Steady rain falling on an oiled paper umbrella, close, soft dull drops on paper, quiet night, no thunder, no voices, no music'},
 surf:{seconds:6,text:'One heavy ocean wave rising and crashing on stones close by, then the water running back, no voices, no music'},
 snap:{seconds:7,text:'A long wet strip of linen cloth snapped hard like a whip: single sharp cloth snaps, one every second and a half, close microphone, no voices, no music'},
 rip:{seconds:4,text:'Thick old linen cloth torn apart by hand: two separate slow rips with silence between them, close microphone, no voices, no music'}
}
const w=WANT[name];if(!w)throw new Error('which one? '+Object.keys(WANT))
const env=fs.readFileSync(path.join(here,'..','.env'),'utf8'),key=(env.match(/^ELEVENLABS_API_KEY=(.*)$/m)||[])[1]?.trim().replace(/^["']|["']$/g,'')
if(!key)throw new Error('ELEVENLABS_API_KEY missing in feel/.env')
const r=await fetch('https://api.elevenlabs.io/v1/sound-generation?output_format=mp3_44100_128',{method:'POST',headers:{'xi-api-key':key,'content-type':'application/json'},body:JSON.stringify({text:w.text,duration_seconds:w.seconds,prompt_influence:.6})})
if(!r.ok)throw new Error(r.status+' '+(await r.text()).slice(0,300))
fs.writeFileSync(path.join(out,name+'.mp3'),Buffer.from(await r.arrayBuffer()));console.log(name,'done',r.headers.get('character-cost')||'')
