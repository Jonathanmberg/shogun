import * as THREE from 'three'
import {EYE,HELD,eye as eyeOpen,pace,tickEye} from './sharingan.js'
import {loadKit,follow,Fighter,move} from './fighter.js'
import {loadMap} from './map.js'
import {Player,tune,moves,look} from './player.js'
import {Fight,grand} from './fight.js'
import {Effects} from './effects.js'
import {World} from './world.js'
import {Lens} from './lens.js'
import {Land} from './land.js'
import {stories} from './stories.js'
import {finale} from './finale.js'
import {fortress} from './fortress.js'
import {herald} from './herald.js'
import {places} from './places.js'
import {prologue} from './prologue.js'
import {territories} from './wilds.js'
import {commanders} from './scenes.js'
import {tales} from './tales.js'
import {boy} from './boy.js'
import {settle} from './territories.js'
import {dread} from './dread.js'
import {shops} from './shop.js'
import {riders} from './horse.js'
import {knees} from './kneel.js'
import {falls} from './falls.js'
import './strings.js'
import {habits} from './habits.js'
import {quiets} from './quiet.js'
import {finishers} from './finishers.js'
import {mercies} from './mercy.js'
import {truces} from './truce.js'
import {wakings} from './waking.js'
import {posts} from './posts.js'
import {growth} from './growth.js'
import {clans,signs} from './clans.js'
import {more} from './more.js'
import {duelfeel} from './duelfeel.js'
import {lastcuts} from './lastcut.js'
import {hidden} from './hidden.js'
import {mutter} from './mutter.js'
import './clanskills.js'
import {informants} from './informant.js'
import {hunted} from './hunted.js'
import {hamlet} from './hamlet.js'
import {rivalry} from './rival.js'
import {rift} from './rift.js'
import {mark,make as drawMarks} from './prompt.js'
import {marks,crown,view as markView} from './marks.js'
import {curse} from './curse.js'
import {pressPoster} from './poster.js'
import {Film} from './film.js'
import {sets} from './sins.js'
import {Hud} from './hud.js'
import {Menu} from './menu.js'
import {Way} from './way.js'
import * as music from './music.js'
import * as sfx from './sfx.js'
import {Mirror} from './mirror.js'
import {canoes} from './canoe.js'
import {rock} from './rock.js'
import {letters} from './letters.js'
import {campfire} from './campfire.js'
import {Multikill} from './multikill.js'
import {Thread} from './thread.js'
import {Techniques} from './techniques.js'
import {conceal} from './stealth.js'
import {takedown} from './takedown.js'
import {state,has,count,onChange,magic,FIRST,save,load,wipe,changed,now,current} from './state.js'
import {firm} from './moved.js'
import {items,magics,swords} from './data.js'
import './voice.js'
import {Pause} from './pause.js'
import {weather} from './weather.js'
import './charms.js'
import {title} from './title.js'
import {K,is,held as down,name as keyName,onPad,padName} from './keys.js'
import {pad} from './pad.js'
import {Cam,CAM} from './cam.js'
import {Enemy} from './enemy.js'
import * as stances from './stances.js'
import {drawCharge} from './charge.js'
import {Minimap} from './minimap.js'
import {news} from './points.js'
import {path} from './path.js'
import {rite} from './heads.js'
import {ahead,getAhead} from './ahead.js'
import {poses} from './thrift.js'
import {getParade} from './parade.js'
const $=s=>document.querySelector(s),V=THREE.Vector3
async function boot(){
 const renderer=new THREE.WebGLRenderer({antialias:false,powerPreference:'high-performance'});renderer.debug.checkShaderErrors=false
 renderer.shadowMap.enabled=true
 document.body.prepend(renderer.domElement)
 const scene=new THREE.Scene();getAhead(renderer,scene)
 const [map,kit]=await Promise.all([loadMap().then(settle),loadKit()]),world=Fighter.world=new World(scene,map),player=new Player(scene,kit),effects=new Effects(scene)
 const fight=new Fight(scene,kit,player,effects),hud=new Hud();const mini=new Minimap({map,fight,player,cam:null,land:null});stances.slowWindups(Enemy)
 // The free camera turns with the mouse (cam.js). C switches between the two distances.
 const views=[{name:'Behind',pitch:CAM.pitch,yaw:0,distance:CAM.distance},{name:'Far',pitch:CAM.pitch+7,yaw:0,distance:CAM.distance*1.3}]
 const camera=new THREE.PerspectiveCamera(CAM.fov,1,.5,160),focus=new V(),cam=new Cam(renderer.domElement),keyed=new Set()
 let lesson=0,shown=-1,view=0,time=0,away=views[0].distance,tilt=0,eye=0,wide=0,trail=null,borrowed=null,killer=null,deadFor=0,paused=true
 const held=new Set(),input=new V(),mouse=new THREE.Vector2(0,.3),ray=new THREE.Raycaster(),floor=new THREE.Plane(new V(0,1,0),0),spot=new V()
 pressPoster(renderer,kit);const lens=new Lens(renderer),mirror_=new Mirror(renderer,world),film=new Film(renderer,kit)
 // A scene can borrow the camera. shot: {pitch, yaw, distance, fog:[near,far], ahead:[x,y,z], ease}.
 const held_={k:0,pitch:40,yaw:0,distance:20,fog:[40,90],ahead:[0,0,0]}
 const mode=()=>localStorage.getItem('gfx')||'auto'
 // Resolution follows the frame rate: down a quarter step after 1 s under 54 pictures a second, back up after 5 s at 58+ (never below 1.25 of the screen's pixels on a retina screen, or 1).
 // On a retina screen Auto draws at 1.5: that is where it always ended up within seconds, and at 2 the same picture costs half as much heat again. High is 2.
 const top=()=>Math.min(mode()==='high'?2:1.5,devicePixelRatio),res={top:1,now:1,low:0,high:0,auto:localStorage.getItem('res.auto')!=='off'}
 // Weak machines (Jonathan, 2026-12-22: "run on most pcs"): if that is not enough the picture goes below the screen's own pixels, then the moon's shadow is halved.
 // Options > Display > Graphics: auto, high (never lowered) or low (light from the start). Read again whenever it changes.
 let shade=0,fresh=true,drew=0,pictures=0
 // How fast the pictures come, without the two longest waits of the half second: one slow moment (a place that is built, a sound that is unpacked)
 // says nothing about the machine, and every change of the resolution is a stop of its own (Jonathan, 2026-12-24: "check for frame drops ingame too").
 const waits=[],steady=fps=>{const l=waits.splice(0).sort((a,b)=>a-b);if(l.length<8)return fps;l.length-=2;return 1e3*l.length/l.reduce((a,b)=>a+b,0)}
 const shadow=n=>{if(n===shade)return;shade=n;const s=world.moon.shadow;s.mapSize.set(n,n);s.map?.dispose();s.map=null}
 const graphics=()=>{const m=mode();res.auto=m!=='high'&&localStorage.getItem('res.auto')!=='off';res.top=top()*(m==='low'?.7:1);if(m==='low')res.top=Math.min(res.top,1);res.now=res.top;res.low=res.high=0;shadow(m==='low'?1024:2048);size()}
 const adapt=fps=>{if(!res.auto)return;const floor=mode()==='low'?.55:fps<40?.7:Math.min(res.top,1.25),now=performance.now();if(fps<40&&res.now<=1)shadow(1024)
  if(fps<54){res.high=0;if(++res.low>=2&&res.now>floor){res.now=Math.max(floor,res.now-(fps<42?.5:.25));res.low=0;res.wait=Math.min(120000,(res.wait||8000)*1.6);res.until=Math.max(res.until||0,now+res.wait);size()}}else if(fps>=58){res.low=0;if(++res.high>=10&&res.now<res.top&&!(now<res.until)){res.now=Math.min(res.top,res.now+.25);res.high=0;size()}}else res.low=res.high=0}
 const size=()=>{fresh=true;if(mode()!=='low')res.top=top();res.now=Math.min(res.now,res.top);renderer.setPixelRatio(res.now);renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();lens.size(renderer.domElement.width,renderer.domElement.height,res.top<1.5);mirror_.size(renderer.domElement.width,renderer.domElement.height);effects.points.material.uniforms.scale.value=renderer.domElement.height*1.87}
 addEventListener('resize',size);addEventListener('graphics',graphics);graphics()
 // Travel anywhere at once. Used for boats, saves and testing.
 function go(x,z,yaw=Math.PI){land.canoe?.drop();player.at(x,z,yaw);cam.behind(yaw);focus.copy(player.pos);world.stream(player.pos,true);land.stream(player.pos,true);const p={x,z};world.push(p,.4);player.at(p.x,p.z,yaw)}
 const land=new Land({scene,kit,world,map,player,fight,effects,hud,go,film})
 mini.cam=land.cam=fight.cam=cam;mini.land=land
 land.way=new Way(scene,map);land.way.onArrive=()=>world.hush||effects.ring(player.pos.clone().setY(player.pos.y+.1),'#f1e7cf',4,.9)
 land.steer=()=>pad.tilt>0?{on:true,stick:pad.tilt,aim:pushed().multiplyScalar(6)}:{on:down(held,'up'),back:down(held,'down'),aim:cam.forward(6)}
 // Programs for something new are made beside the game, never in the frame that shows it first.
 fight.warm=o=>{const r=lens.renderer,was=r.getRenderTarget();try{r.setRenderTarget(lens.full);return r.compileAsync(o,camera,scene).catch(()=>{})}catch{}finally{r.setRenderTarget(was)}}
 land.lens=lens;land.camera=camera;land.moves=moves;campfire(land);stories(land);fortress(land,map.site('Shogun’s Temple'));finale(land);prologue(land);places(land);territories(land);hunted(land);hamlet(land);rift(land);curse(land);commanders(land);tales(land);canoes(land);rock(land);letters(land)
 land.refreshLook=()=>{const m=magic(),c=m?magics[m].color:null;player.redress({...look,...sets[state.armor],steel:swords[state.sword].color,trail:state.sword===FIRST?'#ffffff':c||swords[state.sword].color,first:state.sword===FIRST})}
 // Let the camera look at something for a moment.
 // A glance at a place or a Sin: the camera turns to it from behind the player and leans toward it; the player stays on screen.
 land.glance=(pos,t=2.6)=>{borrowed={e:{pos},t,glance:true}}
 markView.occluded=(a,b)=>cam.occluded(a,b,land)
 const menu=new Menu(land,{renderer,kit,lens});land.menu=menu
 const pause=new Pause({toast:t=>hud.toast(t,true),saving:()=>{if(player.dead||land.waking)return 'You cannot save while you lie dead.';if(land.busy||land.staged||!state.flags.prologue)return 'You cannot save right now.';state.pos=land.tale.where()||player.boat?.from||[player.pos.x,player.pos.z];return null},onExit:()=>{sessionStorage.setItem('skipCard','1');location.reload()}})
 // Esc (or leaving the window) lets the pointer go: that pauses, as Esc always did.
 cam.onLost=()=>setTimeout(()=>{if(land.chat)hud.leave();if(!pause.open&&!menu.open&&free()&&!hud.talking&&!film.on&&!land.staged&&!land.shot){pause.toggle(true);held.clear();keyed.clear();player.release?.();player.poise?.(false)}},150)
 const multi=new Multikill({fight,player,effects,land,free:()=>free()&&!hud.talking})
 const thread=new Thread({fight,player,effects,land,scene,grand,free:()=>free()&&!hud.talking})
 // Techniques on 1, 2 and 3; the pouch on the wheel and X (techniques.js).
 const tech=new Techniques({fight,player,effects,land,hud,scene,multi,free:()=>free()&&!hud.talking});tech.aim=()=>cursor();tech.view=()=>camera;land.tech=tech;menu.tech=tech
 fight.onHurt=e=>{killer=e;player.disguise=false;if(player.dead)land.lastcut?.fall(e)}
 fight.onAlert=e=>{land.onAlert?.(e);if(e.greet)hud.sub(e.name,e.greet)}
 // One flash along the blade: the stance is ready.
 player.onGathered=()=>{const g=player.sword.parent;for(let i=0;i<16;i++)effects.burst(new V(0,0,.15+.055*i).applyQuaternion(g.quaternion).add(g.position),{count:2,color:swords[state.sword].color,speed:1.6,up:.4,fall:0,life:.35,size:.13})}
 function read(){
  const on=a=>Number(down(held,a))
  if(player.rooted)return input.set(0,0,0)
  // The left stick, analog: the tilt decides walk or run (player.js). Keys still work beside it.
  if(pad.tilt>0){player.tilt=pad.tilt;return input.copy(pushed())}
  player.tilt=1
  input.set(on('right')-on('left'),0,on('down')-on('up'))
  // W A S D go where the camera looks. Keys a test put in feel.held without a key event go along the world axes (W = -z, D = +x).
  if(input.lengthSq())input.normalize().applyAxisAngle(new V(0,1,0),(window.feel?.testAxes??![...held].some(c=>keyed.has(c)))?0:cam.yaw)
  return input
 }
 // Where the left stick points out in the world.
 const pushed=()=>new V(pad.x,0,pad.y).normalize().applyAxisAngle(new V(0,1,0),cam.way(pad.x,pad.y))
 // Where the player aims: where the camera looks (the old cursor on the ground, now the middle of the screen).
 function cursor(){return onPad()?sought():cam.forward(6)}
 // Nobody points with a pad. A cut goes to the man the stick leans toward; else to the nearest one, so leaning away from him is still a step back
 // and a cut; and with nobody near it goes where the stick or your face points.
 const AIM={reach:7.5,unseen:3.4,lean:1.05,close:4.6}
 function sought(){
  const P=player.pos,to=pad.tilt>.25?pushed():null;let best=null,least=1e9
  for(const e of fight.enemies){
   if(e.dead!==undefined||e.unseen_||e.kneels||e.ally||e.fake||Math.abs(e.pos.y-P.y)>3)continue
   const d=e.pos.clone().sub(P).setY(0),far=d.length();if(far>AIM.reach||far<.01||!e.aware&&far>AIM.unseen)continue;d.divideScalar(far)
   const off=to?d.angleTo(to):0,s=!to?far:off<AIM.lean?far*.6+off*2.4:far<AIM.close?20+far:1e9;if(s<least){least=s;best=d}}
  return (best||to||new V(Math.sin(player.yaw),0,Math.cos(player.yaw))).multiplyScalar(6)
 }
 const free=()=>!paused&&!menu.open&&!player.locked&&!player.dead
 // (L3 goes in by itself when you push the stick hard, so a pad is told nothing.)
 function eagle(){if(!has('Eagle Eye'))return onPad()?undefined:hud.toast('You have not learned to see yet.',true);eye=5;effects.ring(player.pos.clone().setY(player.pos.y+.1),'#e6e3d6',has('Through Walls')?24:13,.9)
  trail=null;if(has('Tracks')){const foes=fight.alive.filter(e=>!e.aware),near=foes.sort((a,b)=>a.pos.distanceTo(player.pos)-b.pos.distanceTo(player.pos))[0],camps=land.camps.filter(([n,id,days])=>!(state.flags['clear:'+id]>now()-days)).map(([n])=>map.site(n)).sort((a,b)=>Math.hypot(a.x-player.pos.x,a.y-player.pos.z)-Math.hypot(b.x-player.pos.x,b.y-player.pos.z))[0];trail=near?near.pos:camps&&new V(camps.x,0,camps.y)}
  if(has('Borrowed Eyes')){const e=fight.alive.filter(e=>!e.aware&&e.pos.distanceTo(player.pos)>10&&e.pos.distanceTo(player.pos)<70).sort((a,b)=>b.pos.distanceTo(player.pos)-a.pos.distanceTo(player.pos))[0];if(e)borrowed={e,t:3}}
 }
 addEventListener('keydown',e=>{
  if(['Space','ArrowUp','ArrowDown','Tab',K.dash,K.menu].includes(e.code))e.preventDefault()
  if(e.repeat)return
  // Esc that just let the pointer go already opened the pause.
  if(e.code==='Escape'&&pause.open&&performance.now()-cam.lost<400)return
  if(pause.open){pause.key(e);return}
  if(paused||film.on||land.staged)return
  if(e.code==='Escape'&&!menu.open){if(!hud.talking){pause.toggle(true);held.clear();player.release?.();player.poise?.(false)}return}
  // Keys from the keymap (keys.js), changeable in Options.
  const c=e.code
  if(land.chat&&(is(c,'menu')||c==='Escape'||is(c,'gear')||is(c,'map')))hud.leave()
  if(is(c,'menu')||c==='Escape'){if(!hud.talking)menu.toggle();held.clear();return}
  if(is(c,'gear')||is(c,'map')){if(!hud.talking)menu.toggle(true,+is(c,'map'));held.clear();return}
  held.add(e.code);keyed.add(e.code)
  // A mission may want this button for something of its own (tales.js).
  if(!player.dead&&!land.busy&&!hud.talking&&land.tale.key(c))return
  if(multi.key(e))return
  if(player.dead&&!land.quiet){if(is(c,'interact')&&deadFor>1.2)wake();return}
  if(!free())return
  if(player.boat&&!['interact','camera','eagle'].some(a=>is(c,a)))return
  // In a stand-off, and while a film talks to you, only the click means anything.
  if(player.refuse&&!['interact','camera'].some(a=>is(c,a)))return
  // Against somebody who only one cut can reach, the dash button turns what comes from below, and Q goes in under his sword (circle.js).
  if(is(c,'dash')){if(player.rooted)return;if(fight.circle?.across())return;if(player.load){if(count('Box of Bones'))hud.toast('Not with the box.',true);return}player.dash(read())}
  if(is(c,'block')&&!land.chat)fight.block()
  // Q works when you have killed enough for it (charge.js). Nothing is said when you have not.
  if(is(c,'finish')&&(fight.circle?.under()||fight.goUnder?.()))return
  if(is(c,'finish')&&land.mercy.press())return
  if(is(c,'finish')&&!fight.execute()&&!land.takedown.start()&&!multi.start())fight.wantQ=.95
  if(tech.key(e))return
  if(is(c,'item'))tech.useItem()
  if(is(c,'eagle'))eagle()
  if(is(c,'stance')){const s=stances.cycle(player);if(typeof s==='string')hud.toast(s,true);else if(s)stances.show(true)}
  // T is for a man on his knees: humiliate a captain, make a soldier talk. With the Rift on no key, it is also the Rift against somebody only the Rift can hurt.
  if(is(c,'rift')&&(land.mercy.shame()||land.informants.ask()))return
  if(is(c,'rift')&&state.flags.rift&&!tech.riftKey&&!(tech.cool['The Rift']>0)&&fight.alive.some(e=>e.onTorn))tech.raise()
  if(is(c,'hide'))land.hide(!player.hooded)
  if(is(c,'camera')){view=(view+1)%views.length;cam.pitch=views[view].pitch}
  if(is(c,'interact'))land.interact()
 })
 addEventListener('keyup',e=>{held.delete(e.code);keyed.delete(e.code);});addEventListener('blur',()=>{held.clear();keyed.clear();player.release();player.poise(false)})
 const point=e=>mouse.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2)
 addEventListener('pointermove',point)
 // Mouse events, not pointer events: a second button pressed while one is held sends no pointerdown.
 renderer.domElement.addEventListener('mousedown',e=>{point(e);if(e.button===0&&!paused&&!menu.open&&!player.dead&&!land.chat&&!hud.talking&&land.tale.click())return;if(!free()||land.chat)return;if(player.refuse){player.onRefuse?.();return}if(e.button===0&&cam.trying){cam.ask();return}if(player.noDraw)return;if(e.button===0)player.press(fight,cursor());if(e.button===2)player.poise(true,fight)})
 addEventListener('mouseup',e=>{if(e.button===0)player.release();if(e.button===2)player.poise(false,fight)})
 addEventListener('contextmenu',e=>e.preventDefault())
 // After a defeat you wake close to where you fell, and after five dead Sins in the last village you were in (waking.js). A Sin has you back at his own ground.
 async function wake(){
  if(land.waking)return;land.waking=true
  // In a mission of the story you get up where its last part began, and nobody takes anything from you.
  if(land.tale.on){await hud.fade(1);for(const k of ['debtSpent','bloodSpent'])delete state.flags[k];await land.tale.again();deadFor=0;killer=null;changed();save();await hud.fade(0);land.waking=false;return}
  land.fallen(killer);const boss=killer?.rank?.boss&&killer.home;await hud.fade(1);const lost=boss?0:Math.floor(state.coins*.2),spared=boss&&killer.name;state.coins-=lost;
  let spots=[];const his=boss&&land.beside(boss);if(!his)try{spots=land.waker.spots()}catch(e){console.error('waking',e)}
  land.clear();const a=map.site('Aoba Village'),[x,z]=his||state.pos||[a.x-9,a.y+7],up=()=>{player.reset();player.calmFor=9;player.draw(false);player.gone=0};up();for(const k of ['debtSpent','bloodSpent'])delete state.flags[k]
  if(his||!spots.length)go(x,z)
  // Somebody may stand there who was not in sight before: then the next best place.
  else for(const [i,s] of spots.entries()){go(s.x,s.z,s.yaw);if(i===spots.length-1||!land.waker.watched())break;land.clear();up()}
  if(spots.length){land.waker.settle();state.pos=[player.pos.x,player.pos.z];land.posts.back()}
  // Lost to a Sin: you are at his ground again, and the duel starts over, Genzō's from the part you had reached (stories.js land.retry).
  if(boss&&killer.sin_&&killer.dead===undefined)land.retry={sin:killer.sin_,phase:killer.phase_||1}
  deadFor=0;killer=null;changed();save()
  // Then it stays dark until you stand before him again (stories.js stage): no field, no second fade. Should he not come, the world comes back by itself.
  if(land.retry){land.dark_=true;land.waking=false;for(let i=0;i<40&&land.dark_;i++)await new Promise(r=>setTimeout(r,100));if(land.dark_){land.dark_=false;await hud.fade(0)}}
  else{await hud.fade(0);land.waking=false}
  if(lost)hud.toast((spots[0]?.town?'Somebody carried you here. ':spots.length?'They left you for dead. ':'Somebody carried you back. ')+lost+' coins are gone.')
 }
 // With no breath left your guard breaks: the empty strokes light up red. Nobody has to say it.
 fight.broke=()=>{const s=$('#stamina');s.classList.remove('broken');void s.offsetWidth;s.classList.add('broken')}
 const bar=$('#health'),stam=$('#stamina'),quick=$('#quick'),V4=new V()
 const status=()=>{
  bar.innerHTML='<i></i>'.repeat(player.maxHp);stam.innerHTML='<i></i>'.repeat(player.maxStamina)
  tech.settle();tech.draw();stances.show()
  player.straw=player.disguise||state.flags.painter==='bad';land.goalNow()
 }
 land.systems.push(()=>news(land))
 onChange(status)
 // One that keeps failing is let go, or everything that waits behind it would wait for good.
 const clocks=real=>{for(const t of land.timers)try{if(t.f?t.f():(t.t-=real)<=0){t.done=true;t.r()}}catch(e){oops('something that waits',e);if((t.bad=(t.bad||0)+1)>30){t.done=true;t.r()}}land.timers=land.timers.filter(t=>!t.done)}
 // One thing going wrong must never stop the rest (Jonathan's freeze at a camp, 2026-12-22). Said once, with where, and main.js writes it to errors.log.
 const told_=new Set(),oops=(what,e)=>{const k=what+' '+(e?.message||e);if(told_.has(k)||told_.size>40)return;told_.add(k);console.error('Went on after an error in '+what+':',e?.stack||e)}
 const safe=(what,f)=>{try{return f()}catch(e){oops(what,e)}}
 function step(real){
  safe('music',()=>music.update(real,{fight,hud,land,player,menu,film}))
  safe('sound',()=>sfx.update(real,{fight,land,player,menu,film,world,map,camera}))
  if(film.on){film.step(real);clocks(real);return}
  // Contact nearly stops the fight for a moment. The wind keeps moving.
  safe('multikill',()=>multi.update(real));safe('techniques',()=>tech.update(real))
  // still: how fast everything goes while somebody great dies (lastcut.js).
  const still=fight.still??1;tickEye(real,fight);let dt=(fight.freeze>0?real*(eyeOpen.on?.3:.04):real)*still
  fight.freeze-=real;time+=real*(1-(1-EYE.world)*eyeOpen.open)*Math.max(.1,still);eye-=real
  player.covered=world.data[((Math.floor(player.pos.z)&255)*256+(Math.floor(player.pos.x)&255))*4+1]>.4
  conceal(player,world,real)
  safe('weather',()=>weather(real,world,land))
  world.update(time,player.pos,cam.center(focus,held_.k),real);cam.shade(world,cam.center(player.pos,held_.k))
  fight.hold=land.busy;safe('the quiet',()=>land.truce.update(real))
  safe('fight',()=>fight.update(dt))
  player.load=!!count('Box of Bones')||!!land.tale.on?.load
  player.update(eyeOpen.theirs>0?dt*HELD:eyeOpen.on&&player.move===moves.execute?dt*EYE.execute:dt,read(),down(held,'sneak'),time,world.wind,fight,cursor())
  if(fight.slow>0){fight.slow-=real;dt*=.35}
  const all=[...fight.enemies,...fight.allies];for(const e of all)try{e.update(eyeOpen.theirs>0&&e!==eyeOpen.who?dt*HELD:eyeOpen.on&&!e.ally?dt*(fight.doomed===e&&player.move===moves.execute?EYE.execute:pace(e)):dt*thread.pace(e),player,time,world.wind,fight);e.bad_=0}catch(x){oops('the enemy '+e.rank?.name,x)
   // He keeps failing: he is taken away instead of standing there for good.
   if(!e.rank?.boss&&(e.bad_=(e.bad_||0)+1)>90){for(const l of [fight.enemies,fight.allies]){const i=l.indexOf(e);if(i>=0)l.splice(i,1)}safe('removing him',()=>e.remove())}}
  if(land.chat)land.chat.q.speaks_=hud.talking&&!hud.choices&&land.chat.speaker===land.chat.q.name;safe('the land',()=>land.update(real,time));stances.tick(real,hud)
  // Your first fight after the escape teaches the two moves nobody showed you.
  if(state.flags.prologue&&!state.flags.stances&&!land.quiet&&!land.ambushing){
   const now_=fight.near(player.pos,9)&&!player.dead&&!land.busy?lesson:-1;if(player.move===moves.fall&&lesson===0)lesson=1;if(player.move===moves.reed&&lesson===1){state.flags.stances=true;hud.hint(null);shown=-1}
   else if(now_!==shown){shown=now_;hud.hint([,'<b>Hold right click</b>, then click: stance cut · <b>F</b> Block','<b>Shift and click</b> Dash past and cut'][now_+1]||null)}
  }
  clocks(real)
  const m=magic();if(m&&player.drawn&&Math.random()<real*7){const g=player.sword.parent,p=new V(0,0,.3+.6*Math.random()).applyQuaternion(g.quaternion).add(g.position);effects.burst(p,{count:1,color:magics[m].color,speed:.5,fall:-.6,life:.7,size:.07,up:0})}
   // The blade collects light while the stance is held.
  if(player.gather>0&&player.inStance&&Math.random()<real*(player.gather>=1?45:18)){const g=player.sword.parent,p=new V(0,0,.15+.85*(player.gather>=1?Math.random():player.gather)).applyQuaternion(g.quaternion).add(g.position);effects.burst(p,{count:1,color:swords[state.sword].color,speed:.35,up:.2,fall:-.3,life:.45,size:player.gather>=1?.12:.08})}
  player.haunt?.(real,effects,time)
  land.way.update(real,player.pos,world,land.quiet||land.apart||land.busy||player.dead||!!hud.foe||fight.near(player.pos,12),renderer.domElement.height*1.87)
  effects.floor=player.pos.y+.03;effects.ground||=(x,z)=>world.height(x,z);effects.grass||=(x,z)=>world.data[((Math.floor(z)&255)*256+(Math.floor(x)&255))*4+1]>.35
  effects.update((fight.freeze>0?real*.25:real)*still,camera)
  if(borrowed){borrowed.t-=real;if(borrowed.t<=0||borrowed.e.dead!==undefined||fight.near(player.pos,9))borrowed=null}
  if(borrowed?.glance){const b=borrowed.e.pos,d=Math.hypot(b.x-player.pos.x,b.z-player.pos.z);cam.face(b,player.pos,real,pad);focus.lerp(player.pos.clone().lerp(b,Math.min(.4,2.5/Math.max(d,.1))),follow(.3,real))}
  else{cam.facing=false;focus.lerp(borrowed?borrowed.e.pos:player.pos,follow(borrowed?.3:.08,real))}fight.shake*=1-follow(.07,real);fight.pain=Math.max(fight.pain,hud.pain_)*(1-follow(.2,real));hud.pain_=0
  const base=views[view].distance*cam.near_,want=hud.wide?36:land.indoors?base*.72:hud.free?base*.82:base;away+=(want-away)*follow(.35,real);tilt+=((hud.wide?28-cam.pitch:0)-tilt)*follow(.4,real);land.indoors=false
  cam.update(real,{player,fight,world,land,focus,away,moving:input.lengthSq()>0&&!player.move,pitch:views[view].pitch,view:land.view,shot:!!land.shot,h:held_,going:input,stick:pad})
  wide+=((hud.wide?1:0)-wide)*follow(.4,real);{const k=land.clearAir||0;scene.fog.near=away+9+10*wide+24*k;scene.fog.far=away+35+42*wide+75*k;const q=world.wt||0;if(q>.004){const c=world.close||0;scene.fog.near+=(away-2.4-c*.5-scene.fog.near)*q;scene.fog.far+=(away+7-c-scene.fog.far)*q}}
  const s=land.shot;if(s){const e=held_.k<.001||s.cut?1:follow(s.ease||.5,real);for(const n of ['pitch','yaw','distance'])if(s[n]!==undefined){let d=s[n]-held_[n];if(n==='yaw'&&e<1)d-=360*Math.round(d/360);held_[n]+=d*e};for(const n of ['fog','ahead'])if(s[n])held_[n]=held_[n].map((v,i)=>v+(s[n][i]-v)*e)}
  // A shot can hold on a place in the world: whoever runs or lunges, that place stays in the middle.
  if(s?.at){const w=held_.world_||(held_.world_=new V(focus.x+held_.ahead[0],focus.y+held_.ahead[1],focus.z+held_.ahead[2]));if(held_.k<.001||s.cut)w.copy(s.at);else w.lerp(s.at,follow(s.pull||.18,real));held_.ahead=[w.x-focus.x,w.y-focus.y,w.z-focus.z]}else held_.world_=null
  held_.k=s?.cut?1:held_.k+((s?1:0)-held_.k)*follow(s?.ease||.5,real);if(held_.k<.0005)held_.k=0
  if(held_.k){scene.fog.near+=(held_.fog[0]-scene.fog.near)*held_.k;scene.fog.far+=(held_.fog[1]-scene.fog.far)*held_.k}
  if(player.dead)deadFor+=real
  // After a boss you are back at once (one dark line, then his ground again).
  if(player.dead&&!land.quiet&&!land.waking&&killer?.rank?.boss&&deadFor>(land.lastcut?.lost?2.15:1.3))wake()
 }
 const FALLEN=['Rain on your face. Their sandals, walking away.','The mud is warm. It will not stay warm.','Somewhere a bell rings for someone else.','The crows wait. They are patient.','Your blood finds the cracks in the road.'];let fallen=Math.floor(Math.random()*5)
 const tags=[]
 let tm_=null;const talkMark=()=>tm_||(tm_=Object.assign(document.createElement('div'),{className:'tag talkmark',innerHTML:'<b></b><u></u>'}),$('#tags').append(tm_),tm_)
 function labels(){
  for(const e of fight.enemies)e.asked_=false
  const list=fight.alive.map(e=>({e})),canExec=fight.canExecute()?.e,sight=eye>0?(has('Through Walls')?60:30):0
  if(sight){for(const p of land.people)if(p.pos.distanceTo(player.pos)<sight)list.push({at:p.pos,mark:'·'});for(const u of land.uses)if((!u.when||u.when())&&Math.hypot(u.x-player.pos.x,u.z-player.pos.z)<sight)list.push({at:new V(u.x,world.height(u.x,u.z),u.z),mark:'◇'})}
  while(tags.length<list.length){const d=document.createElement('div');d.className='tag';d.innerHTML='<b></b><span></span><u></u>';$('#tags').append(d);tags.push(d)}
  tags.forEach((d,i)=>{
   const o=list[i],[key,bar,word]=d.children
   d.hidden=!o;if(!o)return
   const e=o.e,at=e?e.pos:o.at;if(e)crown(e.askAt_||e,V4);else{V4.copy(at);V4.y+=2};V4.project(camera);if(V4.z>1||Math.abs(V4.x)>1.15||Math.abs(V4.y)>1.2){d.hidden=true;return}
   // The mark never leaves the screen while its owner is near the edge of it.
   const asks=e&&(land.mercy.ask(e)||multi.ask(e)||thread.ask(e)||land.takedown.ask(e)||fight.ask(e)||(e===canExec?{key:'Q',kill:fight.lastOne(e)}:null)),x=(V4.x+1)/2*innerWidth,y=(1-V4.y)/2*innerHeight;
   d.style.transform=`translate(${asks?Math.max(50,Math.min(innerWidth-50,x)):x}px,${asks?Math.max(document.querySelector('#boss')?.hidden===false?210:120,y):y}px)`;d.classList.toggle('see',!e)
   if(!e){mark(key);bar.hidden=true;word.hidden=false;word.textContent=o.mark;return}
   mark(key,asks?.key==='F'&&document.querySelector('#hint.broken')?null:asks);e.asked_=!key.hidden
   const boss=e.rank.boss,text=boss?'':'■'.repeat(Math.max(0,Math.ceil(e.hp)))+'□'.repeat(Math.max(0,Math.ceil(e.max-Math.ceil(Math.max(0,e.hp)))));if(bar.textContent!==text)bar.textContent=e.max>20?'':text
   bar.hidden=!e.aware||(e.hp===e.max&&!e.rank.skilled)||!!e.ran&&e.fleeing>0
   word.hidden=!!e.aware&&!(sight||e.mark)&&!e.rank.captain;const habit=e.rank.captain&&has('Known Habits')?e.rank.ghost?' · cut when it appears':' · opens to a perfect counter':'';word.classList.toggle('spot',!e.aware&&!!e.spot_);word.textContent=e.aware?(e.rank.captain||sight?e.name+habit:''):e.spot_?'!':e.alarm>.05?'?'.repeat(1+Math.floor(e.alarm*3)):sight?'◆ '+(has('Known Routes')&&e.posts?'→':''):player.sneak>.5&&asks?.key!==keyName('finish')&&e.pos.distanceTo(player.pos)<3.2&&has('Silent Kill')?(onPad()?padName('attack'):'Click'):''
  })
  mini.update();land.mercyDraw();land.tale.draw()
  ;[...bar.children].forEach((e,i)=>e.style.setProperty('--f',100*Math.max(0,Math.min(1,player.hp-i))+'%'));[...stam.children].forEach((e,i)=>e.style.setProperty('--f',100*Math.max(0,Math.min(1,player.stamina-i))+'%'))
  drawCharge($('#charge'),player.streak,fight.near(player.pos,12))
  $('#pain').style.opacity=Math.max(fight.pain*.8,player.dead?.5:player.hp<=1?.16:0)
  // Death: one dark line, the key to rise small under it. A new line each time you fall.
  {const on=player.dead&&!land.quiet&&deadFor>1.2&&!land.waking,el=$('#say'),up=onPad()?padName('ok'):keyName('interact'),k=on?FALLEN[fallen%FALLEN.length]+'|'+up:'';if(el.dataset.k!==k){el.dataset.k=k;el.replaceChildren();if(on){const b=document.createElement('b'),m=document.createElement('small');b.textContent=killer?.rank?.lose||FALLEN[fallen%FALLEN.length];m.textContent=up+'  ·  rise';el.append(b,m)}}if(!on&&el.dataset.was==='1')fallen++;el.dataset.was=on?'1':''}
  // Someone you can talk to: the key over his head, like the marks over enemies. Other uses keep the line at the bottom.
  const u=free()&&!hud.talking?land.near():null,tm=talkMark();$('#use').hidden=!u||!!u.person;if(u&&!u.person)$('#use span').textContent=u.label()
  if(u?.person){const q=u.person;V4.copy(q.pos);V4.y+=1.95*(q.size||1);V4.project(camera);tm.hidden=V4.z>1||Math.abs(V4.x)>1.1||Math.abs(V4.y)>1.1;if(!tm.hidden){tm.style.transform=`translate(${(V4.x+1)/2*innerWidth}px,${(1-V4.y)/2*innerHeight}px)`;mark(tm.firstChild,{key:keyName('interact')});tm.lastChild.textContent=q.name}}else tm.hidden=true
  if(hud.foe)$('#boss i').style.setProperty('--f',100*Math.max(0,hud.foe.hp/hud.foe.max)+'%')
  // Under a duelist's health, his posture: it fills as you parry and dodge well, and breaks him when full (duel.js).
  if(hud.foe){const b=$('#boss'),q=b.querySelector('s')||b.appendChild(document.createElement('s'));q.hidden=!hud.foe.duel;q.style.setProperty('--p',100*Math.max(0,Math.min(1,hud.foe.posture||0))+'%');const n=hud.foe.segs||4;if(q.dataset.n!=n){q.dataset.n=n;q.style.height='5px';q.style.webkitMask=q.style.mask=`repeating-linear-gradient(90deg,#000 0 calc(100%/${n} - 4px),transparent calc(100%/${n} - 4px) calc(100%/${n}))`}}
  const q=hud.target||(eye>0&&trail)||(eye>0&&land.goalPlace()&&new V(land.goalPlace()[0],0,land.goalPlace()[1]));$('#goal').hidden=!q;if(q){const d=Math.hypot(q.x-player.pos.x,q.z-player.pos.z);V4.set(q.x,player.pos.y+1,q.z).project(camera);if(V4.z>1)V4.multiplyScalar(-1);const k=Math.max(1,Math.abs(V4.x)/.88,Math.abs(V4.y)/.76);$('#goal').style.transform=`translate(${(V4.x/k+1)/2*innerWidth}px,${(1-V4.y/k)/2*innerHeight}px)`;if(!hud.target)$('#goal span').textContent=Math.round(d)+' m';else $('#goal span').dataset.d=d}
 }
 let turnAt=0
 function draw(){
  if(film.on){pictures++;drew=performance.now();fresh=false;return film.draw()}
  player.finish();for(const e of [...fight.enemies,...fight.allies])e.finish();for(const q of land.people)if(q.shown)q.finish()
  const s=fight.shake,now=performance.now(),dt=Math.min(.1,(now-drew)/1000);if(!fresh)waits.push(now-drew);drew=now;pictures++;fresh=false;turnAt=cam.yaw+cam.pitch*1e3;cam.place(camera,{focus,h:held_,away,tilt,map,dt})
  if(s>.002){camera.translateX(Math.sin(time*91)*s*.5);camera.translateY(Math.sin(time*77+1)*s*.5)}
  camera.updateMatrixWorld();labels();marks(camera,fight,land)
  ahead.sweep(camera,lens.full);poses.next();try{mirror_.draw(scene,camera,focus,dt);lens.last.uniforms.night.value=fight.night||0;lens.render(scene,camera);land.glare?.draw(lens,scene)}finally{poses.end()}
 }
 const RATE=1/60
 let last=performance.now(),since=last,left=0,warm=false,menuAt=0
 // A picture is made when there is something new to see: after a step of the world (60 a second), or when the mouse has turned the view since the
 // last one (then as fast as the screen goes, so turning stays as smooth as it was). A 120 Hz screen asks twice for every step, and half of all
 // pictures were the same one again: heat for nothing. While you read or pause four a second are plenty, the menu gets 60.
 function frame(t){
  // The next picture is asked for first, so nothing below can end the game's own loop.
  requestAnimationFrame(frame);seenAt=performance.now()
  const was=last;left=Math.min(.1,Math.max(0,left+(t-last)/1000));last=t
  // While the title shows, only the title is drawn (title.js). The world is drawn once, hidden, so its shaders are ready.
  if(title.on){left=0;fresh=true;if(!warm){warm=true;draw();ahead.on=true}else if(!ahead.idle())show.step(...title.covered?[60,12]:[5,2])}else if(menu.open){left=0;fresh=true;if(t-menuAt>(menu.tab===1?3:12)){menu.frame((t-Math.max(menuAt,was-50))/1000);menuAt=t;pictures++}}else if(pause.open||land.reading){left=0;show.step(5,2);if(fresh||t-drew>250)safe('drawing',draw)}
  else{let n=0;while(left>=RATE-1e-4){try{step(RATE)}catch(e){oops('the step',e)}left-=RATE;n++}if(n||fresh||turnAt!==cam.yaw+cam.pitch*1e3)safe('drawing',draw)}
  safe('the camera',()=>cam.sync(!title.on&&!menu.open&&!pause.open&&!land.reading&&!film.on&&!land.staged&&!land.shot&&(!hud.talking||hud.free)&&free()))
  // Only time spent playing counts.
  if(title.on||menu.open||pause.open||land.reading){pictures=0;waits.length=0;since=t}
  if(t-since>500){const fps=pictures*1000/(t-since);$('#info').textContent=Math.round(fps)+' fps';if(!film.on&&document.hasFocus?.()!==false)safe('graphics',()=>adapt(steady(fps)));waits.length=0;pictures=0;since=t}
 }
 // The system can stop asking for pictures while you are still playing (a full screen window it takes for a covered one). Then a clock asks instead.
 let seenAt=performance.now(),slowed=false
 if(!location.search.includes('manual'))setInterval(()=>{if(performance.now()-seenAt<1200||!document.hasFocus?.())return;if(!slowed){slowed=true;console.error('No pictures for over a second. visibility '+document.visibilityState+', size '+innerWidth+'x'+innerHeight+', lost '+renderer.getContext().isContextLost())}
  safe('the spare clock',()=>{const n=performance.now();if(!title.on&&!menu.open&&!pause.open&&!land.reading){step(RATE);draw()}last=n})},33)
 // ---- title ----
 ahead.soon(drawMarks);for(const f of signs())ahead.soon(f);for(const f of menu.stage.early())ahead.soon(f);ahead.soon(()=>show.add(menu.stage.scene,menu.stage.camera))
 const show=getParade(renderer,scene,{full:lens.full,mirror:mirror_.rt}) // One of everything, drawn once behind the title (parade.js).
 const a=map.site('Aoba Village'),opening=title=>{paused=false;$('#title').hidden=true;if(title)title()}
 $('#continue').hidden=!load()||!(state.flags.prologue||state.flags.grave)||!current(state);rivalry(land);shops(land);dread(land);riders(land);knees(land);falls(land);finishers(land);quiets(land);habits(land);mercies(land);truces(land);wakings(land);posts(land);growth(land);takedown(land,()=>free()&&!hud.talking);informants(land);clans(land);more(land);duelfeel(land);lastcuts(land);hidden(land);land.life.place();mutter(land);land.multi=multi;herald(land);path(land);boy(land)
 // The seven are dead: the first time a save from then is opened it starts on the road under the temple (Jonathan, 2026-12-22).
 if(state.sins>6&&!rite()&&state.flags.prologue&&!state.flags.shogun&&!state.flags.underTemple){const s=map.site('Shogun’s Temple');state.flags.underTemple=true;state.pos=[s.x,s.y+50];state.canoe=state.canoe||null}
 if(state.shifted){state.pos=firm(map,state.pos);delete state.shifted}
 if(state.pos)state.pos=land.tale.ashore(state.pos)
 const [x,z]=state.pos||[a.x-9,a.y+7];go(x,z);if(state.sins>6&&!state.flags.shogun)cam.behind(Math.PI);land.refreshLook();player.reset();status();hud.task('')
 $('#continue').onclick=()=>opening(()=>{if(!current(state)){wipe();land.clear();player.reset();land.refreshLook();land.begin();return}status();if(!state.flags.prologue)return land.grave();land.lastGoal=null;land.goalNow()})
 $('#new').onclick=()=>opening(()=>{wipe();land.clear();player.reset();land.refreshLook();land.begin()})
 addEventListener('beforeunload',()=>{if(state.flags.prologue&&!player.dead&&!land.quiet){state.pos=land.tale.where()||player.boat?.from||[player.pos.x,player.pos.z];save()}})
 window.feel={ahead,show,pause,res,frame:dt=>menu.frame(dt),move,step,draw,player,fight,held,tune,moves,camera,canvas:renderer.domElement,views,setView:i=>{view=i;away=views[i].distance;cam.pitch=views[i].pitch},cam,renderer,scene,world,map,go,focus,land,hud,menu,state,opening,eagle,wake,status,kit,wipe,lens,film}
 // Frame-by-frame control for recordings: open with ?manual.
 if(!location.search.includes('manual'))requestAnimationFrame(frame);else paused=false
}
boot().catch(e=>{console.error(e);$('#error').textContent='Could not start: '+e.message})
