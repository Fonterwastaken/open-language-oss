// Local foreground estimate, not the supervised study's attention measure.
export type StudyMode='written'|'reading'|'conversation'|'audio'|'review'|'speaking';
export type StudyInterval={id:string;start:number;end:number;mode:StudyMode};
const modes=['written','reading','conversation','audio','review','speaking'];
export function validateStudyIntervals(raw:unknown):StudyInterval[]{
 if(!Array.isArray(raw)||raw.length>100000)throw Error('Invalid study time history');
 const map=new Map<string,StudyInterval>();
 for(const r of raw){if(!r||typeof r.id!=='string'||!r.id||r.id.length>128||!Number.isSafeInteger(r.start)||!Number.isSafeInteger(r.end)||r.start<0||r.end<=r.start||r.end-r.start>60000||!modes.includes(r.mode)||Object.keys(r).some(k=>!['id','start','end','mode'].includes(k)))throw Error('Invalid study time interval');const old=map.get(r.id);if(old&&(old.start!==r.start||old.end!==r.end||old.mode!==r.mode))throw Error('Conflicting study time interval');map.set(r.id,r)}
 return [...map.values()].sort((a,b)=>a.start-b.start||a.end-b.end||a.id.localeCompare(b.id));
}
/** Union overlapping spans; report ambiguous simultaneous modes separately.
 * Avoid adding answer durations or session totals to these observations. */
export function studyTimeTotals(raw:unknown){
 const rows=validateStudyIntervals(raw),edges=rows.flatMap(r=>[{at:r.start,mode:r.mode,delta:1},{at:r.end,mode:r.mode,delta:-1}]).sort((a,b)=>a.at-b.at),active=new Map<string,number>(),byMode:Record<string,number>={};let totalMs=0,ambiguousMs=0,prior=edges[0]?.at??0;
 for(const e of edges){const dt=e.at-prior,keys=[...active].filter(([,n])=>n>0).map(([m])=>m);if(keys.length){totalMs+=dt;if(keys.length===1)byMode[keys[0]]=(byMode[keys[0]]??0)+dt;else ambiguousMs+=dt}active.set(e.mode,(active.get(e.mode)??0)+e.delta);prior=e.at}
 return {totalMs,byMode,ambiguousMs,intervals:rows.length};
}
export class ForegroundStudyClock{
 private last?:number;private lastInput=-Infinity;private current?:StudyMode;private span?:{start:number;end:number;mode:StudyMode};
 constructor(private save:(r:StudyInterval)=>void,private uuid:()=>string=()=>globalThis.crypto.randomUUID()){}
 /** tick at 5s or on state change. Gaps over 15s are not imputed. */
 tick(now:number,mode:StudyMode|undefined,visible:boolean,interaction=false){
  if(!Number.isSafeInteger(now)||now<0)return;
  const previous=this.last;this.last=now;
  const end=Math.min(now,this.lastInput+60000),start=previous??now;
  if(visible&&this.current&&previous!==undefined&&now>=previous&&now-previous<=15000&&end>start){
   if(this.span&&(this.span.mode!==this.current||this.span.end!==start||end-this.span.start>60000))this.flush();
   if(!this.span)this.span={start,end,mode:this.current};else this.span.end=end;
  }else if(this.span)this.flush();
  if(interaction)this.lastInput=now;
  if(mode!==this.current||!visible||this.span&&this.span.end-this.span.start>=55000)this.flush();
  this.current=visible?mode:undefined;
 }
 flush(){if(!this.span)return;const s=this.span;this.save({id:this.uuid(),...s});this.span=undefined}
 reset(){this.last=undefined;this.lastInput=-Infinity;this.current=undefined;this.span=undefined}
}

