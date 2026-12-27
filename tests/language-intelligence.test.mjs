import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {DatabaseSync} from 'node:sqlite';
import {randomBytes} from 'node:crypto';
import * as li from '../dist/packages/language-intelligence/src/index.js';
import {validatePack} from '../dist/packages/language-ir/src/index.js';
import {audit} from '../packages/content-factory/index.mjs';
import worker,{hash} from '../apps/contributor/worker.mjs';
import {loadLanguageCatalog} from '../apps/contributor/catalog.mjs';

const root=new URL('..',import.meta.url);
const read=path=>JSON.parse(readFileSync(new URL(path,root),'utf8'));
const es=read('languages/es/graph.json'),zh=read('languages/zh/graph.json');
const esSpec=read('languages/es/spec.json'),esCompetencies=read('languages/es/competencies.json'),esObjectives=read('languages/es/objectives.json'),esPack=read('languages/es/pack.json'),esProgram=read('languages/es/program.json');
const esCorpus=read('corpora/es-synthetic.json'),zhCorpus=read('corpora/zh-synthetic.json');
const registry=read('languages/programs.json'),taskRegistry=read('languages/task-contracts.json');
const clone=x=>JSON.parse(JSON.stringify(x));

test('language fixtures validate structurally without becoming linguistic truth',()=>{
 for(const [name,graph] of [['es',es],['zh',zh]]) {const r=li.validateLanguageGraph(graph);assert.equal(r.valid,true,`${name}: ${r.errors.join('; ')}`);assert(r.warnings.every(w=>typeof w==='string'));}
 for(const name of ['es','zh','ja','ar','ko','pl']) {const r=li.validateLanguageSpec(read(`languages/${name}/spec.json`));assert.equal(r.valid,true,`${name}: ${r.errors.join('; ')}`);}
 assert.equal(li.validateCompetencyGraph(esCompetencies,es).valid,true);
 assert.equal(li.validateLearningObjectives(esObjectives,es,esCompetencies).valid,true);
 assert.equal(li.validateCorpus(esCorpus,es).valid,true);
 assert.equal(li.validateCorpus(zhCorpus,zh).valid,true);
 validatePack(esPack);
 assert.deepEqual(audit(esPack).errors,[]);
 assert.equal(li.validateLanguageProgram(esProgram).valid,true);
 assert.equal(li.validateProgramRegistry(registry).valid,true);
 assert.equal(li.validateTaskGraph(taskRegistry).valid,true);
});

test('graph validation rejects duplicate IDs and unresolved mappings but permits many-to-many senses',()=>{
 const duplicate=clone(es);duplicate.units.push(clone(es.units[0]));
 assert.equal(li.validateLanguageGraph(duplicate).valid,false);
 const unknown=clone(es);unknown.mappings[0].to.id='CONCEPT-MISSING';
 assert.equal(li.validateLanguageGraph(unknown).valid,false);
 const many=clone(es);many.senses.find(s=>s.id==='ES-SENSE-PORFAVOR-REQUEST').conceptIds.push('CONCEPT-COFFEE');
 assert.equal(li.validateLanguageGraph(many).valid,true);
 const noLimits=clone(es);noLimits.limitations=[];
 assert.equal(li.validateLanguageGraph(noLimits).valid,false);
});

test('construction realization is linguistic template productivity, not learner evidence',()=>{
 const c=es.constructions.find(x=>x.id==='ES-CXN-GREET-NAME');
 const realized=li.realizeConstruction(c,{name:'Ana'});
 assert.equal(realized.text,'hola, Ana');assert.deepEqual(realized.missing,[]);
 assert(realized.warnings.some(w=>w.includes('learner generalisation')));
 assert.deepEqual(li.realizeConstruction(c,{}).missing,['name']);
 const summary=li.summarizeConstructionProductivity(es.constructions);
 assert.equal(summary.constructions,3);assert.equal(summary.withoutCompetency,0);
 assert(summary.notes.some(n=>n.includes('not demonstrated learner composition')));
});

test('language specs declare tokenization, direction and script without whitespace or Latin assumptions',()=>{
 const ar=read('languages/ar/spec.json');assert.equal(ar.writingSystems[0].direction,'rtl');
 const ja=read('languages/ja/spec.json');assert.equal(ja.tokenization.mode,'word-segmenter');
 const charSpec=clone(zhSpec());charSpec.tokenization.mode='character';
 const tokens=li.tokenizeWithSpec(charSpec,'你好吗？');assert.deepEqual(tokens.tokens,['你','好','吗','？']);
 assert(tokens.limitations.some(x=>x.includes('Tokenization affects coverage')));
 const ok=li.specMatchesPack(esSpec,esPack);assert.equal(ok.valid,true);
 const mismatch=li.specMatchesPack(esSpec,{...esPack,targetLanguage:'pt-BR'});assert.equal(mismatch.valid,false);
 const bad=clone(esSpec);bad.writingSystems=[];assert.equal(li.validateLanguageSpec(bad).valid,false);
});
function zhSpec(){return read('languages/zh/spec.json')}

