const assert=require('node:assert/strict')
const fs=require('node:fs')
const vm=require('node:vm')
const src=['apac.js','workflow.js'].map(f=>fs.readFileSync(__dirname+'/'+f,'utf8')).join('\n')
const {transition,workflowStep,samples,checkpoints}=vm.runInNewContext(src+"\nconst states=['To do','In progress','Done']; ({transition,workflowStep,samples,checkpoints})")
const tasks=samples().filter(m=>!m.demoId)
assert.equal(tasks.length,17)
for(const m of tasks){
 const original=JSON.stringify(m)
 assert.equal(workflowStep(m),1)
 for(const invalid of ['back',17,-1,'skip',0])assert(transition(m,invalid,'test').error)
 assert.equal(JSON.stringify(m),original)
 for(let n=1;n<=17;n++){
   assert.equal(workflowStep(m),n)
   assert.equal(m.status,0)
   assert.equal(transition(m,1,'test').check,checkpoints[n][1])
   assert.equal(transition(m,2,'test').check,checkpoints[n][2])
   assert.equal(m.status,n===17?2:0)
 }
 assert.equal(m.workflowLog.length,34)
 assert.equal(workflowStep(m),17)
 assert(transition(m,2,'test').error)
 assert.equal(transition(m,0,'test').step,17)
 assert.equal(transition(m,'back','test').step,16)
 assert.equal(transition(m,2,'test').step,17)
 const {status,step,workflowLog,...fields}=m
 assert.deepEqual(JSON.parse(JSON.stringify({...fields,status:0})),JSON.parse(original))
}
const legacy={category:8,status:2}
assert.equal(transition(legacy,0,'test').step,1)
assert(transition({category:0,status:0},2,'test').error)
console.log('PASS: 17 categories x 17 steps, invalid moves, closure, reopen, rollback, legacy and unclassified tasks')
