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
let mobileList=!location.hash, assistantOpen=false, tab='Page', group='', expanded=false, reverse=false
const btn=(n,title,fn)=>`<button class="ib" title="${title}" aria-label="${title}" onclick="${fn}">${icon(n)}</button>`
const face=i=>`<span class="face f${i}">${['AC','BW','CL','林'][i]}</span>`
const mark='<svg viewBox="0 0 28 26" aria-label="Teams"><g fill="#5559bc"><circle cx="16" cy="5" r="4"/><circle cx="24" cy="7" r="3"/><rect x="19" y="11" width="9" height="11" rx="4"/><rect x="9" y="10" width="12" height="15" rx="5" fill="#8184ec"/><rect y="6" width="15" height="15" rx="2" fill="#4549a8"/></g><path stroke="white" stroke-width="2" d="M4 10h7m-3.5 0v8"/></svg>'
function dismiss(){dlg.close()}
function summary(){modal('工作概览',metrics(data)+'<small>当前邮箱的全部任务</small>')}
function apps(){modal('应用',`<div class="menu"><button onclick="compose()">${icon('edit')}模拟收件</button><button onclick="summary()">${icon('grid')}工作概览</button><button onclick="rules()">${icon('settings')}分派规则</button><a href="outlook.html">${logo('Outlook')} Outlook</a><a href="jira.html">${logo('Jira')} Jira</a></div>`)}
function directory(){modal('团队联系人',owners.map((x,i)=>`<p class="flex body">${face(i)}${x} · ${banks[i]}</p>`).join('')+'<small>本地演示不支持语音通话</small>')}
function listModal(title,items){
 modal(title,'<div class="menu">'+items.map(m=>`<button onclick="dismiss();selectMail(${m.id},true)">${bank(m.i)}<span class="grow">${esc(m.title)}<br><small>${key(m)} · ${date(m.time)} ${time(m).slice(-5)}</small></span></button>`).join('')+'</div>')
}
function shell(){
 $('header').innerHTML=`<div class="mark">${mark}</div><div class="find">${btn('back','上一封','move(-1)')}${btn('next','下一封','move(1)')}<div class="finder">${icon('search')}<input type="search" placeholder="Search" aria-label="搜索邮件" oninput="query=this.value;folded.clear();session=0;mobileList=true;paint()"></div></div>
 <div class="tools flex">${btn('dots','更多选项','apps()')}<button onclick="directory()">${face(3)}</button><span class="window"><button title="最小化" onclick="minimize()">−</button><button title="切换窗口大小" onclick="document.body.classList.toggle('max')">□</button>${btn('close','收起窗口','minimize()')}</span></div>`
 $('main').innerHTML=`<aside class="rail" aria-label="应用栏">
 ${[['bell','Activity','summary()'],['chat','Chat','home()'],['calendar','Calendar',"listModal('邮件日历',data)"],['phone','Calls','directory()'],['cloud','OneDrive',"switchTab('Shared')"],['copilot','Copilot','rules()'],['bot','智能体','toggleAgent()'],['dots','','apps()'],['apps','Apps','apps()']].map(([n,s,fn])=>`<button id="r-${n}" title="${s||'更多'}" onclick="${fn}">${icon(n)}${s}</button>`).join('')}</aside>
 <section class="sidebar"><div class="top"><h1 class="grow">Chat</h1>${btn('dots','更多选项','apps()')}${btn('search','搜索','searchMail()')}${btn('edit','模拟收件','compose()')}${btn('down','分派规则','rules()')}</div>
 <div class="filters"><button onclick="subset('Unread')">Unread</button><button onclick="subset('Chats')">Chats</button><button onclick="subset('Channels')">Channels</button>${btn('down','筛选任务','filters()')}</div>
 <div class="scroll"><div class="shortcuts"><button onclick="rules()">${icon('copilot')}Copilot</button><button onclick="summary()">${icon('spark')}Discover</button><button onclick="subset('Mentions')"><b>@</b> <b>Mentions</b></button></div><div id="items"></div></div></section><section id="workspace"></section>`
 document.addEventListener('keydown',e=>{
   if(dlg.open)return
   if(e.key==='Escape'&&assistantOpen)toggleAgent()
   if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();searchMail()}
 })
}
function minimize(){
 document.body.classList.add('mini')
 const b=document.createElement('button')
 b.className='restore';b.innerHTML=mark+' Microsoft Teams · 还原'
 b.onclick=()=>{document.body.classList.remove('mini');b.remove()}
 document.body.append(b)
}
function searchMail(){mobileList=true;paint();$('.finder input').select()}
function filters(){modal('筛选任务','<div class="menu">'+['全部','高优先级','待处理','已完成'].map((s,i)=>`<button onclick="dismiss();subset('',${i})">${s}</button>`).join('')+'</div>')}
function subset(name,n=0){
 group=group===name?'':name
 filter=n;mobileList=true;paint()
}
function home(){
 group=query='';filter=0;assistantOpen=false;mobileList=true;tab='Page';renderPage()
}
function switchTab(s){tab=s;assistantOpen=false;mobileList=false;paint()}
function toggleAgent(){
 const m=activeMail()||data[0]
 assistantOpen=!assistantOpen
 clearScope()
 openTopic(m.id,undefined,'tasks')
 if(assistantOpen)$('.prompt input')?.focus()
}
function mails(){
 return data.filter(m=>matches(m,query)&&(!filter||(filter===1?!m.level:filter===2?m.status===0:m.status===2))&&(group==='Unread'?m.status===0:group==='Mentions'?!m.level:true))
}
function activeMail(){const l=mails();return l.find(x=>x.id===current)||l[0]}
function move(d){
 const l=mails(),m=activeMail()
 if(m)openTopic(l[(l.indexOf(m)+d+l.length)%l.length].id)
}
function selectMail(id,reset=false){
 if(reset){session=data.find(x=>x.id===id)?.chat?.at(-1)?.session||0;group=query='';filter=0;$('.finder input').value=''}
 current=id;mobileList=false;expanded=reverse=false
 history.replaceState(null,'','#'+id)
 paint()
}
function sidebar(m){
 const list=mails()
 const entry=(x,title)=>`<button class="entry ${m===x?'selected':''}" title="${esc(x.title)}" onclick="selectMail(${x.id})">${bank(x.i)}<span class="clip">${esc(title)}</span></button>`
 const teams='<div class="channelTree">'+channelTree(list,m)+'</div>'
 $('#items').innerHTML=(filter||group||query?`<button class="clear" onclick="home()">清除筛选 · ${list.length} ${icon('close')}</button>`:'')+
 (group==='Channels'?'':`<small>Favorites</small>${list.slice(0,4).map(x=>entry(x,list.find(y=>y.from===x.from)===x?banks[x.i]+' · '+x.name:x.title)).join('')}<small>Chats</small>${list.slice(4,group||query||filter?undefined:7).map(x=>entry(x,x.title)).join('')}`)+
 `<small>Teams and channels</small>${teams}<button class="all" onclick="listModal('全部邮件',data)">See all channels</button>`
 document.querySelectorAll('.filters button').forEach(b=>b.classList.toggle('selected',!!group&&b.textContent===group))
}

