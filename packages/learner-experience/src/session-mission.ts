import type {Pack} from '../../language-ir/src/index.js';
import {validateEvidence,type Evidence,type LearnerState} from '../../learning-runtime/src/index.js';
import {observedForm,suppliedLexicalReading} from '../../learning-runtime/src/knowledge.js';
import {objectiveDialogues} from './r47-foundations.js';
import {dialogues,type Dialogue} from './dialogue.js';
import {missionFor,type Mission} from './missions.js';
import {familiarUnits,productiveUnits} from './immersion.js';
import {tokenize} from './environment.js';
import type {ReadingPassage} from './reading-practice.js';
import {allReading} from './personal-reading.js';
import {readPracticeRecords,practiceResult,conversationTransferCandidates,type PracticeRecord} from './practice-records.js';
const DAY=86400000;
/** Failed/assisted applications can be revisited the next day; fully
 * independent completed ones wait longer. Never repeat within a session. */
export function applicationCooldown(pack:Pack,history:readonly PracticeRecord[],now:number){const blocked=new Set<string>();const latest=new Map<string,PracticeRecord>();for(const r of readPracticeRecords(pack,history,now).filter(r=>r.at<=now).sort((a,b)=>a.at-b.at||a.id.localeCompare(b.id))){const key=r.kind==='conversation'?r.contentId+'|'+r.missionId:r.contentId;latest.set(r.kind+'|'+key,r)}for(const [key,r] of latest){const result=practiceResult(pack,r);const independent=result?.achieved&&result.independent===result.total;if(now-r.at<(independent?7*DAY:DAY))blocked.add(key)}return blocked;}
export type SessionMission={dialogue:Dialogue;mission:Mission;familiarity:number;relatedUnits:number};
/** A practice recommendation, never evidence of conversational ability.
 * Requires actual independent target-language retrieval in this session,
 * sufficient familiarity with a complete authored path, and meaningful
 * overlap with the canonical replies. No held-out tasks enter the path. */
export function sessionMission(pack:Pack,state:LearnerState,session:readonly Evidence[],history:readonly PracticeRecord[],goal:string,now:number,objectiveId?:string):SessionMission|undefined{
 if(session.length<4||!/^(cmn|zh)(-|$)/.test(pack.targetLanguage))return;
 const by=new Map(pack.exercises.map(e=>[e.id,e])),skills=new Map(pack.competencies.map(s=>[s.id,s])),seen=new Set<string>(),related=new Set<string>(),forms=new Set<string>();
 const normalize=(s:string)=>s.normalize('NFKC').replace(/[\p{P}\s]/gu,'');
 const meaningful=(u:{kind:string;form:string})=>u.kind==='lexeme'&&!/^(我|你|他|她|它|们|的|了|吗|呢|是|有|不|没|在|和|也|很|这|那|一|个)$/u.test(u.form);
 for(const v of session){if(seen.has(v.id)||!validateEvidence(v,pack,by))continue;seen.add(v.id);const e=by.get(v.exerciseId)!;const form=observedForm(pack,e,v);if(suppliedLexicalReading(e)||!v.correct||v.hintsUsed||(v.confidence??1)<.7||e.partition==='assessment'||e.guidedStage||e.probeFor?.length||e.choices||!['hanzi','pinyin','unknown'].includes(form))continue;
  for(const id of e.competencyIds){const u=pack.units.find(u=>u.id===skills.get(id)?.unitId);if(u&&meaningful(u))related.add(u.id)}
  for(const answer of e.answers.filter(a=>/\p{Script=Han}/u.test(a)))forms.add(normalize(answer));
 }
 if(!forms.size||seen.size<4)return;
 const known=familiarUnits(pack,state),produced=productiveUnits(pack,state),recent=applicationCooldown(pack,history,now);
 const transfer=conversationTransferCandidates(pack,history,now);
 const choices:{candidate:SessionMission;score:number;anchored:boolean}[]=[],past=new Set(history.filter(r=>r.kind==='conversation').map(r=>r.contentId+'|'+r.missionId));
 const words=(text:string)=>tokenize(text,pack).filter(t=>t.lexical);
 const ratio=(tokens:ReturnType<typeof words>,available:ReadonlySet<string>)=>tokens.length?tokens.filter(t=>t.units.some(u=>available.has(u.id))).length/tokens.length:0;
 for(const d of dialogues){const seenM=new Set<string>();for(let i=0;i<8;i++){const m=missionFor(d,i);if(!m||seenM.has(m.id))break;seenM.add(m.id);if(recent.has('conversation|'+d.id+'|'+m.id))continue;
  const path=d.turns.filter(t=>m.expected[t.id]);if(path.length<2||path.length>5)continue;
  const replies=path.map(t=>t.replies.find(r=>r.id===m.expected[t.id])!);
  const partner=path.flatMap(t=>words(t.partner)),response=replies.flatMap(r=>words(r.forms[0]));
  const familiar=ratio(partner,known),productive=ratio(response,produced);
  const overlap=new Set(response.flatMap(t=>t.units.filter(u=>related.has(u.id)).map(u=>u.id)));
  const exact=replies.some(r=>r.forms.some(f=>forms.has(normalize(f))&&Array.from(normalize(f)).length>=3));
  if(familiar<.60||productive<.75||(!exact&&overlap.size<2))continue;
  const candidate={dialogue:d,mission:m,familiarity:familiar,relatedUnits:overlap.size};
  choices.push({candidate,anchored:!!objectiveId&&objectiveDialogues[objectiveId]===d.id,score:productive+familiar+(transfer.has(d.id)&&familiar>=.85?(transfer.get(d.id)!.afterMs>=DAY?.45:.25):0)+(!past.has(d.id+'|'+m.id)?.15:0)+.12*overlap.size+(exact?.25:0)+(goal==='travel'&&/hotel|travel|station|airport|ticket|train/i.test(d.title)?.12:0)-.025*path.length});
 }}
 return choices.sort((a,b)=>Number(b.anchored)-Number(a.anchored)||b.score-a.score||a.candidate.dialogue.id.localeCompare(b.candidate.dialogue.id))[0]?.candidate;
}

