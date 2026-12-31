const {app, BrowserWindow,nativeImage}=require('electron');
const fs=require('node:fs');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const root=path.resolve(__dirname,'../..');
const out=path.join(root,'assets/promo-components-v3');
fs.mkdirSync(path.join(root,'.cache/promo-render-profile'),{recursive:true});
app.setPath('userData',path.join(root,'.cache/promo-render-profile'));
app.commandLine.appendSwitch('lang','zh-CN');
const settle=()=>new Promise(r=>setTimeout(r,180));
async function viewport(w,width,height,scale){
  w.webContents.debugger.attach('1.3');
  await w.webContents.debugger.sendCommand('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:scale,mobile:false});
}
async function screenshot(w){
  const {data}=await w.webContents.debugger.sendCommand('Page.captureScreenshot',{format:'png',captureBeyondViewport:true});
  return nativeImage.createFromBuffer(Buffer.from(data,'base64'));
}
app.whenReady().then(async()=>{
  fs.mkdirSync(out,{recursive:true});
  const {capacity}=await import(pathToFileURL(path.join(root,'engine.mjs')).href);
  const now=Date.parse('2026-12-29T12:00:00+08:00');
  const usage={primary:{usedPercent:35,resetsAt:Date.parse('2026-12-29T15:00:00+08:00')/1000,windowDurationMins:300},secondary:{usedPercent:20,resetsAt:Date.parse('2027-01-02T12:00:00+08:00')/1000}};
  const forecast={state:'announced',deadline:'2026-12-29T20:00:00+08:00',window:{target_kind:'deadline'},source:{at:'2026-12-29T11:00:00+08:00',summary:'演示预告，不代表真实公告'}};
  const state={at:new Date(now).toISOString(),usage,forecast,plan:capacity(usage,forecast.deadline,null,now)};
  fs.writeFileSync(path.join(out,'demo-state.json'),JSON.stringify({now,state},null,2));
  const w=new BrowserWindow({width:340,height:500,frame:false,show:false,transparent:true,webPreferences:{offscreen:true,backgroundThrottling:false,preload:path.join(__dirname,'preload.cjs'),contextIsolation:true,sandbox:false}});
  const errors=[];
  w.webContents.on('console-message',e=>{if(e.level==='error'){errors.push(e.message);console.error(e.message)}});
  await w.loadFile(path.join(root,'companion.html'));
  w.webContents.setZoomFactor(1);
  await viewport(w,340,500,3);
  console.log('Component loaded');
  await settle();
  await w.webContents.executeJavaScript(`window.promo.setState(${JSON.stringify(state)});document.querySelector('#expand').click()`);
  await settle();
  async function capture(name,selector){
    let bounds;
    if(selector){
      bounds=await w.webContents.executeJavaScript(`(()=>{const e=document.querySelector(${JSON.stringify(selector)});e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();const d=document.querySelector('#details').getBoundingClientRect();if(r.top<d.top||r.bottom>d.bottom)throw Error(JSON.stringify({r:r.toJSON(),d:d.toJSON()})+' Component clipped: '+${JSON.stringify(selector)});return {x:r.x,y:r.y,width:r.width,height:r.height}})()`);
      await settle();
    }
    console.log('Capturing '+name);
    let image=await screenshot(w);
    if(bounds){const scale=image.getSize().width/340;image=image.crop({x:Math.round(bounds.x*scale),y:Math.round(bounds.y*scale),width:Math.floor(bounds.width*scale),height:Math.floor(bounds.height*scale)});}
    fs.writeFileSync(path.join(out,name+'.png'),image.toPNG());
  }
  await capture('component-overview');
  await w.webContents.executeJavaScript("document.querySelector('.plan-disclosure').open=true");
  await capture('component-planning','.plan-disclosure');
  const notice={key:'demo-only',forecast,receivedAt:new Date(now).toISOString(),acknowledgedAt:null};
  await w.webContents.executeJavaScript(`window.promo.setNotice(${JSON.stringify(notice)})`);
  await capture('component-unread','.notice-box');
  await w.webContents.executeJavaScript("document.querySelector('.notice-box button').click()");
  await settle();
  await capture('component-acknowledged','.notice-box');
  const check=await w.webContents.executeJavaScript("JSON.stringify({cards:document.querySelectorAll('.reset-card').length,acknowledged:!document.body.classList.contains('has-unread'),buttonHidden:document.querySelector('.notice-box button').hidden,overflow:document.documentElement.scrollWidth>innerWidth})");
  const poster=new BrowserWindow({width:1920,height:1080,frame:false,show:false,webPreferences:{offscreen:true,backgroundThrottling:false}});
  await poster.loadFile(path.join(__dirname,'poster.html'));
  await viewport(poster,1920,1080,2);
  for(const [id,name] of [['overview','01-overview'],['planning','02-planning'],['confirmation','03-confirmation']]){
    await poster.loadFile(path.join(__dirname,'poster.html'),{query:{view:id}});
    poster.webContents.setZoomFactor(1);
    await poster.webContents.executeJavaScript('document.fonts.ready');
    const icons=fs.readFileSync(path.join(root,'companion.html'),'utf8').match(/<svg[\s\S]*?<\/svg>/g);
    await poster.webContents.executeJavaScript(`document.querySelectorAll('[data-icon]').forEach((e,i)=>e.innerHTML=${JSON.stringify(icons)}[i]);document.querySelectorAll('[data-weekly]').forEach(e=>e.textContent=${JSON.stringify((100-usage.secondary.usedPercent)+'%')});document.querySelectorAll('[data-windows]').forEach(e=>e.textContent=${JSON.stringify(state.plan.rows.length+' 段')})`);
    await settle();
    const size=await poster.webContents.executeJavaScript('JSON.stringify({width:innerWidth,height:innerHeight,overflow:document.documentElement.scrollWidth>innerWidth||document.documentElement.scrollHeight>innerHeight})');
    console.log(id,size);
    const result=await screenshot(poster);
    if(result.getSize().width!==3840||result.getSize().height!==2160)throw Error('Unexpected poster dimensions');
    fs.writeFileSync(path.join(out,name+'.png'),result.toPNG());
    fs.writeFileSync(path.join(out,name+'-preview.png'),result.resize({width:1280}).toPNG());
  }
  fs.writeFileSync(path.join(out,'validation.json'),JSON.stringify({component:JSON.parse(check),rendererErrors:errors,sourceFiles:['companion.html','companion.css','companion-renderer.js','engine.mjs'],resolution:'3840 × 2160'},null,2));
  console.log(check);console.log('Saved to '+out);app.quit();
}).catch(e=>{console.error(e);app.exit(1)});

