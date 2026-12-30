import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {windowLabel,remainingPercent,resetText} from './quota-display.mjs';
import {forecastText} from './forecast-text.mjs';
import {planText} from './plan-text.mjs';

const timestamp=1730947200;
const windowData=(windowDurationMins,usedPercent,resetsAt=timestamp)=>({windowDurationMins,usedPercent,resetsAt});
const normal={primary:windowData(300,25),secondary:windowData(10080,40,timestamp+86400)};
const unknown='刷新时间暂不可用';
const fullDate=new Date(timestamp*1000).toLocaleString();

function element(){
 return {textContent:'',children:[],attributes:{},style:{setProperty(k,v){this[k]=v}},classList:{toggle(){}},
  setAttribute(k,v){this.attributes[k]=v},append(...nodes){this.children.push(...nodes)},replaceChildren(){this.children=[]}};
}
function harness(filename){
 const elements=new Map(),select=s=>{if(!elements.has(s))elements.set(s,element());return elements.get(s)};
 const callbacks=[];
 const document={querySelector:select,createElement:element,body:element(),addEventListener(){}};
 const companion={onState:fn=>callbacks.push(fn),onNotice(){},getNotice:()=>Promise.resolve(null)};
 class App{
  set ontoolresult(fn){callbacks.push(s=>fn({structuredContent:s}))}
  connect(){return new Promise(()=>{})} // No host connection or account data.
 }
 const source=readFileSync(new URL(filename,import.meta.url),'utf8').replace(/^import .*;\r?\n/gm,'');
 runInNewContext(source,{document,window:{companion},App,forecastText,planText,windowLabel,remainingPercent,resetText},{filename});
 return {select,render(usage){callbacks.forEach(fn=>fn({usage}));}};
}
const desktop=()=>harness('./companion-renderer.js');
const widget=()=>harness('./widget-auto.js');

test('official 15-minute primary without secondary: actual desktop and panel renderers',()=>{
 const data={primary:windowData(15,25),secondary:null};
 const d=desktop(),w=widget();d.render(data);w.render(data);
 assert.equal(d.select('#short-label').textContent,'15 分钟刷新');
 assert.equal(d.select('#short').textContent,'75% 剩余');
 assert.equal(d.select('#weekly-quota').textContent,'—');
 assert.equal(d.select('#weekly-label').textContent,'辅助窗口刷新');
 assert.equal(d.select('#weekly-reset').textContent,'下次刷新：'+unknown);
 assert.match(d.select('.summary').children[0].textContent,/^15 分钟刷新/);
 assert.match(w.select('#windows').textContent,/^15 分钟限额剩余 75%/);
 assert.equal(w.select('#quota').textContent,'额度暂不可用');
});
test('null dates preserve remaining percentages without displaying the Unix epoch',()=>{
 const data={primary:windowData(300,25,null),secondary:windowData(10080,40,null)};
 const d=desktop(),w=widget();d.render(data);w.render(data);
 assert.equal(d.select('#short').textContent,'75% 剩余');
 assert.equal(d.select('#weekly-quota').textContent,'60% 剩余');
 for(const id of ['#reset','#weekly-reset'])assert.equal(d.select(id).textContent,'下次刷新：'+unknown);
 assert.equal(d.select('.summary').children[0].textContent,'五小时刷新：'+unknown);
 assert.equal(w.select('#windows').textContent,'五小时限额剩余 75% · 刷新：'+unknown);
 assert.equal(w.select('#quota').textContent,'周剩余 60%');
});
test('regular windows keep duration labels, percentages, and local timestamps',()=>{
 const d=desktop(),w=widget();d.render(normal);w.render(normal);
 assert.equal(d.select('#short-label').textContent,'五小时刷新');
 assert.equal(d.select('#weekly-label').textContent,'每周刷新');
 assert.equal(d.select('#quota-label').textContent,'周剩余');
 assert.equal(d.select('#reset').textContent,'下次刷新：'+fullDate);
 assert.equal(d.select('#weekly-reset').textContent,'下次刷新：'+new Date((timestamp+86400)*1000).toLocaleString());
 assert.equal(w.select('#windows').textContent,'五小时限额剩余 75% · 刷新：'+fullDate);
 assert.equal(w.select('#quota').textContent,'周剩余 60%');
});
test('unknown or nonweekly durations stay neutral or reflect API value, including after a normal snapshot',()=>{
 const d=desktop(),w=widget();d.render(normal);w.render(normal);
 const data={primary:windowData(null,25,0),secondary:windowData(120,40,-1)};
 d.render(data);w.render(data);
 assert.equal(d.select('#short-label').textContent,'主窗口刷新');
 assert.equal(d.select('#weekly-label').textContent,'2 小时刷新');
 assert.equal(d.select('#quota-label').textContent,'2 小时剩余');
 assert.match(d.select('#expand').attributes['aria-label'],/^2 小时额度剩余 60%/);
 assert.equal(w.select('#quota').textContent,'2 小时剩余 60%');
 assert.equal(w.select('#windows').textContent,'主窗口限额剩余 75% · 刷新：'+unknown);
});
test('invalid timestamps never format an epoch, invalid date, or numeric string',()=>{
 for(const value of [null,undefined,0,-1,NaN,Infinity,1e20,'1730947200']){
  assert.equal(resetText({resetsAt:value}),unknown);
  assert.equal(resetText({resetsAt:value},true),unknown);
 }
 assert.equal(remainingPercent({usedPercent:null}),null);
 assert.equal(windowLabel({windowDurationMins:null},'secondary'),'辅助窗口');
});
test('desktop HTML contains the dynamic label targets and neutral placeholders',()=>{
 const html=readFileSync(new URL('./companion.html',import.meta.url),'utf8');
 assert.match(html,/id="short-label">主窗口刷新</);
 assert.match(html,/id="weekly-label">辅助窗口刷新</);
 assert.match(html,/id="quota-label">辅助窗口剩余</);
});
