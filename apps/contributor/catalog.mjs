// Build the read-only language catalog injected into the local contributor
// server. The hosted worker receives the same shape from its host binding; it
// never reads the repository filesystem.
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {dirname,resolve} from 'node:path';

const root=dirname(dirname(dirname(fileURLToPath(import.meta.url))));
const read=path=>JSON.parse(readFileSync(resolve(root,path),'utf8'));

export async function loadLanguageCatalog(){
 const m=await import('../../dist/packages/language-intelligence/src/index.js');
 const registry=read('languages/programs.json');
 const taskPlan=read('languages/tasks.json');
 const verification=read('languages/verification-report.json');
 const derivation=read('corpora/derived/ud-es-gsd.json');
 const program=read('languages/es/program.json');
 const spec=read(program.specPath),graph=read(program.graphPath),competencies=read(program.competencyGraphPath),objectives=read(program.objectivesPath),pack=read(program.packPath);
 const corpora=(program.corpusPaths??[]).map(read);
 const artifacts={spec,graph,competencies,objectives,pack,corpora};
 const gaps=m.programGaps(program,artifacts);
 const tasks=m.generateTasksFromGaps(gaps,{id:program.contributorProgramId,language:program.language,provenance:program.provenance});
 const snapshot=m.buildLabSnapshot({
  dataVersion:'2026-12-27.local.1',synthetic:true,
  generatedFrom:[program.specPath,program.graphPath,program.competencyGraphPath,program.objectivesPath,program.packPath,...program.corpusPaths],
  programs:[m.programSummary(program,artifacts)],gaps,tasks,corpora,activity:[],
  limitations:['Local synthetic catalog; no learner or contributor activity.']
 });
 const esSummary=m.programSummary(program,artifacts);
 const operationalTasks=taskPlan.tasks.map(t=>({
  id:t.id,program_id:t.programId,title:t.title,kind:t.kind,role:t.role,status:t.status,
  priority:t.priority.band,score:t.priority.score,factors:t.priority.factors,
  inputs:t.inputs,acceptanceCriteria:t.acceptanceCriteria,verificationProcedure:t.verificationProcedure,
  license:t.license,valueStatement:t.valueStatement,
  dependencies:t.dependencies,blockedBy:t.blockedBy,evidenceNeeded:t.evidenceNeeded,
  expectedOutput:t.expectedOutput,capabilities:t.capabilities,limitations:t.limitations
 }));
 const profiles=registry.programs.map(p=>({
  id:p.id,title:p.title,language:p.language,status:p.status,qualityStatus:p.qualityStatus,
  primaryLearnerFacing:p.primaryLearnerFacing,coverage:p.coverage,verification:p.verification,
  sources:p.sources,dependencies:p.dependencies,nextAssignments:p.nextAssignments,
  researchRequirements:p.researchRequirements,limitations:p.limitations
 }));
 const programs=[{...esSummary,id:'PROG-LANG-ES-01',primaryLearnerFacing:false,coverage:profiles[0].coverage,verification:profiles[0].verification,nextAssignments:profiles[0].nextAssignments},...profiles.slice(1)];
 const operationalSeeds=operationalTasks.filter(t=>t.status==='ready').map(t=>({
  id:t.id,language:(profiles.find(p=>p.id===t.program_id)?.language??'und').split('-')[0],
  kind:t.kind,priority:t.priority==='P0'?3:t.priority==='P1'?2:1,revision:'taskplan-001',
  context:{program_id:t.program_id,task_id:t.id,objective:t.title,role:t.role,inputs:t.inputs,acceptance_criteria:t.acceptanceCriteria,evidence_requirements:t.evidenceNeeded,dependencies:t.dependencies,capability_match:t.capabilities,verification_procedure:t.verificationProcedure,license:t.license,value_statement:t.valueStatement,not_a_release:true,source:'languages/tasks.json'}
 }));
 return {
  generatedFrom:snapshot.generatedFrom,
  programs,
  gaps,
  tasks:tasks.map(m.publicTaskSummary),
  taskSeeds:[...tasks.map(m.taskSeed),...operationalSeeds],
  operationalTasks,
  verification,
  evidence:{derivation:{id:derivation.id,source:derivation.source,analysis:derivation.analysis,claims:derivation.claims,limitations:derivation.limitations},programs:profiles.map(p=>({id:p.id,sources:p.sources,verification:p.verification,limitations:p.limitations}))},
  lab:snapshot
 };
}
