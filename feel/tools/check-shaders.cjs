// Loads the game, visits 10 varied places by day and night, and counts shader errors and GL warnings in the console.
// usage: npx electron tools/check-shaders.cjs   (exit code 1 when anything was logged)
const {app,BrowserWindow}=require('electron'),path=require('path'),sleep=t=>new Promise(r=>setTimeout(r,t))
const ROOT=path.join(__dirname,'..')
setTimeout(()=>{console.log('TIMEOUT');app.exit(2)},240000)
app.whenReady().then(async()=>{let bad=[]
 try{
  const w=new BrowserWindow({width:1512,height:824,show:false,webPreferences:{backgroundThrottling:false,partition:'persist:shaders-'+Date.now()}}),J=c=>w.webContents.executeJavaScript(c)
  w.webContents.on('console-message',(e,...a)=>{const msg=e.message??a[1]??'';if(/shader|program not valid|GL_INVALID|WebGL:|undeclared|THREE\.WebGL/i.test(msg))bad.push(msg.split('\n').slice(0,3).join(' | ').slice(0,300))})
  await w.loadFile(path.join(ROOT,'index.html'));await J('new Promise(r=>{const t=setInterval(()=>{if(window.feel){clearInterval(t);r()}},100)})')
  await J(`document.querySelector("#splash")?.remove();document.querySelector('#title').hidden=true;const f=feel,L=f.land;f.wipe();L.clear();f.opening();L.finishPrologue?.('silent');f.player.reset();1`);await sleep(2500)
  const spots=[['Aoba',null],['castle',[570,750]],['karasawa',[736,525]],['tollbridge',[877,555]],['kanzan',[1275.8,218.4]],['temple',[1788,190]],['moonwell',[209,1070]],['sazanami',[376,560]],['shirane',[792.4,228.6]],['lonepine',[989,650]]]
  for(const [n,p] of spots)for(const clock of [.5,.97]){
   await J(`(()=>{const f=feel,L=f.land;L.frozenClock=true;f.state.clock=${clock};L.world.day=${clock};const p=${JSON.stringify(p)}||(a=>[a.x-9,a.y+7])(f.map.site('Aoba Village'));f.go(p[0],p[1]);for(let i=0;i<6;i++)L.stream(f.player.pos,true);f.player.reset();return 1})()`)
   await sleep(900)
  }
  if(process.env.SELFTEST)await J(`(()=>{const f=feel,T=f.THREE||window.THREE;const m=new f.camera.constructor().constructor;return 1})()`).then(()=>J(`import('three').then(T=>{const m=new T.MeshLambertMaterial();m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\\nfloat q=nope;')};const o=new T.Mesh(new T.BoxGeometry(),m);o.position.copy(feel.player.pos);feel.scene.add(o);return 1})`))
  // A fight, so fighter, effect and blood materials compile too.
  await J(`(()=>{const f=feel,P=f.player;f.fight.spawn('Recruit',P.pos.x+3,P.pos.z-3,{aware:true});f.fight.spawn('Spearman',P.pos.x-3,P.pos.z-3,{aware:true});return 1})()`);await sleep(2500)
 }catch(e){bad.push('script: '+e.message)}
 const uniq=[...new Set(bad)];console.log(`shader/GL messages: ${bad.length} (${uniq.length} distinct)`);for(const m of uniq.slice(0,12))console.log(' -',m)
 app.exit(bad.length?1:0)})
