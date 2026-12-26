import type {Exercise,Pack,Unit} from '../../language-ir/src/index.js';
import {DAY,demonstrated,validateEvidence,type Evidence,type LearnerState} from '../../learning-runtime/src/index.js';
import {courseDemonstrated} from './curriculum.js';
import {observedForm,suppliedLexicalReading} from '../../learning-runtime/src/knowledge.js';
type Proof={unit:Unit;exercise:Exercise;at:number;firstAt:number;firstEventId:string;delayed:boolean;needsReview:boolean;form:'hanzi'|'pinyin'|'other'|'unknown'|'choice'|'empty'};
const norm=(s:string)=>s.normalize('NFKC').replace(/[\p{P}\s]/gu,'');
/** Learner-facing evidence, not a fluency estimate. Never count clicks, hints,
 * guided items, diagnostic probes, or choice recognition as written production.
 * Do not show reserved assessment answers in examples. */
export function learnerPortrait(pack:Pack,events:readonly Evidence[],state:LearnerState){
 const exercises=new Map(pack.exercises.map(x=>[x.id,x])),units=new Map(pack.units.map(x=>[x.id,x])),skills=new Map(pack.competencies.map(x=>[x.id,x]));
 const seen=new Set<string>(),lastExposure=new Map<string,number>(),wordProof=new Map<string,Proof>(),patternProof=new Map<string,Proof>(),readingProof=new Map<string,Proof>(),heldOut=new Set<string>();
 const isMandarin=/^(cmn|zh)(-|$)/i.test(pack.targetLanguage);
 for(const e of events.slice().sort((a,b)=>a.at-b.at||a.id.localeCompare(b.id))){
  if(seen.has(e.id)||!validateEvidence(e,pack,exercises))continue;seen.add(e.id);const x=exercises.get(e.exerciseId)!;
  const independent=!e.hintsUsed&&!x.guidedStage&&!x.probeFor?.length&&(e.confidence??1)>=.7;
  const typed=!x.choices&&x.type!=='recognize';
  const ids=new Map<string,Unit>();for(const id of x.competencyIds){const u=units.get(skills.get(id)?.unitId??'');if(u)ids.set(u.id,u)}
  for(const u of ids.values()){
   const prior=lastExposure.get(u.id);lastExposure.set(u.id,e.at);
   if(!independent||suppliedLexicalReading(x))continue;
   if(x.partition==='assessment'){if(e.correct&&typed)heldOut.add(u.id);continue}
   const word=u.kind==='lexeme'||u.kind==='function'||u.kind==='morpheme';
   const targetForm=x.answers.some(a=>norm(a)===norm(u.form));
   const form=observedForm(pack,x,e);const writtenTarget=typed&&(!isMandarin||form==='hanzi'||form==='pinyin'||form==='unknown'&&x.answers.some(a=>/\p{Script=Han}/u.test(a)));
   // A confirmed unsuccessful retrieval (including "I don't know") can
   // invalidate a previously observed recall, but cannot create new proof.
   const failedTarget=!e.correct&&typed&&isMandarin&&x.answers.some(a=>/\p{Script=Han}/u.test(a));
   const bucket=word&&targetForm&&(writtenTarget||failedTarget)?wordProof:u.kind==='construction'&&(writtenTarget||failedTarget)&&x.type==='construct'?patternProof:u.kind==='text'&&!!x.readingStoryId?readingProof:undefined;
   if(!bucket)continue;
   const previous=bucket.get(u.id),delayed=!!previous&&!previous.needsReview&&prior!==undefined&&e.at-prior>=DAY;
   if(e.correct){bucket.set(u.id,{unit:u,exercise:x,at:e.at,firstAt:previous?.firstAt??e.at,firstEventId:previous?.firstEventId??e.id,delayed:delayed||!!previous?.delayed,needsReview:false,form});}
   else if(previous){bucket.set(u.id,{...previous,needsReview:true,delayed:false});}
  }
 }
 const sorted=(m:Map<string,Proof>)=>[...m.values()].sort((a,b)=>b.at-a.at||a.unit.id.localeCompare(b.unit.id));
 const words=sorted(wordProof),patterns=sorted(patternProof),reading=sorted(readingProof);
 const goals=(pack.learningContent?.milestones??[]).map(g=>{
  const parts=g.competencyIds.map(id=>({id,s:state[id],unit:units.get(skills.get(id)?.unitId??'')}));
  const practiced=parts.filter(p=>p.s&&courseDemonstrated(pack,state,p.id)).length,started=parts.some(p=>p.s?.attempts),checked=parts.filter(p=>p.s?.transfer.contexts.length).length;
  return {id:g.id,title:g.title,description:g.description,practiced,total:parts.length,checked,status:checked===parts.length&&parts.length?'Checked in new examples':practiced===parts.length&&parts.length?'All parts practised':started?'In practice':'Not started'};
 });
 return {words,patterns,reading,heldOutCount:heldOut.size,goals,delayed:[...words,...patterns].filter(p=>p.delayed&&!p.needsReview).length,hasEvidence:words.length+patterns.length+reading.length>0};
}

/** A calendar view of first observed, independent written retrievals.
 * Each unit is counted once, even after errors or repeated successes.
 * This is an evidence history, not a prediction of retained knowledge. */
export function recallCalendar(proofs:readonly Pick<Proof,'unit'|'firstAt'>[],now:number,days=7){
 const n=Math.max(1,Math.min(30,Math.floor(days)||7));
 const dayKey=(d:Date)=>[d.getFullYear(),d.getMonth()+1,d.getDate()].join('-');
 const result=Array.from({length:n},(_,i)=>{const date=new Date(now);date.setDate(date.getDate()-(n-1-i));return {key:dayKey(date),day:date.toLocaleDateString('en',{weekday:'short'}),label:date.toLocaleDateString('en',{month:'short',day:'numeric'}),count:0}});
 const by=new Map(result.map(d=>[d.key,d])),first=new Map<string,number>();
 for(const p of proofs){if(!Number.isFinite(p.firstAt)||p.firstAt<0||p.firstAt>now)continue;first.set(p.unit.id,Math.min(first.get(p.unit.id)??Infinity,p.firstAt))}
 for(const at of first.values()){const d=by.get(dayKey(new Date(at)));if(d)d.count++}
 return result;
}


/** A learner's collection is a history of demonstrated forms, not a mastery
 * claim. Filter and search the very same evidence used by the dashboard. */
export type CollectionFilter='all'|'recalled'|'delayed'|'revisit';
export function portraitCollection(rows:readonly Proof[],query:string,filter:CollectionFilter='all'){
 const fold=(s:string)=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().trim();
 const q=fold(query);
 return rows.filter(x=>{
  if(filter==='recalled'&&x.needsReview||filter==='delayed'&&(!x.delayed||x.needsReview)||filter==='revisit'&&!x.needsReview)return false;
  return !q||fold([x.unit.form,x.unit.transliteration??'',x.unit.gloss,...x.exercise.answers].join(' ')).includes(q);
 });
}
/** Every goal has two distinct observations: demonstrated components and
 * components checked in new contexts. Never imply that one guarantees the other. */
export function goalEvidenceStatus(goal:{total:number;practiced:number;checked:number}){
 if(goal.total<=0)return 'not-started';
 if(goal.practiced>=goal.total&&goal.checked>=goal.total)return 'checked';
 if(goal.practiced>=goal.total)return 'practised';
 if(goal.practiced>0||goal.checked>0)return 'growing';
 return 'not-started';
}

