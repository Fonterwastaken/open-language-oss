import type {Pack} from '../../language-ir/src/index.js';
import {dialogues,type Dialogue,type DialogueRun} from './dialogue.js';
import {missionFor,nextMission,type Mission} from './missions.js';
import {type ReadingRun,type ReadingPassage} from './reading-practice.js';
import {allReading} from './personal-reading.js';
import {tokenize} from './environment.js';
import {familiarUnits,productiveUnits} from './immersion.js';
import type {LearnerState} from '../../learning-runtime/src/index.js';
export type PracticeRecord={id:string;packVersion:string;at:number}&({kind:'conversation';contentId:string;mode:'guided'|'written'|'listen-first'|'adaptive';missionId?:string;turns:{turnId:string;replyId:string;assisted:boolean}[]}|{kind:'story';contentId:string;mode:'reading'|'listening';heardLines?:number[];choices:{choice:number;assisted:boolean}[]});
const passageCache=new WeakMap<Pack,Map<string,ReadingPassage>>();
function passageMap(pack:Pack){let m=passageCache.get(pack);if(!m){m=new Map(allReading(pack).map(p=>[p.story.id,p]));passageCache.set(pack,m)}return m}
const dialogueMap=new Map(dialogues.map(d=>[d.id,d]));
function findMission(d:Dialogue,id:string|undefined){if(!id)return undefined;for(let i=0;i<8;i++){const m=missionFor(d,i);if(m?.id===id)return m}return undefined}
export function practiceResult(pack:Pack,r:PracticeRecord){
 if(r.kind==='story'){const p=passageMap(pack).get(r.contentId);if(!p||r.choices.length!==p.questions.length)return null;return {title:p.story.translation,independent:r.choices.filter((c,i)=>!c.assisted&&c.choice===p.questions[i].answer).length,total:p.questions.length,achieved:r.choices.every((c,i)=>c.choice===p.questions[i].answer)}}
 const d=dialogueMap.get(r.contentId);if(!d)return null;const m=findMission(d,r.missionId);if(r.missionId&&!m)return null;
 let turn:string|null=d.start;for(const e of r.turns){const t=d.turns.find(t=>t.id===turn);if(!t||t.id!==e.turnId)return null;const reply=t.replies.find(x=>x.id===e.replyId);if(!reply)return null;turn=reply.next}
 if(turn!==null||!r.turns.length)return null;
 const achieved=m?Object.entries(m.expected).every(([t,v])=>r.turns.some(e=>e.turnId===t&&e.replyId===v)):true;
 return {title:d.title,independent:r.turns.filter(t=>!t.assisted).length,total:r.turns.length,achieved};
}
export const MAX_PRACTICE_RECORDS=100000;
export function readPracticeRecords(pack:Pack,raw:unknown,now=Date.now()):PracticeRecord[]{
 if(!Array.isArray(raw)||raw.length>MAX_PRACTICE_RECORDS)return [];
 const seen=new Set<string>(),out:PracticeRecord[]=[];
 for(const r of raw){
  if(!r||typeof r!=='object'||typeof r.id!=='string'||!r.id||r.id.length>128||seen.has(r.id)||typeof r.contentId!=='string'||!Number.isSafeInteger(r.at)||r.at<0||r.at>now+86400000||![pack.version,...(pack.compatibleVersions??[])].includes(r.packVersion))continue;
  if(r.kind==='story'){
   const p=passageMap(pack).get(r.contentId);if(!p||!['reading','listening'].includes(r.mode)||!Array.isArray(r.choices)||r.choices.length!==p.questions.length||r.choices.some((c:{choice:number;assisted:boolean},i:number)=>!c||typeof c.assisted!=='boolean'||!Number.isInteger(c.choice)||c.choice<0||c.choice>=p.questions[i].choices.length))continue;
   if(r.heardLines!==undefined&&(!Array.isArray(r.heardLines)||r.heardLines.length>p.story.lines.length||new Set(r.heardLines).size!==r.heardLines.length||r.heardLines.some((i:number)=>!Number.isInteger(i)||i<0||i>=p.story.lines.length)))continue;
   if(r.mode==='listening'&&r.choices.some((c:{assisted:boolean})=>!c.assisted)&&r.heardLines?.length!==p.story.lines.length)continue;
  }else if(r.kind==='conversation'){
   if(!['guided','written','listen-first','adaptive'].includes(r.mode)||!Array.isArray(r.turns)||!r.turns.length||r.turns.length>20||r.turns.some((t:{turnId:string;replyId:string;assisted:boolean})=>!t||typeof t.turnId!=='string'||typeof t.replyId!=='string'||typeof t.assisted!=='boolean')||r.mode==='guided'&&r.turns.some((t:{assisted:boolean})=>!t.assisted))continue;
  }else continue;
  if(!practiceResult(pack,r))continue;seen.add(r.id);
  const base={id:r.id,packVersion:r.packVersion,at:r.at,contentId:r.contentId};
  if(r.kind==='story')out.push({...base,kind:'story',mode:r.mode,...(r.heardLines?{heardLines:[...r.heardLines].sort((a:number,b:number)=>a-b)}:{}),choices:r.choices.map((c:{choice:number;assisted:boolean})=>({choice:c.choice,assisted:c.assisted}))});
  else out.push({...base,kind:'conversation',mode:r.mode,...(typeof r.missionId==='string'?{missionId:r.missionId}:{}),turns:r.turns.map((t:{turnId:string;replyId:string;assisted:boolean})=>({turnId:t.turnId,replyId:t.replyId,assisted:t.assisted}))});
 }
 return out;
}
export function recordReading(pack:Pack,run:ReadingRun,id:string,at:number,mode:'reading'|'listening'):PracticeRecord|null{
 if(!run.complete)return null;return {id,packVersion:pack.version,at,kind:'story',contentId:run.passage.story.id,mode,...(mode==='listening'?{heardLines:[...run.heardLines].sort((a,b)=>a-b)}:{}),choices:run.selections.map((choice,i)=>({choice,assisted:run.answers[i].assisted||mode==='listening'&&run.heardLines.size!==run.passage.story.lines.length}))};
}
export function recordConversation(pack:Pack,run:DialogueRun,mission:Mission|undefined,id:string,at:number,mode:'guided'|'written'|'listen-first'|'adaptive'):PracticeRecord|null{
 if(run.current)return null;return {id,packVersion:pack.version,at,kind:'conversation',contentId:run.dialogue.id,mode,missionId:mission?.id,turns:run.history.map(t=>({turnId:t.turnId,replyId:t.replyId,assisted:mode==='guided'||t.assisted}))};
}
/** A familiarity prior for recommending an activity, not a comprehension score.
 * Use the mission's path when available; never grade by token coverage. */
