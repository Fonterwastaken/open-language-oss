// Offline, speaker-disjoint validation of any isolated-tone coaching classifier.
// Input must be a licensed, independently annotated corpus with frozen splits.
// No audio or user identifiers are uploaded. Never convert shape alone to a
// claim of pronunciation correctness.
export function evaluateTonePredictions(rows){
 if(!Array.isArray(rows)||!rows.length)throw Error('Missing evaluation rows');
 const ids=new Set(),speakers=new Map();
 for(const r of rows){
  if(!r||typeof r.id!=='string'||!r.id||ids.has(r.id)||typeof r.speaker!=='string'||!r.speaker||!['development','test'].includes(r.split)||![1,2,3,4].includes(r.target)||typeof r.expertCorrect!=='boolean'||!['match','mismatch','abstain'].includes(r.prediction))throw Error('Invalid labelled prediction');
  ids.add(r.id);if(speakers.has(r.speaker)&&speakers.get(r.speaker)!==r.split)throw Error('Speaker leakage');speakers.set(r.speaker,r.split);
 }
 const test=rows.filter(r=>r.split==='test');
 if(!test.length)throw Error('No held-out speakers');
 const counts=(a)=>{
  const tp=a.filter(r=>r.expertCorrect&&r.prediction==='match').length,tn=a.filter(r=>!r.expertCorrect&&r.prediction==='mismatch').length,fp=a.filter(r=>!r.expertCorrect&&r.prediction==='match').length,fn=a.filter(r=>r.expertCorrect&&r.prediction==='mismatch').length,abstain=a.filter(r=>r.prediction==='abstain').length;
  const graded=tp+tn+fp+fn,incorrect=a.filter(r=>!r.expertCorrect).length,correct=a.filter(r=>r.expertCorrect).length;
  return {n:a.length,speakers:new Set(a.map(r=>r.speaker)).size,tp,tn,fp,fn,abstain,coverage:a.length?graded/a.length:null,falseAcceptance:incorrect?fp/incorrect:null,falseRejection:correct?fn/correct:null,gradedAccuracy:graded?(tp+tn)/graded:null};
 };
 const overall=counts(test),tones=[1,2,3,4].map(t=>({target:t,...counts(test.filter(r=>r.target===t))}));
 return {overall,tones,readiness:'requires independent review; no automatic release',warning:'Descriptive held-out performance only. Confidence intervals must account for repeated utterances by speaker, and expert annotation agreement and microphone/learner-language shift must be evaluated before product scoring.'};
}
/** Freeze a chronological evaluation boundary before comparing memory
 * forecasts. Predictions must be recorded before the corresponding answer. */
export function evaluateRecallForecasts(rows,cutoff){
 if(!Array.isArray(rows)||!Number.isSafeInteger(cutoff)||cutoff<0)throw Error('Invalid cutoff');
 const ids=new Set();for(const r of rows){if(!r||typeof r.id!=='string'||!r.id||ids.has(r.id)||!Number.isSafeInteger(r.at)||!Number.isSafeInteger(r.predictedAt)||r.predictedAt>=r.at||typeof r.correct!=='boolean'||![r.baseline,r.candidate].every(p=>Number.isFinite(p)&&p>=0&&p<=1))throw Error('Invalid or post-answer forecast');ids.add(r.id)}
 const heldout=rows.filter(r=>r.at>=cutoff);
 if(!heldout.length)return {n:0,baselineBrier:null,candidateBrier:null,delta:null,readiness:'no held-out evidence'};
 const brier=k=>heldout.reduce((s,r)=>s+(r[k]-Number(r.correct))**2,0)/heldout.length;
 return {n:heldout.length,baselineBrier:brier('baseline'),candidateBrier:brier('candidate'),delta:brier('baseline')-brier('candidate'),readiness:'requires prospective evaluation; no automatic parameter changes'};
}
