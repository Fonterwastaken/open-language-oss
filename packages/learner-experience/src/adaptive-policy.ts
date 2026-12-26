import type {Exercise,Pack} from '../../language-ir/src/index.js';
import {dueAt,introduced,type Decision,type Evidence,type LearnerState} from '../../learning-runtime/src/index.js';
import {observedForm,suppliedLexicalReading} from '../../learning-runtime/src/knowledge.js';
import {practicePressure,recentPractice,type LearningGoal} from './adaptive-session.js';
import {lexicalContextPriority} from './lexical-acquisition.js';

const DAY=86400000;
export type WrittenPools={review:Decision[];transfer:Decision[];contextual:Decision[];fresh:Decision[];reading:Decision[]};
/** Rank only candidates already filtered for prerequisites, session budget and
 * spacing by the caller. Heuristic learning priorities, not calibrated gains.
 * Keep the active lesson moving and do not spend every turn on review. */
export function adaptiveWrittenChoice(pack:Pack,state:LearnerState,pools:WrittenPools,events:readonly Evidence[],session:readonly Evidence[],now:number,goal:LearningGoal,explicitLesson=false):Exercise|undefined{
 const recent=recentPractice(pack,session,6);
 const trusted=recent.filter(({e,x})=>!e.hintsUsed&&!x.guidedStage&&!x.probeFor?.length&&(e.confidence??1)>=.7);
 const typed=trusted.filter(({e,x})=>e.correct&&!x.choices&&!suppliedLexicalReading(x)&&x.type!=='recognize'&&['hanzi','pinyin','unknown'].includes(observedForm(pack,x,e)));
 const applied=recent.filter(({x})=>!!(x.immersiveCue||x.courseVariant||x.scenario||x.readingStoryId)).length;
 const reviewIds=new Set(pools.review.map(d=>d.exercise.id));
 const reviewed=recent.filter(({x})=>reviewIds.has(x.id)||!x.guidedStage&&x.competencyIds.every(id=>state[id]?.memory.lastReviewAt!==null)&&events.some(v=>v.exerciseId===x.id&&v.at<Math.min(...session.map(e=>e.at))&&v.correct&&!v.hintsUsed)).length;
 const pressure=practicePressure(pack,session).high;
 const candidates:{d:Decision;priority:number}[]=[];
 const add=(d:Decision|undefined,priority:number)=>{if(d)candidates.push({d,priority})};
 const urgency=(d:Decision)=>Math.max(0,...d.exercise.competencyIds.map(id=>{const s=state[id];return s&&introduced(s)?(s.recentFailure||s.transferRepair?4:0)+Math.min(4,Math.max(0,now-dueAt(s.memory))/DAY):0}));
 const review=pools.review.slice().sort((a,b)=>urgency(b)-urgency(a)||b.score-a.score)[0];
 // Long gaps matter at session start, but one recent review limits review bursts.
 if(!explicitLesson&&review&&reviewed<Math.max(1,Math.ceil(recent.length/2))&&(!recent.length&&urgency(review)>=1||recent.length>=2&&urgency(review)>=1.5||!pools.fresh.length))add(review,urgency(review)+2-reviewed);
 if(!pressure&&typed.length>=2&&applied<2){
  const pool=[...pools.transfer,...pools.contextual].sort((a,b)=>lexicalContextPriority(b.exercise,state)-lexicalContextPriority(a.exercise,state)||b.score-a.score);
  add(pool[0],3.2+Math.min(2,typed.length*.35)-applied*1.6);
  if(goal==='reading')add(pools.reading[0],4.5-applied*1.6);
 }
 // When two applications are already in the recent window, continue the lesson.
 return candidates.sort((a,b)=>b.priority-a.priority||b.d.score-a.d.score||a.d.exercise.id.localeCompare(b.d.exercise.id))[0]?.d.exercise;
}

export type ActivityOption={kind:'listening'|'tone'|'dictation'|'phoneme'|'story'|'conversation'|'speaking';id:string;seconds:number;gap:'failed'|'untried'|'due'|'application';related:boolean;reviewed?:boolean};
/** A missed dialogue mission is not proof of a language error: a valid reply may take another branch. */
export function applicationGap(kind:'story'|'conversation',prior?:{achieved:boolean}):ActivityOption['gap']{return kind==='story'&&prior&&!prior.achieved?'failed':'application'}
export type ActivityDecision={kind:'written';reason:string}|{kind:'listening'|'tone'|'dictation'|'phoneme'|'story'|'conversation'|'speaking';id:string;reason:string};
/** One bounded policy arbitrates supplements against continuing written work.
 * Failure pressure and insufficient time beat attractive extra activities.
 * Activity-level evidence is not converted into vocabulary mastery. */
