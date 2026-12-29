import {spawn} from 'node:child_process';
import {createInterface} from 'node:readline';
export function readUsage(){return new Promise((resolve,reject)=>{
 const c=spawn('codex',['app-server','--stdio'],{windowsHide:true,stdio:['pipe','pipe','pipe']});let done=false;
 let lines;
 const finish=(error,data)=>{if(done)return;done=true;clearTimeout(timer);lines?.close();c.stdin.destroy();c.stdout.destroy();c.stderr.destroy();c.kill();error?reject(error):resolve(data)};
 const timer=setTimeout(()=>finish(Error('账户读取超时')),15000);c.stderr.on('data',()=>{});c.on('error',e=>finish(e));c.on('exit',()=>{if(!done)finish(Error('账户读取进程退出'))});
 const send=x=>c.stdin.write(JSON.stringify(x)+'\n');
 c.stdin.on('error',e=>finish(e));
 lines=createInterface({input:c.stdout});lines.on('line',line=>{let r;try{r=JSON.parse(line)}catch{return}if(r.error)return finish(Error(r.error.message));if(r.id===1){send({method:'initialized'});send({id:2,method:'account/rateLimits/read',params:{excludeResetCreditDetails:true}})}if(r.id===2)finish(null,{account:r.result.accountId,limits:r.result.rateLimitsByLimitId?.codex||r.result.rateLimits,at:Date.now()})});
 send({id:1,method:'initialize',params:{clientInfo:{name:'reset_planner',title:'Reset Planner',version:'0.2.0'},capabilities:{experimentalApi:true}}});
})}
