export function signal(data, now=Date.now()) {
 const age=now-Date.parse(data.updated_at), s=data.official_signal;
 if(!Number.isFinite(age)||age>300000||age< -60000) return {state:'stale',message:'来源数据过期，暂停预告规划'};
 if(!s||s.active===false) return {state:'none',message:'暂无明确的未来重置预告；概率预测不作为用量计划依据'};
 const w=s.window, end=Date.parse(w?.target_at||w?.end_at);
 if(!Number.isFinite(end)||end<=now) return {state:'unknown',message:'预告时间不明确或已过期，请核对原文'};
 return {state:'announced',message:'发现未来预告；适用套餐及额度范围仍需核对',deadline:new Date(end).toISOString(),window:w,source:s};
}
export function plan(p, now=Date.now()) {
 for(const k of ['remaining','currentWindow','windowCapacity','rate','availableHours']) if(!Number.isFinite(p[k])||p[k]<0) throw Error('请输入有效非负数：'+k);
 if(p.rate===0||p.windowCapacity===0) throw Error('消耗速度和窗口容量必须大于 0');
 const end=Math.min(Date.parse(p.deadline),p.naturalReset?Date.parse(p.naturalReset):Infinity);
 let next=Date.parse(p.nextWindow);
 if(!Number.isFinite(end)||end<=now||!Number.isFinite(next)||next<=now) throw Error('截止时间和下次窗口刷新必须在未来');
 if(p.currentWindow>p.windowCapacity) throw Error('当前窗口剩余不能超过完整窗口容量');
 let left=p.remaining, hours=p.availableHours, start=now; const rows=[];
 while(start<end&&left>0&&hours>0&&rows.length<200) {
  const stop=Math.min(next,end), budget=rows.length===0?p.currentWindow:p.windowCapacity;
  const work=Math.min((stop-start)/3600000,hours,budget/p.rate,left/p.rate);
  const amount=Math.max(0,work*p.rate); rows.push({start:new Date(start).toISOString(),end:new Date(stop).toISOString(),amount,hours:work});
  left-=amount; hours-=work;start=stop;next+=5*3600000;
 }
 return {usable:p.remaining-left,unused:left,rows,deadline:new Date(end).toISOString(),note:'估算上限：按最早可工作时段安排；全部输入须使用同一额度单位。自然重置先发生时计划在该处结束。'};
}
