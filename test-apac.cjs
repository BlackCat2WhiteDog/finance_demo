// node test-apac.cjs — no external dependencies.
const assert=require('node:assert/strict')
const fs=require('node:fs')
const {taxonomy, samples, addAustraliaDemo, classify,accountEmail,region,create}=require('node:vm').runInNewContext(
 fs.readFileSync(__dirname+'/apac.js','utf8')+';({taxonomy,samples,addAustraliaDemo,classify,accountEmail,region,create})')
const variations=[
 ['Please quote for a new group plan','We need a premium indication for 300 employees'],
 ['Please issue a covernote','Request for a certificate of reinsurance'],
 ['Please map this treaty in the new system','Update the reporting frequency to monthly'],
 ['Please acknowledge our statement of account','Can we upload the premium file?'],
 ['Please reconcile the open balance','Check the journal entry for April'],
 ['Confirm profit sharing for 2026','Who receives the experience refund?'],
 ['Share loss ratios by benefit','Can we see claim trends over time?'],
 ['Compare intermediary performance','Show broker retention by quarter'],
 ['Explain the solvency figures','Check this statutory filing'],
 ['Please revise clause 4','Send an updated addendum'],
 ['No response to last request','A complaint about slow service'],
 ['Please automate this spreadsheet','Add a column to the dashboard'],
 ['Refresh local contacts','Can you provide market intelligence?'],
 ['Can we join the conference?','Please approve the webinar invitation'],
 ['Confirm the PO number','Trace a missing supplier payment'],
 ['Complete the security questionnaire','Run due diligence on a new supplier'],
 ['Restore my access','Please reset user permissions']
]
assert.equal(taxonomy.length,17)
const rows=samples()
assert.equal(rows.length,18)
const au=rows.find(m=>m.demoId==='AU-GL-482')
const eml=fs.readFileSync(__dirname+'/HSBC-Australia-AU-GL-482.eml','utf8').replace(/\r\n/g,'\n').trim()
assert.equal(au.body,eml.slice(eml.indexOf('\n\n')+2))
assert(eml.includes('Subject: '+au.title)&&eml.includes(au.name+' <'+au.from+'>'))
assert.equal(au.category,10)
assert.equal(accountEmail(au),'yue@aia.com')
assert.equal(au.status,1)
assert(au.subtasks.length>0)
assert.equal(au.id,3018)
const old=[{id:3018,status:2}]
assert(addAustraliaDemo(old))
assert.match(old[0].reply.body,/HSBC-3019/)
assert.equal(old[1].status,2)
old[0].status=2
assert.equal(addAustraliaDemo(old),false)
assert.equal(old[0].status,2)
delete old[0].demoId
old[0].body=old[0].body.replace(/\n/g,'\r\n')
assert.equal(addAustraliaDemo(old),false)
rows.filter(m=>!m.demoId).forEach((m,i)=>{
 assert.equal(m.category,i+1,m.title)
 assert.equal(classify(taxonomy[i][0],'').category,i+1)
 for(const text of variations[i])assert.equal(classify('Request',text).category,i+1,text)
})
for(const text of ['Please help','Review a cover note and an invoice'])assert.equal(classify(text,'').category,0)
for(const d of ['citi','csb','hsbc']){
 const m=create('a@'+d+'.com','Hong Kong | renewal quote','')
 assert.equal(accountEmail(m),'bob@aia.com')
 m.area='Singapore'
 assert.equal(accountEmail(m),'alice@aia.com')
}
assert.equal(region(create('test@csb.com','Singapore and Hong Kong','')),'Multiple regions')
console.log('Passed: 18 demo messages, Australia migration, 17 exact labels, 34 variations, ambiguity and routing checks.')
