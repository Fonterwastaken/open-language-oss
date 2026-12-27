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
 return {
  generatedFrom:snapshot.generatedFrom,
  programs:[m.programSummary(program,artifacts)],
  gaps,
  tasks:tasks.map(m.publicTaskSummary),
  taskSeeds:tasks.map(m.taskSeed),
  lab:snapshot
 };
}