export function rankConversations(pack:Pack,state:LearnerState,records:PracticeRecord[],goal:string,now=Date.now()){
 const transfer=conversationTransferCandidates(pack,records,now);
 const known=familiarUnits(pack,state),productive=productiveUnits(pack,state);
 const completed=new Map<string,number>();for(const r of records){if(r.kind==='conversation'){const result=practiceResult(pack,r);if(result?.achieved&&result.independent===result.total)completed.set(r.contentId,(completed.get(r.contentId)??0)+1)}}
 const travel=/travel|hotel|station|airport|train|ticket|directions|transport|flight|bus/i;
 return dialogues.map(d=>{
  const mission=nextMission(d,records.filter((r):r is Extract<PracticeRecord,{kind:'conversation'}>=>r.kind==='conversation')),turns=mission?d.turns.filter(t=>mission.expected[t.id]):d.turns;
  const tokens=turns.flatMap(t=>tokenize(t.partner,pack).filter(x=>/\p{Script=Han}/u.test(x.text)));
  const familiarity=tokens.length?tokens.filter(t=>t.units.some(u=>known.has(u.id))).length/tokens.length:0;
  const replies=turns.flatMap(t=>t.replies.filter(r=>!mission||r.id===mission.expected[t.id]).flatMap(r=>tokenize(r.forms[0]??'',pack).filter(x=>x.lexical)));const responseFamiliarity=replies.length?replies.filter(t=>t.units.some(u=>productive.has(u.id))).length/replies.length:0;const done=completed.get(d.id)??0;const next=transfer.get(d.id);const transferReady=next&&familiarity>=.85&&responseFamiliarity>=.75?next:undefined;return {dialogue:d,familiarity,responseFamiliarity,transfer:transferReady,mode:familiarity>=.85&&responseFamiliarity>=.75?'written' as const:'guided' as const,score:.6*familiarity+.4*responseFamiliarity+(transferReady?(transferReady.afterMs>=DAY?.6:.35):0)+(done?-Math.min(.25,done*.10):.1)+(goal==='travel'&&travel.test(d.title+' '+d.description)?.15:0)};
 }).sort((a,b)=>b.score-a.score||a.dialogue.id.localeCompare(b.dialogue.id));
}

