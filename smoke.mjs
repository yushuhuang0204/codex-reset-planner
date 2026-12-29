import {Client} from '@modelcontextprotocol/sdk/client/index.js';
import {StdioClientTransport} from '@modelcontextprotocol/sdk/client/stdio.js';
import assert from 'node:assert/strict';
const c=new Client({name:'smoke',version:'1'});await c.connect(new StdioClientTransport({command:process.execPath,args:['server.mjs']}));
try{const t=await c.listTools();assert.equal(t.tools.length,3);const entry=t.tools.find(t=>t.name==='show_reset_planner');assert.equal(entry._meta.ui.resourceUri,'ui://reset-planner/widget.html');assert(entry._meta['openai/ui'].entrypoints.some(e=>e.type==='global'));const r=await c.readResource({uri:entry._meta.ui.resourceUri});assert(r.contents[0].text.includes('RESET PLANNER'));const f=await c.callTool({name:'show_reset_planner',arguments:{}});assert(f.structuredContent?.usage?.primary,'真实账户读取失败');assert(f.structuredContent?.forecast?.state!=='unavailable','真实来源查询失败');console.log('MCP tools/entrypoints/resource/live account/forecast passed')}finally{await c.close()}

