const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const url=n=>require('node:url').pathToFileURL(__dirname+'/'+n+'.html').href
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
 const ctx=await browser.newContext(),j=await ctx.newPage(),a=await ctx.newPage()
 const errors=[]
 for(const page of [j,a]){page.setDefaultTimeout(5000);page.on('pageerror',e=>errors.push(e.message))}
 await j.goto(url('jira'));await a.goto(url('agents')+'#3014')
 const task='#3014'
 const open=async()=>{await j.click('a[href="'+task+'"]');await j.waitForSelector('dialog[open] #statusForm')}
 const apply=async value=>{
   await j.selectOption('#statusForm select',value)
   await j.click('#statusForm .primary')
   await j.waitForSelector('dialog[open]',{state:'detached'})
 }
 await open()
 await j.selectOption('#statusForm select','2')
 await j.click('#statusForm [type=button]')
 assert.equal(await j.evaluate(()=>data.find(m=>m.id===3014).workflowLog),undefined)
 await j.locator('.categoryScroll button').first().click()
 for(let n=1;n<=17;n++){
   await open()
   assert((await j.innerText('.flowBox')).includes('Step '+n+' of 17'))
   await apply('2')
   const item=await j.evaluate(()=>data.find(m=>m.id===3014))
   assert.equal(item.step,Math.min(n+1,17))
   assert.equal(item.status,n===17?2:0)
   assert.equal(item.workflowLog.length,n)
   assert.equal(item.category,4)
   if(n===8)await j.reload()
 }
 console.log('PASS: Jira cancel, 1-17, filtered board, reload and final closure')
 await a.locator('.channelPost .status').filter({hasText:'Done'}).waitFor()
 await open();await apply('0')
 await open();await apply('back')
 await a.locator('.flowBox').filter({hasText:'Step 16 of 17'}).waitFor()
 await a.click('.postTools button')
 await a.selectOption('#operation','Complete step')
 await a.click('#confirm')
 await a.click('dialog button')
 await j.locator('a[href="#3014"]').filter({hasText:'Step 17 of 17'}).waitFor()
 await a.click('.tab:has-text("Tasks")')
 await a.click('button:has-text("Edit tasks")')
 await a.check('[name=ids]');await a.selectOption('[name=action]','2')
 await a.click('dialog .primary');await a.click('#applyChanges')
 assert.equal(await a.evaluate(()=>data.find(m=>m.id===3014).status),2)
 console.log('PASS: sync, reopen, rollback, channel workflow and bulk changes')
 await j.reload()
 await j.selectOption('[aria-label="Group tasks by"]','category')
 assert.equal(await j.locator('.categoryScroll button').count(),17)
 await open()
 await j.selectOption('#statusForm select','0')
 await a.click('.areaTask')
 await a.click('.postTools button')
 await a.selectOption('#priority','0');await a.click('#confirm')
 await j.click('#statusForm .primary')
 await j.locator('dialog[open]').filter({hasText:'Task changed'}).waitFor()
 await j.click('dialog button')
 await j.reload()
 assert.equal(await j.evaluate(()=>data.find(m=>m.id===3014).status),2)
 await j.setViewportSize({width:390,height:800})
 assert.equal(await j.evaluate(()=>document.body.scrollWidth),390)
 assert.deepEqual(errors,[])
 console.log('PASS: intake categories, stale edit protection, mobile layout')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

