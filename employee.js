const playbook = [
  [/超时|支付异常|交易失败|扣款|timeout/i,'交易核查','请先查询交易状态，结果未确认前请勿重复提交。请提供发生时间、时区及脱敏的请求编号，方便核对交易记录。恢复时间尚待确认。'],
  [/密码|登录|登陆|锁定|password/i,'登录协助','请从官方登录页选择“忘记密码”，按页面提示验证身份。若账户已锁定，请联系管理员解锁。请勿通过邮件提供密码或验证码。'],
  [/权限|开通|授权|新增用户/,'权限申请','请补充所属机构、所需角色、使用期限及审批单号。权限变更需由管理员核验审批记录后执行。'],
  [/导出|报表|对账/,'报表支持','请在报表页选择日期范围和币种后查看可用的导出格式。若缺少目标格式，请告知报表名称、所需字段和格式，以便评估。'],
  [/上传|解析失败/,'文件检查','请对照最新模板检查列名、日期格式和文件类型。若仍失败，请提供出错行号及脱敏的错误提示。'],
  [/证书/,'证书续签','请提供证书到期日、环境和可用的切换窗口，以便安排续签。请勿附上私钥。'],
  [/维护|升级/,'变更协调','请确认涉及的环境、维护窗口和时区。具体影响范围和停机时间需要变更负责人核实。'],
  [/异常|故障|失败|报错|无法|中断|空数据|错误/,'故障排查','请告知故障开始时间、受影响的环境、复现步骤及脱敏的错误码，方便定位原因。'],
  [/工单.*(查询|进度)|如何.*(跟进|查询工单)/,'工单查询','您可以直接回复本邮件，并在主题中保留工单编号，以便负责人跟进。']
]
function analyze(m){
  const text=m.title+' '+m.body
  const matches=playbook.filter(([pattern])=>pattern.test(text))
  if(matches.length>1 && matches.at(-1)[1]==='故障排查')matches.pop()
  if(!matches.length)matches.push([null,'人工跟进','请补充期望结果、涉及的业务范围及希望完成的时间，方便负责人核实后答复。'])
  return {topic:matches.map(x=>x[1]).join('、'), advice:matches.map(x=>x[2]).join('\n\n')}
}
function draft(m){
  return '您好！\n\n已收到您关于“'+m.title+'”的来信，工单编号为 '+key(m)+'，负责人为 '+owners[assignee(m)]+'。\n\n'+analyze(m).advice+'\n\n如需补充信息，请保留工单编号并回复此邮件。\n\n小麦 · 客户服务团队'
}
function respond(m){
  if(m.reply)return '这封邮件已经回复过了，未重复发送。'
  m.reply={body:draft(m),time:Date.now()}
  if(m.status===0)m.status=1
  return '已模拟回复 '+m.from+'，可在 Outlook 已发送中查看。'
}
function answer(m,q){
  if(/^(自动回复|发送回复|回复邮件|处理并回复|请帮我回复这封邮件)[！。!]*$/.test(q))return respond(m)
  if(['开始处理','标记完成','重新打开'].includes(q)){
    m.status={'开始处理':1,'标记完成':2,'重新打开':0}[q]
    return key(m)+' 已更新为“'+states[m.status]+'”。'
  }
  if(/回复|回信|发了什么|草稿/.test(q))return m.reply?'已模拟发送给 '+m.from+'：\n'+m.reply.body:'待发送草稿：\n'+draft(m)+'\n\n输入“处理并回复”可模拟发送。'
  if(/谁|负责人|进度|状态|工单|任务|分派|完成|jira/i.test(q))return key(m)+' · '+states[m.status]+'，由 '+owners[assignee(m)]+' 负责。'+(m.reply?'已模拟回复客户。':'尚未回复客户。')
  if(/优先|紧急/.test(q))return '这封邮件的优先级为'+['高','中','低'][m.level]+'，由主题和正文中的关键词决定。'
  if(/总结|摘要|概括|什么问题|诉求|内容/.test(q))return m.name+' 的来信涉及'+analyze(m).topic+'。原文摘录：'+m.body.slice(0,160)+(m.body.length>160?'…':'')
  if(/原因|恢复时间|多久/.test(q))return '邮件中没有经过核实的根因或解决时间，需要 '+owners[assignee(m)]+' 确认。\n'+analyze(m).advice
  if(/怎么|如何|方案|建议|排查|处理|解决|下一步|需要|补充/.test(q))return analyze(m).advice
  return '我是小麦，可以围绕当前邮件总结诉求、给出处理建议、查看回复和查询进度。输入“开始处理”“标记完成”或“重新打开”可以更新 Jira 任务。'
}
const drafts=new Map()
function employee(m){
  const info=analyze(m)
  const commands=['总结邮件','怎么处理','查询进度',m.reply?'查看回复':'预览回复',m.status===2?'重新打开':'标记完成']
  return `<section class="employee">
    <div class="flex between"><div class="flex"><span class="icon">${icon('bot')}</span><div><h3>小麦 · 数字员工</h3><small>本地规则助手 · ${key(m)} · ${states[m.status]}</small></div></div>
    ${m.reply?`<a class="tag" href="outlook.html#sent-${m.id}">${icon('check')} 已模拟回复 ${icon('arrow')}</a>`:`<button class="btn primary" onclick="ask(${m.id},'处理并回复')">处理并回复</button>`}</div>
    <div class="thread" role="log"><div class="bubble"><b>${info.topic}</b>${esc(info.advice)}</div>
    ${(m.chat||[]).filter(t=>(t.session||0)===session).map(turn=>`<div class="bubble mine">${esc(turn.q)}</div><div class="bubble">${esc(turn.a)}</div>`).join('')}</div>
    <div class="flex chips">${commands.map(q=>`<button onclick="ask(${m.id},'${q}')">${q}</button>`).join('')}</div>
    <form class="flex prompt" onsubmit="event.preventDefault();ask(${m.id},this.question.value,true)"><input class="grow" name="question" aria-label="向数字员工提问" maxlength="600" placeholder="询问小麦，或输入「开始处理」…" value="${esc(drafts.get(m.id+'-'+session)||'')}" oninput="drafts.set('${m.id}-${session}',this.value)"><button class="btn primary">发送</button></form>
  </section>`
}
function ask(id,q,typed=false){
  q=q.trim()
  if(!q)return
  refreshData()
  const m=data.find(x=>x.id===id)
  if(!m)return
  const a=answer(m,q)
  ;(m.chat??=[]).push({q,a,session,at:Date.now()})
  save()
  if(typed)drafts.delete(id+'-'+session)
  if(!mails().includes(m)){filter=0;query=''}
  current=id
  renderPage()
  if(typed)$('.prompt input')?.focus({preventScroll:true})
}
function sentLink(m){
  return m.reply?`<a class="link" href="#sent-${m.id}">查看自动回复 ${icon('arrow')}</a>`:''
}
function sentDetail(m){
  return `<div class="head flex between"><h2>已发送 · 模拟回复</h2><a class="link" href="#${m.id}">查看原信 ${icon('arrow')}</a></div>
  <div class="detail"><h2 class="subject">Re: ${esc(m.title)}</h2><div class="flex between"><b>小麦 &lt;gcs@example.com&gt;</b><time>${time(m.reply)}</time></div><p style="overflow-wrap:anywhere">收件人　${esc(m.from)}</p><p class="body">${esc(m.reply.body)}</p><a class="link" href="agents.html#${m.id}">查看数字员工对话 ${icon('arrow')}</a>${ticket(m)}</div>`
}

function compose(){modal('模拟 Outlook 收件',`<form><label>发件人<input type="email" name="sender" required value="emily@hsbc.com"></label><label>邮件主题<input name="subject" required maxlength="160" pattern=".*\\S.*" value="紧急：香港分行支付接口异常"></label><label>邮件正文<textarea required rows="5" name="content">今天上午多笔支付请求返回超时，请尽快排查并反馈恢复时间。</textarea></label><div class="flex between"><small>小麦将自动模拟回复，不会对外发信</small><button class="btn primary">${icon('inbox')}接收邮件</button></div></form>`)
$('dialog form').onsubmit=e=>{e.preventDefault();refreshData();let f=new FormData(e.target),m=create(f.get('sender'),f.get('subject').trim(),f.get('content'));m.id=data[0].id+1;respond(m);data.unshift(m);save();dlg.close();filter=0;query='';if(page==='Agents'){mobileList=false;session=0;group=''}location.href='agents.html#'+m.id;window.scrollTo(0,0)}}

