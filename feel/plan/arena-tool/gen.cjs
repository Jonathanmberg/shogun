const {app,BrowserWindow}=require('electron'),fs=require('fs'),path=require('path')
setTimeout(()=>app.exit(0),120000)
app.whenReady().then(async()=>{try{
 const w=new BrowserWindow({width:1600,height:1200,show:false,webPreferences:{partition:'arena-plan-'+Date.now()}})
 w.webContents.on('console-message',e=>console.log('[page]',e.message.slice(0,300)))
 await w.loadFile(path.join(__dirname,'draw.html'))
 const T=fs.readFileSync(path.join(__dirname,'terrain.json'),'utf8'),out=process.argv[process.argv.length-1]
 for(const k of ['greed','wrath','envy','gluttony','sloth','lust','pride','shogun']){const d=await w.webContents.executeJavaScript(`render(${JSON.stringify(k)},${T})`);fs.writeFileSync(path.join(out,'arena-'+k+'.png'),Buffer.from(d.split(',')[1],'base64'));console.log('saved',k)}
}catch(e){console.log('ERR',e.message)}app.exit(0)})
