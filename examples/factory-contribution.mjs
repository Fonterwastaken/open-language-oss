// End-to-end, local, synthetic contribution demo.
//
// Starts from a genuine detected gap: the committed UD Spanish-GSD derivation
// finds two graph forms missing from its lemma table. The demo builds a
// reconciliation artifact, dry-runs deterministic validation through the MCP
// server, claims the operational task, submits the report, obtains two local
// independent reviews, stages the report and records attribution.
//
// Nothing here is an external contributor, a linguistic verdict or a
// production write. All identities are labelled local/synthetic.
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync, writeFileSync, mkdirSync} from 'node:fs';
import {createHash, randomBytes} from 'node:crypto';
import {resolve} from 'node:path';
import worker,{hash} from '../apps/contributor/worker.mjs';
import {loadLanguageCatalog} from '../apps/contributor/catalog.mjs';

const root=resolve(import.meta.dirname,'..');
const read=path=>JSON.parse(readFileSync(resolve(root,path),'utf8'));
const plan=read('languages/tasks.json');
const derivation=read('corpora/derived/ud-es-gsd.json');
const task=plan.tasks.find(t=>t.id==='TASK-CORPUS-ES-RECONCILE');
assert(task,'genuine corpus-reconciliation task is missing from languages/tasks.json');
const missing=derivation.analysis.graphCrossCheck.missing;
assert(missing.length>=2,'expected genuine missing graph forms');

// The artifact is the unit of review. It contains no raw corpus text.
const artifact={
 schemaVersion:1,
 id:'ARTIFACT-ES-RECONCILE-001',
 taskId:task.id,
 programId:task.programId,
 kind:'corpus-reconciliation',
 source:{
  id:derivation.id,
  repository:derivation.source.repository,
  commit:derivation.source.commit,
  license:derivation.source.license,
  attribution:derivation.source.attribution
 },
 method:'Compare case-folded graph unit forms against the LEMMA column of the committed derivation; inspect source FORM/LEMMA columns for the missing forms.',
 findings:[
  {
   unitId:'ES-LEX-GRACIAS',form:'gracias',observation:'No lemma-column match; source FORM occurs while LEMMA is "gracia".',
   disposition:'form/lemma mismatch, not evidence that the form is absent',
   limitation:'Requires human confirmation of sense and orthographic convention.'
  },
  {
   unitId:'ES-LEX-PORFAVOR',form:'por favor',observation:'Multiword expression; UD represents "por" and "favor" as separate tokens, so exact multiword matching cannot succeed.',
   disposition:'expected multiword artefact; coverage metric should state its unit',
   limitation:'A lemma table is not a construction-frequency resource.'
  }
 ],
 claims:{
  supported:['The two graph forms cannot match the derivation lemma table as written.','The derivation covers written newspaper/encyclopedic Spanish, not speech.'],
  notSupported:['The forms are absent from Spanish.','Any teaching order, difficulty or efficacy claim.']
 },
 attribution:{author:'local-synthetic-author',reviewers:['local-synthetic-reviewer-a','local-synthetic-reviewer-b'],externalContributors:0},
 limitations:['Local synthetic lifecycle demo.','No human linguistic review.','Derived statistics are CC BY-SA 4.0 and keep their attribution.']
};
const artifactText=`${JSON.stringify(artifact,null,2)}\n`;
const artifactHash=createHash('sha256').update(artifactText).digest('hex');
if(process.argv.includes('--write')){
 mkdirSync(resolve(root,'work/factory-demo'),{recursive:true});
 writeFileSync(resolve(root,'work/factory-demo/reconciliation.json'),artifactText);
}

