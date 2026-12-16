// Local demonstration only. The terminal operator distributes personal access codes.
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto')
const base=__dirname
const read=name=>fs.readFileSync(path.join(base,name),'utf8')
const {samples,addAustraliaDemo,migrateCases,validCase,owners,mailboxes,assignee}=require('node:vm').runInNewContext(read('apac.js')+';({samples,addAustraliaDemo,migrateCases,validCase,owners,mailboxes,assignee})')
const {updateSubtask,key}=require('node:vm').runInNewContext(read('apac.js')+'\n'+read('workflow.js')+"\nconst states=['To do','In progress','Done'];({updateSubtask,key})")
function assignedTo(user){
 const result=[]
 for(let owner=0;owner<owners.length;owner++){
  if(owner===user)continue
  const {rows,version}=get(owner)
  for(const m of rows)for(const t of m.subtasks){
   if(t.member===user&&m.status!==2)result.push({owner,version,caseId:m.id,ref:key(m),id:t.id,title:t.title,status:t.status})
  }
 }
 return result
}
const port=Number(process.env.PORT||8787),address='127.0.0.1:'+port
const token=()=>crypto.randomBytes(24).toString('hex')
const codes=owners.map(()=>token().slice(0,20)),sessions=new Map()
const assets=new Set('agents.html outlook.html jira.html index.html mailflow.css teams.css channels.js teams.js mailflow.js super.js jira.js employee.js inbox.js apac.js workflow.js session.js'.split(' '))
const store=process.env.MAILFLOW_TEST==='1'?fs.mkdtempSync(path.join(require('node:os').tmpdir(),'mf-test-')):path.join(base,'.mailflow-users')
fs.mkdirSync(store,{recursive:true})
const file=i=>path.join(store,i+'.json')
function persist(i,state){
 fs.writeFileSync(file(i)+'.tmp',JSON.stringify(state))
 fs.renameSync(file(i)+'.tmp',file(i))
}
function get(i){
 const state=fs.existsSync(file(i))?JSON.parse(fs.readFileSync(file(i),'utf8')):{version:0,rows:samplesFor[i]}
 const added=i===mailboxes.indexOf('yue@aia.com')&&addAustraliaDemo(state.rows)
 if(migrateCases(state.rows)||added){
  state.version++
  persist(i,state)
 }
 return {version:state.version,rows:state.rows.filter(m=>assignee(m)===i)}
}
const initial=samples()
const samplesFor=owners.map((_,i)=>initial.filter(m=>assignee(m)===i))
const login='<!doctype html><html lang="en"><meta charset="utf-8"><title>MailFlow sign in</title><link rel="stylesheet" href="/mailflow.css"><main style="max-width:420px;margin:12vh auto"><form class="card detail" method="post" action="/login"><h1>MailFlow</h1><p>Sign in to your personal workspace.</p><label>Access code<input name="code" type="password" required autocomplete="current-password"></label><button class="btn primary">Sign in</button></form></main></html>'
const server=http.createServer(async(req,res)=>{
 const send=(status,text='',type='text/plain')=>{res.writeHead(status,{'Content-Type':type+'; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY'});res.end(text)}
 try{
 if(req.headers.host!==address)return send(403)
 const route=new URL(req.url,'http://'+address).pathname
 const sid=(req.headers.cookie||'').match(/(?:^|; *)mfSession=([a-f0-9]+)/)?.[1]
 const user=sessions.get(sid)
 if(req.method==='POST'){
   if(req.headers.origin!=='http://'+address)return send(403)
   let body=''
   req.setEncoding('utf8')
   for await(const part of req){body+=part;if(body.length>3000000)return send(413)}
   if(route==='/login'){
     const i=codes.indexOf(new URLSearchParams(body).get('code'))
     if(i<0)return send(401,login.replace('Sign in to your personal workspace.','Invalid access code.'),'text/html')
     const id=token();sessions.delete(sid);sessions.set(id,i)
     res.setHeader('Set-Cookie','mfSession='+id+'; Path=/; SameSite=Strict; HttpOnly')
     res.setHeader('Location','/agents.html');return send(303)
   }
   if(route==='/logout'){sessions.delete(sid);res.setHeader('Location','/');return send(303)}
   if(user===undefined||req.headers['x-workspace']!==String(user)||sessions.get(sid)!==user)return send(403)
   if(route==='/assigned'){
     const {owner,version,caseId,id,status}=JSON.parse(body)
     if(!Number.isInteger(owner)||!owners[owner]||owner===user)return send(403)
     const state=get(owner)
     const m=state.rows.find(row=>row.id===caseId)
     if(m?.subtasks.find(t=>t.id===id)?.member!==user)return send(403)
     if(version!==state.version||!updateSubtask(m,id,status,owners[user]))return send(409)
     state.version++
     persist(owner,state)
     return send(200)
   }
   if(route!=='/tasks')return send(403)
   const {rows,version}=JSON.parse(body)
   const old=get(user)
   if(old.version!==version)return send(409)
   if(!Array.isArray(rows)||rows.some(m=>assignee(m)!==user||!Number.isSafeInteger(m.id)))return send(403)
   const prior=new Map(old.rows.map(m=>[m.id,m]))
   if(rows.some(m=>{
     const prev=prior.get(m.id)
     if(m.legacyClosed)return !prev?.legacyClosed||m.status!==2||m.category!==prev.category||m.subtasks.length!==0
     return !validCase(m)||(m.status===2&&prev&&prev.category!==m.category)
   }))return send(400,'Invalid subtasks or incomplete case')
   const next={version:version+1,rows}
   persist(user,next)
   return send(200,JSON.stringify(next),'application/json')
 }
 if(req.method!=='GET')return send(405)
 if(route==='/assigned'){
   if(user===undefined||req.headers['x-workspace']!==String(user))return send(403)
   return send(200,JSON.stringify(assignedTo(user)),'application/json')
 }
 if(route==='/tasks'){
   if(user===undefined||req.headers['x-workspace']!==String(user))return send(403)
   return send(200,JSON.stringify(get(user)),'application/json')
 }
 const name=route==='/'?'agents.html':route.slice(1)
 if(!assets.has(name))return send(404)
 if(user===undefined&&name!=='mailflow.css')return send(401,login,'text/html')
 let src=read(name)
 if(name==='session.js')src='const sessionUser='+user+';const offline=false;\n'+read('connected.js')
 if(name==='apac.js'){
   src=src.split('const caseSeeds=')[0]
   src=src.replace('const teamMembers=owners.slice()','const teamMembers='+JSON.stringify(owners))
   const mask=arr=>JSON.stringify(arr.map((x,i)=>i===user?x:'Private'))
   src=src.replace(/^const owners=.*$/m,'const owners='+mask(owners)).replace(/^const mailboxes=.*$/m,'const mailboxes='+mask(mailboxes))
 }
 return send(200,src,name.endsWith('.js')?'text/javascript':name.endsWith('.css')?'text/css':'text/html')
 }catch(e){send(400,'Unable to process this request.')}
})
server.listen(port,'127.0.0.1',()=>{
 console.log('MailFlow: http://'+address+'  (operator only; give each user only their own code)')
 codes.forEach((code,i)=>console.log(mailboxes[i],code))
})
