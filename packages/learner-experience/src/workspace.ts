import type {Exercise,Pack} from '../../language-ir/src/index.js';
import {validateEvidence,type Evidence} from '../../learning-runtime/src/index.js';
import {observedForm} from '../../learning-runtime/src/knowledge.js';
export function taskHeading(e:Exercise,discovery:boolean){
 if(discovery)return 'Understand';
 if(e.readingStoryId)return 'Read for meaning';
 if(e.scenario)return 'Reply in Mandarin';
 if(e.probeFor?.length)return 'Notice the difference';
 if(e.guidedStage==='build')return 'Build the sentence';
 if(e.immersiveCue)return 'Complete the thought';
 if(e.choices)return 'Recognize';
 return e.type==='construct'?'Express the meaning':'Recall';
}
/** Unique independent new-context responses, not a count of retries. */
export function independentApplications(pack:Pack,events:readonly Evidence[]){
 const by=new Map(pack.exercises.map(e=>[e.id,e])),seen=new Set<string>(),first=new Set<string>(),result:Exercise[]=[];
 for(const v of events.slice().sort((a,b)=>a.at-b.at||a.id.localeCompare(b.id))){
  if(seen.has(v.id)||!validateEvidence(v,pack,by))continue;seen.add(v.id);const e=by.get(v.exerciseId)!;
  if(e.partition==='assessment'||e.guidedStage||e.probeFor?.length||e.choices||!(e.scenario||e.courseVariant||e.immersiveCue)||first.has(e.id))continue;
  first.add(e.id);const form=observedForm(pack,e,v);if(v.correct&&!v.hintsUsed&&(v.confidence??1)>=.7&&['hanzi','pinyin','other','unknown'].includes(form))result.push(e);
 }
 return result;
}

