function chart(list,title,labels,field){return '<div><h2>'+title+'</h2>'+labels.map((s,i)=>{let n=list.filter(x=>(field==='owner'?assignee(x):x[field])==i).length;return `<div class="flex between">${s}<b>${n}</b></div><div class="bar"><div style="width:${100*n/(list.length||1)}%;background:${['#326dee','#8873ec','#16b591','#f69345'][i]}"></div></div>`}).join('')+'</div>'}
function jira(){let list=filtered()
return `<div class="flex between"><h1 class="flex">${logo('Jira')} Jira · 服务仪表盘</h1><select aria-label="选择项目" onchange="filter=+this.value;render()">${opts(['全部项目',...banks],filter)}</select></div>${metrics(list,true)}<div class="card detail summary">${chart(list,'按负责人分布',owners,'owner')+chart(list,'按优先级分布',['高','中','低'],'level')}</div><h2 style="margin-top:22px">任务看板</h2><div class="board">${states.map((s,i)=>{let items=list.filter(m=>m.status==i);return `<div class="lane"><b>${s}　${items.length}</b>${items.map(ticket).join('')}</div>`}).join('')}</div>`}
function issue(m){modal(key(m),`<h2 class="body">${esc(m.title)}</h2><div class="flex">${level(m)} ${m.type} · ${banks[m.i]}</div><p class="body">${esc(m.body)}</p><div class="flex">负责人　${avatar(m)}</div><label>任务状态<select style="width:100%" onchange="changeStatus(${m.id},+this.value)">${opts(states,m.status)}</select></label><div class="flex between divider"><a class="link" href="outlook.html#${m.id}">原始邮件 ${icon('arrow')}</a><a class="link" href="agents.html#${m.id}">处理记录 ${icon('arrow')}</a></div>`)}
function changeStatus(id,v){refreshData();data.find(x=>x.id==id).status=v;save();$('main').innerHTML=jira()}

function renderPage(){
  $('main').innerHTML=jira()
  const task=data.find(m=>m.id===current)
  if(task)issue(task)
}
function dismiss(){
  if(location.hash)history.replaceState(null,'',location.href.split('#')[0])
  dlg.close()
}
dlg.oncancel=e=>{e.preventDefault();dismiss()}
