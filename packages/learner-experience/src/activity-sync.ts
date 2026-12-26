// Optional cross-device results, never raw learner answers or microphone data.
import type {Pack} from '../../language-ir/src/index.js';
import {validLabEvent,type LabPack,type LabEvent} from '../../speech-core/src/lab.js';
import {readPracticeRecords,type PracticeRecord} from './practice-records.js';
import {canonicalEvent} from '../../storage/src/index.js';
// A new server generation invalidates every prior device grant, including legacy account-only flags.
export function activityConsentToken(accountId:string,generation:string):string{return JSON.stringify([accountId,generation])}
export function hasActivityConsent(stored:string|null,accountId:string|null,generation:string|null):boolean{return !!accountId&&!!generation&&stored===activityConsentToken(accountId,generation)}
export type LabOutcome=Omit<LabEvent,'answer'|'redacted'>;
export type ActivityRecord={kind:'lab-outcome';key:string;value:LabOutcome}|{kind:'practice';key:string;value:PracticeRecord};
const outcomeFields=new Set(['id','packId','packVersion','itemId','assetId','speaker','at','correct','mode','partition','replays','rate','sourceId']);
export function labOutcome(e:LabEvent):LabOutcome{
 const {id,packId,packVersion,itemId,at,correct,mode,partition,replays,rate,assetId,speaker,sourceId}=e;
 return {id,packId,packVersion,itemId,at,correct,mode,partition,replays,...(rate!==undefined?{rate}:{}),...(assetId!==undefined?{assetId}:{}),...(speaker!==undefined?{speaker}:{}),...(sourceId!==undefined?{sourceId}:{})};
}
export function localOutcome(e:LabOutcome):LabEvent{return {...e,answer:'',redacted:true}}
export function validateActivityRecord(pack:Pack,lab:LabPack,r:unknown,now=Date.now()):ActivityRecord{
 const a=r as ActivityRecord;
 if(!a||typeof a!=='object'||Object.keys(a).some(k=>!['kind','key','value'].includes(k))||typeof a.key!=='string'||!a.key||a.key.length>128||!a.value||typeof a.value!=='object'||a.value.id!==a.key||!Number.isSafeInteger(a.value.at)||a.value.at<0||a.value.at>now+86400000)throw Error('Invalid activity record');
 if(a.kind==='lab-outcome'){
  const v=a.value;if(Object.keys(v).some(k=>!outcomeFields.has(k))||v.partition!=='practice'||v.replays>1000||!validLabEvent(lab,localOutcome(v)))throw Error('Invalid or private audio outcome');
  return {kind:a.kind,key:a.key,value:labOutcome(localOutcome(v))};
 }
 if(a.kind==='practice'){
  const [clean]=readPracticeRecords(pack,[a.value],now);
  if(!clean||canonicalEvent(clean)!==canonicalEvent(a.value))throw Error('Invalid or private practice record');
  return {kind:a.kind,key:a.key,value:clean};
 }
 throw Error('Unknown activity record');
}
export function mergeLabResults(raw:readonly LabEvent[],other:readonly LabEvent[]){
 const out=new Map<string,LabEvent>();for(const e of [...raw,...other]){const old=out.get(e.id);if(old&&canonicalEvent(labOutcome(old))!==canonicalEvent(labOutcome(e)))throw Error('Conflicting audio outcome');if(old&&!old.redacted&&!e.redacted&&canonicalEvent(old)!==canonicalEvent(e))throw Error('Conflicting audio answers');if(!old||old.redacted&&!e.redacted)out.set(e.id,e)}
 return [...out.values()];
}
export function activityRecords(pack:Pack,lab:LabPack,events:readonly LabEvent[],records:readonly PracticeRecord[],now=Date.now()){
 return [...events.filter(e=>e.partition==='practice').map(e=>validateActivityRecord(pack,lab,{kind:'lab-outcome',key:e.id,value:labOutcome(e)},now)),...records.map(value=>validateActivityRecord(pack,lab,{kind:'practice',key:value.id,value},now))];
}

