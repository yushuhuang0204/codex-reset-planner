const {contextBridge}=require('electron');
const {acknowledge}=require('../../notice-state.cjs');
const now=Date.parse('2026-12-29T12:00:00+08:00');
let notice=null;const states=[],notices=[];
// A fixed clock makes the archived demo reproducible; never reads account data.
contextBridge.exposeInMainWorld('promo',{
  setState:s=>states.forEach(fn=>fn(s)),
  setNotice:n=>{notice=n;notices.forEach(fn=>fn(n))}
});
contextBridge.exposeInMainWorld('companion',{
  expand:async()=>{},close:()=>{},openSource:()=>{},
  onState:fn=>states.push(fn),onNotice:fn=>notices.push(fn),getNotice:async()=>notice,
  acknowledgeNotice:async key=>{notice=acknowledge(notice,key,now);notices.forEach(fn=>fn(notice));return notice}
});
// Set the renderer clock before its module loads, without changing source files.
const {webFrame}=require('electron');
webFrame.executeJavaScript(`Date.now=()=>${now}`);
