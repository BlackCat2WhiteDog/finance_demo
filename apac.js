// Fictional account portfolios. Indexes match the task assignee directory.
const owners=['Alice Chen','Bob Wang','Charlie Li','Yue Lin','APAC Desk']
const teamMembers=owners.slice()
const mailboxes=['alice','bob','charlie','yue','apac'].map(n=>n+'@aia.com')
const portfolios=['Southeast Asia','Greater China','North Asia','South Asia & Oceania','Routing review']
const banks=['Citi','CSB','HSBC','Other clients'], domains=['citi.com','csb.com','hsbc.com'], keys=['CITI','CSB','HSBC','APAC']
const markets=[
 ['Hong Kong',1,'HK|HKG|香港'],['Mainland China',1,'CN|China|Shanghai|Beijing|Shenzhen|Guangzhou|上海|北京|深圳|广州|中国内地'],['Taiwan',1,'TW|Taipei|台湾|台北'],['Macau',1,'MO|Macao|澳门'],
 ['Singapore',0,'SG|SGP|新加坡'],['Malaysia',0,'MY-KL|Kuala Lumpur|马来西亚'],['Thailand',0,'TH|Bangkok|泰国'],['Indonesia',0,'IDN|Jakarta|印尼'],['Vietnam',0,'VN|Hanoi|越南'],['Philippines',0,'PH|Manila|菲律宾'],
 ['Japan',2,'JP|Tokyo|Osaka|日本'],['South Korea',2,'KR|Korea|Seoul|韩国'],
 ['India',3,'Mumbai|Bengaluru|Delhi|印度'],['Australia',3,'AU|Sydney|Melbourne|澳大利亚'],['New Zealand',3,'NZ|Auckland|新西兰']
]
const regions=markets.map(([name,,aliases])=>[name,new RegExp((''+name+'|'+aliases).split('|').map(x=>/^[a-z]/i.test(x)?'(?<![a-z])'+x+'(?![a-z])':x).join('|'),'i')])
function region(m){
 if(m.area)return m.area
 for(const text of [m.title,m.body,(m.from||'').split('@').pop()]){
  const matches=regions.filter(([,pattern])=>pattern.test(text))
  if(matches.length)return matches.length===1?matches[0][0]:'Multiple regions'
 }
 return 'Unspecified'
}
const accountIndex=m=>markets.find(([name])=>name===region(m))?.[1]??4
const assignee=m=>m.owner??accountIndex(m)
const accountEmail=m=>mailboxes[accountIndex(m)]
const clientIndex=from=>{
 const d=from.toLowerCase().split('@').pop()
 const i=domains.findIndex(domain=>domain===d||d.endsWith('.'+domain))
 return i<0?3:i
}
// The rule number is the stable category ID. Each rule has a subject, signals and response.
const taxonomy=[
 ['New Business and Renewal Quotation',/quotation|quotes?|renewal (?:rates?|pricing|terms|proposal)|new business|request for proposal|rfp|price proposal|premium indication|rate indication|pricing proposal/,'Please confirm the proposed start date, benefit limits and headcount by market. We will review the pricing request with underwriting.'],
 ['Reinsurance Cover Note and Certificate Management',/cover ?notes?|certificates? (?:of )?(?:reinsurance|insurance|cover)|reinsurance certificates?|reissue.{0,25}certificate|proof of cover|ri certificate/,'Please confirm the contract reference, insured entity and effective dates so we can verify the wording before issuing the document.'],
 ['Reinsurance Setup and Reporting Configuration',/(?:reinsurance|cession|treaty|ri) (?:setup|configuration|mapping|code|feed)|(?:set up|configure|onboard|map).{0,40}(?:reinsur|treaty|cession|reporting|feed)|reporting (?:configuration|frequency|parameters)|ceded share|cession percentage/,'Please confirm the treaty ID, cession percentage, effective date and submission frequency. We will validate the configuration before the first reporting run.'],
 ['Reinsurance SOA and Data Submission',/soa|statements? of accounts?|bordereaux?|bordereau|data submission|(?:submit|upload|resubmit).{0,35}(?:data|premium file|claims file|extract)|monthly data file/,'Please confirm the reporting period and file version. Use the agreed secure transfer channel for the data file so we can check completeness and totals.'],
 ['Reinsurance Settlement and Accounting',/settlements?|remittance|cash allocation|ledger|journal entr(?:y|ies)|reconcile.{0,30}(?:balance|payment)|unmatched cash|outstanding balance|accounting entr(?:y|ies)/,'Please provide the settlement reference, currency and value date. Finance will reconcile the amount against the ledger.'],
 ['Pooling Dividend and Refund Processing',/pool(?:ing)? (?:dividend|refund|surplus|result)|dividends?|experience refunds?|profit sharing|pooling.{0,30}refund|surplus distribution/,'Please identify the pool, participation year and local entity. We will verify the allocation against the approved pool result.'],
 ['Claim Experience and Client Reporting',/claims? (?:experience|analysis|trends?|report|utili[sz]ation)|loss ratios?|client report|utili[sz]ation report|incurred claims|experience report/,'Please confirm the reporting period and requested breakdown. We will prepare aggregate results without individual claimant details.'],
 ['Broker Performance and Management Reporting',/broker (?:performance|scorecard|production|ranking|dashboard|report|kpi|conversion)|intermediary performance|management report|broker.{0,35}(?:retention|win rate|pipeline)|sales scorecard/,'Please confirm the broker group, reporting period and performance measures. We will check the figures against the distribution records.'],
 ['Regulatory and Financial Reporting Queries',/regulat(?:ory|or)|ifrs ?17|solvency|statutory (?:return|filing|report)|financial (?:report|statement|disclosure)|audit query|capital adequacy/,'Please share the filing reference, reporting date and specific line item. The reporting team will verify the source figures before responding.'],
 ['Treaty and Contract Amendment',/amend(?:ment|ing)?|addend(?:um|a)|endorsement|contract wording|treaty wording|revise.{0,30}(?:clause|treaty|contract)|change.{0,24}(?:clause|contract terms)/,'Please identify the affected clause, proposed language and effective date. The contracts team will review the draft before any change takes effect.'],
 ['Client Servicing and Issue Resolution',/complaint|escalat(?:e|ion|ed)|service (?:issue|delay|request|failure)|client servicing|unresolved|missing member|incorrect member|member record|service ticket|no response|delayed response/,'Please confirm the previous service reference and affected period. We will trace the outstanding request and share the next update.'],
 ['Reporting Process Enhancement',/automat(?:e|ion|ing)|report(?:ing)? (?:enhancement|improvement|workflow|automation)|streamline|manual (?:steps?|work)|add.{0,25}(?:column|field|filter).{0,30}(?:report|dashboard)|report template/,'Please share a redacted example of the current report and expected output. We will assess the change and agree on acceptance checks.'],
 ['Market Information and Contact Maintenance',/market (?:information|update|intelligence|overview)|contact (?:list|details|directory|information|person|maintenance)|distribution list|update.{0,25}contacts?|local contacts?|market practices?/,'Please confirm the market, business role and effective date. We will verify the local directory or market brief before sharing the update.'],
 ['Marketing, Events and Sponsorship',/sponsor(?:ship|ing)?|webinar|seminar|conference|marketing campaign|event (?:planning|invitation|budget)|roadshow|client event|workshop invitation/,'Please share the event date, audience and requested support. Marketing will review availability and the proposed budget.'],
 ['Vendor, Procurement and Payment Administration',/purchase order|procurement|invoices?|vendor payment|supplier payment|accounts payable|payment administration|po number|vendor onboarding/,'Please provide the purchase order, invoice reference and delivery confirmation. Procurement will check the approval and payment status.'],
 ['Compliance and Third-Party Assessment',/due diligence|third party (?:risk|assessment|review|screening)|compliance|kyc|aml|sanctions|risk assessment|security questionnaire|vendor screening|privacy assessment/,'Please confirm the legal entity, scope of services and review deadline. Share evidence only through the approved assessment channel.'],
 ['Internal Operations and Access Enablement',/access (?:request|enablement|rights|provisioning|to|for)|(?:grant|restore|revoke|enable|remove|request|provision).{0,30}access|permissions?|user account|onboard.{0,18}(?:staff|employee|analyst)|login issue|internal operations|password reset/,'Please confirm the system, required role and approval reference. Access will remain unchanged until the authorized administrator verifies the request.']
]
const normalizeCase=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()
const reviewName='Needs review'
function classify(title,body){
 const subject=normalizeCase(title)
 const content=normalizeCase(body.split(/\n(?:>|On .+ wrote:|From:|--)/i)[0])
 const ranked=[]
 taxonomy.forEach(([label,regex],index)=>{
   const rule=new RegExp('\\b(?:'+regex.source+')\\b','g')
   const a=[...new Set(subject.match(rule)||[])],b=[...new Set(content.match(rule)||[])]
   const exact=normalizeCase(label)
   const score=subject.includes(exact)||content.includes(exact)?20:(a.length?5:0)+Math.min(b.length,2)
   if(score)ranked.push({id:index+1,score,evidence:[...new Set([...a,...b])].join(', ')||label})
 })
 ranked.sort((a,b)=>b.score-a.score)
 const first=ranked[0], next=ranked[1]
 const ambiguous=!first||next&&(first.score===next.score||first.score<5||next.score>=5&&first.score<20)
 return {category:ambiguous?0:first.id,signals:ranked.slice(0,3)}
}
const categoryName=id=>taxonomy[id-1]?.[0]||reviewName
// Each category defines independent deliverables. Extract concrete requests from the message.
const deliverables=[
 [],
 ['Check census and benefit limits','Prepare quotation and rate validity'],
 ['Verify entity name and coverage dates','Issue and log the coverage document'],
 ['Validate treaty setup instructions','Configure and test the cession feed'],
 ['Validate submission totals and exceptions','Reconcile the submitted records'],
 ['Match remittance to ledger entries','Resolve and document settlement differences'],
 ['Verify the pool surplus calculation','Explain the allocation by entity'],
 ['Validate claims and exposure data','Deliver an aggregated experience report'],
 ['Reconcile intermediary performance figures','Share the broker scorecard'],
 ['Trace reported figures to source schedules','Obtain Finance review and reply'],
 ['Review proposed contract terms','Prepare amendment wording for approval'],
 ['Investigate the reported service issue','Communicate and record the resolution'],
 ['Map the current reporting process','Test and release the reporting change'],
 ['Verify market or contact changes','Update the relevant directory'],
 ['Review event scope and budget','Confirm event commitments'],
 ['Validate supplier invoice and purchase order','Check approval and payment status'],
 ['Confirm assessment scope and owner','Review evidence and record the risk decision'],
 ['Verify requested permissions and approvals','Provision and verify access with requester']
]
const requests=[
 [1,/(\d[\d,]* employees)/i,'Validate census for'],
 [1,/indicative rates/i,'Confirm indicative rate delivery date'],
 [2,/replacement|reissue/i,'Check replacement document against the original'],
 [3,/(\d+(?:\.\d+)?%)/,'Verify cession rate of'],
 [3,/quarterly/i,'Schedule quarterly submissions'],
 [4,/acknowledge|receipt/i,'Acknowledge receipt of the file'],
 [4,/record count/i,'Verify record count'],
 [5,/(remittance|ledger)/i,'Trace missing cash postings for'],
 [6,/refund/i,'Confirm expected refund date'],
 [7,/loss ratio/i,'Calculate loss ratios by benefit type'],
 [7,/utilization/i,'Break down utilization by benefit type'],
 [8,/retention/i,'Compare renewal retention by broker'],
 [8,/conversion/i,'Compare placement conversion by broker'],
 [9,/source schedule/i,'Provide the requested source schedule'],
 [10,/(clause \d+(?:\.\d+)*)/i,'Check current wording of'],
 [10,/(from \d+ to \d+ (?:calendar )?days)/i,'Validate notice period change'],
 [10,/(\d{1,2} [a-z]+ 20\d\d)/i,'Confirm proposed effective date of'],
 [10,/marked|redline|track changes/i,'Share a redlined draft for legal review'],
 [11,/(SR-\d+)/i,'Trace service ticket'],
 [12,/duplicate/i,'Add duplicate detection tests'],
 [13,/market overview/i,'Share the current market overview'],
 [14,/speaker/i,'Confirm speaker availability'],
 [14,/sponsor/i,'Evaluate the sponsorship package'],
 [15,/(INV-\d+)/i,'Confirm payment date for'],
 [16,/questionnaire/i,'Complete the due diligence questionnaire'],
 [17,/read.only/i,'Test read-only restrictions'],
 [17,/(AC-\d+)/i,'Check approval reference']
]
function buildSubtasks(m){
 const titles=[...deliverables[m.category]]
 const text=m.title+'\n'+m.body
 for(const [category,pattern,label] of requests){
  if(category!==m.category)continue
  const match=text.match(pattern)
  if(match)titles.push(label+(match[1]?' '+match[1]:''))
 }
 return titles.map((title,i)=>({id:m.category+'-'+(i+1),title,status:0,member:assignee(m)}))
}
function migrateCases(rows){
 let changed=false
 for(const m of rows){
  if(Array.isArray(m.subtasks)){
   for(const t of m.subtasks)if(t.member==null){t.member=assignee(m);changed=true}
   continue
  }
  if(m.status===2)m.legacyClosed=true
  m.subtasks=m.legacyClosed?[]:buildSubtasks(m)
  delete m.step
  changed=true
 }
 return changed
}
function validCase(m){
 if(!Array.isArray(m.subtasks)||![0,1,2].includes(m.status)||!deliverables[m.category])return false
 const expected=buildSubtasks(m)
 return (m.status!==2||expected.length>0)&&expected.length===m.subtasks.length&&expected.every((s,i)=>{
  const t=m.subtasks[i]
  return t&&Number.isInteger(t.member)&&t.member>=0&&t.member<teamMembers.length&&t.id===s.id&&t.title===s.title&&[0,1,2].includes(t.status)&&(m.status!==2||t.status===2)
 })
}
function create(from,title,body,name,time=Date.now(),status=0){
 const result=classify(title,body)
 const text=title+' '+body
 const level=/urgent|critical|escalat|today|tomorrow|within 24 hours|P[01]/i.test(text)?0:/routine|notice|inquiry|copy of|P3/i.test(text)?2:1
 const m={from,title,body,name:name||from.split('@')[0],time,status,i:clientIndex(from),level,...result,type:categoryName(result.category)}
 m.subtasks=buildSubtasks(m)
 return m
}

