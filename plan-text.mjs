import {messageText} from './locale.mjs';
export function planText(p,locale='zh-CN'){
 if(locale==='en'){
  if(!p)return 'Waiting for an explicit advance announcement before planning usage.';
  const parts=[messageText(p.message,locale)];
  if(p.deadline)parts.push('Planning deadline: '+new Date(p.deadline).toLocaleString('en'));
  if(p.rows)parts.push(`${p.rows.length} available window segments (including the current remaining window)`);
  if(Number.isFinite(p.requiredPerWindow))parts.push(`To use the remaining quota: an average of ${p.requiredPerWindow.toFixed(1)} weekly quota percentage points per full short window`);
  if(Number.isFinite(p.low)&&Number.isFinite(p.high))parts.push(`Observed estimate: ${p.low.toFixed(1)}–${p.high.toFixed(1)} weekly quota percentage points usable; ${p.remaining.toFixed(1)} remaining`);
  if(p.naturalFirst)parts.push('The regular weekly reset comes first; this plan ends there');
  if(p.rows)parts.push('The capacity ceiling includes a final partial window; actual usage depends on task speed');
  return parts.filter(Boolean).join('. ');
 }
 if(!p)return '等待明确的提前预告，再安排使用节奏。';
 const parts=[p.message];
 if(p.deadline)parts.push('规划截止 '+new Date(p.deadline).toLocaleString());
 if(p.rows)parts.push(`可利用 ${p.rows.length} 个窗口段（含当前剩余窗口）`);
 if(Number.isFinite(p.requiredPerWindow))parts.push(`用完所需：每完整短窗口平均消耗 ${p.requiredPerWindow.toFixed(1)} 个周额度百分点`);
 if(Number.isFinite(p.low)&&Number.isFinite(p.high))parts.push(`观测估计可消耗 ${p.low.toFixed(1)}–${p.high.toFixed(1)} / 剩余 ${p.remaining.toFixed(1)} 个周额度百分点`);
 if(p.naturalFirst)parts.push('正常周重置先到，本轮计划在该处截止');
 if(p.rows)parts.push('容量上限包含未满五小时的最后窗口；实际能否用满取决于任务速度');
 return parts.join('。');
}
