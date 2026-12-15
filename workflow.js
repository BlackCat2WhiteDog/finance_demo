// Suggested checkpoints for the three shared task states, indexed by APAC category.
const checkpoints = [
 ['Identify the primary request','Clarify the request with the regional manager','Document the resolution and review the classification'],
 ['Awaiting census and benefit limits','Underwriting is preparing rates','Quotation delivered with validity dates'],
 ['Awaiting entity and coverage dates','Verifying wording and coverage period','Cover note or certificate issued and logged'],
 ['Awaiting treaty setup instructions','Configuring cessions and testing the feed','Setup validated and first test run accepted'],
 ['Awaiting the SOA or data file','Validating file totals and exceptions','Submission reconciled and receipt acknowledged'],
 ['Awaiting remittance references','Reconciling cash and ledger balances','Settlement posted and reconciliation recorded'],
 ['Awaiting the approved pool result','Verifying dividend or refund allocation','Allocation communicated and payment outcome recorded'],
 ['Awaiting reporting period and scope','Validating claims and exposure figures','Aggregate experience report delivered'],
 ['Awaiting broker scope and KPIs','Reconciling broker performance metrics','Management scorecard shared with reviewers'],
 ['Awaiting filing reference and reporting date','Validating figures with Finance','Reviewed response delivered and evidence filed'],
 ['Awaiting proposed wording and effective date','Reviewing the amendment with contracting teams','Agreed amendment executed and archived'],
 ['Awaiting service details','Investigating the issue with the service team','Resolution communicated and logged'],
 ['Awaiting report requirements','Building and testing the reporting change','Change released and acceptance recorded'],
 ['Awaiting market or contact details','Verifying the requested updates','Directory or market brief updated and shared'],
 ['Awaiting event brief and budget','Reviewing sponsorship and coordinating logistics','Event commitments completed or decision communicated'],
 ['Awaiting invoice and purchase order','Checking approvals and payment status','Payment outcome confirmed and documented'],
 ['Awaiting assessment scope and evidence','Reviewing due diligence findings','Assessment decision recorded and actions assigned'],
 ['Awaiting role and approval reference','Validating authorization and provisioning access','Access outcome verified and requester notified']
]

// Keep the email's classification independent of the operational workflow.
const lastStep=taxonomy.length
const workflowStep=m=>m.step??(m.status===2?lastStep:1)
const legacyClosed=m=>m.status===2&&!m.step
const stepLabel=n=>'Step '+n+' of '+lastStep+' · '+categoryName(n)
function progressText(m){
 if(legacyClosed(m))return 'Closed before workflow tracking'
 return (m.status===2?'Completed · ':'')+stepLabel(workflowStep(m))
}
function planTransition(m,action){
 const step=workflowStep(m)
 if(!m.category&&action!==0)return {error:'Review the email category in Agents before starting the workflow.'}
 if(m.status===2&&action!==0)return {error:'This task is closed. Reopen it first.'}
 let next=step,status=action
 if(action==='back'){
   if(step===1)return {error:'Already at the first step.'}
   next--;status=0
 }else if(action===2&&step<lastStep){
   next++;status=0
 }else if(action===0&&legacyClosed(m)){
   next=1
 }else if(![0,1,2].includes(action)||action===m.status){
   return {error:'Choose a different status.'}
 }
 const text='Step '+step+' · '+states[m.status]+' → Step '+next+' · '+states[status]
 const check=checkpoints[step][action==='back'?m.status:action]
 return {step:next,status,text,check}
}
function transition(m,action,source){
 const result=planTransition(m,action)
 if(result.error)return result
 const event={from:workflowStep(m),before:m.status,to:result.step,after:result.status,action,source,at:Date.now()}
 ;(m.workflowLog??=[]).push(event)
 m.step=result.step
 m.status=result.status
 return result
}
function flowSummary(m){
 const n=workflowStep(m), done=m.status===2?lastStep:n-1
 const events=m.workflowLog||[]
 return `<div class="flowBox"><b>${progressText(m)}</b>
 <progress max="${lastStep}" value="${done}" aria-label="Completed steps"></progress>
 <details><summary>${done} of ${lastStep} complete · History (${events.length})</summary>
 ${events.slice().reverse().map(e=>`<div class="flowEvent">#${e.from} ${states[e.before]} → #${e.to} ${states[e.after]} · ${esc(e.source)}<br><small>${new Date(e.at).toLocaleString('en-US')} · ${categoryName(e.from)}</small></div>`).join('')||'<small>No tracked changes yet.</small>'}
 </details></div>`
}
