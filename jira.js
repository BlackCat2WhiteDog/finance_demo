function chart(list,title,labels,field){return '<div><h2>'+title+'</h2>'+labels.map((s,i)=>{let n=list.filter(x=>(field==='owner'?assignee(x):x[field])==i).length;return `<div class="flex between">${s}<b>${n}</b></div><div class="bar"><div style="width:${100*n/(list.length||1)}%;background:${['#326dee','#8873ec','#16b591','#f69345','#8997ad'][i]}"></div></div>`}).join('')+'</div>'}
let groupMode='workflow'
const bucket=m=>groupMode==='workflow'?workflowStep(m):m.category
let categoryFilter=-1
const stage=m=>legacyClosed(m)?'Previously closed':checkpoints[workflowStep(m)][m.status]
function categoryRow(id,items){
 const counts=states.map((_,i)=>items.filter(m=>m.status===i).length)
 return `<button class="categoryRow" aria-pressed="${id===categoryFilter}" onclick="chooseCategory(${id})">
 <span>${id>0?'<em>'+String(id).padStart(2,'0')+'</em>':''}${id===-1?(groupMode==='workflow'?'All steps':'All categories'):categoryName(id)}</span>
 ${counts.map((n,i)=>`<b class="phase${i}" title="${states[i]}" aria-label="${states[i]}: ${n}">${n}</b>`).join('')}</button>`
}
function breakdown(items){
 const ids=taxonomy.map((_,i)=>i+1)
 if(items.some(m=>!bucket(m))||categoryFilter===0)ids.unshift(0)
 return `<aside class="card categories">
 <div class="catHead"><select aria-label="Group tasks by" onchange="groupMode=this.value;chooseCategory(-1)"><option value="workflow" ${groupMode==='workflow'?'selected':''}>Workflow steps</option><option value="category" ${groupMode==='category'?'selected':''}>Business categories</option></select><small>17 categories · ${items.length} tasks</small></div>
 <div class="categoryRow legend"><span>${groupMode==='workflow'?'Step':'Category'}</span><span>To do</span><span>In progress</span><span>Done</span></div>
 ${categoryRow(-1,items)}
 <div class="categoryScroll">${ids.map(id=>categoryRow(id,items.filter(m=>bucket(m)===id))).join('')}</div></aside>`
}
function jiraCard(m){
 return `<a class="ticket" href="#${m.id}"><div class="flex between"><strong class="flex">${logo('Jira')}${key(m)}</strong>${icon('arrow')}</div>
 <div class="typeName">${m.category?'#'+m.category+' · ':''}${categoryName(m.category)}</div>
 <p>${esc(m.title)}</p>
 <div class="checkpoint phase${m.status}"><b>${progressText(m)}</b><br>${stage(m)}</div>
 <div class="flex between"><small class="flex">${avatar(m)}</small>${level(m)}</div></a>`
}
function jira(){
 const items=filtered(), list=items.filter(m=>categoryFilter<0||bucket(m)===categoryFilter)
 return `<div class="flex between"><h1 class="flex">${logo('Jira')} Jira · Service dashboard</h1>
 <select aria-label="Select project" onchange="filter=+this.value;categoryFilter=-1;drawBoard()">${opts(['All projects',...banks],filter)}</select></div>
 ${metrics(list,true)}
 <div class="workGrid">${breakdown(items)}
 <section id="taskBoard">
 <div class="flex between boardHead"><h2>${categoryFilter===-1?'Task board':categoryName(categoryFilter)}</h2>
 ${categoryFilter===-1?'':`<button class="link" onclick="chooseCategory(-1)">Clear filter ${icon('close')}</button>`}</div>
 <div class="board">${states.map((s,i)=>{
 const group=list.filter(m=>m.status===i)
 return `<div class="lane"><div class="flex between"><b>${s}</b><span class="phase${i}">${group.length}</span></div>${group.map(jiraCard).join('')||'<p class="vacant">No tasks</p>'}</div>`
 }).join('')}</div></section></div>
 <div class="card detail summary">${chart(list,'Tasks by assignee',owners,'owner')+chart(list,'Tasks by priority',['High','Medium','Low'],'level')}</div>`
}
function drawBoard(){
 const y=$('.categoryScroll')?.scrollTop||0
 $('main').innerHTML=jira()
 $('.categoryScroll').scrollTop=y
}
function chooseCategory(id){
 categoryFilter=id
 drawBoard()
 if(innerWidth<=1100)$('#taskBoard').scrollIntoView({block:'start'})
}
function issue(m){
 const snapshot=JSON.stringify(m)
 modal(key(m),`<h2 class="body">${esc(m.title)}</h2><div class="flex">${level(m)} ${banks[m.i]} · ${esc(region(m))}</div>
 <div class="typeName">${m.category?'#'+m.category+' · ':''}${categoryName(m.category)}</div>
 <p class="body">${esc(m.body)}</p><div class="flex">Assignee ${avatar(m)}</div>
 ${flowSummary(m)}
 <form id="statusForm"><label>Task status<select name="state">
 ${opts([m.status===2?'Reopen':'To do','In progress',m.status===2?'Done':workflowStep(m)===lastStep?'Finish workflow':'Complete step and advance'],m.status)}
 ${workflowStep(m)>1&&m.status!==2?'<option value="back">Return to previous step</option>':''}</select></label>
 <div class="checkGuide" aria-live="polite"></div>
 <div class="flex between"><button type="button" onclick="dismiss()">Cancel</button><button class="btn primary">Confirm status</button></div></form>
 <div class="flex between divider"><a class="link" href="outlook.html#${m.id}">Original email ${icon('arrow')}</a><a class="link" href="agents.html#${m.id}">Agent activity ${icon('arrow')}</a></div>`)
 const form=$('#statusForm'),select=form.elements.state
 const action=()=>select.value==='back'?'back':Number(select.value)
 function guide(){
   const result=planTransition(m,action())
   $('.checkGuide').innerHTML=result.error
    ? (action()===m.status?stage(m):result.error)
    : `<b>${result.text}</b><p>${result.check}</p>${result.step!==workflowStep(m)?'<p>Destination: '+categoryName(result.step)+'</p>':''}`
   form.querySelector('.primary').disabled=!!result.error
 }
 select.onchange=guide
 guide()
 form.onsubmit=e=>{
   e.preventDefault()
   refreshData()
   const target=data.find(t=>t.id===m.id)
   if(JSON.stringify(target)!==snapshot){
     drawBoard()
     modal('Task changed','<p class="body">Open the task again to review its latest status and category. No change was saved.</p>')
     return
   }
   const result=transition(target,action(),'Jira')
   if(result.error)return
   if(groupMode==='workflow'&&categoryFilter!==-1)categoryFilter=result.step
   save()
   dismiss()
   drawBoard()
   const notice=document.createElement('button')
   notice.className='flowNotice'
   notice.textContent=key(target)+' · '+result.text+' · Open task'
   notice.onclick=()=>{location.hash=target.id}
   $('#taskBoard').prepend(notice)
   $('.categoryRow[aria-pressed=true]')?.scrollIntoView({block:'nearest'})
 }
}
function renderPage(){
 drawBoard()
 const task=data.find(m=>m.id===current)
 if(task)issue(task)
}
function dismiss(){
 if(location.hash)history.replaceState(null,'',location.href.split('#')[0])
 current=0
 dlg.close()
}
dlg.oncancel=e=>{e.preventDefault();dismiss()}
