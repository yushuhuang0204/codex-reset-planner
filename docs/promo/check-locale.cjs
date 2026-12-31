const {app,BrowserWindow}=require('electron');
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'../..'),out=path.join(root,'.cache/locale-review');
fs.mkdirSync(out,{recursive:true});app.setPath('userData',path.join(out,'profile'));app.disableHardwareAcceleration();
app.whenReady().then(async()=>{
 const w=new BrowserWindow({width:280,height:130,frame:false,show:false,webPreferences:{offscreen:true,backgroundThrottling:false,preload:path.join(__dirname,'preload.cjs'),contextIsolation:true,sandbox:false}});
 const errors=[];w.webContents.on('console-message',e=>{if(e.level==='error')errors.push(e.message)});
 await w.loadFile(path.join(root,'companion.html'));
 const run=code=>w.webContents.executeJavaScript(code);
 const now=Date.parse('2026-12-29T12:00:00+08:00');
 const forecast={state:'announced',deadline:'2026-12-29T20:00:00+08:00',window:{target_kind:'deadline'}};
 const state={at:new Date(now).toISOString(),usage:{primary:{usedPercent:35,resetsAt:now/1000+3600},secondary:{usedPercent:20,resetsAt:now/1000+7200}},forecast};
 await run(`localStorage.setItem('reset-planner-language','en')`);await w.reload();
 await new Promise(r=>w.webContents.once('did-finish-load',r));
 await run(`window.promo.setState(${JSON.stringify(state)});window.promo.setNotice(${JSON.stringify({key:'demo-only',forecast,acknowledgedAt:null})})`);
 const checks=[];
 async function capture(name){
  await new Promise(r=>setTimeout(r,100));
  const data=await run(`(()=>{const main=document.querySelector('main');return {lang:document.documentElement.lang,body:document.body.innerText,mainBottom:main.getBoundingClientRect().bottom,height:innerHeight,horizontal:document.documentElement.scrollWidth>innerWidth,vertical:document.documentElement.scrollHeight>innerHeight}})()`);
  checks.push({name,...data});fs.writeFileSync(path.join(out,name+'.png'),(await w.webContents.capturePage()).toPNG());
 }
 await capture('en-collapsed');
 w.setSize(340,500);await run(`document.querySelector('#expand').click()`);await capture('en-expanded');
 await run(`document.querySelector('.notice-box button').click()`);await new Promise(r=>setTimeout(r,100));
 if(!await run(`document.querySelector('.notice-box button').hidden && !document.body.classList.contains('has-unread')`))throw Error('Acknowledgment failed');
 await run(`document.querySelector('#language').click()`);await capture('zh-expanded');
 await run(`document.querySelector('#language').click()`);
 w.reload();await new Promise(r=>w.webContents.once('did-finish-load',r));
 if(await run('document.documentElement.lang')!=='en')throw Error('Language preference not restored');
 for(const s of [{paused:true},{error:'暂无法获取数据'},{forecast:{state:'stale',message:'来源数据过期，暂停预告规划'}}]){
  await run(`window.promo.setState(${JSON.stringify(s)})`);
  const text=await run(`document.querySelector('#badge').textContent+' '+document.querySelector('#message').textContent`);
  if(/[\u3400-\u9fff]/.test(text))throw Error('Untranslated status: '+text);
 }
 fs.writeFileSync(path.join(out,'validation.json'),JSON.stringify({checks,errors},null,2));
 console.log(JSON.stringify(checks.map(({body,...x})=>x)));console.log('Renderer errors:',errors);
 if(checks.some(x=>x.horizontal||x.vertical||x.mainBottom>x.height)||errors.length)throw Error('Layout or renderer error');
 w.setSize(760,700);await w.loadFile(path.join(root,'dist/widget.html'));
 if(await run('document.documentElement.lang')!=='en')throw Error('Panel language initialization failed');
 await run(`document.querySelector('#language').click()`);
 if(await run(`document.querySelector('#refresh').textContent`)!=='刷新')throw Error('Panel language switch failed');
 await run(`document.querySelector('#language').click()`);
 if(await run(`document.querySelector('#float').textContent`)!=='Show desktop companion')throw Error('Panel English button failed');
 console.log('Embedded panel language controls passed');
 app.quit();
}).catch(e=>{console.error(e);app.exit(1)});
