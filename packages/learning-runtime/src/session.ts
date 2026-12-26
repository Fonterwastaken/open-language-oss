import type {Exercise,Pack} from '../../language-ir/src/index.js';
import {validateEvidence,invalidatedEvidence,type Evidence} from './index.js';
export type SessionItem={seen:string[];current:Exercise;started:number;hints:number;hintShown?:boolean;tileOrder?:number[];lessonId?:string;answer:string;feedback:boolean;correct:boolean;discovery?:boolean;pending?:Evidence;mode:'practice'|'assessment'};
export type SessionDraft={schema:1;packId:string;packVersion:string;exerciseId:string;item:Omit<SessionItem,'current'>;count:number};
export function snapshot(pack:Pack,s:SessionItem,count:number):SessionDraft{const {current,...item}=s;return {schema:1,packId:pack.id,packVersion:pack.version,exerciseId:current.id,item,count}}
export function validSequence(ids:string[]){const last=new Map<string,number>(),count=new Map<string,number>();return ids.every((id,i)=>{const prev=last.get(id),n=(count.get(id)??0)+1;last.set(id,i);count.set(id,n);return n<=2&&(prev===undefined||i-prev>=4)})}
export function restore(pack:Pack,raw:unknown,events:readonly Evidence[]):{session:SessionItem;count:number}|null{
 if(!raw||typeof raw!=='object')return null;const d=raw as SessionDraft;
 if(d.schema!==1||d.packId!==pack.id||!(d.packVersion===pack.version||(pack.compatibleVersions??[]).includes(d.packVersion))||!Number.isInteger(d.count)||d.count<0||d.count>60)return null;
 const current=pack.exercises.find(e=>e.id===d.exerciseId),i=d.item;
 if(!current||invalidatedEvidence(pack,d.packVersion,d.exerciseId)||!i||!Array.isArray(i.seen)||i.seen.length>59||!validSequence([...i.seen,current.id])||i.seen.some(id=>typeof id!=='string'||invalidatedEvidence(pack,d.packVersion,id)||!pack.exercises.some(e=>e.id===id))||typeof i.answer!=='string'||i.answer.length>10000||!Number.isSafeInteger(i.started)||i.started<0||!Number.isInteger(i.hints)||i.hints<0||i.hints>1||(i.hintShown!==undefined&&typeof i.hintShown!=='boolean')||typeof i.feedback!=='boolean'||typeof i.correct!=='boolean'||i.mode!==(current.partition==='assessment'?'assessment':'practice'))return null;
 if(i.lessonId!==undefined&&typeof i.lessonId!=='string')return null; // obsolete lesson IDs are harmless; the current course supplies a fallback
 if(i.tileOrder!==undefined&&(!current.tiles||!Array.isArray(i.tileOrder)||new Set(i.tileOrder).size!==i.tileOrder.length||i.tileOrder.some(n=>!Number.isInteger(n)||n<0||n>=current.tiles!.length)||(!i.feedback&&i.tileOrder.map(n=>current.tiles![n]).join('')!==i.answer)))return null;
 if(i.pending&&(!validateEvidence(i.pending,pack)||i.pending.exerciseId!==current.id))return null;
 const committed=i.pending?events.find(e=>e.id===i.pending!.id):undefined;
 if(i.feedback&&!committed)return null;
 if(committed&&i.pending&&['packId','packVersion','exerciseId','at','correct','hintsUsed','durationMs','policyVersion','confidence','observedModality','errorIds','responseForm'].some(k=>JSON.stringify(committed[k as keyof Evidence])!==JSON.stringify(i.pending![k as keyof Evidence])))return null;
 return {session:{...i,current,feedback:!!committed,correct:committed?.correct??false},count:d.count+(committed&&!i.feedback?1:0)};
}

