import type {Pack,Exercise,CourseLesson} from '../../language-ir/src/index.js';
import {demonstrated,introduced,dueAt,type LearnerState,type Decision,type Evidence} from '../../learning-runtime/src/index.js';
import {candidateChannels,channelDue} from '../../learning-runtime/src/knowledge.js';
import {adaptiveWrittenChoice,interferenceChoice} from './adaptive-policy.js';
import {lexicalContextPriority} from './lexical-acquisition.js';
import {courseEligible,courseWords} from './course.js';
import {longTermRepair} from './learning-needs.js';
import {recoveryChoice,recentPractice,fluencyChoice,type LearningGoal} from './adaptive-session.js';
// The original demonstration rule is retained for research and legacy
// counters. A Mandarin productive lesson additionally requires a successful
// unassisted target-language response whenever the pack supplies one.
const productiveCache=new WeakMap<Pack,Map<string,Set<string>>>();
function productiveTasks(pack:Pack){
 let map=productiveCache.get(pack);if(map)return map;
 map=new Map();if(/^(cmn|zh)(-|$)/i.test(pack.targetLanguage)){
  const skills=new Set(pack.competencies.filter(c=>['recall','writing','production'].includes(c.modality)).map(c=>c.id));
  for(const e of pack.exercises){if(e.partition==='assessment'||e.guidedStage||e.probeFor?.length||e.choices||e.type==='recognize'||!e.answers.some(a=>/\p{Script=Han}/u.test(a)))continue;
   for(const id of e.competencyIds)if(skills.has(id)){const ids=map.get(id)??new Set<string>();ids.add(e.id);map.set(id,ids)}
  }
 }
 productiveCache.set(pack,map);return map;
}
export function courseDemonstrated(pack:Pack,state:LearnerState,id:string){
 const s=state[id];if(!s||!demonstrated(s))return false;
 const required=productiveTasks(pack).get(id);if(!required?.size)return true;
 const profile=s.knowledge??{};
 // Historical mixed notation is valid typed recall, not Hanzi evidence.
 return [profile.hanzi,profile.pinyin,profile.unknown].some(c=>c?.distinct.some(e=>required.has(e)));
}
export function curriculumPath(pack:Pack,state:LearnerState){
 return (pack.learningContent?.curriculum??[]).map((m,index)=>({...m,index:index+1,lessons:m.lessons.map(l=>({...l,done:l.competencyIds.filter(id=>courseDemonstrated(pack,state,id)).length,total:l.competencyIds.length,complete:l.competencyIds.every(id=>courseDemonstrated(pack,state,id))}))}));
}
export function activeLesson(pack:Pack,state:LearnerState){
 const rows=curriculumPath(pack,state);for(const extension of [false,true])for(const m of rows){const lesson=m.lessons.find(l=>!!l.extension===extension&&!l.complete);if(lesson)return {module:m,lesson}}return undefined;
}
export function lessonById(pack:Pack,state:LearnerState,id:string|undefined){if(!id)return undefined;for(const m of curriculumPath(pack,state)){const lesson=m.lessons.find(l=>l.id===id);if(lesson)return {module:m,lesson}}return undefined}
export function lessonPhase(e:Exercise,discovery=false){return discovery?'Understand':e.guidedStage==='recognize'?'Recognize':e.guidedStage==='build'?'Construct':e.scenario?'Apply':e.readingStoryId?'Read':e.type==='recognize'?'Recognize':e.type==='construct'?'Construct':'Recall'}
function prerequisites(pack:Pack,state:LearnerState,lesson:CourseLesson,candidates:Decision[]){
 const ids=new Set<string>(),skills=new Map(pack.competencies.map(s=>[s.id,s]));
 const visit=(id:string)=>{if(ids.has(id))return;ids.add(id);for(const d of skills.get(id)?.prerequisites??[])if(!introduced(state[d]))visit(d)};
 for(const id of lesson.competencyIds)visit(id);
 // Include answer-specific prerequisites even if the construction itself is
 // not yet eligible. Prefer canonical practice, not optional answer variants.
 for(let rounds=0;rounds<3;rounds++){for(const e of pack.exercises){if(e.partition==='assessment'||e.probeFor?.length||e.scenario||e.courseVariant||e.immersiveCue||!e.competencyIds.some(id=>ids.has(id)&&!courseDemonstrated(pack,state,id)))continue;for(const w of courseWords(pack,e))if(!introduced(state[w.skill]))visit(w.skill)}}
 return ids;
}
/** A bounded diagnostic/repair loop. Candidates have already passed the
 * engine's prerequisites and time budget. Unknown answers are not diagnoses.
 * At least one intervening task separates a failure, a contrast and retrieval. */
