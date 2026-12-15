const regions=[
 ['上海','上海|Shanghai|SHA'],['北京','北京|Beijing|PEK'],['深圳','深圳|Shenzhen|SZX'],['广州','广州|Guangzhou'],['杭州','杭州|Hangzhou'],['成都','成都|Chengdu'],
 ['香港','香港|Hong Kong|HK|HKG'],['澳门','澳门|澳門|Macau|Macao|MO'],['台湾','台湾|台灣|台北|Taiwan|Taipei|TW'],
 ['新加坡','新加坡|Singapore|SG|SGP'],['泰国','泰国|曼谷|Thailand|Bangkok|TH'],['马来西亚','马来西亚|吉隆坡|Malaysia|MY'],['日本','日本|东京|Tokyo|Japan|JP'],['韩国','韩国|首尔|Korea|Seoul|KR'],['印度','印度|Mumbai|India|IN-DL'],['澳大利亚','澳大利亚|澳洲|悉尼|Australia|Sydney|AU'],['英国','英国|伦敦|London|UK|GB'],['美国','美国|纽约|New York|USA|United States'],['中国内地','中国内地|中国大陆|Mainland China|CN']
].map(([label,terms])=>[label,new RegExp(terms.split('|').map(t=>/[a-z]/i.test(t)?'(?<![a-z])'+t+'(?![a-z])':t).join('|'),'i')])
const domainOf=m=>m.from.split('@').pop().toLowerCase()
function company(m){
 const d=domainOf(m)
 const i=domains.findIndex(x=>d===x||d.endsWith('.'+x))
 return i<0?d:banks[i]
}
function region(m){
 if(m.area)return m.area
 for(const text of [m.title,m.body,domainOf(m)]){
   let hits=regions.filter(([,test])=>test.test(text)).map(([name])=>name)
   if(hits.some(n=>['上海','北京','深圳','广州','杭州','成都'].includes(n)))hits=hits.filter(n=>n!=='中国内地')
   if(hits.length)return hits.length===1?hits[0]:'跨地区'
 }
 return '未指定地区'
}
const pathOf=m=>company(m)+' / '+region(m)
function matches(m,s){
 return [pathOf(m),m.name,m.from,m.title,m.body,key(m)].join(' ').toLowerCase().includes(s.trim().toLowerCase())
}
const folded=new Map()
function channelTree(list,selected){
 const companies=new Map()
 for(const m of list){
   const c=company(m), r=region(m)
   if(!companies.has(c))companies.set(c,new Map())
   const areas=companies.get(c)
   if(!areas.has(r))areas.set(r,[])
   areas.get(r).push(m)
 }
 function branch(id,title,children,open){
   const show=folded.get(id)??(!!query.trim()||open)
   return `<details data-branch="${esc(id)}" ${show?'open':''} ontoggle="if(this.isConnected)folded.set(this.dataset.branch,this.open)"><summary>${icon('next')}${title}</summary>${children}</details>`
 }
 return [...companies].map(([c,areas])=>{
   const rows=[...areas.values()].flat()
   const nested=[...areas].sort(([a],[b])=>Number(a==='未指定地区')-Number(b==='未指定地区')).map(([r,items])=>
     `<button class="regionRow ${items.includes(selected)?'picked':''}" aria-pressed="${items.includes(selected)}" onclick="openRegion(${items[0].id})"><span class="hash">#</span><span class="clip">${esc(r)}</span><small>${items.length}</small></button>`).join('')
   return branch(c,`${bank(rows[0].i)}<b class="clip">${esc(c)}</b><small>${rows.length}</small>`,nested,true)
 }).join('')||'<p class="emptyTree">未找到匹配的频道</p>'
}
let session=0
function openTopic(id,thread,view='chat'){
 agentView=view
 const m=data.find(x=>x.id===id)
 session=thread??m.chat?.at(-1)?.session??0
 folded.set(company(m),true)
 selectMail(id)
}
function recentThreads(list){
 const recent=new Map()
 for(const m of list)for(const turn of m.chat||[]){
   const id=turn.session||0
   recent.set(m.id+'-'+id,{m,id,at:turn.at||m.time,q:turn.q})
 }
 return [...recent.values()].sort((a,b)=>b.at-a.at)
}
function showRecent(){
 modal('历史对话','<div class="menu">'+recentThreads(data).map(({m,id,q})=>`<button onclick="dismiss();clearScope();openTopic(${m.id},${id})"><div>${esc(q)}<br><small>${esc(pathOf(m))} · ${esc(m.title)}</small></div></button>`).join('')+'</div>')
}
function clearScope(){
 group=query='';filter=0;$('.finder input').value=''
}
function newThread(){
 modal('新建对话',`<p class="mut hint">选择一封邮件，让小麦结合原信和工单回答。已有对话保留在历史记录中。</p><input class="pick" placeholder="搜索公司、地区、邮件" oninput="pickMail(this.value)"><div class="menu" id="picker"></div>`)
 pickMail('')
 $('.pick').focus()
}
function pickMail(s){
 $('#picker').innerHTML=data.filter(m=>matches(m,s)).map(m=>`<button onclick="dismiss();clearScope();openTopic(${m.id},Date.now())">${bank(m.i)}<span class="grow"><div class="clip">${esc(m.title)}</div><small>${esc(pathOf(m))} · ${key(m)}</small></span></button>`).join('')||'没有匹配的邮件'
}
function changeRegion(id){
 const m=data.find(x=>x.id===id)
 modal('调整地区频道',`<p class="hint">${esc(pathOf(m))} · ${esc(m.title)}</p><form><input class="pick" maxlength="32" list="areas" value="${esc(m.area||'')}" placeholder="输入地区，留空恢复自动识别"><datalist id="areas">${regions.map(([r])=>'<option>'+r+'</option>').join('')}</datalist><button class="btn primary">保存</button></form>`)
 $('dialog form').onsubmit=e=>{
   e.preventDefault();refreshData()
   data.find(x=>x.id===id).area=$('.pick').value.trim()
   save();dismiss();clearScope();openTopic(id,session)
 }
}
function agentNav(m,list){
 const recent=recentThreads(list)
 return `<div class="top"><h1 class="grow">智能体</h1>${btn('search','搜索频道','searchMail()')}${btn('edit','模拟收件','compose()')}</div>
 <div class="scroll agentNav">
 <div class="identity"><span>${icon('bot')}</span><div><b>小麦</b><div class="mut"><i class="dot"></i>邮件助手 · 本地运行</div></div></div>
 <button class="superLaunch ${agentView==='super'?'picked':''}" onclick="enterSuper()">${icon('spark')} Super Agent <small>全员任务</small></button>
 <button class="newThread" onclick="newThread()">${icon('plus')}新建对话</button>
 ${query?'<button class="clear" onclick="clearScope();paint()">清除搜索 ×</button>':''}
 <div class="sectionTitle">最近对话 ${recent.length?'<button onclick="showRecent()">全部历史</button>':''}</div>
 ${recent.slice(0,3).map(({m:x,id,q})=>`<button class="recentItem ${x===m&&session===id?'picked':''}" onclick="openTopic(${x.id},${id})" title="${esc(q)}">${icon('chat')}<span class="grow"><span class="clip">${esc(x.title)}</span><small class="clip">${esc(q)}</small></span></button>`).join('')||'<p class="emptyTree">与小麦对话后，记录会显示在这里。</p>'}
 <div class="sectionTitle">公司与地区频道 <button onclick="foldAll()">折叠全部</button></div>
 <div class="channelTree">${channelTree(list,['super','allTasks'].includes(agentView)?null:m)}</div></div>`
}
function foldAll(){
 document.querySelectorAll('.channelTree details').forEach(d=>{d.open=false;folded.set(d.dataset.branch,false)})
}
let agentView='tasks'
function openRegion(id){
 assistantOpen=true
 openTopic(id,undefined,'tasks')
}
function switchAgentView(view,keyboard=false){
 if(view==='super'||(agentView==='allTasks'&&view==='chat'))return enterSuper()
 if(view==='tasks'&&['super','allTasks'].includes(agentView))view='allTasks'
 agentView=view
 paint()
 if(keyboard)$('#view-'+(view==='allTasks'?'tasks':view)).focus()
}
function regionTasks(tasks,m){
 const pending=tasks.filter(t=>t.status!==2)
 return `<div class="taskHeading"><h2>${agentView==='allTasks'?'全部任务':'地区任务'}</h2><small>${pending.length} 项未完成 · ${tasks.length-pending.length} 项已完成</small></div>
 <div class="taskRows">${tasks.map(t=>`<button class="areaTask ${t===m?'picked':''}" aria-pressed="${t===m}" onclick="openTopic(${t.id},${t===m?session:'undefined'})" title="${esc(t.title)}">
 <span class="urgency u${t.level}" aria-label="${['高','中','低'][t.level]}优先级"></span>
 <span class="grow"><b class="clip">${esc(t.title)}</b><small class="clip">${key(t)}　·　${owners[assignee(t)]}　·　${['高','中','低'][t.level]}优先级</small></span>
 <span class="status s${t.status}">${states[t.status]}</span>${icon('next')}</button>`).join('')}</div>`
}
function agentRoom(m){
 const tasks=mails().filter(t=>company(t)===company(m)&&region(t)===region(m))
 const globalView=['super','allTasks'].includes(agentView)
 const activeTab=globalView?(agentView==='super'?'chat':'tasks'):agentView
 const tabs=[['tasks','task','任务清单'],['chat','chat','智能体对话']]
 return `<div class="top room agentHeader">${btn('back','返回频道','mobileList=true;paint()')}${globalView?icon('spark')+'<b>全员任务</b>':bank(m.i)+'<b class="clip">'+esc(pathOf(m))+'</b>'}
 <div class="viewTabs" role="tablist" aria-label="智能体工作区" onkeydown="if(['ArrowLeft','ArrowRight'].includes(event.key)){event.preventDefault();switchAgentView('${activeTab==='tasks'?'chat':'tasks'}',true)}" >
 ${tabs.map(([id,symbol,label])=>`<button role="tab" id="view-${id}" aria-controls="agentPanel" aria-selected="${activeTab===id}" tabindex="${activeTab===id?0:-1}" onclick="switchAgentView('${id}')">${icon(symbol)}${label}${id==='tasks'?'<span>'+(globalView?data:tasks).length+'</span>':''}</button>`).join('')}</div>
 <div class="grow"></div>${globalView?btn('clock','管理记录','superHistory()'):`${btn('edit','调整地区频道','changeRegion('+m.id+')')}${btn('mail','查看邮件',"switchTab('Conversation')")}${btn('plus','新建对话','newThread()')}`}</div>
 <section id="agentPanel" role="tabpanel" aria-labelledby="view-${agentView}" class="agentRoom ${agentView}Panel">${activeTab==='tasks'?regionTasks(globalView?data:tasks,m):globalView?superRoom():`<div class="chatTitle"><h2>${esc(m.title)}</h2><button class="superLaunch" onclick="enterSuper()">${icon('spark')} Super Agent</button></div><details class="source"><summary>原始邮件 · ${esc(m.name)}</summary><p>${esc(m.body)}</p></details>${employee(m)}`}</section>`
}
