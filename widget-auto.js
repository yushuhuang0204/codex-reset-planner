import {forecastText} from './forecast-text.mjs';
import {planText} from './plan-text.mjs';
import {initialLocale,saveLocale,messageText} from './locale.mjs';
import {App} from '@modelcontextprotocol/ext-apps';
let locale=initialLocale(),state=null,status=null;
const t=(zh,en)=>locale==='en'?en:zh;
const date=v=>new Date(v).toLocaleString(locale);
document.body.innerHTML='<main><header><small id="brand"></small><button id="language" style="float:right"></button><h1 id="heading"></h1><h2 id="quota"></h2><p id="windows"></p><button id="refresh"></button> <button id="float"></button></header><section><h2 id="capacity"></h2><p id="message"></p><article id="plan"></article><p id="time"></p></section><footer><a href="https://codex-reset.com/" target="_blank" rel="noreferrer">Data: codex-reset.com</a> · <span id="note"></span></footer></main>';
const $=s=>document.querySelector(s),app=new App({name:'Reset Planner',version:'0.2.0'});
function render(s){
 state=s;
 $('#quota').textContent=s.usage?.secondary?t('周剩余 ','Weekly quota left: ')+(100-s.usage.secondary.usedPercent)+'%':messageText(s.usageError,locale)||t('额度暂不可用','Quota unavailable');
 $('#windows').textContent=s.usage?.primary?t('五小时限额剩余 ','5-hour quota left: ')+(100-s.usage.primary.usedPercent)+'%'+t(' · 刷新 ',' · Refresh: ')+date(s.usage.primary.resetsAt*1000):'';
 $('#message').textContent=forecastText(s.forecast,locale)||messageText(s.message,locale)||'';
 $('#time').textContent=s.at?t('检查时间 ','Checked at ')+date(s.at):'';
 const p=s.plan;$('#plan').textContent=planText(p,locale);
 for(const row of p?.rows||[]){const el=document.createElement('p');el.textContent=date(row.at)+t(' · 可利用 ',' · Available: ')+(row.fraction*100).toFixed(0)+t('% 短窗口','% of a short window');$('#plan').append(el)}
}
function showStatus(){if(status)$('#message').textContent={connection:t('请从 Codex 插件入口连接实时状态。','Connect through the Codex plugin to view live status.'),offline:t('离线预览：未连接宿主','Offline preview: host not connected'),float:t('悬浮窗启动失败','Unable to open the desktop companion')}[status]}
function applyLanguage(){
 document.documentElement.lang=locale;
 $('#brand').textContent=t('RESET PLANNER · 自动读取','RESET PLANNER · LIVE QUOTA');
 $('#heading').textContent=t('为下一次重置提前安排','Plan before the next reset');
 $('#language').textContent=locale==='en'?'中文':'EN';$('#language').ariaLabel=t('Switch to English','切换为中文');
 $('#refresh').textContent=t('刷新','Refresh');$('#float').textContent=t('显示桌面悬浮窗','Show desktop companion');
 $('#capacity').textContent=t('全天运行 · 理论上限','Continuous use · Theoretical ceiling');$('#note').textContent=t('不自动启动任务','Does not start tasks');
 if(state)render(state);else $('#quota').textContent=t('连接账户…','Connecting to account…');showStatus();
}
async function refresh(){try{const r=await app.callServerTool({name:'show_reset_planner',arguments:{}});if(r.isError||!r.structuredContent)throw Error('Unavailable');status=null;render(r.structuredContent)}catch{status='connection';showStatus()}}
app.ontoolresult=r=>{status=null;render(r.structuredContent||{})};
app.connect().then(()=>{refresh();setInterval(()=>{if(!document.hidden)refresh()},60000)}).catch(()=>{status='offline';showStatus()});
$('#language').onclick=()=>{locale=locale==='en'?'zh-CN':'en';saveLocale(locale);applyLanguage()};
$('#refresh').onclick=refresh;$('#float').onclick=async()=>{try{const r=await app.callServerTool({name:'show_reset_companion',arguments:{}});if(r.isError)throw Error('Unavailable')}catch{status='float';showStatus()}};
applyLanguage();