export function targetedIntervention(pack:Pack,state:LearnerState,candidates:Decision[],seen:string[],events:readonly Evidence[],scope:ReadonlySet<string>){
 if(seen.length<2)return undefined;
 const byId=new Map(pack.exercises.map(e=>[e.id,e]));
 const last=byId.get(seen.at(-1)??'');
 const recentIds=new Set(seen.slice(-8,-1));
 const latest=recentPractice(pack,events,12).filter(({e,x})=>recentIds.has(e.exerciseId)&&!e.hintsUsed&&!x.guidedStage&&(e.confidence??1)>=.7).map(({e})=>e);
 const distinct=(d:Decision)=>!seen.includes(d.exercise.id)&&!d.exercise.competencyIds.some(id=>last?.competencyIds.includes(id))&&d.exercise.competencyIds.some(id=>scope.has(id));
 for(const evidence of latest){
  const source=byId.get(evidence.exerciseId);if(!source)continue;
  if(events.some(e=>e.at>evidence.at&&e.correct&&!e.hintsUsed&&(e.confidence??1)>=.7&&byId.get(e.exerciseId)?.partition!=='assessment'&&!byId.get(e.exerciseId)?.guidedStage&&!byId.get(e.exerciseId)?.probeFor?.length&&!byId.get(e.exerciseId)?.choices&&byId.get(e.exerciseId)?.type!=='recognize'&&byId.get(e.exerciseId)?.competencyIds.some(id=>source.competencyIds.includes(id))))continue;
  if(!evidence.correct&&evidence.errorIds?.length){
   const probe=candidates.find(d=>distinct(d)&&d.components.diagnosis>0&&d.exercise.probeFor?.some(id=>evidence.errorIds!.includes(id)));
   if(probe)return probe.exercise;
  }
  if(source.probeFor?.length&&evidence.correct){
   const repair=candidates.filter(d=>distinct(d)&&!d.exercise.guidedStage&&!d.exercise.probeFor?.length&&!d.exercise.choices&&d.exercise.type!=='recognize'&&d.exercise.competencyIds.some(id=>source.competencyIds.includes(id)&&(state[id].recentFailure||state[id].knowledge?.hanzi?.latestCorrect===false||state[id].knowledge?.pinyin?.latestCorrect===false)));
   const fresh=repair.find(d=>d.exercise.immersiveCue||d.exercise.courseVariant)||repair[0];
   if(fresh)return fresh.exercise;
  }
 }
 return undefined;
}
export function planGuidedCourse(pack:Pack,state:LearnerState,candidates:Decision[],seen:string[],events:readonly Evidence[],lessonId?:string,goal:LearningGoal='everyday',sessionEvents:readonly Evidence[]=events,now=events.reduce((latest,e)=>Math.max(latest,e.at),0),anchorId?:string):Exercise|null{
 const active=lessonId||anchorId?lessonById(pack,state,lessonId??anchorId)??activeLesson(pack,state):activeLesson(pack,state);const known=new Set(events.filter(e=>e.correct&&(e.confidence??1)>=.7).map(e=>e.exerciseId));const stageBySkill=new Map<string,Exercise>();for(const e of pack.exercises)if(e.guidedStage)for(const id of e.competencyIds)stageBySkill.set(id,e);
 const passed=(id:string)=>introduced(state[id])||!stageBySkill.has(id)||known.has(stageBySkill.get(id)!.id);
 const eligible=candidates.filter(d=>courseEligible(pack,d.exercise,state)).filter(d=>{const e=d.exercise;if(e.guidedStage)return e.competencyIds.some(id=>!passed(id));return e.competencyIds.every(passed)});
 if(!eligible.length)return null;
 if(!events.length&&!lessonId){const first=eligible.find(d=>d.exercise.id==='hello.1');if(first)return first.exercise}
 const scope=active?prerequisites(pack,state,active.lesson,candidates):new Set(pack.competencies.map(s=>s.id));
 const intervention=targetedIntervention(pack,state,eligible,seen,sessionEvents,scope);if(intervention)return intervention;
 const recovery=recoveryChoice(pack,state,eligible,seen,sessionEvents,scope);if(recovery)return recovery;
 const persistent=longTermRepair(pack,state,eligible,seen,events,sessionEvents,lessonId?scope:undefined);if(persistent)return persistent;
 if(!lessonId&&!anchorId){const contrast=interferenceChoice(pack,state,eligible,seen,sessionEvents,scope);if(contrast)return contrast;}
 const previous=seen.slice(-2).map(id=>pack.exercises.find(e=>e.id===id)).filter((e):e is Exercise=>!!e);const units=new Map(pack.competencies.map(s=>[s.id,s.unitId]));const forms=new Map(pack.units.map(u=>[u.id,u.form]));const keys=(e:Exercise)=>e.competencyIds.map(id=>forms.get(units.get(id)??'')??id);
 const spaced=(pool:Decision[],n:number)=>pool.filter(d=>!previous.slice(-n).some(p=>keys(p).some(k=>keys(d.exercise).includes(k))));
 const fresh=eligible.filter(d=>d.exercise.competencyIds.some(id=>scope.has(id)&&!courseDemonstrated(pack,state,id)));
 const transfer=eligible.filter(d=>(d.exercise.courseVariant||d.exercise.immersiveCue)&&!known.has(d.exercise.id)&&d.exercise.competencyIds.every(id=>introduced(state[id]))&&(!(lessonId||anchorId)||d.exercise.competencyIds.some(id=>scope.has(id)))).sort((a,b)=>Number(b.exercise.competencyIds.some(id=>scope.has(id)))-Number(a.exercise.competencyIds.some(id=>scope.has(id)))||b.score-a.score);
 const contextual=eligible.filter(d=>d.exercise.scenario&&!seen.includes(d.exercise.id)&&!known.has(d.exercise.id)&&d.exercise.competencyIds.every(id=>scope.has(id)&&introduced(state[id])));
 const review=reviewCandidates(pack,state,eligible,now,seen);
 // The adaptive mix uses evidence, not question-number modulo slots.
 const mix=adaptiveWrittenChoice(pack,state,{review:spaced(review,1),transfer:spaced(transfer,1),contextual:spaced(contextual,1),fresh,reading:spaced(eligible.filter(d=>d.exercise.readingStoryId&&d.exercise.competencyIds.every(id=>scope.has(id))&&!known.has(d.exercise.id)),1)},events,sessionEvents,now,goal,!!lessonId);
 if(mix&&!(anchorId&&active?.lesson.complete&&seen.length))return mix;
 // Keep one teaching objective in a session. Finish with a new application, if available.
 if(anchorId&&active?.lesson.complete&&seen.length){
  const applied=sessionEvents.some(v=>v.correct&&!v.hintsUsed&&(v.confidence??1)>=.7&&pack.exercises.some(e=>e.id===v.exerciseId&&(e.courseVariant||e.scenario||e.immersiveCue)&&e.competencyIds.some(id=>active.lesson.competencyIds.includes(id))));
  if(applied)return null;
  const application=eligible.filter(d=>!seen.includes(d.exercise.id)&&(d.exercise.courseVariant||d.exercise.scenario||d.exercise.immersiveCue)&&d.exercise.competencyIds.some(id=>active.lesson.competencyIds.includes(id)));
  return (spaced(application,2)[0]??spaced(application,1)[0]??application[0])?.exercise??null;
 }
 const fluency=fluencyChoice(pack,state,spaced(eligible,2),seen,events,sessionEvents,lessonId?scope:undefined);if(fluency)return fluency;
 const practiced=eligible.filter(d=>d.exercise.competencyIds.every(id=>introduced(state[id])));const pool=lessonId?eligible.filter(d=>d.exercise.competencyIds.some(id=>scope.has(id))):fresh.length?fresh:active?eligible.filter(d=>d.exercise.competencyIds.some(id=>scope.has(id))):eligible;if(!pool.length)return lessonId?null:practiced[0]?.exercise??null;
 const separated=spaced(pool,2);const different=spaced(pool,1);
 let selected=separated.length?separated:different.length?different:!lessonId&&spaced(practiced,1).length?spaced(practiced,1):pool;
 // Learn a small batch, then retrieve. Do not endlessly introduce new items.
 const target=new Set(active?.lesson.competencyIds??[]);const targetPool=selected.filter(d=>d.exercise.competencyIds.some(id=>target.has(id)));
 const repairs=selected.filter(d=>!d.exercise.guidedStage&&!d.exercise.probeFor?.length&&d.exercise.competencyIds.some(id=>state[id].recentFailure||state[id].attempts>0&&!introduced(state[id])));
 if(repairs.length&&seen.length%3!==0)return repairs[0].exercise;
 const preparation=selected.filter(d=>d.exercise.guidedStage);if(preparation.length&&seen.length%3===0)return (preparation.find(d=>d.exercise.competencyIds.some(id=>target.has(id)))??preparation[0]).exercise;
 if(targetPool.length)selected=targetPool;
 const productive=new Set(pack.competencies.filter(c=>['recall','writing','production'].includes(c.modality)).map(c=>c.id));
 const activeRecall=selected.find(d=>!d.exercise.choices&&!d.exercise.guidedStage&&!d.exercise.probeFor?.length&&d.exercise.competencyIds.some(id=>productive.has(id)&&introduced(state[id])&&!state[id].knowledge?.hanzi?.correct&&!state[id].knowledge?.pinyin?.correct&&!state[id].knowledge?.written?.correct&&!state[id].knowledge?.unknown?.correct));
 return (activeRecall??selected[0]).exercise;
}

