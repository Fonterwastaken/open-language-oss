import type {Exercise,Pack} from '../../language-ir/src/index.js';
import {introduced,packEvidenceIndex,validateEvidence,type Decision,type Evidence,type LearnerState} from '../../learning-runtime/src/index.js';
import {observedForm,suppliedLexicalReading} from '../../learning-runtime/src/knowledge.js';
import {courseEligible} from './course.js';
import {hasAuthoredPinyin} from '../../learning-runtime/src/pinyin.js';
import {independentCueKey as cue} from './independent-cue.js';
const typed=(e:Exercise)=>e.partition==='practice'&&!e.guidedStage&&!e.probeFor?.length&&!e.choices&&e.type!=='recognize'&&!suppliedLexicalReading(e);
export type RepairProgress={skillId:string;source:Exercise;at:number;diagnoses:string[];checks:number;failures:number;steps:number;status:'open'|'checked'|'deferred';form:string;preferredForm?:string};
/** Derived from committed evidence, not inferred psychology. Two distinct
 * independent new cues in one notation are in-session checks, not retention. */
export function repairProgress(pack:Pack,events:readonly Evidence[]):RepairProgress[]{
 const {byId:by}=packEvidenceIndex(pack),seen=new Set<string>(),rows=new Map<string,RepairProgress&{cues:Map<string,Set<string>>}>();
 for(const v of events.slice().sort((a,b)=>a.at-b.at||a.id.localeCompare(b.id))){
  if(seen.has(v.id)||!validateEvidence(v,pack,by))continue;seen.add(v.id);const e=by.get(v.exerciseId)!;
  for(const row of rows.values())if(row.status==='open')row.steps++;
  try{
  if(!typed(e)||v.hintsUsed||(v.confidence??1)<.7||e.competencyIds.length!==1)continue;
  const skillId=e.competencyIds[0],prior=rows.get(skillId),observed=observedForm(pack,e,v),mandarin=/^(cmn|zh)(-|$)/i.test(pack.targetLanguage),form=!mandarin&&observed==='other'?'written':observed;
  if(mandarin&&form==='other')continue;
  if(!v.correct){
   const failures=(prior?.status==='checked'?0:prior?.failures??0)+1;
   rows.set(skillId,{skillId,source:e,at:v.at,diagnoses:v.errorIds??[],checks:0,failures,steps:0,status:failures>=3||prior?.status==='deferred'?'deferred':'open',form,cues:new Map()});
  }else if(prior?.status==='open'&&e.id!==prior.source.id&&cue(e)!==cue(prior.source)&&['hanzi','pinyin','written'].includes(form)){
   if(prior.form!=='empty'&&prior.form!=='unknown'&&prior.form!==form)continue;
   const set=prior.cues.get(form)??new Set<string>();set.add(cue(e));prior.cues.set(form,set);prior.checks=Math.max(...[...prior.cues.values()].map(s=>s.size));if(prior.checks>=2)prior.status='checked';
  }
  // The eighth completed step can still satisfy the repair before the cap is applied.
  }finally{for(const row of rows.values())if(row.status==='open'&&row.steps>=8)row.status='deferred';}
 }
 return [...rows.values()].map(({cues,...row})=>{const counts=[...cues].sort((a,b)=>b[1].size-a[1].size);return {...row,...((row.form==='empty'||row.form==='unknown')&&counts.length&&(!counts[1]||counts[0][1].size>counts[1][1].size)?{preferredForm:counts[0][0]}:{})}}).sort((a,b)=>b.at-a.at||a.skillId.localeCompare(b.skillId));
}
export type RepairChoice={exercise:Exercise;kind:'diagnose'|'teach'|'space'|'retry';skillId:string};
export function nextRepair(pack:Pack,state:LearnerState,candidates:readonly Decision[],seen:readonly string[],events:readonly Evidence[]):RepairChoice|undefined{
 const rows=repairProgress(pack,events),{byId:by}=packEvidenceIndex(pack),last=by.get(seen.at(-1)??''),seenSet=new Set(seen);
 const pool=candidates.filter(d=>d.exercise.partition==='practice'&&!seenSet.has(d.exercise.id)&&courseEligible(pack,d.exercise,state));
 for(const row of rows.filter(r=>r.status==='open')){
  const same=pool.filter(d=>d.exercise.competencyIds.length===1&&d.exercise.competencyIds[0]===row.skillId);
  const probe=same.find(d=>d.exercise.probeFor?.some(id=>row.diagnoses.includes(id)));
  const triedProbe=events.some(v=>{const x=by.get(v.exerciseId);return v.at>row.at&&!!x&&x.competencyIds.length===1&&x.competencyIds[0]===row.skillId&&x.probeFor?.some(id=>row.diagnoses.includes(id))&&validateEvidence(v,pack,by)});
  if(probe&&!triedProbe)return {exercise:probe.exercise,kind:'diagnose',skillId:row.skillId};
  // A repeated failure or blank recall may require instruction, not another
  // unsupported test. At most one eligible scaffold for this skill per session.
  const hadScaffold=seen.some(id=>{const x=by.get(id);return !!x?.guidedStage&&x.competencyIds.includes(row.skillId)});
  if((row.failures>=2||row.form==='empty')&&!hadScaffold){
   const scaffold=same.filter(d=>!!d.exercise.guidedStage&&!d.exercise.probeFor?.length).sort((a,b)=>Number(b.exercise.guidedStage==='build')-Number(a.exercise.guidedStage==='build')||b.score-a.score)[0];
   if(scaffold)return {exercise:scaffold.exercise,kind:'teach',skillId:row.skillId};
  }

  const matchesPreferred=(e:Exercise)=>row.preferredForm==='hanzi'?e.answers.some(a=>/\p{Script=Han}/u.test(a)):row.preferredForm==='pinyin'?hasAuthoredPinyin(e):false;
  const retry=same.filter(d=>typed(d.exercise)&&(row.form==='hanzi'?d.exercise.answers.some(a=>/\p{Script=Han}/u.test(a)):row.form==='pinyin'?hasAuthoredPinyin(d.exercise):true)&&cue(d.exercise)!==cue(row.source)&&!events.some(v=>v.at>row.at&&by.get(v.exerciseId)&&cue(by.get(v.exerciseId)!)===cue(d.exercise))).sort((a,b)=>Number(matchesPreferred(b.exercise))-Number(matchesPreferred(a.exercise))||Number(!!b.exercise.immersiveCue||!!b.exercise.courseVariant)-Number(!!a.exercise.immersiveCue||!!a.exercise.courseVariant)||b.score-a.score)[0];
  if(!retry)continue;
  if(last?.competencyIds.includes(row.skillId)){
   const gap=pool.find(d=>typed(d.exercise)&&!d.exercise.competencyIds.includes(row.skillId)&&d.exercise.competencyIds.every(id=>introduced(state[id])&&!state[id].recentFailure)&&state[d.exercise.competencyIds[0]]?.exercises.includes(d.exercise.id));
   if(gap)return {exercise:gap.exercise,kind:'space',skillId:row.skillId};
  }
  return {exercise:retry.exercise,kind:'retry',skillId:row.skillId};
 }
}

