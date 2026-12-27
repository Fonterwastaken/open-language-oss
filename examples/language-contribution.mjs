// End-to-end, in-process demonstration of the existing contributor MCP engine:
// gap -> generated task -> discover -> claim -> context -> submit -> two
// independent reviews -> staged acceptance. No network, production DB or
// learner data is used. The reports are explicitly synthetic.
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {randomBytes} from 'node:crypto';
import worker,{hash} from '../apps/contributor/worker.mjs';
import {loadLanguageCatalog} from '../apps/contributor/catalog.mjs';

const catalog=await loadLanguageCatalog();
assert(catalog.taskSeeds.length,'Language catalog did not generate gap tasks');
const seed=catalog.taskSeeds[0];
const db=new DatabaseSync(':memory:');
db.exec(readFileSync(new URL('../apps/contributor/schema.sql',import.meta.url),'utf8'));
db.prepare('INSERT INTO tasks(id,language,kind,priority,revision,context) VALUES (?,?,?,?,?,?)').run(seed.id,seed.language,seed.kind,seed.priority,seed.revision,JSON.stringify(seed.context));
const tokens=['author','reviewer-a','reviewer-b'].map(()=>randomBytes(32).toString('hex'));
for(const [i,token] of tokens.entries())db.prepare('INSERT INTO contributors(id,token_hash,created_at) VALUES (?,?,?)').run(['author','reviewer-a','reviewer-b'][i],await hash(token),Date.now());
const DB={prepare(q){return {bind(...args){const s=db.prepare(q);return {first:async()=>s.get(...args)??null,all:async()=>({results:s.all(...args)}),run:async()=>s.run(...args)}}}}};
const call=async(token,name,args={})=>{
 const response=await worker.fetch(new Request('https://pilot.example/mcp',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body:JSON.stringify({jsonrpc:'2.0',id:1,method:'tools/call',params:{name,arguments:args}})}),{CONTRIBUTOR_DB:DB,LANGUAGE_CATALOG:catalog});
 assert.equal(response.status,200);
 const body=await response.json();const result=body.result;const value={...JSON.parse(result.content[0].text),error:result.isError};
 return value;
};
const source='https://example.org/open-language/synthetic-fixture';
const steps=[];
const progress=await call(tokens[0],'get_program_progress',{program_id:'PROG-LANG-ES-01'});
steps.push({step:'program_progress_before',value:progress});
const tasks=await call(tokens[0],'list_tasks',{language:'es'});
assert(tasks.tasks.some(t=>t.id===seed.id),'generated task is discoverable');
steps.push({step:'discover',task_count:tasks.tasks.length,task:tasks.tasks.find(t=>t.id===seed.id)});
const details=await call(tokens[0],'get_task',{task_id:seed.id});
assert.equal(details.program_id,'PROG-LANG-ES-01');
steps.push({step:'details',value:details});
const claim=await call(tokens[0],'claim_task',{language:'es'});
assert.equal(claim.task_id,seed.id);
steps.push({step:'claim',task_id:claim.task_id,kind:claim.kind,context_fields:Object.keys(claim.context)});
const context=await call(tokens[0],'get_context',{task_id:claim.task_id,lease_id:claim.lease_id});
assert(context.context.untrusted.includes('data'));
steps.push({step:'context',gap_id:context.context.gap_id,objective:context.context.objective,not_a_release:context.context.not_a_release});
const submission=await call(tokens[0],'submit_result',{task_id:claim.task_id,lease_id:claim.lease_id,revision:claim.revision,verdict:'correct',explanation:'Synthetic lifecycle demo: the bounded task contract and gap reference are internally consistent. This is not a linguistic claim about Spanish.',suggestion:'',source_url:source});
assert.equal(submission.status,'review');
steps.push({step:'submit',status:submission.status,receipt:submission.receipt});
const reviews=[];
for(const token of tokens.slice(1)){
 const reviewLease=await call(token,'claim_review',{language:'es'});
 assert.equal(reviewLease.task_id,seed.id);
 const review=await call(token,'submit_review',{task_id:reviewLease.task_id,review_id:reviewLease.review_id,verdict:'agree',explanation:'Synthetic lifecycle demo: independently checked that the report is bounded to the generated gap and contains no private material. No linguistic truth is claimed.',source_url:source});
 reviews.push(review.status);
}
assert.deepEqual(reviews,['review','accepted']);
const final=await call(tokens[0],'get_task',{task_id:seed.id});
const receipt=await call(tokens[0],'get_receipt',{task_id:seed.id});
const after=await call(tokens[0],'get_program_progress',{program_id:'PROG-LANG-ES-01'});
assert.equal(final.status,'accepted');
console.log(JSON.stringify({
 workflow:'gap -> task -> discover -> claim -> context -> submit -> independent review -> staged acceptance',
 synthetic:true,
 program:catalog.programs[0].id,
 task:{id:seed.id,kind:seed.kind,gap_id:seed.context.gap_id,objective:seed.context.objective},
 steps,
 reviews,
 final_status:final.status,
 receipt:{task_id:receipt.task_id,status:receipt.status,publication:receipt.publication},
 program_progress_before:progress.statuses,
 program_progress_after:after.statuses,
 boundary:['No production curriculum write','No learner data','No fabricated external contributor','Accepted means staged report only']
},null,2));
