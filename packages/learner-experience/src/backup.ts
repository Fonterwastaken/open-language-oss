import type {Pack} from '../../language-ir/src/index.js';
import {validateEvidence,invalidatedEvidence,packEvidenceIndex,type Evidence} from '../../learning-runtime/src/index.js';
import {mergeJournal} from '../../storage/src/index.js';
import {readCaptures,type Capture} from './environment.js';
import {readEvents,type LabPack,type LabEvent} from '../../speech-core/src/lab.js';
export type ProgressBackup={schemaVersion:2;packId:string;events:Evidence[];captures:Capture[];labEvents:LabEvent[];labExposures:string[];assessmentExposures:string[]};
const fields=new Set(['id','packId','packVersion','exerciseId','at','correct','hintsUsed','durationMs','policyVersion','confidence','errorIds','observedModality','responseForm','humanReview']);
export function readBackup(raw:unknown,pack:Pack,lab?:LabPack,now=Date.now()):ProgressBackup{
 if(!raw||typeof raw!=='object')throw Error('Invalid progress file');const b=raw as Record<string,unknown>;
 if(![1,2].includes(b.schemaVersion as number)||(b.schemaVersion===2&&b.packId!==pack.id))throw Error('This backup belongs to a different language or format.');
 const archivedPack={...pack,evidenceInvalidations:undefined};const index=packEvidenceIndex(pack).byId;
 if(!Array.isArray(b.events)||b.events.length>100000||b.events.some(e=>!e||typeof e!=='object'||Object.keys(e).some(k=>!fields.has(k))||!(validateEvidence(e,pack,index)||(invalidatedEvidence(pack,e.packVersion,e.exerciseId)&&validateEvidence(e,archivedPack,index)))||e.at>now+86400000||e.id.length>128))throw Error('Backup contains incompatible or invalid written events. Nothing was imported.');
 const events=mergeJournal([],b.events);const cap=b.captures??[];const captures=readCaptures(cap,pack);if(!Array.isArray(cap)||captures.length!==cap.length||captures.some(c=>c.at>now+86400000))throw Error('Invalid saved vocabulary.');
 const le=b.labEvents??[];const lx=b.labExposures??[];if(!Array.isArray(le)||!Array.isArray(lx)||le.length>100000||lx.length>100000)throw Error('Invalid lab history.');const labEvents=lab?readEvents(lab,le):[];const allowed=new Set(lab?.items.filter(i=>i.partition==='assessment').map(i=>i.id)??[]);if(labEvents.length!==le.length||labEvents.some(e=>e.at>now+86400000)||lx.some(x=>typeof x!=='string'||!allowed.has(x)))throw Error('Incompatible lab history.');
 const ax=b.assessmentExposures??[];const assessments=new Set(pack.exercises.filter(e=>e.partition==='assessment').map(e=>e.id));if(!Array.isArray(ax)||ax.length>pack.exercises.length||ax.some(x=>typeof x!=='string'||!assessments.has(x)))throw Error('Invalid written check exposure history.');
 return {schemaVersion:2,packId:pack.id,events,captures,labEvents,assessmentExposures:[...new Set(ax as string[])],labExposures:[...new Set(lx as string[])]};
}

