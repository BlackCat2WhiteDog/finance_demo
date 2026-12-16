// Standalone HTML is a single-user preview. The local service replaces this file.
const sessionUser=3
const offline=true
const storage='mailflow-aia-apac-v1'
const localRows=()=>JSON.parse(localStorage.getItem(storage)||'null')||samples()
function ownRows(rows){return rows.filter(m=>assignee(m)===sessionUser)}
function refreshData(){data=ownRows(localRows())}
function initializeRows(){
 const rows=localRows()
 const added=addAustraliaDemo(rows)
 if(migrateCases(rows)||added||!localStorage.getItem(storage))localStorage.setItem(storage,JSON.stringify(rows))
 return ownRows(rows)
}
let data=initializeRows()
function save(){
 const others=localRows().filter(m=>assignee(m)!==sessionUser)
 localStorage.setItem(storage,JSON.stringify([...data,...others].sort((a,b)=>b.id-a.id)))
 data=ownRows(data)
}
function watchChanges(sync){window.onstorage=window.onfocus=()=>sync(ownRows(localRows()))}
