// Only Chat > Posts and Tasks can mutate tasks. Agents resolves personal queries below.
const priorities=['High','Medium','Low']
function manage(id){
 const m=myTasks().find(t=>t.id===id)
 if(!m)return
 const snapshot=JSON.stringify(m)
 const actions=[...(m.status===2?['Reopen']:[...(m.status===0?['Start work']:[]),workflowStep(m)===lastStep?'Finish workflow':'Complete step',...(workflowStep(m)>1?['Previous step']:[])]),...(!m.reply?['Send reply']:[])]
 modal(key(m)+' · Manage task',`<p class="body">${esc(m.title)}</p>${flowSummary(m)}<p class="hint">${esc(analyze(m).advice)}</p>
 <label>Priority<select id="priority">${opts(priorities,m.level)}</select></label>
 <label>Action<select id="operation"><option>Keep status</option>${actions.map(x=>'<option>'+x+'</option>').join('')}</select></label><p class="body" id="preview"></p>
 <button class="btn primary" id="confirm">Confirm</button>`)
 const change=()=>$('#operation').value
 $('#operation').onchange=()=>{
 const q=change(),copy=structuredClone(m)
 $('#preview').textContent=q==='Send reply'?draft(copy):q==='Keep status'?'':answer(copy,q)
 }
 $('#confirm').onclick=async()=>{
 refreshData();const t=myTasks().find(x=>x.id===id)
 if(!t||snapshot!==JSON.stringify(t))return modal('Task changed','Please reopen the post.')
 t.level=+$('#priority').value
 const result=change()==='Keep status'?'':answer(t,change())
 await save();dismiss();paint()
 if(result)modal('Mai',`<p class="body">${esc(result)}</p>`)
 }
}
function bulk(){
 const m=activeChannel(),items=myTasks().filter(x=>matches(x,query)&&pathOf(x)===pathOf(m)&&(categoryFilter<0||categoryFilter===x.category))
 modal('Edit channel tasks',`<form>${items.map(t=>`<label class="flex"><input type="checkbox" style="width:auto" name="ids" value="${t.id}">${key(t)} · ${esc(t.title)}</label>`).join('')}
 <label>Priority<select name="level"><option value="-1">Keep current</option>${opts(priorities,-1)}</select></label>
 <label>Status<select name="action"><option value="-1">Keep current</option><option value="1">Start work</option><option value="2">Complete one step</option><option value="0">Reopen</option></select></label><button class="btn primary">Preview changes</button></form>`)
 $('dialog form').onsubmit=e=>{
 e.preventDefault();const f=new FormData(e.target),targets=items.filter(t=>f.getAll('ids').includes(String(t.id)))
 const action=+f.get('action'),priority=+f.get('level')
 if(!targets.length||action===-1&&priority===-1)return
 const moves=targets.map(t=>action===-1?null:planTransition(t,action))
 modal('Review changes',targets.map((t,i)=>`<p class="body">${key(t)} · ${moves[i]?.error||moves[i]?.text||''} ${priority<0?'':priorities[priority]+' priority'}</p>`).join('')+'<button class="btn primary" id="applyChanges">Apply changes</button>')
 $('#applyChanges').disabled=moves.some(x=>x?.error)
 $('#applyChanges').onclick=async()=>{
 refreshData()
 const fresh=targets.map(t=>myTasks().find(x=>x.id===t.id))
 if(JSON.stringify(targets)!==JSON.stringify(fresh))return modal('Tasks changed','Please review again.')
 for(const t of fresh){if(priority>=0)t.level=priority;if(action!==-1)transition(t,action,'Channel')}
 await save();dismiss();paint()
 }
 }
}
const activeChannel=()=>myTasks().find(m=>m.id===current&&matches(m,query))||myTasks().filter(m=>matches(m,query))[0]
const conversation=[]
let chatDraft=''
function resetChat(){conversation.length=0;chatDraft='';paint()}
function personalRoom(){
 return `<div class="top personalTop"><span class="icon">${icon('bot')}</span><div class="grow"><h2>Mai</h2><small>Private chat · ${mailboxes[sessionUser]}</small></div>${btn('edit','New chat','resetChat()')}</div>
 <div class="dialogue" role="log"><div class="personalWidth">${conversation.length?conversation.map(x=>`<div class="bubble mine">${esc(x.q)}</div><div class="bubble">${esc(x.a)}</div>`).join(''):`<div class="welcome">${icon('spark')}<h2>What would you like to know?</h2><p>Ask about any task assigned to you, across all your channels.</p></div>`}</div></div>
 <div class="personalWidth composeChat"><div class="chips flex">${['Show all my tasks','Open tasks','High priority tasks','My progress'].map(q=>`<button onclick="personalAsk('${q}')">${q}</button>`).join('')}</div>
 <form class="prompt flex" onsubmit="event.preventDefault();personalAsk(this.question.value)"><input name="question" class="grow" required maxlength="350" value="${esc(chatDraft)}" oninput="chatDraft=this.value" placeholder="Ask Mai about your tasks…" aria-label="Ask Mai"><button class="btn primary">Send</button></form></div>`
}
function personalAnswer(q){
 const denied='I can only show tasks assigned to you.'
 const other=/\b(?:alice|bob|charlie|yue)\b|(?:assigned to|belonging to) +[a-z]+|[a-z]+['’]s +tasks/i.test(q)&&!/(?:for|assigned to) me\b/i.test(q)&&!q.toLowerCase().includes(owners[sessionUser].split(' ')[0].toLowerCase())
 if(other||/other users?|everyone|team tasks|all users|其他人|所有人|全员/i.test(q)||q.includes('@')&&!q.toLowerCase().includes(mailboxes[sessionUser]))return denied
 const ids=q.toUpperCase().match(/[A-Z]+-\d+/g)||[]
 const tasks=myTasks()
 if(ids.some(id=>!tasks.some(t=>key(t)===id)))return denied
 if(/assign |reassign|transfer|mark .*done|complete step|change |update |delete|send reply|转派|删除|修改/i.test(q))return 'This chat is read-only. Manage your tasks in Chat → Teams and channels.'
 if(ids.length)return tasks.filter(t=>ids.includes(key(t))).map(t=>[key(t)+' · '+t.title,pathOf(t)+' · '+t.type,'Assigned to '+owners[sessionUser]+' · '+mailboxes[sessionUser],states[t.status]+' · '+priorities[t.level]+' priority',progressText(t),t.body,analyze(t).advice,t.reply?'Simulated reply: '+t.reply.body:'No reply yet'].join('\n')).join('\n\n')
 let list=tasks
 const status=/open|unfinished|未完成/i.test(q)?3:/in progress|进行中/i.test(q)?1:/to do|pending|待处理/i.test(q)?0:/done|completed|已完成/i.test(q)?2:-1
 if(status!==-1)list=list.filter(t=>status===3?t.status!==2:t.status===status)
 const level=/high|urgent|高优先/i.test(q)?0:/medium|中优先/i.test(q)?1:/low|低优先/i.test(q)?2:-1
 if(level>=0)list=list.filter(t=>t.level===level)
 const client=banks.findIndex(b=>q.toLowerCase().includes(b.toLowerCase()))
 if(client>=0)list=list.filter(t=>t.i===client)
 const market=regions.find(([,r])=>r.test(q))
 if(market)list=list.filter(t=>region(t)===market[0])
 if(status<0&&level<0&&client<0&&!market&&!/my|tasks?|progress|overview|summary|工单|任务|进度|全部/i.test(q))return 'Ask for “Show all my tasks” or enter one of your task IDs for details.'
 return ['My tasks · '+list.length+' results',states.map((s,i)=>s+' '+list.filter(t=>t.status===i).length).join(' · '),...list.map(t=>key(t)+' · '+t.title+'\n'+states[t.status]+' · '+priorities[t.level]+' priority · Step '+workflowStep(t)+'/17')].join('\n\n')
}
function personalAsk(q){
 if(!q.trim())return
 refreshData()
 conversation.push({q,a:personalAnswer(q)})
 chatDraft='';paint();$('.composeChat input').focus()
}
