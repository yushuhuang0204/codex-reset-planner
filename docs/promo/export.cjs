const {spawnSync}=require('node:child_process');
const path=require('node:path');
const env={...process.env,TZ:'Asia/Shanghai'};delete env.ELECTRON_RUN_AS_NODE;
const run=spawnSync(require('electron'),[path.join(__dirname,'render.cjs')],{env,stdio:'inherit',windowsHide:true});
process.exitCode=run.status??1;
