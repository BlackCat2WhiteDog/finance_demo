let data=[],version=-1,pending=false
function refreshData(){}
async function requestRows(body){
 const res=await fetch('/tasks',{method:body?'POST':'GET',headers:{'X-Workspace':String(sessionUser),'Content-Type':'application/json'},body,cache:'no-store'})
 if(res.status===403){location.replace('/');throw Error('Session ended')}
 if(!res.ok)throw Error('Reload to see the latest changes.')
 return res.json()
}
async function boot(){
 const initial=await requestRows()
 version=initial.version;data=initial.rows
 start()
}
function save(){
 pending=true
 document.body.inert=true
 const write=requestRows(JSON.stringify({version,rows:data})).then(result=>{version=result.version}).catch(()=>{
   alert('Save failed or the task changed. Reloading your workspace.');location.reload()
 }).finally(()=>{pending=false;document.body.inert=false})
 return write
}
function watchChanges(sync){
 async function poll(){
   if(pending||document.hidden)return
   try{
     const latest=await requestRows()
     if(!pending&&latest.version>version&&!dlg.open){version=latest.version;sync(latest.rows)}
   }catch{ /* Retry on the next poll. */ }
 }
 window.onfocus=poll
 window.onpageshow=poll
 window.addEventListener('pagehide',()=>{document.body.style.visibility='hidden'})
 window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
 setInterval(poll,2500)
}
