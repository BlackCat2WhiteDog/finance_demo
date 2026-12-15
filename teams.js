Object.assign(paths,{
 chat:'M21 11a9 9 0 0 1-9 9H4l1.6-3.5A9 9 0 1 1 21 11 M8 10h8m-8 4h5',
 bell:'M5 10a7 7 0 0 1 14 0v5l2 3H3l2-3z M10 21q2 2 4 0',
 calendar:'M5 3h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2V5q0-2 2-2M3 8h18M8 12h1m3 0h1m3 0h1M8 16h1m3 0h1',
 phone:'M5 2h4l2 6-3 2q2 4 6 6l2-3 6 2v4q-1 4-6 2Q6 18 3 8q-2-5 2-6Z',
 cloud:'M6 19a5 5 0 0 1-1-10 7 7 0 0 1 14 2 4 4 0 0 1-1 8Z',
 copilot:'M7 15H4q-3 0-2-3l3-8q1-2 3-2h5l2 4M9 18h8l3-9q1-3-2-3h-8l-4 12q-1 4 3 4h7q2 0 3-3l3-8q1-3-2-3',
 dots:'M4 12h1m6 0h1m6 0h1',apps:'M3 3h18v18H3zM7 12h10M12 7v10',
 edit:'M13 3H4v17h17v-9M11 13L21 3',back:'M15 5l-7 7 7 7',next:'M9 5l7 7-7 7',down:'M5 9l7 7 7-7',
 person:'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 20q0-7 8-7t8 7Z',
 sort:'M6 3v18M2 7l4-4 4 4m8-4v18m-4-4 4 4 4-4',
 shield:'M4 5q5 0 8-3 3 3 8 3v7q0 5-8 10-8-5-8-10Z',
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 lines:'M2 6h20M2 10h20M2 14h20M2 18h13',
 tag:'M2 13L13 2h8v8L10 21Z M17 6h.2',
 info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v6m0-10h.1',
 send:'M3 3l18 9-18 9 3-9z M6 12h15'
})
const btn=(n,title,fn)=>`<button class="ib" title="${title}" aria-label="${title}" onclick="${fn}">${icon(n)}</button>`
const face=i=>`<span class="face f${i}">${['AC','BW','CL','YL','AP'][i]}</span>`
const mark='<svg viewBox="0 0 28 26" aria-label="Teams"><g fill="#5559bc"><circle cx="16" cy="5" r="4"/><circle cx="24" cy="7" r="3"/><rect x="19" y="11" width="9" height="11" rx="4"/><rect x="9" y="10" width="12" height="15" rx="5" fill="#8184ec"/><rect y="6" width="15" height="15" rx="2" fill="#4549a8"/></g><path stroke="white" stroke-width="2" d="M4 10h7m-3.5 0v8"/></svg>'
function dismiss(){dlg.close()}
let privateMode=location.hash==='#assistant',tab='Posts',mobileList=!location.hash,categoryFilter=-1
const myTasks=()=>data.filter(m=>assignee(m)===sessionUser)
function openRegion(id){
 const m=myTasks().find(x=>x.id===id)
 if(!m)return
 current=id;mobileList=false;privateMode=false;tab='Posts';categoryFilter=-1
 history.replaceState(null,'','#'+id)
 paint()
}
function mode(personal){
 privateMode=personal
 mobileList=!personal
 query=''
 history.replaceState(null,'',personal?'#assistant':current?'#'+current:location.pathname)
 paint()
}
function shell(){
 $('header').innerHTML=`<div class="mark">${mark}</div><div class="find"><div class="finder">${icon('search')}<input type="search" placeholder="Search my channels and posts" oninput="query=this.value;mobileList=true;paint()"></div></div>
 <div class="tools flex">${face(sessionUser)}<b>${owners[sessionUser]}</b>${logoutButton()}</div>`
 $('main').innerHTML=`<aside class="rail"><button id="r-chat" onclick="mode(false)">${icon('chat')} Chat</button><button id="r-bot" onclick="mode(true)">${icon('bot')} Agents</button><button onclick="location.href='outlook.html'">${logo('Outlook')} Outlook</button><button onclick="location.href='jira.html'">${logo('Jira')} Jira</button></aside>
 <section class="sidebar"></section><section id="workspace"></section>`
 document.addEventListener('keydown',e=>{
 if(!dlg.open&&(e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){
 e.preventDefault();if(privateMode)mode(false);$('.finder input').select()
 }
 })
}
function switchFeed(view){tab=view;categoryFilter=-1;paint()}
function paint(){
 const personal=privateMode
 document.body.classList.toggle('personal',personal)
 document.body.classList.toggle('showList',!personal&&mobileList)
 $('#r-chat').classList.toggle('active',!personal)
 $('#r-chat').dataset.count=myTasks().filter(m=>!m.status).length
 $('#r-bot').classList.toggle('active',personal)
 $('.finder input').value=query
 if(personal){
   $('.sidebar').innerHTML=''
   $('#workspace').innerHTML=personalRoom()
   $('.dialogue').scrollTop=$('.dialogue').scrollHeight
   return
 }
 const list=myTasks().filter(m=>matches(m,query)||m.posts?.some(p=>p.text.toLowerCase().includes(query.toLowerCase())))
 const selected=list.find(m=>m.id===current)||list[0]
 const y=$('.sidebar .scroll')?.scrollTop||0
 $('.sidebar').innerHTML=`<div class="top"><h1 class="grow">Chat</h1>${btn('edit','Simulate email','compose()')}</div>
 <div class="scroll"><div class="sectionTitle"><b>Teams and channels</b><button onclick="collapse()">Collapse all</button></div>
 <div class="channelTree">${channelTree(list,selected)}</div></div>`
 $('.sidebar .scroll').scrollTop=y
 $('#workspace').innerHTML=selected?channel(selected,list):'<div class="blank">No matching posts in your workspace.<button onclick="mode(false)">Back to channels</button><button onclick="compose()">Simulate email</button></div>'
 if(selected&&tab==='Posts'&&current)document.getElementById('mail-'+current)?.scrollIntoView({block:'nearest'})
}
function renderPage(){

 if(!$('.rail'))shell()
 if(location.hash==='#assistant')privateMode=true
 else if(current){privateMode=false;if(!myTasks().some(m=>m.id===current)){current=0;history.replaceState(null,'',location.pathname)}}
 paint()
}
function collapse(){document.querySelectorAll('.channelTree details').forEach(el=>el.open=false)}
function channel(m,list){
 const items=list.filter(t=>company(t)===company(m)&&region(t)===region(m))
 const tasks=items.filter(t=>categoryFilter===-1||t.category===categoryFilter)
 const posts=items.flatMap(t=>[{task:t,text:t.body,title:t.title,time:t.time},...(t.posts||[]).map(p=>({...p,task:t}))]).sort((a,b)=>b.time-a.time)
 return `<div class="top room">${btn('back','Back to channels','mode(false)')}${bank(m.i)}<h1 class="clip">${esc(pathOf(m))}</h1>
 ${['Posts','Tasks'].map(t=>`<button class="tab ${tab===t?'on':''}" onclick="switchFeed('${t}')">${t}</button>`).join('')}
 <div class="grow"></div>${btn('mail','Simulate email','compose()')}</div>
 <div class="stream"><div class="postWidth">
 ${tab==='Posts'?`<div class="flex between channelTools"><span class="mut">${posts.length} post${posts.length===1?'':'s'} · ${items.length} task${items.length===1?'':'s'}</span><button class="btn primary" onclick="newPost(${m.id})">${icon('edit')} Start a post</button></div>${posts.map(postCard).join('')}`:
 `<div class="channelTools flex between"><h2>Channel tasks</h2><button class="link" onclick="bulk()">Edit tasks</button></div>
 <select class="categoryPicker" aria-label="Business category" onchange="categoryFilter=+this.value;paint()"><option value="-1">All business categories</option>${opts([reviewName,...taxonomy.map(([label],i)=>(i+1)+'. '+label)],categoryFilter)}</select>
 ${tasks.map(t=>`<button class="areaTask" onclick="openRegion(${t.id})"><span class="urgency u${t.level}"></span><span class="grow"><b class="clip">${esc(t.title)}</b><small class="clip">${key(t)} · ${progressText(t)}</small></span><span class="status s${t.status}">${states[t.status]}</span></button>`).join('')||'<p>No matching tasks.</p>'}`}
 </div></div>`
}
function postCard(p){
 const m=p.task, id=p.id||0, replies=(id?p.replies:m.replies)||[]
 return `<section class="channelPost" id="${id?'post-'+id:'mail-'+m.id}">
 <div class="byline">${id?face(sessionUser):bank(m.i)}<div class="grow"><b>${esc(id?owners[sessionUser]:m.name)}</b><small> · ${id?'Post':'Email'} · ${time(p)}</small></div><a class="link" href="jira.html#${m.id}">${key(m)} ${icon('arrow')}</a></div>
 <h2>${esc(p.title)}</h2><p class="postText">${esc(p.text)}</p>
 ${id?'':`${caseInfo(m)}${flowSummary(m)}
 <div class="flex postTools"><span class="status s${m.status}">${states[m.status]}</span>${level(m)}
 <button onclick="manage(${m.id})">${icon('spark')} Mai · Manage task</button><a href="outlook.html#${m.id}">Original email</a>${m.reply?`<a href="outlook.html#sent-${m.id}">Sent reply</a>`:''}</div>`}
 <div class="responses">${replies.map(r=>`<div><b>${owners[sessionUser]}</b> <small>${time(r)}</small><p class="postText">${esc(r.text)}</p></div>`).join('')}</div>
 <form class="flex respond" onsubmit="event.preventDefault();replyToPost(${m.id},${id},this.note.value)"><input name="note" class="grow" aria-label="Reply to post" required maxlength="2000" placeholder="Reply in thread…"><button>Reply ${icon('send')}</button></form></section>`
}
function newPost(id){
 const m=myTasks().find(t=>t.id===id)
 if(!m)return
 const items=myTasks().filter(t=>pathOf(t)===pathOf(m))
 modal('Start a post',`<form><label>Linked task<select name="task">${items.map(t=>`<option value="${t.id}" ${m===t?'selected':''}>${key(t)} · ${esc(t.title)}</option>`).join('')}</select></label><label>Subject<input required name="subject" maxlength="150"></label><label>Message<textarea name="note" required rows="5" maxlength="4000"></textarea></label><button class="btn primary">Post</button></form>`)
 $('dialog form').onsubmit=async e=>{
 e.preventDefault();const f=new FormData(e.target);refreshData()
 const t=myTasks().find(x=>x.id===Number(f.get('task')))
 if(!t||!f.get('note').trim()||!f.get('subject').trim())return
 const at=Date.now()
 ;(t.posts??=[]).unshift({id:at,time:at,title:f.get('subject').trim(),text:f.get('note').trim()})
 await save();dismiss();query='';openRegion(t.id);$('.stream').scrollTop=0
 }
}
async function replyToPost(id,pid,text){
 if(!text.trim())return
 refreshData()
 const m=myTasks().find(x=>x.id===id),p=pid?m?.posts?.find(x=>x.id===pid):m
 if(!p)return
 ;(p.replies??=[]).push({time:Date.now(),text:text.trim()})
 await save();paint()
 document.querySelector('#'+(pid?'post-'+pid:'mail-'+id)+' .respond').scrollIntoView({block:'nearest'})
}
