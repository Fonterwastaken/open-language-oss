import type {Pack} from '../../language-ir/src/index.js';
import {validateEvidence,type Evidence,type LearnerState} from '../../learning-runtime/src/index.js';
import {observedForm,suppliedLexicalReading} from '../../learning-runtime/src/knowledge.js';
import {productiveUnits} from './immersion.js';
import {availableSpeakingTopics,validateSpeakingHistory,speakingReviewDays,type SpeakingTask,type SpeakingAttempt} from './speaking.js';
import type {ActivityOption} from './adaptive-policy.js';
const DAY=86400000;
const normalize=(s:string)=>s.normalize('NFKC').replace(/[\p{P}\s]/gu,'');
export function speakingProjection(pack:Pack,rows:readonly SpeakingAttempt[],now:number){
 const latest=new Map<string,SpeakingAttempt>();
 for(const r of validateSpeakingHistory(pack,rows,now))if(r.at<=now)latest.set(r.taskId,r);
 return latest;
}
/** Only related, affordable practice: written productive recall is readiness,
 * never oral correctness. Explicit self-reflection schedules practice, not mastery. */
export function oralOptions(pack:Pack,state:LearnerState,session:readonly Evidence[],history:ReadonlyMap<string,SpeakingAttempt>,now:number,hasAudio:(text:string)=>boolean,recentListening:ReadonlySet<string>=new Set()):{task:SpeakingTask;option:ActivityOption}[]{
 if(!/^(cmn|zh)(-|$)/i.test(pack.targetLanguage))return [];
 const by=new Map(pack.exercises.map(e=>[e.id,e])),units=new Map(pack.units.filter(u=>['lexeme','function','morpheme'].includes(u.kind)).map(u=>[u.form,u.id])),skills=new Map(pack.competencies.map(c=>[c.id,c.unitId])),known=productiveUnits(pack,state),recent=new Set<string>(),exact=new Set<string>(),seen=new Set<string>();
 for(const v of session){if(seen.has(v.id)||v.at>now||!validateEvidence(v,pack,by))continue;seen.add(v.id);const e=by.get(v.exerciseId)!;if(e.partition==='assessment'||e.guidedStage||e.probeFor?.length||e.choices||e.type==='recognize'||suppliedLexicalReading(e)||!v.correct||v.hintsUsed||(v.confidence??1)<.7||!['hanzi','pinyin'].includes(observedForm(pack,e,v)))continue;
  for(const id of e.competencyIds){const u=skills.get(id);if(u&&known.has(u))recent.add(u)}
  const forms=new Set(e.answers.filter(a=>/\p{Script=Han}/u.test(a)).map(normalize));
  // Events do not retain raw answers. Multiple valid written variants do not prove which was retrieved.
  if(forms.size===1&&observedForm(pack,e,v)==='hanzi')exact.add([...forms][0]);
 }
 if(!recent.size)return [];
 const out:{task:SpeakingTask;option:ActivityOption}[]=[];
 for(const topic of availableSpeakingTopics(pack))for(const task of topic.tasks){
  if(task.stage==='model'||!hasAudio(task.reference))continue;
  const ids=task.needs.map(n=>units.get(n));const overlap=ids.filter(id=>id&&recent.has(id)).length;
  // Exact independently recalled sentence or every listed prerequisite and
  // at least two related productive units. Never infer from recognition alone.
  const allKnown=ids.length>0&&ids.every(id=>id&&known.has(id));
  const heard=recentListening.has(normalize(task.reference));
  if(!exact.has(normalize(task.reference))&&!(allKnown&&(overlap>=2||overlap>=1&&heard)))continue;
  const last=history.get(task.id);if(last&&now-last.at<speakingReviewDays(last)*DAY)continue;
  out.push({task,option:{kind:'speaking',id:task.id,seconds:45,gap:last?'due':'untried',related:true}});
 }
 return out.sort((a,b)=>a.option.id.localeCompare(b.option.id));
}

/** Last completed activity per channel, not a single combined score. */
export function channelRecency(profile:{labItems:ReadonlyMap<string,{at:number}>;content:ReadonlyMap<string,{at:number}>;speaking:ReadonlyMap<string,SpeakingAttempt>}){
 const result:Partial<Record<'audio'|'reading'|'conversation'|'oral',number>>={};
 const add=(channel:keyof typeof result,at:number)=>{result[channel]=Math.max(result[channel]??0,at)};
 for(const v of profile.labItems.values())add('audio',v.at);
 for(const [k,v] of profile.content){if(k.startsWith('story|'))add('reading',v.at);if(k.startsWith('conversation|'))add('conversation',v.at)}
 for(const v of profile.speaking.values())add('oral',v.at);
 return result;
}

/** A recent meaning-first listening success may suggest an oral task. It is
 * not pronunciation evidence, does not alter written state, and never uses a
 * dictation result as comprehension or a protected assessment as practice. */
export function recentListeningTexts(lab:{items:readonly {id:string;text:string;kind:string;partition:string}[]}|undefined,items:ReadonlyMap<string,{correct:boolean;at:number}>,from:number,now:number){
 const result=new Set<string>();if(!lab||!Number.isFinite(from)||from>now)return result;
 for(const i of lab.items){const e=items.get(i.id);if(i.kind==='listening'&&i.partition==='practice'&&e?.correct&&e.at>=from&&e.at<=now)result.add(normalize(i.text));}
 return result;
}

