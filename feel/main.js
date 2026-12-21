import {app,BrowserWindow,Menu} from 'electron'
import {writeFileSync,mkdtempSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
// The downloaded game has no developer tools and no menu bar on Windows. `npm start` keeps both.
const shipped=app.isPackaged
if(shipped&&process.platform!=='darwin')Menu.setApplicationMenu(null)
// The smoke test gets a throwaway profile, so it can never touch a real save.
if(process.env.SHOGUN_SMOKE)app.setPath('userData',mkdtempSync(join(tmpdir(),'shogun-smoke-')))
app.whenReady().then(()=>{
 const smoke=process.env.SHOGUN_SMOKE // Packaging test only: a file path. Unset for players, so this does nothing.
 const win=new BrowserWindow({width:1440,height:900,backgroundColor:'#050808',title:'Shogun',show:!smoke,autoHideMenuBar:shipped,webPreferences:{sandbox:true,devTools:!shipped,spellcheck:false,backgroundThrottling:!smoke}})
 win.loadFile('index.html')
 if(smoke)smokeTest(win,smoke)
})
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