export function chooseSessionActivity(input:{remainingMs:number;count:number;independentTyped:number;pressure:boolean;confirmedLast:boolean;goal:LearningGoal;focus:'lesson'|'review'|'repair';recentSupplementCounts:readonly number[];recentKinds?:readonly ActivityOption['kind'][];lastPractised?:Partial<Record<'audio'|'reading'|'conversation'|'oral',number>>;now?:number;options:readonly ActivityOption[]}):ActivityDecision{
 const written=(reason:string):ActivityDecision=>({kind:'written',reason});
 if(input.focus==='repair'||input.pressure||!input.confirmedLast)return written('resolve-current-difficulty');
 if(!Number.isFinite(input.remainingMs)||input.remainingMs<=0)return written('no-affordable-related-activity');
 if(!Number.isSafeInteger(input.count)||!Number.isSafeInteger(input.independentTyped)||input.count<3||input.independentTyped<1||input.independentTyped>input.count)return written('establish-written-recall');
 if(input.recentSupplementCounts.length>=2||input.recentSupplementCounts.some(n=>input.count-n<3))return written('protect-lesson-continuity');
 const ranked=input.options.filter(o=>o.related&&Number.isFinite(o.seconds)&&o.seconds>0&&o.seconds*1000+15000<=input.remainingMs&&(input.focus!=='review'||o.kind==='listening'||o.kind==='tone'||o.kind==='dictation'||o.kind==='phoneme')&&((o.kind==='listening'||o.kind==='tone'||o.kind==='dictation'||o.kind==='phoneme')||input.independentTyped>=2)).map(o=>{
  const gap=o.gap==='failed'?6:o.gap==='untried'?4:o.gap==='due'?2.4:3.5;
  const preference=(input.goal==='reading'&&o.kind==='story'||input.goal==='conversation'&&(o.kind==='listening'||o.kind==='dictation'||o.kind==='conversation'||o.kind==='speaking')||input.goal==='travel'&&(o.kind==='conversation'||o.kind==='speaking'))?1.4:0;
  const family=(k:ActivityOption['kind'])=>['listening','tone','dictation','phoneme'].includes(k)?'audio':k==='speaking'?'oral':k==='story'?'reading':'conversation';
  const repeated=(input.recentKinds??[]).some(k=>family(k)===family(o.kind));
  const last=input.lastPractised?.[family(o.kind)];const missing=input.lastPractised&&last===undefined;const age=last!==undefined&&input.now!==undefined&&Number.isFinite(last)&&Number.isFinite(input.now)?Math.max(0,input.now-last)/DAY:0;
  const balance=missing?1.8:Math.min(1.8,age/7*1.8);
  const priority=(gap+preference+(o.reviewed?.4:0))/Math.sqrt(o.seconds/30)+(o.gap==='failed'?0:balance)-(repeated&&o.gap!=='failed'?1.8:0);
  return {o,priority};
 // A related, affordable confirmed difficulty is repaired before an untried activity.
 }).sort((a,b)=>Number(b.o.gap==='failed')-Number(a.o.gap==='failed')||b.priority-a.priority||a.o.id.localeCompare(b.o.id));
 const best=ranked[0];if(!best)return written('no-affordable-related-activity');
 return {kind:best.o.kind,id:best.o.id,reason:best.o.gap};
}

/** After a confirmed, authored lexical confusion is repaired, test the other
 * member once, in its own meaning cue. No new diagnosis from similarity. */
export function interferenceChoice(pack:Pack,state:LearnerState,candidates:readonly Decision[],seen:readonly string[],events:readonly Evidence[],scope:ReadonlySet<string>):Exercise|undefined{
 if(seen.length<3||practicePressure(pack,events).high)return;
 const norm=(s:string)=>s.normalize('NFKC').replace(/[\p{P}\s]/gu,'');
 const history=recentPractice(pack,events,10).filter(({e,x})=>!e.hintsUsed&&!x.guidedStage&&!x.probeFor?.length&&!x.choices&&x.type!=='recognize'&&!suppliedLexicalReading(x)&&(e.confidence??1)>=.7);
 const bySkill=new Map(pack.competencies.map(s=>[s.id,s.unitId])),byUnit=new Map(pack.units.map(u=>[u.id,u]));
 const last=pack.exercises.find(x=>x.id===seen.at(-1));
 for(const {e,x} of history){
  if(e.correct||!e.errorIds?.length||x.competencyIds.length!==1||!scope.has(x.competencyIds[0]))continue;
  const sid=x.competencyIds[0],source=byUnit.get(bySkill.get(sid)??'');
  if(source?.kind!=='lexeme'||last?.competencyIds.includes(sid))continue;
  const wrong=new Set((x.errorPatterns??[]).filter(p=>e.errorIds!.includes(p.id)).flatMap(p=>p.answers.map(norm)));
  const matches=pack.units.filter(u=>u.kind==='lexeme'&&u.id!==source.id&&wrong.has(norm(u.form)));
  if(matches.length!==1)continue;
  const target=matches[0],ids=new Set(pack.competencies.filter(s=>s.unitId===target.id&&['recall','writing','production'].includes(s.modality)&&state[s.id]&&introduced(state[s.id])).map(s=>s.id));
  if(!ids.size||last?.competencyIds.some(id=>ids.has(id)))continue;
  if(!history.some(z=>z.e.at>e.at&&z.e.correct&&z.x.id!==x.id&&z.x.competencyIds.includes(sid)&&z.x.answers.some(f=>norm(f)===norm(source.form))))continue;
  if(events.some(z=>z.at>e.at&&pack.exercises.some(q=>q.id===z.exerciseId&&q.competencyIds.some(id=>ids.has(id)))))continue;
  return candidates.filter(({exercise:q})=>q.partition==='practice'&&!seen.includes(q.id)&&!q.choices&&!q.guidedStage&&!q.probeFor?.length&&q.type!=='recognize'&&!suppliedLexicalReading(q)&&q.competencyIds.length===1&&ids.has(q.competencyIds[0])&&q.answers.some(f=>norm(f)===norm(target.form))).sort((a,b)=>Number(!!b.exercise.immersiveCue)-Number(!!a.exercise.immersiveCue)||b.score-a.score)[0]?.exercise;
 }
}

