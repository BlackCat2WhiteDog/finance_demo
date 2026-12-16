const completed=m=>m.subtasks.filter(t=>t.status===2).length
function progressText(m){
 if(m.legacyClosed)return 'Closed before subtask tracking'
 if(!m.category)return 'Classification required'
 return completed(m)+' of '+m.subtasks.length+' subtasks done'
}
function stage(m){
 if(m.status===2)return 'Case closed'
 if(!m.category)return 'Review the category in Teams'
 return m.subtasks.find(t=>t.status!==2)?.title||'Ready to close'
}
function planTransition(m,action){
 if(m.status===2&&action!==0)return {error:'Reopen this case first.'}
 if(!m.category&&action!==0)return {error:'Review the category in Teams first.'}
 if(action===2&&!validCase({...m,status:2}))return {error:'Complete all subtasks in Jira before closing this case.'}
 if(![0,1,2].includes(action)||action===m.status)return {error:'Choose a different status.'}
 return {status:action,text:states[m.status]+' → '+states[action]}
}
function transition(m,action,source){
 const result=planTransition(m,action)
 if(result.error)return result
 if(m.legacyClosed){delete m.legacyClosed;m.subtasks=buildSubtasks(m)}
 ;(m.workflowLog??=[]).push({before:m.status,after:action,source,at:Date.now()})
 m.status=action
 return result
}
function assignSubtask(m,id,member){
 const t=m.subtasks.find(s=>s.id===id)
 if(!t||m.status===2||!Number.isInteger(member)||!teamMembers[member]||member===t.member)return false
 ;(m.workflowLog??=[]).push({before:t.status,after:t.status,source:t.title+' · '+teamMembers[t.member]+' → '+teamMembers[member],at:Date.now()})
 t.member=member
 return true
}
function updateSubtask(m,id,status,source='Jira'){
 const t=m.subtasks.find(s=>s.id===id)
 if(!t||m.status===2||![0,1,2].includes(status)||status===t.status)return false
 if(m.status===0&&status!==0)transition(m,1,'Jira')
 ;(m.workflowLog??=[]).push({before:t.status,after:status,source:source+' · '+t.title,at:Date.now()})
 t.status=status
 return true
}
function flowSummary(m,edit=false){
 const events=m.workflowLog||[]
 return `<div class="flowBox"><b>${progressText(m)}</b>
 ${m.subtasks.length?'<progress max="'+m.subtasks.length+'" value="'+completed(m)+'"></progress>':''}
 ${edit?'':'<a class="link" href="jira.html#'+m.id+'">Open in Jira ↗</a>'}
 ${edit?m.subtasks.map(t=>`<div class="subRow"><span><small>${key(m)}-S${t.id}</small><br>${esc(t.title)}</span><div class="subControls"><label>Assignee<select data-member="${t.id}" ${m.status===2?'disabled':''}>${opts(teamMembers,t.member)}</select></label><label>Status<select data-sub="${t.id}" ${m.status===2?'disabled':''}>${opts(states,t.status)}</select></label></div></div>`).join(''):''}
 <details><summary>History (${events.length})</summary>
 ${events.slice().reverse().map(e=>`<div class="flowEvent">${states[e.before]} → ${states[e.after]} · ${esc(e.source)}<br><small>${new Date(e.at).toLocaleString('en-US')}</small></div>`).join('')}</details></div>`
}
