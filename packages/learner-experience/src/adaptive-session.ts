import {lexicalContextPriority} from './lexical-acquisition.js';
import type {Exercise,Pack} from '../../language-ir/src/index.js';
import {demonstrated,introduced,validateEvidence,type Decision,type Evidence,type LearnerState} from '../../learning-runtime/src/index.js';
export type LearningGoal='everyday'|'conversation'|'reading'|'travel';
const independent=(e:Evidence,x:Exercise)=>!e.hintsUsed&&!x.guidedStage&&!x.probeFor?.length&&(e.confidence??1)>=.7&&x.partition!=='assessment';
export function recentPractice(pack:Pack,events:readonly Evidence[],limit=6){
 const by=new Map(pack.exercises.map(e=>[e.id,e]));
 const ids=new Set<string>();
 return events.slice().sort((a,b)=>b.at-a.at||b.id.localeCompare(a.id)).filter(e=>{if(ids.has(e.id)||!validateEvidence(e,pack,by)||by.get(e.exerciseId)?.partition==='assessment')return false;ids.add(e.id);return true}).slice(0,limit).map(e=>({e,x:by.get(e.exerciseId)!}));
}
export function practicePressure(pack:Pack,events:readonly Evidence[]){
 const recent=recentPractice(pack,events,5);
 const trusted=recent.filter(({e,x})=>independent(e,x));
 const failures=trusted.slice(0,3).filter(({e})=>!e.correct).length;
 const uncertain=recent.slice(0,3).filter(({e})=>(e.confidence??1)<.7).length;
 const unsupported=trusted[0]?.e.correct===false&&trusted[1]?.e.correct===false;
 const supportedStreak=recent.slice(0,3).length===3&&recent.slice(0,3).every(({e,x})=>!independent(e,x));
 return {high:failures>=2||uncertain>=2||supportedStreak,unsupported,uncertain,failures};
}
/** A bounded, recoverable session policy, not a diagnosis of a learner's emotions.
 * It selects only already eligible tasks. Never grant credit from a scaffold. */
export function recoveryChoice(pack:Pack,state:LearnerState,candidates:Decision[],seen:readonly string[],events:readonly Evidence[],scope:ReadonlySet<string>){
 if(seen.length<2||!practicePressure(pack,events).high)return undefined;
 const history=recentPractice(pack,events,5),last=history[0];
 // One successful independent response is enough to return to the normal policy.
 if(last&&independent(last.e,last.x)&&last.e.correct)return undefined;
 const lastId=seen.at(-1),previous=pack.exercises.find(e=>e.id===lastId);
 const focus=new Set(history.filter(({e})=>!e.correct).flatMap(({x})=>x.competencyIds));
 const eligible=candidates.filter(d=>{const e=d.exercise;return !seen.includes(e.id)&&e.partition!=='assessment'&&!e.probeFor?.length&&e.competencyIds.some(id=>scope.has(id))&&!e.competencyIds.some(id=>previous?.competencyIds.includes(id))});
 // Prefer an affordable new scaffold on the difficult skill, if the planner
 // has made one eligible. Otherwise a familiar recall of known material.
 const scaffold=eligible.find(d=>d.exercise.guidedStage&&d.exercise.competencyIds.some(id=>focus.has(id)));
 if(scaffold)return scaffold.exercise;
 const familiar=eligible.filter(d=>!d.exercise.guidedStage&&!d.exercise.courseVariant&&!d.exercise.scenario&&!d.exercise.readingStoryId&&d.exercise.competencyIds.every(id=>introduced(state[id])&&!state[id].recentFailure)&&d.exercise.competencyIds.some(id=>state[id].exercises.includes(d.exercise.id)));
 return familiar.sort((a,b)=>Number(b.exercise.competencyIds.every(id=>demonstrated(state[id])))-Number(a.exercise.competencyIds.every(id=>demonstrated(state[id])))||(a.expectedSeconds??a.exercise.durationSec)-(b.expectedSeconds??b.exercise.durationSec)||b.score-a.score)[0]?.exercise;
}
export function goalPracticeChoice(candidates:Decision[],seen:readonly string[],goal:LearningGoal,scope:ReadonlySet<string>){
 if(seen.length<3||seen.length%5!==3||goal==='everyday')return undefined;
 return candidates.find(d=>!seen.includes(d.exercise.id)&&d.exercise.competencyIds.some(id=>scope.has(id))&&(goal==='reading'?!!d.exercise.readingStoryId:!!d.exercise.scenario))?.exercise;
}

