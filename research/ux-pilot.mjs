// Coordinator-scored usability feasibility, separate from efficacy and voluntary device reports.
const mean=a=>a.reduce((s,x)=>s+x,0)/a.length;
const wilson=(success,n)=>{if(!n)return null;const p=success/n,z=1.96,d=1+z*z/n,m=(p+z*z/(2*n))/d,h=z*Math.sqrt(p*(1-p)/n+z*z/(4*n*n))/d;return [Math.max(0,m-h),Math.min(1,m+h)]};
export function summarizeUsability(rows){
 if(!Array.isArray(rows)||new Set(rows.map(r=>r?.id)).size!==rows.length)throw Error('Duplicate tester');
 for(const r of rows){if(!r||typeof r.id!=='string'||!r.id||!['ios-safari','android-chrome','desktop-chrome','desktop-safari','desktop-firefox','other'].includes(r.device)||typeof r.revision!=='string'||!r.revision||r.firstTaskMs!==null&&(!Number.isSafeInteger(r.firstTaskMs)||r.firstTaskMs<0)||![true,false,null].includes(r.firstSessionCompleted)||!Array.isArray(r.feedbackMs)||r.feedbackMs.some(v=>!Number.isFinite(v)||v<0)||!Number.isSafeInteger(r.audioAttempts)||r.audioAttempts<0||!Number.isSafeInteger(r.audioStarted)||r.audioStarted<0||r.audioStarted>r.audioAttempts||typeof r.horizontalOverflow!=='boolean'||Object.keys(r).some(k=>!['id','device','revision','firstTaskMs','firstSessionCompleted','feedbackMs','audioAttempts','audioStarted','horizontalOverflow'].includes(k)))throw Error('Invalid usability row')}
 if(new Set(rows.map(r=>r.revision)).size>1)throw Error('Do not pool different release revisions');
 const rate=(success,n)=>({success,n,rate:n?success/n:null,approximate95CI:wilson(success,n)});
 const first=rate(rows.filter(r=>r.firstTaskMs!==null&&r.firstTaskMs<=30000).length,rows.length);
 const completion=rate(rows.filter(r=>r.firstSessionCompleted===true).length,rows.length);
 const audio=rate(rows.reduce((n,r)=>n+r.audioStarted,0),rows.reduce((n,r)=>n+r.audioAttempts,0));
 const feedback=rows.flatMap(r=>r.feedbackMs).sort((a,b)=>a-b),p95=feedback.length?feedback[Math.ceil(feedback.length*.95)-1]:null;
 return {revision:rows[0]?.revision??null,testers:rows.length,devices:[...new Set(rows.map(r=>r.device))],firstTaskWithin30s:first,firstSessionCompletion:completion,missingFirstTask:rows.filter(r=>r.firstTaskMs===null).length,missingCompletion:rows.filter(r=>r.firstSessionCompleted===null).length,feedbackObservations:feedback.length,feedbackP95Ms:p95,audio,overflowTesters:rows.filter(r=>r.horizontalOverflow).length,warning:'Observed usability feasibility only. Missing outcomes are not successes; repeated audio/feedback observations are clustered within tester. Do not equate aggregate rate with independent participant-level certainty or efficacy.'}
}
