function respond(m){
 if(!m.category||accountIndex(m)===4||m.i===3&&!m.reviewed)return 'Reply on hold. Select Review to confirm the category and market.'
 if(m.reply)return 'This email already has a reply. No duplicate was sent.'
 m.reply={body:draft(m),time:Date.now()}
 if(m.status===0)transition(m,1,'Auto reply')
 return 'Reply simulated for '+m.from+'. See Sent in Outlook.'
}
function answer(m,q){
 if(/^(send reply|reply|send a reply|auto reply|处理并回复|自动回复|回复邮件)[.!]?$/i.test(q))return respond(m)
 const actions={'start work':1,'mark done':2,'complete step':2,'finish workflow':2,'reopen':0,'previous step':'back','开始处理':1,'标记完成':2,'重新打开':0}
 const command=q.toLowerCase()
 if(Object.hasOwn(actions,command)){
   const change=transition(m,actions[command],'Mai')
   return change.error||key(m)+' · '+change.text+' · '+categoryName(change.step)
 }
 if(/workflow|current step/i.test(q))return progressText(m)+' · '+checkpoints[workflowStep(m)][m.status]
 if(/reply|response|draft|回复|草稿/i.test(q))return m.reply?'Simulated reply to '+m.from+'\n'+m.reply.body:'Draft\n'+draft(m)+'\n\nType “Send reply” to simulate sending.'
 if(/classif|categor|case type/i.test(q))return m.type+' · '+(m.signals.map(x=>x.evidence).join(', ')||'Manual review')
 if(/account manager|regional manager|aia contact/i.test(q))return region(m)+' · '+owners[accountIndex(m)]+' · '+accountEmail(m)
 if(/priority|urgent|优先/i.test(q))return 'Current priority: '+['High','Medium','Low'][m.level]
 if(/who|owner|assign|status|progress|ticket|进度|负责|状态/i.test(q))return key(m)+' · '+states[m.status]+' · '+progressText(m)+' · '+owners[assignee(m)]+(m.reply?' · Reply simulated':' · No reply yet')
 if(/summar|request|subject|总结|摘要/i.test(q))return m.name+' · '+analyze(m).topic+'\n'+m.body.slice(0,160)+(m.body.length>160?'…':'')
 if(/coverage|covered|approved|payout|settlement/i.test(q))return 'Coverage and payment decisions require a policy review. No decision has been made by this assistant. '+analyze(m).advice
 if(/cause|recovery|how long|原因/i.test(q))return 'The review timeline requires confirmation from '+owners[assignee(m)]+'.\n'+analyze(m).advice
 if(/how|next|suggest|fix|resolve|help|处理|建议/i.test(q))return analyze(m).advice
 return 'I’m Mai. Ask me to summarize the email, suggest next steps or check status. To update the task, type “Start work”, “Complete step” or “Reopen”.'
}
function sentLink(m){
  return m.reply?`<a class="link" href="#sent-${m.id}">View automatic reply ${icon('arrow')}</a>`:''
}
function sentDetail(m){
  return `<div class="head flex between"><h2>Sent · Simulated reply</h2><a class="link" href="#${m.id}">View original ${icon('arrow')}</a></div>
  <div class="detail"><h2 class="subject">Re: ${esc(m.title)}</h2><div class="flex between"><b>Mai &lt;${accountEmail(m)}&gt;</b><time>${time(m.reply)}</time></div><p style="overflow-wrap:anywhere">To ${esc(m.from)}</p><p class="body">${esc(m.reply.body)}</p><a class="link" href="agents.html#${m.id}">View agent chat ${icon('arrow')}</a>${ticket(m)}</div>`
}

function compose(){modal('Simulate incoming email',`<form><label>From<input type="email" name="sender" required value="emily@hsbc.com"></label><label>Subject<input name="subject" required maxlength="160" pattern=".*\\S.*" value="${markets.find(x=>x[1]===sessionUser)?.[0]||"APAC"} | Urgent reinsurance cover note"></label><label>Message<textarea required rows="5" name="content">Please reissue the certificate of reinsurance with the updated legal entity name by tomorrow.</textarea></label><div class="flex between"><small>Clear cases get a simulated reply. Ambiguous requests are held for review.</small><button class="btn primary">${icon('inbox')}Receive email</button></div></form>`)
$('dialog form').onsubmit=async e=>{e.preventDefault();refreshData();let f=new FormData(e.target),m=create(f.get('sender'),f.get('subject').trim(),f.get('content'));if(assignee(m)!==sessionUser){modal('Outside your workspace','<p class="body">Use a market assigned to your account. No task was created.</p>');return}
 m.id=Math.max(3017,...data.map(t=>t.id))+1;respond(m);data.unshift(m);await save();dlg.close();filter=0;query='';if(page==='Agents'){mobileList=false;privateMode=false;tab='Posts'}location.href='agents.html#'+m.id;window.scrollTo(0,0)}}

