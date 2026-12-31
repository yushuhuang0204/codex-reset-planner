import {forecastText} from './forecast-text.mjs';
import {planText} from './plan-text.mjs';
import {initialLocale,saveLocale,messageText} from './locale.mjs';
const $=s=>document.querySelector(s);
let expanded=false,locale=initialLocale(),currentState=null,currentNotice=null;
const t=(zh,en)=>locale==='en'?en:zh;
const date=v=>new Date(v).toLocaleString(locale);
const time=(v,options)=>new Date(v).toLocaleTimeString(locale,options);
async function toggle(value){expanded=value;await window.companion.expand(value);$('#details').hidden=!value;document.body.classList.toggle('expanded',value);$('#expand').setAttribute('aria-expanded',String(value));$('#chevron').textContent=value?'⌃':'⌄'}
$('#expand').onclick=()=>toggle(!expanded);
$('#close').onclick=()=>window.companion.close();
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&expanded)toggle(false)});
$('#source').onclick=e=>{e.preventDefault();window.companion.openSource()};
const next=document.createElement('div');next.className='next-refresh';$('.summary').append(next);
const unread=document.createElement('span');unread.className='unread-label';$('h1').append(unread);
const noticeBox=document.createElement('section');noticeBox.className='notice-box';noticeBox.hidden=true;
const noticeTitle=document.createElement('strong'),noticeText=document.createElement('p'),ackButton=document.createElement('button');
noticeBox.append(noticeTitle,noticeText,ackButton);$('#notice-slot').append(noticeBox);
function renderState(s){
 currentState=s;
 const p=s.usage?.primary,w=s.usage?.secondary,percent=w?Math.max(0,Math.min(100,100-w.usedPercent)):null;
 $('#quota').textContent=s.paused?'Ⅱ':percent===null?'—':percent+'%';
 $('.ring').style.setProperty('--fill',(s.paused?0:percent||0)+'%');
 $('#expand').setAttribute('aria-label',t(`周额度剩余 ${percent===null?'未知':percent+'%'}，展开或收起计划`,`Weekly quota left: ${percent===null?'unknown':percent+'%'}. Expand or collapse details`));
 $('#badge').textContent=s.paused?t('Codex 已关闭 · 暂停','Codex closed · Paused'):s.forecast?.state==='announced'?t('额外赠送 reset · 有预告','Extra reset · Announced'):s.error||s.usageError?t('连接暂不可用','Connection unavailable'):s.forecast?.state==='none'?t('额外 reset · 暂无预告','Extra reset · No announcement'):t('预告待核实','Forecast unverified');
 $('#short').textContent=p?(100-p.usedPercent)+t('% 剩余','% left'):'—';
 $('#bar').style.width=p?Math.max(0,100-p.usedPercent)+'%':'0%';
 $('#reset').textContent=p?t('下次刷新：','Next refresh: ')+date(p.resetsAt*1000):'';
 $('#message').textContent=s.paused?t('监测已暂停，Codex 运行后自动恢复。','Monitoring is paused and resumes when Codex runs.'):[forecastText(s.forecast,locale),messageText(s.error||s.usageError,locale)].filter(Boolean).join(t('；','; '))||t('预告暂不可用','Forecast unavailable');
 $('#plan').textContent=s.forecast?.state==='announced'&&!s.plan?t('已有赠送预告；等待账户读取恢复后生成规划。','An extra reset is announced. Planning will resume when account data is available.'):planText(s.plan,locale);
 $('#schedule').replaceChildren();
 for(const r of s.plan?.rows?.slice(0,12)||[]){const li=document.createElement('li');li.textContent=date(r.at)+t(' · 可用 ',' · Available: ')+Math.round(r.fraction*100)+t('% 短窗口','% of a short window');$('#schedule').append(li)}
 $('#updated').textContent=s.at?t('检查于 ','Checked at ')+time(s.at):'';
 next.textContent=s.paused?'':p?t('五小时刷新 ','5-hour refresh ')+time(p.resetsAt*1000,{hour:'2-digit',minute:'2-digit'}):t('额度读取失败，正在重试','Quota unavailable; retrying');
 $('#weekly-quota').textContent=percent===null?'—':percent+t('% 剩余','% left');
 $('#weekly-bar').style.width=(percent??0)+'%';
 $('#weekly-reset').textContent=w?t('下次刷新：','Next refresh: ')+date(w.resetsAt*1000):t('刷新时间暂不可用','Refresh time unavailable');
 $('#last-reset').textContent=s.forecast?.lastResetAt?t('最近额外 reset｜来源公告记录：','Latest extra reset | Source record: ')+date(s.forecast.lastResetAt)+t('。不代表本账户准确到账时刻。','. This is not the exact reset time for your account.'):t('最近额外 reset｜暂无来源记录','Latest extra reset | No source record');
}
function renderNotice(n){
 currentNotice=n;const pending=!!n&&!n.acknowledgedAt;
 unread.textContent=pending?t(' · 未读',' · Unread'):'';
 document.body.classList.toggle('has-unread',pending);noticeBox.hidden=!n;
 ackButton.textContent=t('我已知晓','Acknowledge');
 if(!n)return;
 const expired=Date.parse(n.forecast.deadline)<=Date.now();
 noticeTitle.textContent=(pending?t('待确认','Awaiting acknowledgment'):t('已知晓','Acknowledged'))+t(' · 额外赠送 reset',' · Extra reset')+(expired?t('（历史预告）',' (past announcement)'):'');
 noticeText.textContent=forecastText(n.forecast,locale)+(expired?t(' 该预告范围已结束；实际是否执行请查看来源记录。',' This forecast window has ended. Check the source record to confirm whether it occurred.'):'');
 ackButton.hidden=!pending;
}
function applyLanguage(){
 document.documentElement.lang=locale;document.title=t('Reset Planner · 桌面伴侣','Reset Planner · Desktop companion');
 $('#drag-label').textContent=t('◴ RESET PLANNER · 拖动','◴ RESET PLANNER · DRAG');
 $('#language').textContent=locale==='en'?'中文':'EN';
 $('#language').title=$('#language').ariaLabel=t('Switch to English','切换为中文');
 $('#close').title=$('#close').ariaLabel=t('隐藏浮窗，继续后台监测','Hide window; keep monitoring');
 $('.label').textContent=t('周剩余','Weekly left');$('#heading').textContent=t('额度与重置','Quota & resets');
 ['五小时刷新','每周刷新','额外赠送 reset'].forEach((zh,i)=>$('#card-title-'+i).textContent=t(zh,['5-hour refresh','Weekly refresh','Extra reset'][i]));
 $('.section-caption').textContent=t('独立于五小时与每周常规刷新','Separate from regular 5-hour and weekly refreshes');
 $('.plan-disclosure>summary').textContent=t('重置前用量规划','Plan usage before reset');
 $('#capacity-note').textContent=t('全天运行的容量上限 · 不自动执行任务','Continuous-use capacity ceiling · Does not run tasks');
 if(currentState)renderState(currentState);else{$('#badge').textContent=t('正在连接 Codex','Connecting to Codex');$('#message').textContent=t('正在读取…','Loading…');$('#expand').ariaLabel=t('展开或收起计划','Expand or collapse details')}
 renderNotice(currentNotice);
}
$('#language').onclick=async()=>{const value=locale==='en'?'zh-CN':'en';$('#language').disabled=true;try{if(window.companion.setLanguage)await window.companion.setLanguage(value);locale=value;saveLocale(locale);applyLanguage()}finally{$('#language').disabled=false}};
ackButton.onclick=async()=>{if(!currentNotice)return;ackButton.disabled=true;try{renderNotice(await window.companion.acknowledgeNotice(currentNotice.key))}finally{ackButton.disabled=false}};
window.companion.onState(renderState);window.companion.onNotice(renderNotice);
if(window.companion.getLanguage){locale=await window.companion.getLanguage();saveLocale(locale)}
applyLanguage();window.companion.getNotice().then(renderNotice);
