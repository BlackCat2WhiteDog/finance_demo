const assignee=m=>m.owner??m.i
const paths={mail:'M3 5h18v14H3z M3 6l9 7 9-7',bot:'M5 7h14q2 0 2 2v9q0 2-2 2H5q-2 0-2-2V9q0-2 2-2 M12 7V3H9 M8 12v2m8-2v2 M1 12v3m22-3v3',plus:'M12 5v14M5 12h14',check:'M5 12l5 5L20 7',tick:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M7 12l3 3 7-7',arrow:'M6 18L18 6M7 6h11v11',clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M12 6v6l4 2',close:'M6 6l12 12M6 18L18 6',spark:'M10 4Q11 13 19 13Q11 14 10 22Q9 14 1 13Q9 12 10 4Z M19 1v7M15.5 4.5h7',search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',settings:'M3 7h6m5 0h7M3 17h11m5 0h2M14 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M19 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0',task:'M4 4h16v16H4z M8 12l3 3 5-6',flag:'M5 22V3h14l-3 5 3 5H5',inbox:'M2 13l4-9h12l4 9v7H2z M2 13h6l2 3h4l2-3h6'}
const icon=(n,c='')=>`<svg class="${c}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[n]}"/></svg>`
const logos={brand:'<path fill="#7755ff" d="M1 4h6l5 6 5-6h6L12 18Z"/><path fill="#4c31cb" d="M1 8l6 7v6H1zm22 0-6 7v6h6z"/>',Outlook:'<rect x="6" y="2" width="16" height="18" rx="2" fill="#149bf4"/><path fill="#0063b7" d="M6 10h17v11H6z"/><path fill="#49bffa" d="M6 10l9 6 8-6z"/><rect y="6" width="13" height="14" rx="2" fill="#0054b6"/><ellipse cx="6.5" cy="13" rx="3.4" ry="4.2" fill="none" stroke="white" stroke-width="1.7"/>',Jira:'<path fill="#2684ff" d="M5 2h17v17c-4 0-6-2-6-6V8h-5Q5 8 5 2"/><path fill="#1565e7" d="M2 8h13v13q-5 0-5-5v-3H7Q2 13 2 8"/><path fill="#064eb8" d="M0 14h9v9q-4 0-4-5-5 0-5-4"/>'}
const logo=n=>`<svg viewBox="0 0 24 24">${logos[n]}</svg>`
const $=s=>document.querySelector(s),esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const banks=['Citi','HSBC','DBS','其他客户'],owners=['Alice Chen','Bob Wang','Charlie Li','林悦'],domains=['citi.com','hsbc.com','dbs.com'],keys=['CITI','HSBC','DBS','CS'],states=['待处理','进行中','已完成']
function bank(i){return '<span class="logo">'+['<svg viewBox="0 0 36 36"><path d="M9 12Q18 1 27 12" fill="none" stroke="#ed2341" stroke-width="2.3"/><text x="1" y="27" fill="#003e79" font-size="21">citi</text></svg>','<svg viewBox="0 0 36 36"><path fill="#e60018" d="M0 18L9 9v18zM9 9h18l-9 9zm0 18h18l-9-9zm18 0V9l9 9z"/></svg>','<svg viewBox="0 0 36 36"><path fill="#ec1624" d="M6 6h24v24H6z"/><path fill="white" d="M6 6Q18 15 30 6Q21 18 30 30Q18 21 6 30Q15 18 6 6"/></svg>',icon('mail')][i]+'</span>'}
const storage='mailflow-demo-v1'
function create(from,title,body,name,time=Date.now(),status=0){
 let i=domains.findIndex(d=>from.toLowerCase().endsWith('@'+d));if(i<0)i=3
 let t=title+' '+body,level=/紧急|失败|异常|故障|无法|中断|urgent|P[01]/i.test(t)?0:/咨询|例行|通知|参考|周报|P3/i.test(t)?2:1
 return {from,title,body,name:name||from.split('@')[0],time,status,i,level,type:/失败|异常|故障|无法|中断|报错|bug/i.test(t)?'故障排查':/咨询|确认|查询/.test(t)?'客户咨询':'服务请求'}
}
function samples(){
let titles=['跨境支付接口超时异常','新增企业网银用户权限申请','月度对账报表导出需求','生产环境证书到期提醒','交易流水查询接口返回异常','新加坡分行系统升级咨询','批量转账文件上传失败','香港地区测试环境开通申请','支付回执字段确认','例行维护时间通知','日终数据同步中断','更新客户联络人信息']
let bodies=['您好，我们在使用跨境支付接口时频繁遇到超时问题，部分交易无法正常完成。请尽快协助排查原因并提供解决方案，谢谢！','请协助为香港分行新增两名企业网银操作员，并配置只读权限。','希望在月度对账页面增加按币种导出 Excel 的功能，请评估交付时间。','生产环境证书即将到期，请安排续签并确认切换窗口。','查询交易流水时偶尔返回空数据，请核对服务日志。','请提供升级计划和预计停机时长，方便我们协调业务团队。','上传批量转账文件后系统提示解析失败，请协助定位。','请开通香港地区联调环境，并提供测试流程。','请确认支付回执中交易时间使用的时区。','本周六凌晨将开展例行维护，请记录维护窗口。','日终同步作业在传输阶段停止，请检查并恢复。','请协助更新服务通知的收件人列表。']
return titles.map((t,j)=>{let i=j%3;return {...create(['james.wilson','sarah.lee','david.tan'][i]+'@'+domains[i],t,bodies[j],['James Wilson','Sarah Lee','David Tan'][i],Date.now()-[2,9,16,28,37,52,71,82,99,118,142,165][j]*60000,[0,0,1,1,0,2,1,2,2,2,2,2][j]),id:1024-j}})
}
let data=JSON.parse(localStorage.getItem(storage)||'null')||samples()
function refreshData(){
  data=JSON.parse(localStorage.getItem(storage)||'null')||data
}
function save(){localStorage.setItem(storage,JSON.stringify(data))}
if(!localStorage.getItem(storage))save()
const key=m=>keys[m.i]+'-'+m.id,level=m=>`<span class="tag ${['hi','med','lo'][m.level]}">${['高','中','低'][m.level]}优先级</span>`,avatar=m=>`<span class="avatar tiny">${owners[assignee(m)][0]}</span>${owners[assignee(m)]}`,date=t=>new Date(t).toLocaleDateString('zh-CN'),time=m=>(date(m.time)==date(Date.now())?'':date(m.time)+' ')+new Date(m.time).toTimeString().slice(0,5)
const opts=(arr,value)=>arr.map((x,i)=>`<option value="${i}" ${i==value?'selected':''}>${x}</option>`).join('')
const page=document.body.dataset.page
let current,filter=0,query='',searching=false
const action=`<button class="btn primary" onclick="compose()">${icon('plus')}模拟收件</button>`

function metrics(list,jira=false){
let groups=jira?[list,...states.map((_,i)=>list.filter(m=>m.status==i))]:[list,list.filter(m=>m.id),list.filter(m=>m.status===2),list.filter(m=>!m.level&&m.status!==2)]
return '<div class="cards">'+groups.map((g,i)=>{
let color=['#7252fa','#2985f9','#0db589','#f4843d'][i],name=(jira?['任务总数',...states]:['接收邮件','已创建任务','已完成任务','高优先级未完成'])[i]
let points=Array.from({length:12},(_,j)=>g.filter(m=>Math.floor((Date.now()-m.time)/900000)===11-j).length)
let line=points.map((v,j)=>j*10+','+(38-31*v/Math.max(1,...points))).join(' L')
return `<div class="metric"><div><div class="flex" style="color:#596279"><span class="icon" style="color:${color};background:${color}14">${icon((jira?['task','clock','spark','tick']:['mail','task','tick','flag'])[i])}</span>${name}</div><b>${g.length}</b></div><svg class="graph" viewBox="0 0 110 45" preserveAspectRatio="none"><title>近 3 小时每 15 分钟收到的相关邮件数量</title><defs><linearGradient id="g${i}" x2="0" y2="1"><stop stop-color="${color}" stop-opacity=".24"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></linearGradient></defs><path d="M${line} V45H0Z" fill="url(#g${i})"/><path d="M${line}" stroke="${color}" stroke-width="2.2" fill="none" stroke-linejoin="round"/></svg></div>`}).join('')+'</div>'
}
function ticket(m){return `<a class="ticket" href="jira.html#${m.id}"><div class="flex between"><strong class="flex">${logo('Jira')}${key(m)}</strong>${icon('arrow')}</div><p>${esc(m.title)}</p><div class="flex between"><small class="flex">${avatar(m)}</small>${page=='Jira'?level(m):'<span class="tag '+['med','lo',''][m.status]+'">'+states[m.status]+'</span>'}</div></a>`}
function filtered(){
if(filter===4 && page==='Outlook')return data.filter(m=>m.reply&&[m.title,m.from,m.reply.body].join(' ').toLowerCase().includes(query.trim().toLowerCase())).sort((a,b)=>b.reply.time-a.reply.time)
return data.filter(m=>(!filter||(page=='Jira'?m.i+1==filter:filter==1?!m.level:filter==2?m.status===0:m.status===2))&&[m.title,m.name,m.from,m.body,banks[m.i],key(m)].join(' ').toLowerCase().includes(query.trim().toLowerCase()))}
const dlg=$('dialog')
function modal(title,html){dlg.innerHTML=`<div class="flex between"><h2>${title}</h2><button aria-label="关闭" onclick="dismiss()">${icon('close')}</button></div>`+html;dlg.showModal()}
function rules(){modal('智能体分派规则',`<p class="body">共享邮箱收到邮件后，按发件人域名选择 Jira 项目及负责人。</p>${owners.map((o,i)=>`<p class="flex between divider" style="padding-bottom:12px">${domains[i]||'其他域名'} <b>${keys[i]}</b> ${o}</p>`).join('')}<p class="body">主题或正文包含紧急、异常、失败等关键词时标为高优先级，咨询、通知等标为低优先级，其余为中。每封模拟新邮件生成一个任务，小麦会自动回复并将任务转入进行中。历史邮件可在对话区处理。</p><small>静态演示 · 数据仅保存在当前浏览器</small>`)}

function render(){
  const sent=page==='Outlook'&&location.hash.startsWith('#sent-')
  if(sent)filter=4
  else if(filter===4 || (page==='Outlook' && location.hash))filter=0
  current=Number(location.hash.slice(sent?6:1))
  renderPage()
}

function start(){
$('header').innerHTML=`<a class="brand" href="agents.html">${logo('brand')}MailFlow</a><div class="flex tools">${page==='Agents'?'<span class="online"><i class="dot"></i>智能体运行中</span>':''}<button title="分派规则" onclick="rules()">${icon('settings')}</button><span class="avatar">林悦</span></div>`

  window.onhashchange=()=>{dlg.close();render()}
  function sync(){
    const stored=localStorage.getItem(storage)
    if(!stored || stored===JSON.stringify(data))return
    if(dlg.open){
      dlg.addEventListener('close',sync,{once:true})
      return
    }
    data=JSON.parse(stored)
    render()
  }
  window.onstorage=sync
  window.onpageshow=sync
  window.onfocus=sync
  render()
}
