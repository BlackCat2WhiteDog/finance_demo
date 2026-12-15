const priorities=['高','中','低']
const fields={owner:['负责人',owners],status:['状态',states],level:['优先级',priorities]}
const manager={owner:-1,status:-1,level:-1,keys:null,selected:new Set(),draft:'',question:'',reply:''}
const auditKey=storage+'-manager'
function enterSuper(){
 clearScope()
 agentView='super'
 mobileList=false
 paint()
 $('#superInput').focus({preventScroll:true})
}
function managedTasks(){
 const f=manager
 return data.filter(m=>(f.owner<0||assignee(m)===f.owner)&&(f.status===-1|| (f.status===3?m.status!==2:m.status===f.status))&&(f.level<0||m.level===f.level)&&(!f.keys||f.keys.includes(key(m))))
}
function managerFilter(field,value){
 manager[field]=value
 manager.keys=null
 manager.selected.clear()
 manager.question=manager.reply=''
 paint()
}
function resetManager(){
 Object.assign(manager,{owner:-1,status:-1,level:-1,keys:null,question:'',reply:''})
 manager.selected.clear()
 paint()
}
function superRoom(){
 const f=manager, list=managedTasks()
 const selected=list.filter(m=>f.selected.has(m.id)).length
 const select=(field,title,values)=>`<select aria-label="${title}" onchange="managerFilter('${field}',+this.value)"><option value="-1">${title}</option>${opts(values,f[field])}</select>`
 return `<div class="managerTop"><span class="icon">${icon('spark')}</span><div class="grow"><h2>Super Agent</h2><small>跨公司、地区管理全部 ${data.length} 项任务 · 本地演示</small></div><button class="link" onclick="switchAgentView('chat')">返回小麦</button></div>
 <div class="staff">${owners.map((name,i)=>{
 const own=data.filter(m=>assignee(m)===i)
 return `<button aria-pressed="${f.owner===i}" onclick="managerFilter('owner',${f.owner===i?-1:i})">${face(i)}<div><b>${name}</b><small>${own.filter(m=>m.status!==2).length} 未完成 / ${own.length} 项</small></div></button>`
 }).join('')}</div>
 <div class="superStream">
 ${f.question?`<div class="request">${esc(f.question)}</div>`:''}
 <p class="managerAnswer" role="status">${esc(f.reply||'选择负责人查看任务，或直接告诉我要查询、转派或更新哪些工单。')}</p>
 <div class="managerTools">${select('status','全部状态',[...states,'未完成'])}${select('level','全部优先级',priorities.map(x=>x+'优先级'))}<button onclick="resetManager()">重置</button><small>${list.length} 项结果</small></div>
 <div class="selection"><input type="checkbox" aria-label="全选当前结果" ${list.length&&selected===list.length?'checked':''} onchange="selectManaged(this.checked)"><span class="grow">已选 ${selected} 项</span><button class="link" onclick="superHistory()">管理记录</button><button class="btn primary" ${selected?'':'disabled'} onclick="editManaged()">调整任务</button></div>
 ${list.map(m=>`<div class="managed"><input type="checkbox" aria-label="选择 ${key(m)}" ${f.selected.has(m.id)?'checked':''} onchange="selectManaged(this.checked,${m.id})"><button class="grow" onclick="clearScope();openTopic(${m.id})"><b class="clip">${esc(m.title)}</b><small class="clip">${key(m)} · ${esc(pathOf(m))} · ${owners[assignee(m)]} · ${priorities[m.level]}优先级</small></button><span class="status s${m.status}">${states[m.status]}</span>${btn('edit','调整 '+key(m),'editManaged('+m.id+')')}</div>`).join('')||'<p class="emptyTree">未找到任务，可重置筛选。</p>'}
 </div>
 <div class="chips flex">${['全员任务概览','查看 Alice 未完成的任务','查看高优先级任务'].map(q=>`<button onclick="superAsk('${q}')">${q}</button>`).join('')}<button onclick="superHelp()">指令示例</button></div>
 <form class="prompt flex" onsubmit="event.preventDefault();superAsk(this.question.value)"><input id="superInput" name="question" class="grow" aria-label="向 Super Agent 提问" placeholder="例如：将 CITI-1024 转给 Bob" value="${esc(f.draft)}" maxlength="320" oninput="manager.draft=this.value"><button class="btn primary">发送</button></form>`
}
function selectManaged(checked,id){
 const scroll=$('.superStream').scrollTop
 for(const m of managedTasks())if(!id||id===m.id)checked?manager.selected.add(m.id):manager.selected.delete(m.id)
 paint()
 $('.superStream').scrollTop=scroll
}
function superHelp(){
 modal('Super Agent 指令',`<p class="body">可用负责人姓名、任务编号、状态和优先级筛选。查询默认涵盖全部公司和地区。</p><div class="menu">${['查看 Bob 的高优先级任务','将 Alice 未完成的任务转给 Bob','将 CITI-1024 标记完成','把选中任务改为高优先级','将选中任务设为进行中'].map(q=>`<button onclick="dismiss();superAsk('${q}')">${q}</button>`).join('')}</div><small>可先勾选任务，再通过“调整任务”同时修改多个字段。所有更改均需确认。</small>`)
}
function editsFor(m,field){
 return field==='owner'?assignee(m):m[field]
}
function editManaged(id){
 const targets=managedTasks().filter(m=>id?m.id===id:manager.selected.has(m.id))
 if(!targets.length)return
 modal('调整 '+targets.length+' 项任务',`<form>${Object.entries(fields).map(([k,[label,values]])=>`<label>${label}<select name="${k}"><option value="">保持原值</option>${opts(values,-1)}</select></label>`).join('')}<button class="btn primary">预览变更</button></form>`)
 $('dialog form').onsubmit=e=>{
   e.preventDefault()
   const patch=Object.fromEntries([...new FormData(e.target)].filter(([,v])=>v!=='').map(([k,v])=>[k,+v]))
   previewChanges(targets,patch)
 }
}
function previewChanges(targets,patch){
 const updates=targets.map(m=>{
   const details=Object.entries(patch).filter(([k,v])=>editsFor(m,k)!==v).map(([k,v])=>{
     const [label,values]=fields[k]
     return label+'：'+values[editsFor(m,k)]+' → '+values[v]
   })
   return {id:m.id,before:JSON.stringify(m),desc:key(m)+' · '+m.title+'\n'+details.join('，'),changed:details.length}
 }).filter(x=>x.changed)
 if(!updates.length)return modal('无需变更','<p class="body">请选择需要修改的任务及新的属性值。</p>')
 modal('确认修改 '+updates.length+' 项任务',`<div class="changes">${updates.map(u=>'<p>'+esc(u.desc)+'</p>').join('')}</div><div class="flex between"><button onclick="dismiss()">取消</button><button class="btn primary" id="applyChanges">确认执行</button></div>`)
 $('#applyChanges').onclick=()=>{
   refreshData()
   if(updates.some(u=>JSON.stringify(data.find(x=>x.id===u.id))!==u.before)){
     paint();return modal('任务已更新','<p class="body">预览期间任务发生变化，本次修改未执行。请核对最新内容后重新操作。</p>')
   }
   for(const u of updates)Object.assign(data.find(m=>m.id===u.id),patch)
   save()
   const history=JSON.parse(localStorage.getItem(auditKey)||'[]')
   history.unshift({time:Date.now(),items:updates.map(u=>u.desc)})
   localStorage.setItem(auditKey,JSON.stringify(history.slice(0,50)))
   dismiss()
   resetManager()
   manager.keys=updates.map(u=>key(data.find(m=>m.id===u.id)))
   manager.reply='已更新 '+updates.length+' 项任务，以下是变更后的结果。'
   paint()
 }
}
function superHistory(){
 const records=JSON.parse(localStorage.getItem(auditKey)||'[]')
 modal('管理记录',`<div class="changes">${records.map(r=>'<p>'+new Date(r.time).toLocaleString('zh-CN')+'\n'+esc(r.items.join('\n'))+'</p>').join('')||'<p>暂无变更记录</p>'}</div>`)
}
function superAsk(input){
 const q=input.trim()
 if(!q)return
 const f=manager
 f.question=q;f.draft=''
 function say(text){f.reply=text;paint()}
 const command=q.replace(/[。！!？?]$/,'')
 const change=command.match(/^(?:请)?(?:把|将)?(.+?)\s*(转交给|转派给|转给|分配给|指派给|改为|设为|标记为|标记|调整为)\s*(.+)$/)
 const person=s=>owners.findIndex(n=>[n,n.split(' ')[0]].some(a=>a.toLowerCase()===s.trim().toLowerCase()))
 const patch={}
 if(change){
   const v=change[3].trim(), i=person(v)
   if(i>=0)patch.owner=i
   else if(['完成','已完成','重新打开','待处理','进行中'].includes(v))patch.status=v==='完成'?2:v==='重新打开'?0:states.indexOf(v)
   else if(/^[高中低]优先级$/.test(v))patch.level=priorities.indexOf(v[0])
   else return say('未识别目标负责人、状态或优先级。请查看指令示例。')
 }
 let s=(change?change[1]:command).trim()
 let list
 if(/^(?:已)?选中(?:的)?(?:任务|工单)?$/.test(s)){
   list=managedTasks().filter(m=>f.selected.has(m.id))
   if(!list.length)return say('请先勾选任务。')
 }else{
   const ids=s.toUpperCase().match(/[A-Z]+-\d+/g)||[]
   if(ids.some(id=>!data.some(m=>key(m)===id)))return say('存在未知工单编号，请核对。')
   s=s.replace(/[A-Za-z]+-\d+/g,'').replace(/[、,，\s]/g,'')
   const owner=owners.findIndex(n=>[n.replace(/ /g,''),n.split(' ')[0]].some(x=>s.toLowerCase().includes(x.toLowerCase())))
   if(owner>=0)s=s.replace(new RegExp(owners[owner].replace(/ /g,'')+'|'+owners[owner].split(' ')[0],'i'),'')
   const st=s.match(/未完成|待处理|进行中|已完成/)?.[0]
   const lv=s.match(/[高中低]优先级/)?.[0]
   const rest=s.replace(st||'','').replace(lv||'','').replace(/请|查看|查询|统计|显示|列出|所有|全部|全员|名下|的|工单|任务|概览|进度|状态|有多少|有哪些|优先级/g,'')
   if(rest||change&&!ids.length&&owner<0&&!lv&&!st&&!/所有|全员|全部/.test(s))return say('暂时无法确定任务范围。请使用负责人、任务编号或选中任务，或查看指令示例。')
   list=data.filter(m=>(!ids.length||ids.includes(key(m)))&&(owner<0||assignee(m)===owner)&&(!st||(st==='未完成'?m.status!==2:states[m.status]===st))&&(!lv||priorities[m.level]===lv[0]))
 }
 Object.assign(f,{owner:-1,status:-1,level:-1,keys:list.map(key)})
 f.selected.clear()
 say('共 '+list.length+' 项任务，'+states.map((v,i)=>v+' '+list.filter(m=>m.status===i).length+' 项').join('，')+'。')
 if(change&&list.length)previewChanges(list,patch)
}