test('corpus statistics require provenance, normalization and arithmetic; frequency is not difficulty',()=>{
 const bad=clone(esCorpus);bad.statistics[0].perMillion=999999;
 assert.equal(li.validateCorpus(bad,es).valid,false);
 assert.equal(li.validateCorpus({...esCorpus,metadata:{...esCorpus.metadata,biases:[]}},es).valid,false);
 assert.equal(li.evidenceStatus(esCorpus),'internal-only');
 const coverage=li.corpusCoverage(es,esCorpus);assert.equal(coverage.unitsObserved,4);
 assert(coverage.coverageNote.includes('Not a difficulty or mastery claim'));
 assert(li.corpusLimitations(esCorpus).some(x=>x.includes('Frequency is a corpus property')));
});

test('four learner models preserve evidence across goal changes and respect context and prerequisites',()=>{
 const evidence={competencyId:'ES-COMP-GREET-RECALL',mean:0.8,uncertainty:0.2,independentSuccesses:2,delayedSuccesses:1,lastEvidenceAt:'2026-12-01T00:00:00Z',contexts:['a','b'],misconceptions:[]};
 const models={goal:{goals:[{id:'GOAL',label:'x',domain:'travel',competencyIds:['ES-COMP-GREET-RECALL'],conceptIds:[],constructionIds:[],priority:2}],targetProficiency:'foundation',timeHorizonWeeks:4,modalityPriorities:[],notes:[]},knowledge:{evidence:[evidence],limitations:[]},learning:{interventionHistory:[],retentionRisk:{},effortNotes:[],limitations:[]},context:{minutesAvailable:10,audioAvailable:false,canSpeak:false,screen:'large',accessibilityNeeds:[],environment:'home',voluntaryInterests:[],limitations:[]}};
 assert.equal(li.validateLearnerModels(models).valid,true);
 assert.equal(li.validateLearnerModels({...models,learningStyle:'visual'}).valid,false);
 const changed=li.applyGoalChange(models,{...models.goal,goals:[{...models.goal.goals[0],domain:'heritage-literacy'}]});
 assert.equal(changed.knowledge.evidence[0].mean,0.8);
 assert.equal(li.diagnosisBypass(models,'ES-COMP-GREET-RECALL'),true);
 assert.equal(li.diagnosisBypass({...models,knowledge:{evidence:[{...evidence,independentSuccesses:1,delayedSuccesses:0,contexts:['a']}],limitations:[]}},'ES-COMP-GREET-RECALL'),false);
 const route=li.planRoute(models,esCompetencies.nodes,esObjectives,es,{maxSteps:3,now:'2026-12-27T00:00:00Z'});
 assert(route.steps.length>=1);assert(route.steps.every(s=>!s.competencyId.includes('PRODUCE')||models.context.canSpeak));
 assert(route.warnings.some(w=>w.includes('One success never establishes mastery')));
 assert(route.steps.every(s=>s.reason.length>0));
});

test('gap tasks are bounded, dependency-valid and cannot be accepted without independent review',()=>{
 const gaps=li.programGaps(esProgram,{spec:esSpec,graph:es,competencies:esCompetencies,objectives:esObjectives,pack:esPack,corpora:[esCorpus]});
 assert(gaps.length>0);
 const tasks=li.generateTasksFromGaps(gaps,{id:esProgram.contributorProgramId,language:esProgram.language,provenance:esProgram.provenance});
 assert.equal(tasks.length,gaps.length*4);assert.equal(li.validateTaskGraph(tasks).valid,true);
 assert.deepEqual(tasks.slice(0,2).map(t=>t.id),['TASK-LANG-ES-01-001','TASK-LANG-ES-01-002']);
 assert.deepEqual(tasks[1].dependencies,[tasks[0].id]);
 assert.equal(tasks[0].context.not_a_release,true);
 const seed=li.taskSeed(tasks[0]);assert.equal(seed.context.program_id,'PROG-LANG-ES-01');assert(!('lease_id' in seed.context));
 assert.throws(()=>li.transitionTask(tasks[0],'accepted'));
 assert.throws(()=>li.transitionTask(tasks[0],'available'));
 assert.equal(li.generateTasksFromGaps([],{id:'PROG-EMPTY-01',language:'es',provenance:esProgram.provenance}).length,0);
});

test('readiness separates structural checks from blocked human evidence',()=>{
 const report=li.readinessReport(esProgram,{spec:esSpec,graph:es,competencies:esCompetencies,objectives:esObjectives,pack:esPack,corpora:[esCorpus]});
 assert.equal(li.overallReadiness(report),'blocked');
 assert.equal(report.checks.find(c=>c.id==='human-evidence').status,'blocked');
 assert.equal(report.checks.find(c=>c.id==='assessment-presence').status,'partial');
 assert(report.claimBoundary.some(x=>x.includes('not linguistic truth')));
 assert(li.programSummary(esProgram,{spec:esSpec,graph:es,competencies:esCompetencies,objectives:esObjectives,pack:esPack,corpora:[esCorpus]}).gaps>0);
});