export type SessionApplication={kind:'conversation';offer:SessionMission}|{kind:'story';passage:ReadingPassage};
/** Short contextual reading, chosen from unseen comprehension practice.
 * No generated text, no assessed material, no claimed reading mastery. */
export function sessionStory(pack:Pack,state:LearnerState,session:readonly Evidence[],history:readonly PracticeRecord[],now:number){
 if(!/^(cmn|zh)(-|$)/.test(pack.targetLanguage))return;
 const by=new Map(pack.exercises.map(e=>[e.id,e])),seen=new Set<string>(),targets=new Set<string>();
 const normalize=(s:string)=>s.normalize('NFKC').replace(/[\p{P}\s]/gu,'');
 for(const v of session){if(seen.has(v.id)||!validateEvidence(v,pack,by))continue;seen.add(v.id);const e=by.get(v.exerciseId)!;if(!v.correct||v.hintsUsed||(v.confidence??1)<.7||e.partition==='assessment'||e.guidedStage||e.probeFor?.length||e.choices||!['hanzi','pinyin','unknown'].includes(observedForm(pack,e,v)))continue;
  for(const a of e.answers.filter(a=>/\p{Script=Han}/u.test(a)))targets.add(normalize(a));
 }
 if(seen.size<4||!targets.size)return;
 const known=familiarUnits(pack,state),recent=applicationCooldown(pack,history,now);
 const hidden=new Set(pack.exercises.filter(e=>e.partition==='assessment').flatMap(e=>e.answers.map(normalize)));
 const candidates:{passage:ReadingPassage;score:number}[]=[],completed=new Set(readPracticeRecords(pack,history,now).filter(r=>r.kind==='story'&&r.at<=now&&practiceResult(pack,r)?.achieved).map(r=>r.contentId));
 for(const p of allReading(pack)){if(p.story.id.startsWith('composed-v2-')&&!completed.has(p.story.id.replace('composed-v2-','composed-v1-')))continue;if(recent.has('story|'+p.story.id)||p.story.lines.length>4||!p.questions.length||p.questions.length>2||p.story.lines.some(l=>hidden.has(normalize(l.text))))continue;
  const tokens=p.story.lines.flatMap(l=>tokenize(l.text,pack)).filter(t=>t.lexical);if(tokens.length>48||tokens.length<4)continue;
  const coverage=tokens.filter(t=>t.units.some(u=>known.has(u.id))).length/tokens.length;
  if(coverage<.78)continue;
  const targetWords=new Set(tokens.filter(t=>Array.from(t.text).length>=2&&targets.has(normalize(t.text))).map(t=>t.text));
  const exact=p.story.lines.some(l=>targets.has(normalize(l.text))&&Array.from(normalize(l.text)).length>=4);
  if(!exact&&!targetWords.size)continue;
  candidates.push({passage:p,score:coverage+.12*targetWords.size+(exact?.25:0)-.004*tokens.length});
 }
 return candidates.sort((a,b)=>b.score-a.score||a.passage.story.id.localeCompare(b.passage.story.id))[0]?.passage;
}
export function sessionApplication(pack:Pack,state:LearnerState,session:readonly Evidence[],history:readonly PracticeRecord[],goal:string,now:number):SessionApplication|undefined{
 const story=()=>sessionStory(pack,state,session,history,now);
 if(goal==='reading'){const passage=story();if(passage)return {kind:'story',passage}}
 const offer=sessionMission(pack,state,session,history,goal,now);if(offer)return {kind:'conversation',offer};
 const passage=story();return passage?{kind:'story',passage}:undefined;
}