/** Related situations share a communicative task, not a purported equivalent
 * proficiency level. Report first RECORDED completions, not first exposures
 * (abandoned runs are not stored). No independent assessment or oral grade. */
export const conversationFamilies:Readonly<Record<string,readonly string[]>>={
 drinks:['cafe','r47-drink-request','r47-cafe-sold-out'],
 meals:['xiaoming-meal','r47-menu-needs'],
 introductions:['greetings','meet'],
 scheduling:['plans','xiaoming-weekend','r47-plan-conflict'],
 directions:['xiaoyu-station','r47-directions-detour'],
 location:['school','r47-current-location']
};
const familyByDialogue=new Map(Object.entries(conversationFamilies).flatMap(([family,ids])=>ids.map(id=>[id,family] as const)));
const DAY=86400000;
type ConversationRecord=Extract<PracticeRecord,{kind:'conversation'}>;
type CompletedConversation={record:ConversationRecord;independent:boolean};
function completedConversations(pack:Pack,history:readonly PracticeRecord[],now:number):CompletedConversation[]{
 return readPracticeRecords(pack,history,now).filter((r):r is ConversationRecord=>r.kind==='conversation'&&r.at<=now).sort((a,b)=>a.at-b.at||a.id.localeCompare(b.id)).map(record=>{const result=practiceResult(pack,record);return {record,independent:!!record.missionId&&!!result?.achieved&&result.total>=2&&result.independent===result.total&&record.mode!=='guided'}})
}
export type ConversationTransfer={family:string;from:string;to:string;afterMs:number;independent:boolean};
export function conversationTransferEvidence(pack:Pack,history:readonly PracticeRecord[],now:number){
 const rows=completedConversations(pack,history,now),seen=new Set<string>(),sources=new Map<string,CompletedConversation>(),results:ConversationTransfer[]=[];
 for(const row of rows){const r=row.record,family=familyByDialogue.get(r.contentId),source=family?sources.get(family):undefined;
  if(family&&source&&source.record.at<r.at&&!seen.has(r.contentId)&&source.record.contentId!==r.contentId){
   results.push({family,from:source.record.contentId,to:r.contentId,afterMs:r.at-source.record.at,independent:row.independent});
  }
  seen.add(r.contentId);
  if(family&&row.independent)sources.set(family,row);
 }
 return {results,attempted:results.length,independent:results.filter(r=>r.independent).length,delayed:results.filter(r=>r.afterMs>=DAY).length,delayedIndependent:results.filter(r=>r.afterMs>=DAY&&r.independent).length};
}
export function conversationTransferCandidates(pack:Pack,history:readonly PracticeRecord[],now:number){
 const rows=completedConversations(pack,history,now),seen=new Set(rows.map(r=>r.record.contentId)),sources=new Map<string,ConversationRecord>();
 for(const row of rows){const family=familyByDialogue.get(row.record.contentId);if(family&&row.independent)sources.set(family,row.record)}
 const candidates=new Map<string,{family:string;from:string;afterMs:number}>();
 for(const [family,source] of sources){if(source.at>=now)continue;for(const to of conversationFamilies[family])if(!seen.has(to))candidates.set(to,{family,from:source.contentId,afterMs:now-source.at})}
 return candidates;
}