/** Rehearse a familiar sentence on another day, not as a timed speed test.
 * Only independently matched constructions are eligible; pressure/repair wins. */
export function familiarSentence(e:Exercise,events:readonly Evidence[],at:number){
 if(e.type!=='construct'||e.guidedStage||e.probeFor?.length||e.partition==='assessment'||e.readingStoryId)return false;
 return events.some(v=>v.exerciseId===e.id&&v.correct&&!v.hintsUsed&&(v.confidence??1)>=.7&&at-v.at>=86400000);
}
export function fluencyChoice(pack:Pack,state:LearnerState,candidates:Decision[],seen:readonly string[],events:readonly Evidence[],sessionEvents:readonly Evidence[],scope?:ReadonlySet<string>){
 if(seen.length<5||practicePressure(pack,sessionEvents).high)return undefined;
 const recent=recentPractice(pack,sessionEvents,3);
 if(recent.length!==3||!recent.every(({e,x})=>e.correct&&independent(e,x)))return undefined;
 const now=recent[0].e.at,first= Math.min(...sessionEvents.map(e=>e.at));
 const by=new Map(pack.exercises.map(e=>[e.id,e]));
 const valid=events.filter(e=>validateEvidence(e,pack,by)&&e.at<first&&e.correct&&!e.hintsUsed&&(e.confidence??1)>=.7);
 const lastById=new Map<string,number>();for(const e of valid)if(e.at<=now-86400000)lastById.set(e.exerciseId,Math.max(e.at,lastById.get(e.exerciseId)??0));
 // Reserve at most one familiar construction in any six-question window.
 if(seen.slice(-5).some(id=>{const x=by.get(id);return x&&x.type==='construct'&&!x.guidedStage&&!x.probeFor?.length&&lastById.has(id)}))return undefined;
 const pool=candidates.filter(d=>{const e=d.exercise;return !seen.includes(e.id)&&lastById.has(e.id)&&familiarSentence(e,valid,now)&&e.competencyIds.every(id=>demonstrated(state[id])&&!state[id].recentFailure&&!state[id].transferRepair)&&(!scope||e.competencyIds.some(id=>scope.has(id)))});
 return pool.sort((a,b)=>lastById.get(a.exercise.id)!-lastById.get(b.exercise.id)!||b.score-a.score)[0]?.exercise;
}

export function immersionChoice(pack:Pack,state:LearnerState,candidates:Decision[],seen:readonly string[],events:readonly Evidence[],scope:ReadonlySet<string>){
 if(seen.length<4||seen.length%6!==4||practicePressure(pack,events).high)return undefined;
 const recent=recentPractice(pack,events,4);
 if(recent.length<3||recent.filter(({e,x})=>e.correct&&independent(e,x)).length<3||!recent.some(({e,x})=>e.correct&&independent(e,x)&&!x.choices&&(e.responseForm==='hanzi'||e.responseForm==='pinyin'||e.responseForm===undefined&&x.answers.every(a=>/\p{Script=Han}/u.test(a)))))return undefined;
 return candidates.filter(d=>{const e=d.exercise;return !!e.immersiveCue&&!e.choices&&!e.guidedStage&&!seen.includes(e.id)&&e.partition!=='assessment'&&e.competencyIds.every(id=>introduced(state[id])&&!state[id].recentFailure)&&e.competencyIds.some(id=>scope.has(id))}).sort((a,b)=>lexicalContextPriority(b.exercise,state)-lexicalContextPriority(a.exercise,state)||b.score-a.score)[0]?.exercise;
}

