// Transparent half-life baseline, not FSRS. All time inputs are explicit.
export const DAY=86_400_000;
export type Memory={halfLifeDays:number;lastReviewAt:number|null;reviews:number;recallAfterReview:number};
export const emptyMemory=():Memory=>({halfLifeDays:.25,lastReviewAt:null,reviews:0,recallAfterReview:0});
export const clamp=(n:number,lo:number,hi:number)=>Math.max(lo,Math.min(hi,n));
export function retrievability(m:Memory,now:number){return m.lastReviewAt===null?0:m.recallAfterReview*Math.pow(2,-Math.max(0,now-m.lastReviewAt)/DAY/m.halfLifeDays)}
export function dueAt(m:Memory,target=.85){return m.lastReviewAt===null?0:m.lastReviewAt+DAY*m.halfLifeDays*Math.max(0,Math.log2(Math.max(.01,m.recallAfterReview)/clamp(target,.01,.99)))}
export function review(m:Memory,at:number,correct:boolean,assisted:boolean):Memory{
 if(assisted)return m; // guided exposure is not a successful retrieval
 const r=retrievability(m,at);const spacing=m.lastReviewAt===null?0:Math.min(1,Math.max(0,at-m.lastReviewAt)/DAY/m.halfLifeDays);
 const factor=correct?(m.reviews===0?1.4:1+spacing*(.55+.7*(1-r))):.55;
 return {halfLifeDays:clamp(m.halfLifeDays*factor,.04,3650),lastReviewAt:at,reviews:m.reviews+1,recallAfterReview:correct?1:.4};
}

