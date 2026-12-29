// Only an explicit future signal may trigger an alert; never probability alone.
function announcementKey(state,now=Date.now()){
 const f=state?.forecast;
 if(f?.state!=='announced'||!Number.isFinite(Date.parse(f.deadline))||Date.parse(f.deadline)<=now)return null;
 return f.deadline;
}
module.exports={announcementKey};
