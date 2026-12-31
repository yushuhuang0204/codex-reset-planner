const {app,BrowserWindow}=require('electron');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'../..');
const out=path.join(root,'assets/readme-en');
fs.mkdirSync(path.join(root,'.cache/readme-en-render'),{recursive:true});
app.setPath('userData',path.join(root,'.cache/readme-en-render'));
app.disableHardwareAcceleration();
console.log('Renderer starting');
app.whenReady().then(async()=>{
  console.log('Electron ready');
  fs.mkdirSync(out,{recursive:true});
  const w=new BrowserWindow({width:1920,height:1080,frame:false,show:false,webPreferences:{offscreen:true,backgroundThrottling:false}});
  await w.loadFile(path.join(__dirname,'poster-en.html'));
  w.webContents.debugger.attach('1.3');
  await w.webContents.debugger.sendCommand('Emulation.setDeviceMetricsOverride',{width:1920,height:1080,deviceScaleFactor:1,mobile:false});
  const icons=fs.readFileSync(path.join(root,'companion.html'),'utf8').match(/<svg[\s\S]*?<\/svg>/g);
  const validation=[];
  for(const [id,name] of [['overview','01-overview'],['planning','02-planning'],['confirmation','03-confirmation']]){
    await w.loadFile(path.join(__dirname,'poster-en.html'),{query:{view:id}});
    await w.webContents.executeJavaScript('document.fonts.ready');
    await w.webContents.executeJavaScript(`document.querySelectorAll('[data-icon]').forEach((e,i)=>e.innerHTML=${JSON.stringify(icons)}[i])`);
    const result=await w.webContents.executeJavaScript(`(()=>{const main=document.querySelector('.poster:not([hidden])');return {view:${JSON.stringify(id)},chinese:/[\u3400-\u9fff]/.test(main.innerText),overflow:[...main.querySelectorAll('*')].filter(e=>e.scrollWidth>e.clientWidth+2&&getComputedStyle(e).display!=='inline').map(e=>e.className||e.tagName)}})()`);
    validation.push(result);
    await new Promise(r=>setTimeout(r,200));
    const {data}=await w.webContents.debugger.sendCommand('Page.captureScreenshot',{format:'png'});
    fs.writeFileSync(path.join(out,name+'.png'),Buffer.from(data,'base64'));
  }
  fs.writeFileSync(path.join(out,'validation.json'),JSON.stringify(validation,null,2));
  console.log(JSON.stringify(validation));
  app.quit();
}).catch(e=>{console.error(e);app.exit(1)});