test('Lab snapshot is read-only, synthetic and never invents activity',()=>{
 const gaps=li.programGaps(esProgram,{spec:esSpec,graph:es,competencies:esCompetencies,objectives:esObjectives,pack:esPack,corpora:[esCorpus]});
 const tasks=li.generateTasksFromGaps(gaps,{id:esProgram.contributorProgramId,language:esProgram.language,provenance:esProgram.provenance});
 const snap=li.buildLabSnapshot({dataVersion:'test',synthetic:true,generatedFrom:['a'],programs:[li.programSummary(esProgram,{spec:esSpec,graph:es,competencies:esCompetencies,objectives:esObjectives,pack:esPack})],gaps,tasks,corpora:[esCorpus]});
 assert.equal(snap.readOnly,true);assert.equal(snap.noLearnerData,true);assert.deepEqual(snap.activity,[]);
 assert.equal(snap.tasks.total,tasks.length);assert(snap.limitations.some(x=>x.includes('Empty activity')));
 const pub=li.publicTaskSummary(tasks[0]);assert.equal(pub.id,tasks[0].id);assert(!('assignment' in pub));assert(!('context' in pub));
});

test('existing contributor MCP exposes read-only language catalog tools and proposes without writing',async()=>{
 const catalog=await loadLanguageCatalog();const seed=catalog.taskSeeds[0];
 const db=new DatabaseSync(':memory:');db.exec(readFileSync(new URL('../apps/contributor/schema.sql',import.meta.url),'utf8'));
 db.prepare('INSERT INTO tasks(id,language,kind,priority,revision,context) VALUES (?,?,?,?,?,?)').run(seed.id,seed.language,seed.kind,seed.priority,seed.revision,JSON.stringify(seed.context));
 const tokens=['a','b','c'].map(()=>randomBytes(32).toString('hex'));
 for(const [i,t] of tokens.entries())db.prepare('INSERT INTO contributors(id,token_hash,created_at) VALUES (?,?,?)').run('id'+i,await hash(t),Date.now());
 const DB={prepare(q){return {bind(...args){const s=db.prepare(q);return {first:async()=>s.get(...args)??null,all:async()=>({results:s.all(...args)}),run:async()=>s.run(...args)}}}}};
 const call=async(name,args={})=>{const r=await worker.fetch(new Request('https://pilot.example/mcp',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+tokens[0]},body:JSON.stringify({jsonrpc:'2.0',id:1,method:'tools/call',params:{name,arguments:args}})}),{CONTRIBUTOR_DB:DB,LANGUAGE_CATALOG:catalog});assert.equal(r.status,200);const v=(await r.json()).result;return {...JSON.parse(v.content[0].text),error:v.isError}};
 const context=await call('get_project_context');assert.equal(context.catalog_available,true);assert(context.programs.length>=1);
 const programs=await call('list_programs');assert.equal(programs.available,true);assert(programs.programs.some(p=>p.id==='PROG-LANG-ES-01'));
 const gaps=await call('list_gaps');assert(gaps.gaps.length>0);
 const task=await call('get_task',{task_id:seed.id});assert.equal(task.program_id,'PROG-LANG-ES-01');assert(!('lease_id' in task));assert(!('context' in task));
 const progress=await call('get_program_progress',{program_id:'PROG-LANG-ES-01'});assert.equal(progress.statuses.available,1);
 const proposal=await call('propose_task',{gap_id:gaps.gaps[0].id,objective:'Draft a bounded verification task',language:'es',kind:'competency-mapping'});assert.equal(proposal.created,false);assert.equal(proposal.requires_maintainer_approval,true);
 const lab=await call('get_lab_snapshot');assert.equal(lab.available,true);assert.equal(lab.snapshot.activity.length,0);
 const before=db.prepare('SELECT COUNT(*) AS n FROM tasks').get().n;await call('propose_task',{gap_id:gaps.gaps[0].id,objective:'Draft a bounded verification task',language:'es',kind:'competency-mapping'});assert.equal(db.prepare('SELECT COUNT(*) AS n FROM tasks').get().n,before);
});

test('end-to-end gap-to-staged-contribution demo runs in-process',()=>{
 const out=execFileSync(process.execPath,['examples/language-contribution.mjs'],{cwd:new URL('..',import.meta.url),encoding:'utf8'});
 const result=JSON.parse(out);
 assert.equal(result.synthetic,true);assert.equal(result.final_status,'accepted');assert.equal(result.receipt.publication,'staged only');
 assert.deepEqual(result.reviews,['review','accepted']);
 assert(result.boundary.includes('No fabricated external contributor'));
});