/** Review mode is retrieval-only: no new words and no guided recognition/tiles. */
export function reviewCandidates(pack:Pack,state:LearnerState,candidates:Decision[],now:number,seen:string[]=[]){const previous=pack.exercises.find(e=>e.id===seen.at(-1));const eligible=candidates.filter(d=>!d.exercise.guidedStage&&!d.exercise.probeFor?.length&&courseEligible(pack,d.exercise,state)&&d.exercise.competencyIds.every(id=>introduced(state[id]))&&d.exercise.competencyIds.some(id=>state[id].recentFailure||state[id].transferRepair||dueAt(state[id].memory)<=now||channelDue(state[id].knowledge??{},now,candidateChannels(pack,d.exercise))));const spaced=eligible.filter(d=>!previous?.competencyIds.some(id=>d.exercise.competencyIds.includes(id)));const pool=spaced.length?spaced:eligible;const productive=new Set(pack.competencies.filter(c=>['recall','writing','production'].includes(c.modality)).map(c=>c.id));return pool.sort((a,b)=>{const priority=(d:Decision)=>Math.max(...d.exercise.competencyIds.map(id=>{const s=state[id];return (s.recentFailure||s.transferRepair?2:0)+Math.min(3,Math.max(0,now-dueAt(s.memory))/86400000)}));const production=(d:Decision)=>!d.exercise.choices&&d.exercise.competencyIds.some(id=>productive.has(id))?1:0;return priority(b)-priority(a)||production(b)-production(a)||lexicalContextPriority(b.exercise,state)-lexicalContextPriority(a.exercise,state)||b.score-a.score})}
export function validCourseFocus(pack:Pack,topic:string){return topic==='review'||topic.startsWith('repair:')&&pack.competencies.some(c=>c.id===topic.slice(7))||topic.startsWith('lesson:')&&!!pack.learningContent?.curriculum?.some(m=>m.lessons.some(l=>l.id===topic.slice(7)))}

