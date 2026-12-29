import {spawn} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {readFile} from 'node:fs/promises';
const heartbeat=new URL('./.cache/monitor-status.json',import.meta.url);
export async function ensureMonitor({show=false}={}){
 if(!show){try{const s=JSON.parse(await readFile(heartbeat,'utf8'));if(Date.now()-Date.parse(s.heartbeatAt)<90000){process.kill(s.pid,0);return}}catch{}}
 const env={...process.env};delete env.ELECTRON_RUN_AS_NODE;
 await new Promise((resolve,reject)=>{const c=spawn(fileURLToPath(new URL('./node_modules/electron/dist/electron.exe',import.meta.url)),[fileURLToPath(new URL('./companion.cjs',import.meta.url)),...(show?[]:['--background'])],{detached:true,stdio:'ignore',windowsHide:!show,env});c.once('error',reject);c.once('spawn',()=>{c.unref();resolve()})});
}
