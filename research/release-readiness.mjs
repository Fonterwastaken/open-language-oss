// Measurable evidence gates; this does not certify human observations or efficacy.
import {summarizeUsability} from './ux-pilot.mjs';
export const usabilityThresholds=Object.freeze({testers:20,ios:5,android:5,firstTask:.90,completion:.85,feedbackP95:100,audio:.99,measurementCoverage:.85});
export function physicalPilotGate(rows,revision){
 if(!/^[a-f0-9]{40}$/.test(revision)||!Array.isArray(rows))throw Error('Exact candidate revision required');
 for(const r of rows)if(!r||r.revision!==revision||r.hardware!=='physical'||typeof r.obscuredControl!=='boolean')throw Error('Physical device and matching revision required');
 const stripped=rows.map(({hardware,obscuredControl,...r})=>r),summary=summarizeUsability(stripped),ios=rows.filter(r=>r.device==='ios-safari').length,android=rows.filter(r=>r.device==='android-chrome').length;
 const t=usabilityThresholds,feedbackTesters=rows.filter(r=>r.feedbackMs.length>0),audioTesters=rows.filter(r=>r.audioAttempts>0),coversMobile=a=>['ios-safari','android-chrome'].every(device=>a.some(r=>r.device===device)),checks={sample:rows.length>=t.testers,ios:ios>=t.ios,android:android>=t.android,firstTask:summary.firstTaskWithin30s.rate!==null&&summary.firstTaskWithin30s.rate>=t.firstTask,completion:summary.firstSessionCompletion.rate!==null&&summary.firstSessionCompletion.rate>=t.completion,feedbackCoverage:feedbackTesters.length>=Math.ceil(rows.length*t.measurementCoverage)&&coversMobile(feedbackTesters),audioCoverage:audioTesters.length>=Math.ceil(rows.length*t.measurementCoverage)&&coversMobile(audioTesters),feedback:summary.feedbackP95Ms!==null&&summary.feedbackP95Ms<=t.feedbackP95,audio:summary.audio.rate!==null&&summary.audio.rate>t.audio,layout:summary.overflowTesters===0&&!rows.some(r=>r.obscuredControl)};
 return {status:Object.values(checks).every(Boolean)?'thresholds-met-on-declared-physical-observations':'open',revision,checks,summary,ios,android,feedbackTesters:feedbackTesters.length,audioTesters:audioTesters.length,thresholds:t,warning:'Coordinator must verify physical devices and observations; feasibility threshold, not efficacy or a statistically powered superiority result.'};
}
/** Reports external dependencies explicitly. Never infer them from CI totals. */
export function externalReadiness({revision,reviewedCore=0,reviewedObjectiveAudio=0,semantic,pilot,study,retention,deviceSync}={}){
 if(!/^[a-f0-9]{40}$/.test(revision??''))throw Error('Exact candidate revision required');
 const gates=[
  {id:'R48',ready:false,evidence:{reviewedCore,required:450,reviewedObjectiveAudio,requiredObjectives:20},missing:'Native audio review and held-out pronunciation calibration'},
  {id:'R50',ready:false,evidence:semantic?.revision===revision?{cases:semantic.cases,pending:semantic.pending,falseAcceptance:semantic.falseAcceptance,falseRejection:semantic.falseRejection}:null,missing:'Independent sample, adjudication and registered acceptable error bounds'},
  {id:'R51',ready:false,evidence:retention??null,missing:'Real 7/30-day outcomes and explicitly consented cross-device oral metadata'},
  {id:'R53',ready:pilot?.revision===revision&&pilot?.status==='thresholds-met-on-declared-physical-observations',evidence:pilot?.revision===revision?pilot.summary:null,missing:'Physical device pilot; coordinator verifies measurements'},
  {id:'R54',ready:false,evidence:deviceSync??null,missing:'Exact deployed revision hosted checks, physical recovery and independent security review'},
  {id:'R55',ready:false,evidence:study?{status:study.status}:null,missing:'Frozen independent bank, recruitment, equal-time study, delayed outcomes and independent analysis'}
 ];
 return {revision,status:'not-certified-for-full-release',gates:gates.map(g=>({...g,ready:g.ready===true})),open:gates.filter(g=>g.ready!==true).map(g=>g.id),warning:'No declaration or synthetic test can certify an empirical result. R53 thresholds are provisional feasibility criteria; document verification required.'};
}