const key=m=>keys[m.i]+'-'+m.id
function analyze(m){
 return {topic:m.type,advice:taxonomy[m.category-1]?.[2]||'Please confirm the business request and APAC market before responding.'}
}
function draft(m){
 return `Hello,\n\nWe received your message about “${m.title}”. Your ticket is ${key(m)}, assigned to ${owners[assignee(m)]}. Your regional AIA contact is ${accountEmail(m)}.\n\n${analyze(m).advice}\n\nPlease include the ticket ID in any follow-up. Do not email medical records, identity documents or bank details.\n\nMai · AIA APAC Service Desk`
}

// Samples deliberately contain no expected labels. They use the same classifier as incoming mail.
const caseSeeds=[
 [0,'Hong Kong','Maya Lau','Urgent renewal pricing for group life','Our employee benefits plan renews on 1 July. Please quote two benefit limits for 850 employees and confirm when indicative rates will be ready.'],
 [1,'Singapore','Evan Lim','Reissue the cover note for the local entity','The registered name on our reinsurance certificate is outdated. Please verify the corrected entity name before issuing a replacement.'],
 [2,'Tokyo','Yuki Ito','Configure the new treaty feed','Set up the cession percentage at 35% for the Japan portfolio and schedule quarterly submissions starting in April.'],
 [0,'Sydney','Ava Bell','Quarterly SOA submission','We posted the revised premium and claims bordereau to the agreed transfer folder. Please acknowledge receipt and verify the record count.'],
 [1,'Shanghai','Lily Wu','Urgent unmatched reinsurance settlement','The remittance for the April balance has not appeared in the ledger. Please investigate the difference before close today.'],
 [2,'Thailand','Anan Arun','Pooling dividend allocation','Please explain how the annual pool surplus was split across participating entities and confirm the expected refund date.'],
 [0,'Singapore','Grace Tan','Group medical claims experience','Our benefits team needs a breakdown of loss ratios and utilization by benefit type for the last four quarters. Please use aggregate data.'],
 [1,'Hong Kong','Leon Ho','Broker scorecard for the quarterly review','Please compare renewal retention, new premiums and placement conversion by intermediary for the management meeting.'],
 [2,'Seoul','Min Park','Urgent IFRS 17 reconciliation query','Our finance team needs the source schedule for the reinsurance asset figure in the statutory return by tomorrow.'],
 [0,'Tokyo','Rei Sato','Amend the treaty termination clause','We propose changing the notice period from 60 to 90 days at the next anniversary. Please circulate a draft addendum for review.'],
 [1,'Mumbai','Nina Rao','Escalation of an unresolved member record','An employee is missing from the benefits roster after two submissions. Please trace service ticket SR-482 and provide an update today.'],
 [2,'Australia','Max Patel','Automate the monthly reporting workflow','The team manually combines six spreadsheets each month. Can you streamline consolidation and flag duplicate rows before release?'],
 [0,'Kuala Lumpur','Sara Ong','Routine update to the local contact list','Our benefits contact has changed. Please update the distribution list and share the latest market overview.'],
 [1,'Taipei','Iris Lin','Client webinar sponsorship inquiry','We are planning an employee benefits forum for 120 attendees. Can AIA provide a speaker and review the proposed sponsorship package?'],
 [2,'Hong Kong','Daniel Chan','Supplier invoice awaiting payment','The training provider has submitted invoice INV-706 under purchase order PO-314. Please check the approval stage and expected payment date.'],
 [0,'India','Ravi Shah','Third-party risk assessment due tomorrow','Our compliance team needs the due diligence questionnaire for a new benefits administrator. Please confirm the review owner and outstanding evidence.'],
 [2,'Singapore','Noah Lee','Grant read-only portal access','A new analyst needs reporting permissions for the regional benefits portal. The line manager has approved request AC-418. Please advise on provisioning.']
]
function addAustraliaDemo(rows){
 const [from,title,body,name]=["erin.taylor@hsbc.com", "Australia | Extend the notice period under clause 12.3", "Dear Yue,\n\nCould you revise clause 12.3 of our Australian group life agreement (AU-GL-482) to extend the termination notice period from 60 to 90 calendar days? We propose that the change take effect on 1 April 2027.\n\nPlease send us a draft addendum with the changes marked for our legal team. All other terms should remain unchanged.\n\nKind regards,\nErin Taylor\nHSBC Australia", "Erin Taylor"]
 if(rows.some(m=>m.demoId==='AU-GL-482'||(m.from===from&&m.title===title&&m.body?.trim().replace(/\r\n/g,'\n')===body)))return false
 const at=Date.now()-60000
 const m=create(from,title,body,name,at-30000,1)
 m.demoId='AU-GL-482'
 m.id=Math.max(3017,...rows.map(row=>row.id))+1
 m.reply={body:draft(m),time:at}
 m.workflowLog=[{before:0,after:1,action:1,source:'Auto reply',at}]
 rows.unshift(m)
 return true
}
function samples(){
 const rows=caseSeeds.map(([client,market,name,subject,body],i)=>({
  ...create(name.toLowerCase().replace(' ','.')+'@'+domains[client],market+' | '+subject,body,name,Date.now()-(2+i*10)*60000),id:3017-i
 }))
 addAustraliaDemo(rows)
 return rows
}
