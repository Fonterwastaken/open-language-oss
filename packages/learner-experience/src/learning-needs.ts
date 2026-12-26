import type {Exercise,Pack} from '../../language-ir/src/index.js';
import {validateEvidence,introduced,type Evidence,type LearnerState,type Decision} from '../../learning-runtime/src/index.js';
import {courseEligible} from './course.js';
import {observedForm,suppliedLexicalReading} from '../../learning-runtime/src/knowledge.js';
const DAY=86400000;
export type LearningNeed={skillId:string;failures:number;successes:number;days:number;lastFailure:number;lastSuccess:number;unverified:number;kind:'persistent-repair'|'uncertain'|'insufficient'};
/** Descriptive history, not psychological inference. A failed retry on the same
 * day is not independent confirmation of a long-term gap. */
export function learningNeeds(pack:Pack,events:readonly Evidence[],now:number):LearningNeed[]{
 const by=new Map(pack.exercises.map(x=>[x.id,x])),seen=new Set<string>();
 const productive=new Set(pack.exercises.filter(x=>x.partition==='practice'&&!x.guidedStage&&!x.probeFor?.length&&!x.choices&&x.type!=='recognize'&&(!/^(cmn|zh)(-|$)/i.test(pack.targetLanguage)||x.answers.some(a=>/\p{Script=Han}/u.test(a)))).flatMap(x=>x.competencyIds));
 const grouped=new Map<string,Map<number,{failure:boolean;success:boolean;at:number}>>();
 const unknown=new Map<string,number>(),last=new Map<string,{failure:number;success:number}>();
 for(const e of events){
  if(seen.has(e.id)||!validateEvidence(e,pack,by)||e.at>now||now-e.at>30*DAY)continue;seen.add(e.id);
  const x=by.get(e.exerciseId)!;if(suppliedLexicalReading(x)||x.partition==='assessment'||x.guidedStage||x.probeFor?.length||e.hintsUsed)continue;
  for(const id of x.competencyIds){
   if(productive.has(id)&&(x.choices||x.type==='recognize'))continue;
   if((e.confidence??1)<.7){unknown.set(id,(unknown.get(id)??0)+1);continue}
   const day=Math.floor(e.at/DAY),days=grouped.get(id)??new Map(),d=days.get(day)??{failure:false,success:false,at:0};
   d.failure||=!e.correct;d.success||=e.correct;d.at=Math.max(d.at,e.at);days.set(day,d);grouped.set(id,days);
   const v=last.get(id)??{failure:-1,success:-1};if(e.correct)v.success=Math.max(v.success,e.at);else v.failure=Math.max(v.failure,e.at);last.set(id,v);
  }
 }
 return [...new Set([...grouped.keys(),...unknown.keys()])].map(skillId=>{
  const days=[...(grouped.get(skillId)?.values()??[])],failures=days.filter(d=>d.failure&&!d.success).length,successes=days.filter(d=>d.success).length,unverified=unknown.get(skillId)??0,v=last.get(skillId)??{failure:-1,success:-1};
  const kind:LearningNeed['kind']=failures>=2&&v.failure>v.success?'persistent-repair':unverified>=2?'uncertain':'insufficient';
  return {skillId,failures,successes,days:days.length,lastFailure:v.failure,lastSuccess:v.success,unverified,kind};
 }).sort((a,b)=>b.failures-a.failures||b.lastFailure-a.lastFailure||a.skillId.localeCompare(b.skillId));
}
export function longTermRepair(pack:Pack,state:LearnerState,candidates:Decision[],seen:readonly string[],events:readonly Evidence[],session:readonly Evidence[],scope?:ReadonlySet<string>):Exercise|undefined{
 if(seen.length<4||!session.length)return undefined;
 const now=Math.max(...session.map(e=>e.at));
 const needs=learningNeeds(pack,events,now).filter(n=>n.kind==='persistent-repair'&&(!scope||scope.has(n.skillId)));
 const previous=new Set(seen.slice(-3).flatMap(id=>pack.exercises.find(e=>e.id===id)?.competencyIds??[]));
 const needed=new Set(needs.map(n=>n.skillId));if([...previous].some(id=>needed.has(id)))return undefined;
 for(const n of needs){
  if(previous.has(n.skillId)||!state[n.skillId])continue;
  const pool=candidates.filter(d=>!seen.includes(d.exercise.id)&&d.exercise.partition==='practice'&&!d.exercise.guidedStage&&!d.exercise.probeFor?.length&&d.exercise.competencyIds.includes(n.skillId));
  const typed=pool.filter(d=>!d.exercise.choices&&d.exercise.type!=='recognize');const eligible=typed.length?typed:pool;const choice=eligible.find(d=>!state[n.skillId].exercises.includes(d.exercise.id))??eligible[0];if(choice)return choice.exercise;
 }
}

/** A deliberate repair session uses only already eligible, unassisted
 * practice on the selected competency. No reserved answers, diagnostics,
 * unrelated new skills or inflated mastery credits. */
export function focusedRepairCandidates(pack:Pack,state:LearnerState,candidates:readonly Decision[],skillId:string,seen:readonly string[]=[]){
 if(!state[skillId]?.attempts)return [];
 return candidates.filter(({exercise:e})=>e.partition!=='assessment'&&!e.guidedStage&&!e.probeFor?.length&&e.competencyIds.includes(skillId)&&!seen.includes(e.id)&&e.competencyIds.every(id=>id===skillId||introduced(state[id]))&&courseEligible(pack,e,state)).sort((a,b)=>Number(!!a.exercise.choices)-Number(!!b.exercise.choices)||Number(state[skillId].exercises.includes(a.exercise.id))-Number(state[skillId].exercises.includes(b.exercise.id))||b.score-a.score||a.exercise.id.localeCompare(b.exercise.id));
}
export function repairComplete(pack:Pack,skillId:string,session:readonly Evidence[]){
 const by=new Map(pack.exercises.map(e=>[e.id,e])),correct=new Map<string,Set<string>>(),seen=new Set<string>();
 for(const v of session.slice().sort((a,b)=>a.at-b.at||a.id.localeCompare(b.id))){
  if(seen.has(v.id)||!validateEvidence(v,pack,by))continue;seen.add(v.id);
  const e=by.get(v.exerciseId)!;
  if(suppliedLexicalReading(e)||e.partition==='assessment'||e.guidedStage||e.probeFor?.length||!e.competencyIds.includes(skillId)||v.hintsUsed||(v.confidence??1)<.7)continue;
  if(!v.correct){correct.clear();continue}
  const form=observedForm(pack,e,v);const mandarin=/^(cmn|zh)(-|$)/i.test(pack.targetLanguage);if(!e.choices&&e.type!=='recognize'&&(!mandarin||form==='hanzi'||form==='pinyin'||form==='unknown'&&e.answers.some(a=>/\p{Script=Han}/u.test(a)))){const key=mandarin?form:'written',cues=correct.get(key)??new Set<string>();cues.add(e.prompt.normalize('NFKC').replace(/[\p{P}\s]/gu,''));correct.set(key,cues)}
 }
 return [...correct.values()].some(cues=>cues.size>=2);
}

