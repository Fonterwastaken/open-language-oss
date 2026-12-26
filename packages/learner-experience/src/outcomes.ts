import {observedForm,suppliedLexicalReading} from '../../learning-runtime/src/knowledge.js';
import type {Pack} from '../../language-ir/src/index.js';
import {replay,validateEvidence,DAY,type Evidence,type LearnerState} from '../../learning-runtime/src/index.js';
const median=(xs:number[])=>{const a=xs.slice().sort((x,y)=>x-y);return a.length?(a[Math.floor((a.length-1)/2)]+a[Math.floor(a.length/2)])/2:null};
/** Historical delayed observations require prior independent success in the
 * same recorded notation. Legacy input without notation stays a separate
 * bucket. Every recorded task interrupts the gap, including assisted tasks. */
function delayedObservations(pack:Pack,events:readonly Evidence[]){
 const by=new Map(pack.exercises.map(x=>[x.id,x])),seen=new Set<string>(),last=new Map<string,number>(),priorSuccess=new Map<string,Set<string>>();
 const mandarin=/^(cmn|zh)(-|$)/i.test(pack.targetLanguage),observations:{id:string;days:number;correct:boolean}[]=[];
 for(const v of events.slice().sort((a,b)=>a.at-b.at||a.id.localeCompare(b.id))){
  if(seen.has(v.id)||!validateEvidence(v,pack,by))continue;seen.add(v.id);const e=by.get(v.exerciseId)!;
  const trusted=!suppliedLexicalReading(e)&&!e.choices&&e.type!=='recognize'&&!e.guidedStage&&!e.probeFor?.length&&e.partition!=='assessment'&&!v.hintsUsed&&(v.confidence??1)>=.7;
  const observed=observedForm(pack,e,v);
  const form=mandarin?(v.responseForm===undefined&&e.answers.some(a=>/\p{Script=Han}/u.test(a))?'legacy':observed==='hanzi'||observed==='pinyin'?observed:null):observed==='other'?'written':null;
  for(const id of e.competencyIds){
   const prior=last.get(id);last.set(id,v.at);if(!trusted)continue;
   const known=priorSuccess.get(id)??new Set<string>();priorSuccess.set(id,known);
   if(!form){if(!v.correct&&observed==='empty')known.clear();continue}
   const days=prior===undefined?0:(v.at-prior)/DAY;
   if(known.has(form)&&days>=1)observations.push({id,days,correct:v.correct});
   if(v.correct)known.add(form);else known.delete(form);
  }
 }
 return observations;
}
export function delayedWrittenRecall(pack:Pack,events:readonly Evidence[]){
 const results=new Map<string,boolean>();for(const o of delayedObservations(pack,events))results.set(o.id,o.correct);
 return {checked:results.size,confirmed:[...results.values()].filter(Boolean).length,toRevisit:[...results.values()].filter(v=>!v).length};
}
/** First qualifying historical observation in each disjoint time window.
 * Does not estimate retention for material never independently recalled. */
export function retentionWindows(pack:Pack,events:readonly Evidence[]){
 const windows=[{minDays:1,maxDays:7,results:new Map<string,boolean>()},{minDays:7,maxDays:30,results:new Map<string,boolean>()},{minDays:30,maxDays:Infinity,results:new Map<string,boolean>()}];
 for(const o of delayedObservations(pack,events)){const w=windows.find(w=>o.days>=w.minDays&&o.days<w.maxDays);if(w&&!w.results.has(o.id))w.results.set(o.id,o.correct)}
 return windows.map(w=>({minDays:w.minDays,maxDays:Number.isFinite(w.maxDays)?w.maxDays:null,checked:w.results.size,correct:[...w.results.values()].filter(Boolean).length}));
}
// Like-for-like written retrieval timing, never a spoken-fluency score.
// Use only successful, independent practice of the exact same exercise on different days.
export function learningOutcomes(pack:Pack,events:readonly Evidence[],state:LearnerState=replay(pack,events)){
 const by=new Map(pack.exercises.map(e=>[e.id,e])),seen=new Set<string>();
 const clean=events.slice().sort((a,b)=>a.at-b.at||(a.id<b.id?-1:a.id>b.id?1:0)).filter(e=>{if(!validateEvidence(e,pack,by)||seen.has(e.id))return false;seen.add(e.id);return true});
 const practice=clean.filter(e=>by.get(e.exerciseId)?.partition!=='assessment'&&!by.get(e.exerciseId)?.probeFor?.length&&!by.get(e.exerciseId)?.guidedStage);
 const contexts=practice.filter(e=>!!by.get(e.exerciseId)?.scenario),independent=(e:Evidence)=>e.correct&&!e.hintsUsed&&(e.confidence??1)>=.7;
 const timing=new Map<string,Evidence[]>();for(const e of practice){const x=by.get(e.exerciseId)!;if(x.type!=='construct'||!independent(e)||e.durationMs<500||e.durationMs>=120000)continue;const form=observedForm(pack,x,e);if(form==='unknown'||form==='choice'||form==='empty')continue;const key=e.exerciseId+'|'+form;const list=timing.get(key)??[];list.push(e);timing.set(key,list)}
 const pairs=[...timing.values()].filter(es=>es.length>=2&&es.at(-1)!.at-es[0].at>=DAY).map(es=>({first:es[0].durationMs,last:es.at(-1)!.durationMs}));
 const forecasts=Object.values(state).map(s=>s.forecast).reduce((a,b)=>({trials:a.trials+b.trials,brierSum:a.brierSum+b.brierSum,baselineBrierSum:a.baselineBrierSum+b.baselineBrierSum}),{trials:0,brierSum:0,baselineBrierSum:0});
 const checks=clean.filter(e=>by.get(e.exerciseId)?.partition==='assessment');
 const variants=practice.filter(e=>by.get(e.exerciseId)?.courseVariant),first=new Map<string,Evidence>();for(const e of variants)if(!first.has(e.exerciseId))first.set(e.exerciseId,e);
 const matched=variants.filter(independent),variantIds=new Set(matched.map(e=>e.exerciseId));const variantSkills=new Set(matched.flatMap(e=>by.get(e.exerciseId)!.competencyIds));
 // First exposure excludes repeats and assisted practice, even if a later answer succeeds.
 const novelPractice={attempted:first.size,firstIndependentCorrect:[...first.values()].filter(independent).length,independentMatched:variantIds.size,skillsApplied:variantSkills.size};
 return {retentionWindows:retentionWindows(pack,clean),delayedRecall:delayedWrittenRecall(pack,clean),novelPractice,contextAttempts:contexts.length,contextMatches:contexts.filter(independent).length,unverified:clean.filter(e=>(e.confidence??1)<.7).length,checks:checks.length,transferSkills:Object.values(state).filter(s=>s.transfer.contexts.length>0).length,delayedSkills:Object.values(state).filter(s=>s.transfer.delayedContexts.length>0).length,repairSkills:Object.values(state).filter(s=>s.transferRepair).length,timing:{pairs:pairs.length,medianFirstMs:median(pairs.map(p=>p.first)),medianLatestMs:median(pairs.map(p=>p.last)),medianRelativeChange:median(pairs.map(p=>(p.last-p.first)/p.first))},forecast:{trials:forecasts.trials,brier:forecasts.trials?forecasts.brierSum/forecasts.trials:null,baselineBrier:forecasts.trials?forecasts.baselineBrierSum/forecasts.trials:null}};
}

