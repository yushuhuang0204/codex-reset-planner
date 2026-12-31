export function resolveLocale(saved, system='en') {
  return saved==='en'||saved==='zh-CN' ? saved : /^zh\b/i.test(system) ? 'zh-CN' : 'en';
}
export function initialLocale() {
  let saved;
  try { saved=localStorage.getItem('reset-planner-language'); } catch {}
  return resolveLocale(saved,globalThis.navigator?.language);
}
export function saveLocale(locale) {
  try { localStorage.setItem('reset-planner-language',locale); } catch {}
}
const messages={
 '当前套餐不适用双窗口模型':'The two-window model does not apply to this plan',
 '额度数据不完整，等待账户刷新':'Quota data is incomplete; waiting for an account refresh',
 '等待账户刷新或有效期限':'Waiting for an account refresh or a valid deadline',
 '当前窗口已用满，截止前没有下一次刷新；无法继续使用本轮额度':'The current window is exhausted and no refresh occurs before the deadline; no more quota is available this cycle',
 '即使窗口用满，预计仍用不完':'Even with full windows, some weekly quota is estimated to remain',
 '按观测换算，理论上可以用完':'Observed usage rates suggest the remaining quota could theoretically be used',
 '估算区间跨越目标，暂无法确定':'The estimate spans the target; the outcome is uncertain',
 '正在自动积累消耗样本，尚不能把短窗口换算为周额度':'Collecting usage observations; there is not yet enough data to convert short-window usage to weekly quota',
 '来源数据过期，暂停预告规划':'Source data is stale; forecast-based planning is paused',
 '暂无明确的未来重置预告；概率预测不作为用量计划依据':'No explicit future reset announcement; probability estimates are not used for usage planning',
 '预告时间不明确或已过期，请核对原文':'The announced time is unclear or has passed; check the original source',
 '预告来源暂不可用':'The forecast source is temporarily unavailable',
 '预告暂不可用':'Forecast unavailable',
 '暂无法获取数据':'Data is temporarily unavailable'
};
export function messageText(message,locale='zh-CN') {
  if(!message)return '';
  if(locale!=='en')return message;
  if(messages[message])return messages[message];
  if(message.startsWith('无法读取账户：'))return 'Unable to read account data. Check that Codex is running and signed in.';
  return /[\u3400-\u9fff]/.test(message)?'Additional diagnostic (original): '+message:message;
}
