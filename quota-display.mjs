// API window positions do not specify their duration. Keep the observed duration
// separate from planning assumptions, and never turn a missing timestamp into 1970.
export function windowLabel(window, position) {
 const minutes=window?.windowDurationMins;
 if(minutes===300)return '五小时';
 if(minutes===10080)return '每周';
 if(Number.isFinite(minutes)&&minutes>0){
  if(minutes%1440===0)return `${minutes/1440} 天`;
  if(minutes%60===0)return `${minutes/60} 小时`;
  return `${minutes} 分钟`;
 }
 return position==='secondary'?'辅助窗口':'主窗口';
}

export function remainingPercent(window){
 const used=window?.usedPercent;
 return Number.isFinite(used)?Math.max(0,Math.min(100,100-used)):null;
}

export function resetText(window, timeOnly=false){
 const seconds=window?.resetsAt;
 if(!Number.isFinite(seconds)||seconds<=0)return '刷新时间暂不可用';
 const date=new Date(seconds*1000);
 if(!Number.isFinite(date.getTime()))return '刷新时间暂不可用';
 return timeOnly?date.toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'}):date.toLocaleString();
}
