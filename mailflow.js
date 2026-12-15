const paths={mail:'M3 5h18v14H3z M3 6l9 7 9-7',bot:'M5 7h14q2 0 2 2v9q0 2-2 2H5q-2 0-2-2V9q0-2 2-2 M12 7V3H9 M8 12v2m8-2v2 M1 12v3m22-3v3',plus:'M12 5v14M5 12h14',check:'M5 12l5 5L20 7',tick:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M7 12l3 3 7-7',arrow:'M6 18L18 6M7 6h11v11',clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M12 6v6l4 2',close:'M6 6l12 12M6 18L18 6',spark:'M10 4Q11 13 19 13Q11 14 10 22Q9 14 1 13Q9 12 10 4Z M19 1v7M15.5 4.5h7',search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',settings:'M3 7h6m5 0h7M3 17h11m5 0h2M14 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M19 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0',task:'M4 4h16v16H4z M8 12l3 3 5-6',flag:'M5 22V3h14l-3 5 3 5H5',inbox:'M2 13l4-9h12l4 9v7H2z M2 13h6l2 3h4l2-3h6'}
const icon=(n,c='')=>`<svg class="${c}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[n]}"/></svg>`
const logos={brand:'<path fill="#7755ff" d="M1 4h6l5 6 5-6h6L12 18Z"/><path fill="#4c31cb" d="M1 8l6 7v6H1zm22 0-6 7v6h6z"/>',Outlook:'<rect x="6" y="2" width="16" height="18" rx="2" fill="#149bf4"/><path fill="#0063b7" d="M6 10h17v11H6z"/><path fill="#49bffa" d="M6 10l9 6 8-6z"/><rect y="6" width="13" height="14" rx="2" fill="#0054b6"/><ellipse cx="6.5" cy="13" rx="3.4" ry="4.2" fill="none" stroke="white" stroke-width="1.7"/>',Jira:'<path fill="#2684ff" d="M5 2h17v17c-4 0-6-2-6-6V8h-5Q5 8 5 2"/><path fill="#1565e7" d="M2 8h13v13q-5 0-5-5v-3H7Q2 13 2 8"/><path fill="#064eb8" d="M0 14h9v9q-4 0-4-5-5 0-5-4"/>'}
const logo=n=>`<svg viewBox="0 0 24 24">${logos[n]}</svg>`
const $=s=>document.querySelector(s),esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const states=['To do','In progress','Done']
function bank(i){
 const color=['#1664a9','#147a67','#cf233a','#656981'][i]
 return `<span class="logo" style="color:${color};background:${color}12">${['CI','CS','HS','IN'][i]}</span>`
}
const level=m=>`<span class="tag ${['hi','med','lo'][m.level]}">${['High','Medium','Low'][m.level]} priority</span>`,avatar=m=>`<span class="avatar tiny">${owners[assignee(m)][0]}</span>${owners[assignee(m)]}`,date=t=>new Date(t).toLocaleDateString('en-US'),time=m=>(date(m.time)==date(Date.now())?'':date(m.time)+' ')+new Date(m.time).toTimeString().slice(0,5)
const opts=(arr,value)=>arr.map((x,i)=>`<option value="${i}" ${i==value?'selected':''}>${x}</option>`).join('')
const page=document.body.dataset.page
let current,filter=0,query='',searching=false
const action=`<button class="btn primary" onclick="compose()">${icon('plus')}Simulate email</button>`

function metrics(list,jira=false){
let groups=jira?[list,...states.map((_,i)=>list.filter(m=>m.status==i))]:[list,list.filter(m=>m.id),list.filter(m=>m.status===2),list.filter(m=>!m.level&&m.status!==2)]
return '<div class="cards">'+groups.map((g,i)=>{
let color=['#7252fa','#2985f9','#0db589','#f4843d'][i],name=(jira?['Total tasks',...states]:['Emails received','Tasks created','Completed tasks','Open high priority'])[i]
let points=Array.from({length:12},(_,j)=>g.filter(m=>Math.floor((Date.now()-m.time)/900000)===11-j).length)
let line=points.map((v,j)=>j*10+','+(38-31*v/Math.max(1,...points))).join(' L')
return `<div class="metric"><div><div class="flex" style="color:#596279"><span class="icon" style="color:${color};background:${color}14">${icon((jira?['task','clock','spark','tick']:['mail','task','tick','flag'])[i])}</span>${name}</div><b>${g.length}</b></div><svg class="graph" viewBox="0 0 110 45" preserveAspectRatio="none"><title>Emails per 15 minutes over the last 3 hours</title><defs><linearGradient id="g${i}" x2="0" y2="1"><stop stop-color="${color}" stop-opacity=".24"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></linearGradient></defs><path d="M${line} V45H0Z" fill="url(#g${i})"/><path d="M${line}" stroke="${color}" stroke-width="2.2" fill="none" stroke-linejoin="round"/></svg></div>`}).join('')+'</div>'
}
function ticket(m){return `<a class="ticket" href="jira.html#${m.id}"><div class="flex between"><strong class="flex">${logo('Jira')}${key(m)}</strong>${icon('arrow')}</div><p>${esc(m.title)}</p><div class="flex between"><small class="flex">${avatar(m)}</small>${page=='Jira'?level(m):'<span class="tag '+['med','lo',''][m.status]+'">'+states[m.status]+'</span>'}</div></a>`}
function filtered(){
if(filter===4 && page==='Outlook')return data.filter(m=>m.reply&&[m.title,m.from,m.reply.body].join(' ').toLowerCase().includes(query.trim().toLowerCase())).sort((a,b)=>b.reply.time-a.reply.time)
return data.filter(m=>(!filter||(page=='Jira'?m.i+1==filter:filter==1?!m.level:filter==2?m.status===0:m.status===2))&&[m.title,m.name,m.from,m.body,banks[m.i],key(m),accountEmail(m)].join(' ').toLowerCase().includes(query.trim().toLowerCase()))}
const dlg=$('dialog')
function modal(title,html){dlg.innerHTML=`<div class="flex between"><h2>${title}</h2><button aria-label="Close" onclick="dismiss()">${icon('close')}</button></div>`+html;dlg.showModal()}
function render(){
  const sent=page==='Outlook'&&location.hash.startsWith('#sent-')
  if(sent)filter=4
  else if(filter===4 || (page==='Outlook' && location.hash))filter=0
  current=Number(location.hash.slice(sent?6:1))
  renderPage()
}

function start(){
$('header').innerHTML=`<a class="brand" href="agents.html">${logo('brand')}MailFlow</a><div class="flex tools">${page==='Agents'?'<span class="online"><i class="dot"></i>Agent online</span>':''}<span>${owners[sessionUser]}</span>${logoutButton()}</div>`

  window.onhashchange=()=>{dlg.close();render()}
  watchChanges(rows=>{
    if(JSON.stringify(rows)===JSON.stringify(data))return
    if(dlg.open){dlg.addEventListener('close',()=>{refreshData();render()},{once:true});return}
    data=rows;render()
  })
  render()
}
function logoutButton(){
 return offline?'<small>Local demo</small>':'<form method="post" action="/logout"><button>Sign out</button></form>'
}
