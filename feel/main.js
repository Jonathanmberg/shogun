import {app,BrowserWindow,Menu} from 'electron'
import {writeFileSync,mkdtempSync,readFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
// The downloaded game has no developer tools and no menu bar on Windows. `npm start` keeps both.
const shipped=app.isPackaged
if(shipped&&process.platform!=='darwin')Menu.setApplicationMenu(null)
// The smoke test gets a throwaway profile, so it can never touch a real save.
if(process.env.SHOGUN_SMOKE)app.setPath('userData',mkdtempSync(join(tmpdir(),'shogun-smoke-')))
app.whenReady().then(()=>{
 const smoke=process.env.SHOGUN_SMOKE // Packaging test only: a file path. Unset for players, so this does nothing.
 // Never pass fullscreen:false: on a Mac that switches full screen off for good, the green button and Options too.
 const win=new BrowserWindow({width:1440,height:900,fullscreenable:true,...(!smoke&&wasFull()?{fullscreen:true}:{}),backgroundColor:'#050808',title:'Shogun',show:!smoke,autoHideMenuBar:shipped,webPreferences:{sandbox:true,devTools:!shipped,spellcheck:false,backgroundThrottling:!smoke}})
 win.loadFile('index.html')
 if(smoke)smokeTest(win,smoke);else fullscreen(win)
})
// Fullscreen, for the couch: Options > Display writes localStorage 'fullscreen'; this follows it, remembers it for the next
// start (the window opens fullscreen), and writes back when the player leaves or enters fullscreen another way:
// the green button, F11, or Cmd+F (Ctrl+Cmd+F) on a Mac.
const FULL=()=>join(app.getPath('userData'),'window.json')
function wasFull(){try{return !!JSON.parse(readFileSync(FULL(),'utf8')).fullscreen}catch{return false}}
function fullscreen(win){
 const keep=on=>{try{writeFileSync(FULL(),JSON.stringify({fullscreen:on}))}catch{}}
 let said=null
 const tell=on=>{said=on?'1':'0';keep(on);win.webContents.executeJavaScript(`localStorage.setItem('fullscreen','${said}')`).catch(()=>{})}
 win.on('enter-full-screen',()=>tell(true));win.on('leave-full-screen',()=>tell(false))
 win.webContents.on('did-finish-load',()=>tell(win.isFullScreen()))
 win.webContents.on('before-input-event',(e,k)=>{if(k.type!=='keyDown'||k.isAutoRepeat)return;if(k.code==='F11'||k.code==='KeyF'&&k.meta){e.preventDefault();win.setFullScreen(!win.isFullScreen())}})
 const t=setInterval(()=>{if(win.isDestroyed())return clearInterval(t)
  const was=said
  win.webContents.executeJavaScript("localStorage.getItem('fullscreen')").then(v=>{if(v!=='1'&&v!=='0'||v===said||was!==said)return;said=v;keep(v==='1');if(win.isFullScreen()!==(v==='1'))win.setFullScreen(v==='1')}).catch(()=>{})},400)
}
app.on('window-all-closed',()=>app.quit())

// Waits for the title, presses New journey and writes what it saw to the file, then quits.
async function smokeTest(win,out){
 const js=s=>win.webContents.executeJavaScript(s),wait=ms=>new Promise(r=>setTimeout(r,ms)),res={}
 try{
  for(let i=0;i<60&&!(await js('!!window.feel'));i++)await wait(500)
  res.title=await js("!!window.feel&&!document.querySelector('#title').hidden")
  res.error=await js("document.querySelector('#error').textContent")
  await wait(5000);res.titleMB=Math.round(app.getAppMetrics().reduce((s,p)=>s+p.memory.workingSetSize,0)/1024)
  await js("document.querySelector('#new').click()");await wait(4000)
  res.newGame=await js("document.querySelector('#title').hidden&&window.feel.film.on")
  res.devTools=win.webContents.isDevToolsOpened()
 }catch(e){res.fail=String(e)}
 writeFileSync(out,JSON.stringify(res));app.quit()
}
