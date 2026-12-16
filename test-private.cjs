const assert=require('node:assert/strict'),{chromium}=require('playwright')
const {spawn}=require('node:child_process')
const base='http://127.0.0.1:18787'
const server=spawn(process.execPath,['server.cjs'],{cwd:__dirname,env:{...process.env,PORT:18787,MAILFLOW_TEST:'1'},windowsHide:true})
;(async()=>{
 let browser
 try{
 const access=await new Promise((resolve,reject)=>{
 let log=''
 server.stdout.on('data',chunk=>{log+=chunk;if(log.includes('apac@aia.com'))resolve(Object.fromEntries([...log.matchAll(/(\w+)@aia.com ([a-f0-9]+)/g)].map(m=>[m[1],m[2]])))})
 server.on('exit',()=>reject(Error('Test server stopped')))
 })
 browser=await chromium.launch({channel:'chrome'})
 const errors=[]
 async function login(name){
 const p=await browser.newPage()
 p.setDefaultTimeout(4000)
 p.on('pageerror',e=>{console.error(e.message);errors.push(e.message)})
 await p.goto(base)
 await p.fill('[name=code]',access[name]);await p.click('form button')
 await p.waitForSelector('.channelPost')
 return p
 }
 const bob=await login('bob'),alice=await login('alice')
 const yue=await login('yue')
 assert.equal(await yue.evaluate(()=>data.filter(m=>m.demoId==='AU-GL-482').length),1)
 // Recreate a pre-upgrade workspace on the isolated test server.
 const api=base+'/tasks',headers={'X-Workspace':'3',Origin:base}
 const readTasks=async()=>await (await yue.request.get(api,{headers})).json()
 const previous=await readTasks()
 const rows=previous.rows.filter(m=>!m.demoId)
 rows[0].id=3018
 const invalid=structuredClone(previous)
 invalid.rows[0].status=2
 assert.equal((await yue.request.post(api,{headers,data:invalid})).status(),400)
 invalid.rows[0].subtasks=[]
 assert.equal((await yue.request.post(api,{headers,data:invalid})).status(),400)
 rows[0].status=1
 rows[1].subtasks.forEach(t=>t.status=2)
 rows[1].status=2
 const saved=await yue.request.post(api,{headers,data:{version:previous.version,rows}})
 assert.equal(saved.status(),200)
 const upgraded=await readTasks()
 assert.equal(upgraded.version,previous.version+2)
 assert.equal(upgraded.rows[0].demoId,'AU-GL-482')
 assert.equal(upgraded.rows[0].id,3019)
 assert.deepEqual(upgraded.rows.slice(1),rows)
 assert.deepEqual(await readTasks(),upgraded)
 for(const p of [bob,alice]){
  assert.equal(await p.evaluate(()=>data.some(m=>m.demoId==='AU-GL-482')),false)
  assert.doesNotMatch(await (await p.request.get(base+'/apac.js')).text(),/AU-GL-482|erin.taylor/)
 }
 assert.equal((await fetch(base+'/tasks')).status,403)
 assert.equal((await fetch(base+'/server.cjs')).status,404)
 for(const [p,id] of [[bob,1],[alice,0]]){
  assert(await p.evaluate(n=>data.every(m=>assignee(m)===n),id))
  assert.equal(await p.evaluate(()=>typeof caseSeeds),'undefined')
  assert.equal(await p.evaluate(()=>localStorage.length),0)
 }
 await bob.click('.channelTools .primary')
 await bob.fill('[name=subject]','Private launch');await bob.fill('dialog [name=note]','Channel-only note')
 await bob.click('dialog .primary')
 await bob.waitForSelector('dialog[open]',{state:'detached'});await bob.locator('.respond input').first().fill('Thread reply')
 await bob.locator('.respond button').first().click()
 await bob.waitForSelector('.responses p');await bob.reload()
 await bob.waitForSelector('.responses p')
 await bob.click('#r-bot');await bob.click('.chips button:has-text("Show all")')
 assert(await bob.evaluate(()=>data.every(m=>document.querySelector('.dialogue').innerText.includes(key(m)))))
 assert.equal(await bob.locator('.staff,.channelPost,.sidebar button,.superLaunch').count(),0)
 for(const q of ['HSBC-3018','Show open tasks for Alice','CSB-3016','Mark CITI-3017 done']){
  await bob.fill('.composeChat input',q);await bob.press('.composeChat input','Enter')
  assert.match(await bob.locator('.dialogue .bubble').last().innerText(),/only show|read-only/)
 }
 for(const page of ['agents','jira','outlook']){
  await alice.goto(base+'/'+page+'.html#3017');await alice.waitForSelector('main button,main a')
  assert.doesNotMatch(await alice.innerText('body'),/Private launch|CITI-3017|Thread reply|Maya Lau/)
 }
 await alice.goto(base+'/agents.html');await alice.waitForSelector('.channelPost')
 await alice.fill('.find input','CITI-3017');assert.equal(await alice.locator('.channelPost').count(),0)
 await alice.setViewportSize({width:390,height:810});await alice.click('#r-bot');await alice.click('.chips button:has-text("Show all")')
 assert.equal(await alice.evaluate(()=>document.body.scrollWidth),390)
 const board=yue
 board.setDefaultTimeout(5000)
 await board.goto(base+'/jira.html#3019')
 await board.locator('[data-member]').first().selectOption('1')
 await board.waitForFunction(()=>!document.body.inert)
 await board.locator('[data-member]').nth(1).selectOption('0')
 await board.waitForFunction(()=>!document.body.inert)
 await board.reload()
 assert.equal(await board.locator('[data-member]').first().inputValue(),'1')
 const card=board.locator('a[href="#3019"] .miniSub')
 assert.equal(await card.count(),6)
 assert.match(await card.first().innerText(),/Bob Wang/)
 assert.match(await card.nth(1).innerText(),/Alice Chen/)
 await bob.goto(base+'/jira.html')
 const assigned=bob.locator('#delegated select')
 await assigned.waitFor()
 assert.equal(await assigned.count(),1)
 assert.doesNotMatch(await bob.innerText('#delegated'),/Erin Taylor|AU-GL-482|Prepare amendment wording/)
 const items=await (await bob.request.get(base+'/assigned',{headers:{'X-Workspace':'1'}})).json()
 assert.equal(items.length,1)
 assert.equal((await alice.request.post(base+'/assigned',{headers:{Origin:base,'X-Workspace':'0'},data:{...items[0],status:2}})).status(),403)
 await assigned.selectOption('1')
 await bob.waitForFunction(()=>!document.querySelector('#delegated select').disabled)
 await assigned.selectOption('2')
 await bob.waitForFunction(()=>!document.querySelector('#delegated select').disabled)
 await board.reload()
 assert.equal(await board.locator('[data-sub]').first().inputValue(),'2')
 assert.match(await card.first().innerText(),/Done/)
 await board.locator('[data-member]').first().selectOption('3')
 await board.waitForFunction(()=>!document.body.inert)
 await bob.reload()
 assert.equal((await (await bob.request.get(base+'/assigned',{headers:{'X-Workspace':'1'}})).json()).length,0)
 console.log('PASS: two assignees, board, status sync, access control and reassignment')
 await bob.click('button:has-text("Sign out")');await bob.waitForSelector('[name=code]')
 assert.deepEqual(errors,[])
 console.log('PASS: separate workspaces, private lookup, posts and replies, deep links, search, read-only chat, mobile, sign-out')
 }finally{if(browser)await browser.close();server.kill()}
})().catch(e=>{console.error(e);process.exitCode=1})



