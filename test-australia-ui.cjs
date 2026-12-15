const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const url=n=>require('node:url').pathToFileURL(__dirname+'/'+n+'.html').href+'#3018'
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
 const p=await browser.newPage(), errors=[]
 p.setDefaultTimeout(4000)
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(url('outlook'))
 assert.match(await p.innerText('body'),/AU-GL-482/)
 assert.doesNotMatch(await p.innerText('body'),/Treaty and Contract Amendment/)
 await p.click('.folders button:last-child')
 assert.match(await p.innerText('body'),/HSBC-3018/)
 await p.goto(url('agents'))
 assert.match(await p.innerText('#mail-3018 .caseInfo'),/#10 · Treaty and Contract Amendment/)
 await p.click('#r-bot')
 await p.fill('.composeChat input','HSBC-3018')
 await p.press('.composeChat input','Enter')
 assert.match(await p.locator('.dialogue .bubble').last().innerText(),/clause 12.3/)
 await p.goto(url('jira'))
 assert.match(await p.innerText('dialog[open]'),/Treaty and Contract Amendment/)
 await p.evaluate(()=>{
   const rows=JSON.parse(localStorage.getItem(storage)).filter(m=>!m.demoId)
   rows[0].id=3018
   rows[0].status=2
   localStorage.setItem(storage,JSON.stringify(rows))
 })
 await p.reload()
 await p.reload()
 assert.deepEqual(await p.evaluate(()=>JSON.parse(localStorage.getItem(storage)).filter(m=>m.id>=3018).map(m=>[m.id,m.status])),[[3019,1],[3018,2]])
 assert.deepEqual(errors,[])
 console.log('PASS: Australia inbox, Sent, channel, personal lookup, Jira and repeated legacy reloads')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