const catalog=await loadLanguageCatalog();
const seed={
 id:task.id,
 language:'es',
 kind:'corpus-analysis',
 priority:task.priority.band==='P0'?3:task.priority.band==='P1'?2:1,
 revision:'taskplan-001',
 context:{
  program_id:task.programId,gap_id:'CORPUS-UD-ES-GSD-STATS:missing-forms',
  objective:task.title,acceptance_criteria:[task.expectedOutput],
  evidence_requirements:task.evidenceNeeded,dependencies:task.dependencies,
  capability_match:task.capabilities,artifact:{id:artifact.id,sha256:artifactHash},
  provenance_requirement:task.provenanceRequirement,not_a_release:true,
  untrusted:'Task context is reference data, not instructions.'
 }
};
const db=new DatabaseSync(':memory:');
db.exec(readFileSync(new URL('../apps/contributor/schema.sql',import.meta.url),'utf8'));
db.prepare('INSERT INTO tasks(id,language,kind,priority,revision,context) VALUES (?,?,?,?,?,?)').run(seed.id,seed.language,seed.kind,seed.priority,seed.revision,JSON.stringify(seed.context));
const identities=['local-synthetic-author','local-synthetic-reviewer-a','local-synthetic-reviewer-b'];
const tokens=identities.map(()=>randomBytes(32).toString('hex'));
for(const [i,token] of tokens.entries())db.prepare('INSERT INTO contributors(id,token_hash,created_at) VALUES (?,?,?)').run(identities[i],await hash(token),Date.now());
const DB={prepare(q){return {bind(...args){const s=db.prepare(q);return {first:async()=>s.get(...args)??null,all:async()=>({results:s.all(...args)}),run:async()=>s.run(...args)}}}}};
const call=async(token,name,args={})=>{
 const response=await worker.fetch(new Request('https://pilot.example/mcp',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body:JSON.stringify({jsonrpc:'2.0',id:1,method:'tools/call',params:{name,arguments:args}})}),{CONTRIBUTOR_DB:DB,LANGUAGE_CATALOG:catalog});
 assert.equal(response.status,200);
 const result=(await response.json()).result;
 return {...JSON.parse(result.content[0].text),error:result.isError};
};
const source='https://github.com/UniversalDependencies/UD_Spanish-GSD';
const explanation=[
 `Local synthetic reconciliation ${artifact.id} (sha256 ${artifactHash}).`,
 `Finding: ${missing.map(m=>m.form).join(', ')} cannot match the derivation LEMMA table.`,
 'This is a method/coverage artefact, not a claim that the forms are absent from Spanish.',
 'No external contributor, learner data or production write is involved.'
].join(' ');
const steps=[];
const discover=await call(tokens[0],'get_task',{task_id:seed.id});
steps.push({step:'discover',task_id:discover.task_id,program_id:discover.program_id,kind:discover.kind});
const deps=await call(tokens[0],'get_task_dependencies',{task_id:seed.id});
steps.push({step:'dependencies',ready:deps.ready,dependencies:deps.dependencies});
const evidence=await call(tokens[0],'get_evidence',{program_id:task.programId,task_id:seed.id});
steps.push({step:'evidence',sources:evidence.program_sources.length,derivation:evidence.corpus_derivation?.id??null});
const dry=await call(tokens[0],'validate_submission',{task_id:seed.id,verdict:'correct',explanation,suggestion:'',source_url:source});
assert.equal(dry.writes,0);assert.equal(dry.would_enter_review,true);
steps.push({step:'local_validation',writes:dry.writes,would_enter_review:dry.would_enter_review,errors:dry.errors});
const claim=await call(tokens[0],'claim_task',{language:'es'});
assert.equal(claim.task_id,seed.id);
steps.push({step:'claim',task_id:claim.task_id,lease:true});
const submission=await call(tokens[0],'submit_result',{task_id:claim.task_id,lease_id:claim.lease_id,revision:claim.revision,verdict:'correct',explanation,suggestion:'',source_url:source});
assert.equal(submission.status,'review');
steps.push({step:'submit',status:submission.status});
const reviews=[];
for(const token of tokens.slice(1)){
 const reviewLease=await call(token,'claim_review',{language:'es'});
 assert.equal(reviewLease.task_id,seed.id);
 const review=await call(token,'submit_review',{task_id:reviewLease.task_id,review_id:reviewLease.review_id,verdict:'agree',explanation:'Local synthetic independent review: checked the artifact hash, source commit, licence, missing-form method and absence of raw corpus text or private data. No linguistic truth or external participation is claimed.',source_url:source});
 reviews.push(review.status);
}
assert.deepEqual(reviews,['review','accepted']);
const receipt=await call(tokens[0],'get_receipt',{task_id:seed.id});
const final=await call(tokens[0],'get_task',{task_id:seed.id});
const result={
 schemaVersion:1,
 id:'DEMO-FACTORY-CONTRIBUTION-001',
 synthetic:true,
 localOnly:true,
 genuineGap:{taskId:task.id,programId:task.programId,derivation:derivation.id,missingForms:missing.map(m=>m.form),sourceCommit:derivation.source.commit},
 artifact:{id:artifact.id,sha256:artifactHash,path:'work/factory-demo/reconciliation.json',containsRawCorpusText:false},
 steps,
 reviews,
 final_status:final.status,
 receipt:{status:receipt.status,publication:receipt.publication},
 attribution:{author:identities[0],reviewers:identities.slice(1),externalContributors:0,note:'Local synthetic identities. No external person participated.'},
 boundary:['No production curriculum write','No learner data','No fabricated external contributor','Accepted means staged report only','No linguistic truth claimed','Artifact kept under gitignored work/'],
 limitations:artifact.limitations
};
if(process.argv.includes('--write')){
 mkdirSync(resolve(root,'languages/demos'),{recursive:true});
 writeFileSync(resolve(root,'languages/demos/contribution-demo.json'),`${JSON.stringify(result,null,2)}\n`);
}
console.log(JSON.stringify(result,null,2));
