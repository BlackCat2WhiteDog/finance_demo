function detail(m,o){
if(o&&filter===4&&m)return sentDetail(m)
if(!m)return '<div class="detail mut">No matching email</div>'
return `<div class="head flex between"><h2>${o?'Read email':'Message details'}</h2><a class="link" href="${o?'agents':'outlook'}.html#${m.id}">${o?'View agent activity':'View in Outlook'}${icon('arrow')}</a></div>
<div class="detail"><div class="subject flex"><b>${esc(m.title)}</b>${level(m)}</div><div class="flex">${bank(m.i)}<div class="grow"><b>${esc(m.name)}</b> <span class="mut" style="overflow-wrap:anywhere">&lt;${esc(m.from)}&gt;</span><div class="mut">To ${accountEmail(m)}</div></div><time>${time(m)}</time></div>
<p class="body">${esc(m.body)}</p>
${sentLink(m)}
<div class="divider"><h2 class="flex">${logo('Jira')}Linked task</h2>${ticket(m)}</div></div>`
}
function rows(){
let list=filtered(),m=list.find(x=>x.id==current)||list[0],o=page=='Outlook'
$('.rows').innerHTML=list.map(x=>`<a class="row ${m==x?'selected':''}" href="#${filter===4?'sent-':''}${x.id}" onclick="focusRow(${x.id})">${bank(x.i)}<div class="grow"><div class="flex between"><b class="clip">${banks[x.i]} <span class="mut"> · ${esc(filter===4?x.from:x.name)}</span></b><time>${time(filter===4?x.reply:x)}</time></div><p class="clip">${filter===4?'Re: ':''}${esc(x.title)}</p>${o?'<div class="clip mut">'+esc(filter===4?x.reply.body:x.body)+'</div>':'<div class="flex">'+level(x)+'<span class="tag">'+icon('check')+'Task created</span><small style="margin-left:auto">'+key(x)+'</small></div>'}</div></a>`).join('')
$('.count').textContent=list.length
$('#detail').innerHTML=detail(m,o)
const thread=$('.thread')
if(thread)thread.scrollTop=thread.scrollHeight
}
function focusRow(id){current=id;setTimeout(()=>{rows();if(innerWidth<=780)$('#detail').scrollIntoView({behavior:'smooth'})},10)}
function inbox(o){let filters=['All messages','High priority','To do','Done']
return `<div class="flex between"><h1 class="flex">${o?logo('Outlook')+'Outlook':'Agent workspace'}</h1><div class="flex" style="gap:16px"><span class="mut date">${new Date().toLocaleDateString('en-US',{year:'numeric',month:'long',day:'numeric',weekday:'short'})}</span>${action}</div></div>
${o?'':metrics(data)}<div class="columns">${o?'<div class="folders">'+['Inbox',...filters.slice(1),'Sent'].map((s,i)=>`<button onclick="folder(${i})" class="${filter==i?'on':''}">${icon(['inbox','flag','clock','tick','mail'][i])}${s}</button>`).join('')+'</div>':''}
<section class="card"><div class="head flex between"><h2 class="flex">${o?(filter===4?'Sent':'Inbox'):'Activity feed'}<span class="count"></span></h2><div class="flex">${o?'':`<button aria-label="Search email" onclick="searching=!searching;query='';render();$('.search input')?.focus()">${icon('search')}</button><select aria-label="Filter messages" onchange="filter=+this.value;rows()">${opts(filters,filter)}</select>`}</div></div>${o||searching?'<div class="search"><input type="search" placeholder="Search email, customers or task IDs" value="'+esc(query)+'" oninput="query=this.value;rows()"></div>':''}<div class="rows"></div></section><section class="card" id="detail"></section></div>`}
function renderPage(){
  const scroll=$('.rows')?.scrollTop
  $('main').innerHTML=inbox(page==='Outlook')
  rows()
  const list=$('.rows'), selected=$('.selected')
  list.scrollTop=scroll||0
  if(selected){
    const box=selected.getBoundingClientRect(), bounds=list.getBoundingClientRect()
    if(box.top<bounds.top || box.bottom>bounds.bottom)list.scrollTop+=box.top-bounds.top
  }
}

function dismiss(){dlg.close()}

function folder(value){
  filter=value
  query=''
  history.replaceState(null,'',location.href.split('#')[0]+(value===4?'#sent-':''))
  render()
}
