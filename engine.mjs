import {readUsage} from './usage.mjs';import {signal} from './planner.mjs';import {mkdir,readFile,writeFile} from 'node:fs/promises';import {createHash} from 'node:crypto';
const dir=new URL('./.cache/',import.meta.url);let pending;
export function estimate(samples,now=Date.now()){
 const rates=[];for(let i=1;i<samples.length;i++){const a=samples[i-1],b=samples[i];if(a.primary.resetsAt!==b.primary.resetsAt||a.secondary.resetsAt!==b.secondary.resetsAt||b.at-a.at>600000)continue;const x=b.primary.usedPercent-a.primary.usedPercent,y=b.secondary.usedPercent-a.secondary.usedPercent;if(x>=3&&y>=2)rates.push([Math.max(0,y-1)/(x+1)*100,(y+1)/(x-1)*100])}
 return rates.length?{low:Math.min(...rates.map(x=>x[0])),high:Math.max(...rates.map(x=>x[1])),samples:rates.length}:null;
}
export function capacity(limits,deadline,ratio,now=Date.now()){
 const p=limits?.primary,s=limits?.secondary;if(!p||!s||p.windowDurationMins!==300)return {message:'当前套餐不适用双窗口模型'};
 if([p,s].some(w=>!Number.isFinite(w.usedPercent)||w.usedPercent<0||w.usedPercent>100||!Number.isFinite(w.resetsAt)))return {message:'额度数据不完整，等待账户刷新'};
 if(ratio&&(!Number.isFinite(ratio.low)||!Number.isFinite(ratio.high)||ratio.low<0||ratio.high<ratio.low))ratio=null;
 const end=Math.min(Date.parse(deadline),s.resetsAt*1000);if(!Number.isFinite(end)||end<=now||p.resetsAt*1000<=now)return {message:'等待账户刷新或有效期限'};
 const rows=[{at:new Date(now).toISOString(),fraction:(100-p.usedPercent)/100}];for(let t=p.resetsAt*1000;t<end&&rows.length<200;t+=300*60000)rows.push({at:new Date(t).toISOString(),fraction:1});
 const total=rows.reduce((a,b)=>a+b.fraction,0),remaining=100-s.usedPercent;
 if(total<=0)return {rows,remaining,requiredPerWindow:null,message:'当前窗口已用满，截止前没有下一次刷新；无法继续使用本轮额度'};
 return {rows,remaining,deadline:new Date(end).toISOString(),naturalFirst:s.resetsAt*1000<Date.parse(deadline),requiredPerWindow:remaining/total,low:ratio?Math.min(remaining,total*ratio.low):null,high:ratio?Math.min(remaining,total*ratio.high):null,message:ratio?(total*ratio.high<remaining?'即使窗口用满，预计仍用不完':total*ratio.low>=remaining?'按观测换算，理论上可以用完':'估算区间跨越目标，暂无法确定'):'正在自动积累消耗样本，尚不能把短窗口换算为周额度'};
}
export async function snapshot(){if(pending)return pending;pending=collect().finally(()=>pending=null);return pending}
async function collect(){await mkdir(dir,{recursive:true});const file=new URL('state.json',dir);let old={samples:[]};try{old=JSON.parse(await readFile(file,'utf8'))}catch{}if(old.at&&Date.now()-old.at<60000&&old.public?.usage&&!old.public.usageError&&old.public.forecast?.state!=='unavailable')return old.public;
 const [u,f]=await Promise.allSettled([readUsage(),fetch('https://codex-reset.com/api/forecast',{headers:{'User-Agent':'reset-planner/0.2 (local personal prototype)'},signal:AbortSignal.timeout(10000)}).then(async r=>{if(!r.ok)throw Error('HTTP '+r.status);return r.json()})]);
 const out={at:new Date().toISOString(),usage:null,forecast:f.status==='fulfilled'?{...signal(f.value),updatedAt:f.value.updated_at,lastResetAt:f.value.last_reset_at}:{state:'unavailable',message:'预告来源暂不可用'},plan:null};let samples=old.samples||[],account=old.account;
 if(u.status==='fulfilled'){const v=u.value;const key=createHash('sha256').update(v.account||'unknown').digest('hex');if(key!==account)samples=[];account=key;out.usage=v.limits;if(v.limits?.primary&&v.limits?.secondary)samples.push({at:v.at,primary:v.limits.primary,secondary:v.limits.secondary});samples=samples.filter(s=>Date.now()-s.at<7*86400000).slice(-10080);out.ratio=estimate(samples);if(out.forecast.deadline)out.plan=capacity(v.limits,out.forecast.deadline,out.ratio)}else out.usageError='无法读取账户：'+u.reason.message;
 await writeFile(file,JSON.stringify({at:Date.now(),account,samples,public:out}));return out;
}