function report(m){
 const tasks=[m,...data.filter(x=>company(x)===company(m)&&x!==m)]
 if(reverse)tasks.reverse()
 return `<div class="sub"><b>Page</b>${icon('shield')}${esc(region(m))}<div class="people">${face(m.i)}<button onclick="directory()">+3</button></div>${btn('grid','概览','summary()')}${btn('person','团队联系人','directory()')}</div>
 <div class="scroll"><article>
 <h2>Introduction</h2>
 <ul><li><a href="outlook.html#${m.id}">${esc(m.title)}</a></li><li>${esc(m.body)}</li></ul>
 <h2>Report review</h2>
 <div class="flex rowtools">${btn('sort','倒序排列','reverse=!reverse;paint()')}${btn('lines','展开或收起全部任务','expanded=!expanded;paint()')}${btn('dots','更多','apps()')}</div>
 <div class="sheet"><table><thead><tr><th></th>${['Work area','Owner','Progress','Received','Tasks'].map((x,i)=>`<th>${icon(['lines','person','tag','calendar','lines'][i])}${x}</th>`).join('')}</tr></thead>
 <tbody>${tasks.slice(0,expanded?undefined:3).map((x,i)=>`<tr><td>${i+1}</td><td><button onclick="selectMail(${x.id},true)">${esc(x.title)}</button></td><td><span class="owner">${face(assignee(x))}${owners[assignee(x)].split(' ')[0]}</span></td><td><span class="status s${x.status}">${states[x.status]}</span></td><td>${new Date(x.time).toLocaleDateString('en-US',{month:'short',day:'numeric'})}</td><td><a href="jira.html#${x.id}"><span class="circle s${x.status}">${x.status===2?'✓':''}</span>${key(x)}</a></td></tr>`).join('')}</tbody></table></div>
 <div class="flex between add"><button onclick="compose()">${icon('plus')} New</button>${tasks.length>3?`<button onclick="expanded=!expanded;paint()">${expanded?'Show less':'View all ('+tasks.length+')'}</button>`:''}</div>
 <h2>Step 1: ${analyze(m).topic}</h2>
 <ul>${analyze(m).advice.split(/\n+|。/).filter(Boolean).map(t=>'<li>'+esc(t)+'</li>').join('')}</ul>
 <div class="flex rowtools">${btn('grid','任务概览','summary()')}${btn('mail','查看会话',"switchTab('Conversation')")}${btn('dots','更多','apps()')}</div>
 </article></div>`
}
function room(m){
 if(assistantOpen&&agentView==='super')return agentRoom(m||data[0])
 if(!m)return '<div class="blank">没有匹配的邮件<button onclick="home()">查看全部</button></div>'
 const top=`<div class="top room">${btn('back','返回聊天列表','home()')}${bank(m.i)}<h1 class="clip">${esc(company(m))}</h1>
 ${['Conversation','Shared','Page'].map(s=>`<button class="tab ${tab===s&&!assistantOpen?'on':''}" onclick="switchTab('${s}')">${s}</button>`).join('')}
 ${btn('apps','应用','apps()')}<div class="grow"></div><span class="privacy">${icon('shield')} Confidential</span>
 <button class="members" title="本地演示 · 查看参会人员" onclick="directory()">Meet now ${icon('down')}</button><button class="members" onclick="directory()">${icon('person')} 4</button>${btn('search','搜索','searchMail()')}${btn('info','分派规则','rules()')}${btn('dots','更多','apps()')}</div>`
 if(assistantOpen)return agentRoom(m)
 if(tab==='Page')return top+report(m)
 if(tab==='Shared')return top+`<div class="scroll"><article><h2>Shared</h2><div class="menu"><a href="outlook.html#${m.id}">${logo('Outlook')}${esc(m.title)}</a>${m.reply?`<a href="outlook.html#sent-${m.id}">${icon('mail')}已发送的模拟回复</a>`:''}</div>${ticket(m)}</article></div>`
 return top+`<div class="scroll"><article><h2>${esc(m.title)}</h2><p class="flex">${bank(m.i)}${esc(m.name)} · ${time(m)} ${level(m)}</p><p class="message">${esc(m.body)}</p><a class="link" href="outlook.html#${m.id}">查看原始邮件</a>${ticket(m)}${m.reply?`<h3>小麦 · 已模拟回复</h3><p class="message">${esc(m.reply.body)}</p>`:''}</article></div>`
}
function paint(){
 const m=activeMail()
 document.body.classList.toggle('showList',mobileList)
 $('#r-chat').dataset.count=data.filter(m=>m.status===0).length
 $('#r-chat').classList.toggle('active',!assistantOpen)
 $('#r-bot').classList.toggle('active',assistantOpen)
 document.body.classList.toggle('agentMode',assistantOpen)
 const panel=$('.sidebar')
 if(!panel.chatMarkup)panel.chatMarkup=panel.innerHTML
 const y=Boolean(panel.querySelector('.agentNav'))===assistantOpen?panel.querySelector('.scroll').scrollTop:0
 if(assistantOpen)panel.innerHTML=agentNav(m,mails())
 else{
   if(panel.querySelector('.agentNav'))panel.innerHTML=panel.chatMarkup
   sidebar(m)
 }
 panel.querySelector('.scroll').scrollTop=y
 $('.finder input').placeholder=assistantOpen?'搜索公司、地区或邮件':'Search'
 $('#workspace').innerHTML=room(m)
 const selectedTask=$('.areaTask.picked')
 if(selectedTask){
   const rows=selectedTask.parentElement
   rows.scrollTop=Math.max(0,selectedTask.offsetTop-(rows.clientHeight-selectedTask.offsetHeight)/2)
 }
 const log=$('.thread')
 if(log){log.scrollTop=log.scrollHeight;$('.bubble b')?.insertAdjacentText('afterend',' ')}
}
function renderPage(){
 if(!$('.rail'))shell()
 $('.finder input').value=query
 if(current&&!mails().some(x=>x.id===current)&&!query&&!filter)group=''
 paint()
}

