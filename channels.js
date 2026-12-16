const domainOf=m=>m.from.split('@').pop().toLowerCase()
function company(m){
 const d=domainOf(m)
 const i=domains.findIndex(x=>d===x||d.endsWith('.'+x))
 return i<0?d:banks[i]
}
const pathOf=m=>company(m)+' / '+region(m)
function matches(m,s){
 return [pathOf(m),m.type,accountEmail(m),m.name,m.from,m.title,m.body,key(m)].join(' ').toLowerCase().includes(s.trim().toLowerCase())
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
   const nested=[...areas].sort(([a],[b])=>Number(a==='Unspecified')-Number(b==='Unspecified')).map(([r,items])=>
     `<button class="regionRow ${items.includes(selected)?'picked':''}" aria-pressed="${items.includes(selected)}" onclick="openRegion(${items[0].id})"><span class="hash">#</span><span class="clip">${esc(r)}</span><small>${items.length}</small></button>`).join('')
   return branch(c,`${bank(rows[0].i)}<b class="clip">${esc(c)}</b><small>${rows.length}</small>`,nested,true)
 }).join('')||'<p class="emptyTree">No matching channels</p>'
}
function caseInfo(m){
 const am=accountIndex(m)
 return `<div class="caseInfo"><div><b>${m.category?'#'+m.category:'Review'} · ${esc(m.type)}</b> <button onclick="reviewCase(${m.id})">Review</button></div>
 <div>${esc(region(m))} · ${portfolios[am]} · AIA ${accountEmail(m)}</div></div>`
}
function reviewCase(id){
 const m=data.find(x=>x.id===id)
 modal('Review classification',`<p class="body">${esc(m.title)}</p><small>Matched terms</small>
 ${m.signals.map(s=>`<p class="hint">#${s.id} ${categoryName(s.id)} — ${esc(s.evidence)}</p>`).join('')||'<p>No matching terms. Select a category manually.</p>'}
 <form><label>Business category<select name="category">${opts([reviewName,...taxonomy.map(([label],i)=>(i+1)+'. '+label)],m.category)}</select></label>
 <label>APAC market<select name="market"><option value="">Detect automatically</option>${markets.filter(x=>x[1]===sessionUser).map(([name])=>`<option ${m.area===name?'selected':''}>${name}</option>`).join('')}</select></label>
 <p class="hint">Only your assigned markets are available.</p><button class="btn primary">Save</button></form>`)
 $('dialog form').onsubmit=e=>{
   e.preventDefault()
   const form=new FormData(e.target)
   refreshData()
   const target=data.find(x=>x.id===id)
   if(target.category!==Number(form.get('category'))){
    if(target.status===2)return modal('Closed case','Reopen the case before changing its category.')
    if(target.subtasks.some(s=>s.status)&&!confirm('Changing category replaces existing subtasks and resets their progress. Continue?'))return
    target.category=Number(form.get('category'));target.type=categoryName(target.category)
    target.subtasks=buildSubtasks(target)
   }
   target.area=form.get('market');target.reviewed=true
   target.owner=sessionUser
   save();dlg.close();query="";renderPage()
 }
}
