const {app,BrowserWindow}=require('electron');const fs=require('fs')
app.disableHardwareAcceleration()
setTimeout(()=>{console.log('timeout');app.exit(2)},90000)
app.whenReady().then(async()=>{
 const jobs=JSON.parse(fs.readFileSync(process.argv[process.argv.length-1],'utf8'))
 const win=new BrowserWindow({show:false,width:1400,height:1400,webPreferences:{offscreen:true}})
 for(const j of jobs){const svg=fs.readFileSync(j.svg,'utf8');const m=svg.match(/width="(\d+)" height="(\d+)"/);const W=+m[1],H=+m[2];win.setContentSize(W,H)
  const html=j.svg.replace(/\.svg$/,'.html');fs.writeFileSync(html,'<html><head><meta charset="utf-8"></head><body style="margin:0;background:#111">'+svg+'</body></html>')
  await win.loadFile(html);await new Promise(r=>setTimeout(r,300));const img=await win.webContents.capturePage({x:0,y:0,width:W,height:H});fs.writeFileSync(j.png,img.toPNG());console.log('wrote',j.png,img.getSize())}
 app.quit()})
