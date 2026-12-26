// Device-local, descriptive pilot measurements. No network, identifiers or raw answers.
export type ActivityEvent={at:number;correct:boolean;hintsUsed:number};
export type EndedSession={endedAt:number;activeMs:number;attempts:number;mode:string;endReason?:'planned'|'exhausted'|'manual'};
const DAY=86400000;
export function localDay(at:number){const d=new Date(at);return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/DAY}
const validTime=(t:number,now:number)=>Number.isSafeInteger(t)&&t>=0&&t<=now;
export function activity(events:readonly ActivityEvent[],sessions:readonly EndedSession[],now:number,goalMinutes:number){
 const today=localDay(now),clean=events.filter(e=>validTime(e.at,now)),days=new Set(clean.map(e=>localDay(e.at))),first=clean.length?clean.reduce((min,e)=>Math.min(min,e.at),Infinity):null;
 const ended=sessions.filter(s=>validTime(s.endedAt,now)&&Number.isFinite(s.activeMs)&&s.activeMs>=0&&s.attempts>0&&s.mode==='practice');
 const minutes=ended.filter(s=>localDay(s.endedAt)===today).reduce((n,s)=>n+s.activeMs,0)/60000;
 const age=first===null?null:today-localDay(first);
 const retained=(offset:number)=>age===null||age<offset?null:days.has(localDay(first!)+offset);
 return {answers:clean.length,independentMatches:clean.filter(e=>e.correct&&!e.hintsUsed).length,activeDays:days.size,answersToday:clean.filter(e=>localDay(e.at)===today).length,practiceSessionsEnded:ended.length,plannedSessionsCompleted:ended.filter(s=>s.endReason==='planned').length,legacySessions:ended.filter(s=>s.endReason===undefined).length,estimatedPracticeMinutes:Math.round(ended.reduce((n,s)=>n+s.activeMs,0)/6000)/10,todayMinutes:Math.floor(minutes*10)/10,goalMinutes,goalReached:minutes>=goalMinutes,week:Array.from({length:7},(_,i)=>days.has(today-6+i)),day1:retained(1),day7:retained(7),day30:retained(30),firstPracticeSessionCompleted:ended.length?ended.slice().sort((a,b)=>a.endedAt-b.endedAt)[0].endReason==='planned':null,daysSinceFirstAnswer:age,firstAnswerAt:first};
}
export const ISSUE_KINDS=['translation','answer','audio','layout','storage','other'] as const;
export type IssueKind=typeof ISSUE_KINDS[number];
export const DIAGNOSTIC_KINDS=['startup','script','promise','save','audio','offline','update'] as const;
export type DiagnosticKind=typeof DIAGNOSTIC_KINDS[number];
export function diagnostics(raw:unknown):Partial<Record<DiagnosticKind,number>>{const out:Partial<Record<DiagnosticKind,number>>={};if(raw&&typeof raw==='object')for(const k of DIAGNOSTIC_KINDS){const v=(raw as Record<string,unknown>)[k];if(typeof v==='number'&&Number.isSafeInteger(v)&&v>0)out[k]=Math.min(v,9999)}return out}
export function issueReport(version:string,packId:string,kind:unknown,note:unknown,exerciseId?:string){if(!ISSUE_KINDS.includes(kind as IssueKind))throw Error('Choose a report category.');const text=typeof note==='string'?note.trim().slice(0,1000):'';return {schemaVersion:1,version,packId,kind:kind as IssueKind,exerciseId:exerciseId??null,note:text};}
export function pilotReport(version:string,packId:string,a:ReturnType<typeof activity>,firstOpen:number|null,diag:unknown){const {firstAnswerAt,...summary}=a;return {schemaVersion:1,version,packId,measure:'device-local descriptive activity, not efficacy or unique users',...summary,secondsToFirstAnswer:firstOpen!==null&&firstAnswerAt!==null&&validTime(firstOpen,firstAnswerAt)?Math.round((firstAnswerAt-firstOpen)/1000):null,diagnostics:diagnostics(diag)}}