/** Conservative local diagnostic, not a causal estimate of learning gain.
 * Count units, not competencies; require earlier independent production in
 * the same notation and at least seven days since any recorded task on the
 * unit. An incorrect later independent retrieval withdraws current evidence.
 * All recorded practice answer time is included, not just successful answers.
 * Listening, conversations, off-app exposure and idle time are not measured. */
export function durableProduction(pack:Pack,events:readonly Evidence[],minimumDays:7|30=7){
 const delay=minimumDays*DAY;
 const by=new Map(pack.exercises.map(x=>[x.id,x])),units=new Map(pack.units.map(u=>[u.id,u])),skills=new Map(pack.competencies.map(s=>[s.id,s.unitId]));
 const seen=new Set<string>(),last=new Map<string,number>(),initial=new Set<string>(),checked=new Set<string>(),current=new Set<string>();
 const mandarin=/^(cmn|zh)(-|$)/i.test(pack.targetLanguage);let answerMs=0,attempts=0;
 for(const v of events.slice().sort((a,b)=>a.at-b.at||a.id.localeCompare(b.id))){
  if(seen.has(v.id)||!validateEvidence(v,pack,by))continue;seen.add(v.id);const e=by.get(v.exerciseId)!;
  if(e.partition==='practice'){answerMs+=Math.min(v.durationMs,120000);attempts++}
  const form=observedForm(pack,e,v);const trusted=e.partition==='practice'&&!suppliedLexicalReading(e)&&!e.choices&&e.type!=='recognize'&&!e.guidedStage&&!e.probeFor?.length&&!v.hintsUsed&&(v.confidence??1)>=.7;
  const independent=trusted&&(mandarin?form==='hanzi'||form==='pinyin':form==='other');
  const blank=trusted&&!v.correct&&form==='empty';
  const ids=new Set(e.competencyIds.map(id=>skills.get(id)).filter((id):id is string=>!!id));
  for(const id of ids){const u=units.get(id);const prior=last.get(id);last.set(id,v.at);
   if(!u||!['lexeme','function','morpheme','construction'].includes(u.kind)||(!independent&&!blank))continue;
   if(u.kind==='construction'&&e.type!=='construct')continue;
   if(u.kind!=='construction'&&!e.answers.some(a=>a.normalize('NFKC').replace(/[\p{P}\s]/gu,'')===u.form.normalize('NFKC').replace(/[\p{P}\s]/gu,'')))continue;
   // An explicit independent 'I don’t know' withdraws current retention evidence,
   // but does not establish a new same-notation check or infer a specific weak channel.
   if(blank){for(const notation of ['hanzi','pinyin','other']){current.delete(id+'|'+notation);initial.delete(id+'|'+notation)}continue;}
   const key=id+'|'+form;
   if(v.correct){if(initial.has(key)&&prior!==undefined&&v.at-prior>=delay){checked.add(id);current.add(key)}initial.add(key);}
   else{current.delete(key);if(initial.has(key)&&prior!==undefined&&v.at-prior>=delay)checked.add(id);initial.delete(key);}
  }
 }
 const retained=new Set([...current].map(k=>k.slice(0,k.lastIndexOf('|'))));
 const hours=answerMs/3600000;
 return {attempts,recordedAnswerMinutes:answerMs/60000,checkedUnits:checked.size,retainedUnits:retained.size,hanziUnits:[...current].filter(k=>k.endsWith('|hanzi')).length,pinyinUnits:[...current].filter(k=>k.endsWith('|pinyin')).length,retainedUnitsPerRecordedAnswerHour:checked.size>=5&&hours>=.25?retained.size/hours:null};
}

