const {announcementKey}=require('./announcement.cjs');
function updateNotice(old, state, now=Date.now()){
 if(!announcementKey(state,now))return old;
 const f=state.forecast;
 const key=JSON.stringify([f.source?.tweet_id||f.source?.url||'',f.deadline,f.source?.summary||'',f.window?.target_kind||'',f.source?.audience||[]]);
 if(old?.key===key)return old;
 return {key,forecast:f,receivedAt:new Date(now).toISOString(),acknowledgedAt:null,notified:false};
}
function acknowledge(old,key,now=Date.now()){
 return old?.key===key?{...old,acknowledgedAt:new Date(now).toISOString()}:old;
}
module.exports={updateNotice,acknowledge};
