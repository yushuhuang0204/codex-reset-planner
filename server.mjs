import {ensureMonitor} from './monitor-launch.mjs';
import {McpServer} from '@modelcontextprotocol/sdk/server/mcp.js';
import {StdioServerTransport} from '@modelcontextprotocol/sdk/server/stdio.js';
import {z} from 'zod';
import {readFile} from 'node:fs/promises';
import {signal,plan} from './planner.mjs';
import {snapshot} from './engine.mjs';
import {spawn} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const electron=fileURLToPath(new URL('./node_modules/electron/dist/electron.exe',import.meta.url));
const server=new McpServer({name:'reset-planner',version:'0.2.0'}), uri='ui://reset-planner/widget.html';
let cached=null, checked=0;
export async function forecast(){
 if(Date.now()-checked<60000&&cached)return cached;
 checked=Date.now(); cached=null;
 const r=await fetch('https://codex-reset.com/api/forecast',{headers:{'User-Agent':'reset-planner/0.1 (local personal prototype)','Accept':'application/json'},signal:AbortSignal.timeout(10000)});
 if(!r.ok)throw Error('来源暂不可用 HTTP '+r.status);
 const data=await r.json(); cached={...signal(data),updatedAt:data.updated_at,checkedAt:new Date().toISOString(),attribution:'Data: codex-reset.com',sourceUrl:'https://codex-reset.com/'}; return cached;
}
const result=d=>({content:[{type:'text',text:JSON.stringify(d)}],structuredContent:d});
server.registerResource('reset-widget',uri,{},async()=>({contents:[{uri,mimeType:'text/html;profile=mcp-app',text:await readFile(new URL('./dist/widget.html',import.meta.url),'utf8')}]}));
server.registerTool('show_reset_planner',{title:'Reset Planner',description:'自动读取本机用量和预告，计算全天窗口规划。',inputSchema:{},_meta:{ui:{resourceUri:uri},'openai/ui':{entrypoints:[{type:'global'},{type:'thread'}]}}},async()=>{try{return result(await snapshot())}catch(e){return result({message:e.message})}});
server.registerTool('show_reset_companion',{description:'按用户要求打开桌面悬浮窗。',inputSchema:{}},async()=>{const env={...process.env};delete env.ELECTRON_RUN_AS_NODE;try{await new Promise((resolve,reject)=>{const c=spawn(electron,[fileURLToPath(new URL('./companion.cjs',import.meta.url))],{detached:true,stdio:'ignore',windowsHide:false,env});c.once('error',reject);c.once('spawn',()=>{c.unref();resolve()})});return result({message:'已请求打开悬浮窗'})}catch(e){return {isError:true,content:[{type:'text',text:'桌面运行时尚未就绪：'+e.message}]}}});
server.registerTool('calculate_reset_plan',{description:'按用户确认的期限计算假设用量计划。所有容量使用同一单位，不能混用周额度和5小时额度百分比。',inputSchema:{remaining:z.number().nonnegative(),currentWindow:z.number().nonnegative(),windowCapacity:z.number().positive(),rate:z.number().positive(),availableHours:z.number().nonnegative(),deadline:z.string(),nextWindow:z.string(),naturalReset:z.string().optional()}},async p=>{try{return result(plan(p))}catch(e){return {isError:true,content:[{type:'text',text:e.message}]}}});
await server.connect(new StdioServerTransport());

// The monitor is independent of whether its window or the MCP panel is visible.
const startMonitor=()=>ensureMonitor().catch(e=>console.error('Reset Planner monitor startup failed:',e.message));
await startMonitor();
const monitorWatch=setInterval(startMonitor,60000);monitorWatch.unref();
