export function forecastText(f){
 if(f?.state!=='announced')return f?.message||'预告暂不可用';
 const when=new Date(f.deadline).toLocaleString();
 const time=f.window?.target_kind==='deadline'?`下一次额外赠送 reset：预计在 ${when} 之前（本地时间）；这是第三方解析的预告截止范围，尚无准确时刻；不是五小时或每周限额刷新。`:`下一次额外赠送 reset 预告时间：${when}（本地时间）。`;
 return (f.source?.at?'预告发布于 '+new Date(f.source.at).toLocaleString()+'（本地时间）。':'')+time+' '+(f.source?.summary||'')+'。套餐规则：若公告面向订阅用户且未限定套餐，默认全部订阅套餐适用；这是本插件的规划假设。';
}
