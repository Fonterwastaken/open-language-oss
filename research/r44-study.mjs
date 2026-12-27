// R44 private study orchestration. No participant data or private tests in public builds.
import {createHash,randomBytes,randomInt} from 'node:crypto';
import {arms,forms,visits,verifySealed,prepareForms,exposureIndex,scoreVisit,analyzeStudy,validateTime} from './independent-study.mjs';
const DAY=86400000;
const id=()=>randomBytes(16).toString('hex');
const digest=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const hex=s=>typeof s==='string'&&/^[a-f0-9]{64}$/.test(s);
const time=n=>Number.isSafeInteger(n)&&n>=0;
const code=s=>typeof s==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(s);
const exact=(obj,keys)=>obj&&typeof obj==='object'&&!Array.isArray(obj)&&Object.keys(obj).every(k=>keys.includes(k));
const seal=x=>({...x,commitment:digest(x)});
function check(x){if(!x||!hex(x.commitment))throw Error('Missing commitment');const {commitment,...body}=x;if(digest(body)!==commitment)throw Error('Commitment mismatch');return x}
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=randomInt(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const formOrders=['ABCD','BCDA','CDAB','DABC'];
export const objectives=['social-identity','everyday-needs','navigation-services','time-routines'];
export const assessmentBlueprint=()=>forms.map(form=>({form,objectives:objectives.map(objective=>({objective,written:3,transfer:3,listening:2}))}));
// The executable design and registered protocol must agree on structural parameters.
function assertProtocolDesign(protocol){
 const same=(a,b)=>Array.isArray(a)&&a.length===b.length&&a.every((x,i)=>x===b[i]);
 const expectedVisits=[{day:0,kind:'baseline'},{day:14,kind:'immediate'},{day:21,kind:'primary'},{day:44,kind:'followup'}];
 if(!protocol||protocol.version!=='R44-v1'||!same(protocol.arms,arms)||!same(protocol.forms,forms)||protocol.blockSize!==16||protocol.pilotN!==48||protocol.trainingDays!==14||protocol.dailyMinutes!==15||!Array.isArray(protocol.visits)||protocol.visits.length!==expectedVisits.length||!protocol.visits.every((v,i)=>v?.day===expectedVisits[i].day&&v?.kind===expectedVisits[i].kind))throw Error('Registered protocol design does not match executable R44 design');
}
export function freezeStudy(sealed,protocol,config){
 assertProtocolDesign(protocol);
 verifySealed(sealed);
 const rebuilt=prepareForms({schemaVersion:1,origin:'private-independent-authorship',items:sealed.items},exposureIndex());
 if(rebuilt.commitment!==sealed.commitment)throw Error('Bank must be prepared and sealed');
 if(protocol.version!=='R44-v1'||!exact(config,['versions','consentDigest','retentionPolicyDigest','reviewRecordDigest','equivalenceRecordDigest','comparatorRecordDigest','protocolRegistration','coordinator','frozenAt'])||!time(config.frozenAt)||!code(config.coordinator)||typeof config.protocolRegistration!=='string'||!config.protocolRegistration.trim()||config.protocolRegistration.length>300||!['consentDigest','retentionPolicyDigest','reviewRecordDigest','equivalenceRecordDigest','comparatorRecordDigest'].every(k=>hex(config[k])))throw Error('Study freeze requires documented review, ethics, equivalence and protocol registration');
 if(!exact(config.versions,arms)||!arms.every(a=>typeof config.versions[a]==='string'&&config.versions[a].trim()&&config.versions[a].length<=300))throw Error('Freeze all four training versions');
 for(const f of forms)for(const objective of objectives)for(const [kind,n] of [['written',3],['transfer',3],['listening',2]])if(sealed.items.filter(i=>i.form===f&&i.objective===objective&&i.kind===kind).length!==n)throw Error('Unmatched objective blueprint: '+f+'/'+objective+'/'+kind);
 if(sealed.items.length!==128)throw Error('Exact 128-item primary blueprint required; separately register extensions');
 return seal({schemaVersion:1,status:'documentary-gates-declared-not-independently-verified',bankCommitment:sealed.commitment,protocolDigest:digest(protocol),config});
}
export function enrollBaseline(study,n){
 check(study);if(!Number.isInteger(n)||n<16||n%16||n>10000)throw Error('Complete 16-person blocks required');
 const slots=[];for(let i=0;i<n;i+=16){const order=shuffle(formOrders.flatMap(f=>Array(4).fill(f)));slots.push(...order.map(f=>({id:id(),block:i/16,forms:f})))}
 return seal({schemaVersion:1,studyCommitment:study.commitment,slots});
}
const visitDays={baseline:0,immediate:14,day21:21,day44:44};
const formFor=(slot,visit)=>slot.forms[visits.indexOf(visit)];
/** Accept explicit blank answers but never conflate a missed visit with zero. */
export function captureVisit(study,sealed,slot,visit,submission){
 check(study);verifySealed(sealed);
 if(study.bankCommitment!==sealed.commitment||!slot||!code(slot.id)||!formOrders.includes(slot.forms)||!visits.includes(visit)||!exact(submission,['startedAt','endedAt','responses'])||!time(submission.startedAt)||!time(submission.endedAt)||submission.endedAt<=submission.startedAt||submission.startedAt<study.config.frozenAt||submission.endedAt-submission.startedAt>2*3600000||!Array.isArray(submission.responses))throw Error('Invalid completed visit');
 const form=formFor(slot,visit),items=sealed.items.filter(i=>i.form===form),by=new Map();
 for(const r of submission.responses){if(!exact(r,['itemId','answer'])||!items.some(i=>i.id===r.itemId)||by.has(r.itemId)||typeof r.answer!=='string'||r.answer.length>4000)throw Error('Invalid or duplicate response');by.set(r.itemId,r.answer)}
 if(by.size!==items.length)throw Error('Every item needs an answer or explicit blank');
 const rows=items.map(i=>({itemId:i.id,answer:by.get(i.id),blindId:id()}));
 return seal({schemaVersion:1,studyCommitment:study.commitment,bankCommitment:sealed.commitment,participantId:slot.id,visit,form,startedAt:submission.startedAt,endedAt:submission.endedAt,rows});
}
export function blindPacket(study,sealed,captures){
 check(study);verifySealed(sealed);if(study.bankCommitment!==sealed.commitment||!Array.isArray(captures))throw Error('Missing captures');
 const seen=new Set(),rows=[],by=new Map(sealed.items.map(i=>[i.id,i]));
 for(const c of captures){check(c);if(c.studyCommitment!==study.commitment||c.bankCommitment!==sealed.commitment||seen.has(c.participantId+'|'+c.visit))throw Error('Invalid duplicate capture');seen.add(c.participantId+'|'+c.visit);
  const items=sealed.items.filter(i=>i.form===c.form);if(c.rows.length!==items.length||new Set(c.rows.map(r=>r.itemId)).size!==items.length)throw Error('Incomplete capture');
  for(const r of c.rows){const i=by.get(r.itemId);if(!i||i.form!==c.form||!code(r.blindId)||typeof r.answer!=='string')throw Error('Invalid capture item');rows.push({blindId:r.blindId,kind:i.kind,prompt:i.prompt,rubric:i.rubric,answer:r.answer,...(i.audioPath?{audioPath:i.audioPath}:{})})}
 }
 if(new Set(rows.map(r=>r.blindId)).size!==rows.length)throw Error('Duplicate blind ID');
 // Deliberately omit participant, visit, arm, date and allocation keys.
 return seal({schemaVersion:1,studyCommitment:study.commitment,rows:shuffle(rows)});
}
const raterId=s=>typeof s==='string'?s.normalize('NFKC').trim().toLowerCase():'';
function ratingsFor(packet,ratings){
 check(packet);if(!exact(ratings,['packetCommitment','ratings'])||ratings.packetCommitment!==packet.commitment||!Array.isArray(ratings.ratings))throw Error('Rating packet mismatch');
 const by=new Map(),items=new Map(packet.rows.map(r=>[r.blindId,r]));
 for(const row of ratings.ratings){if(!exact(row,['blindId','scores','adjudication'])||!items.has(row.blindId)||by.has(row.blindId)||!Array.isArray(row.scores)||row.scores.length!==2)throw Error('Invalid rating');
  const scores=row.scores.map(s=>{if(!exact(s,['rater','score'])||!code(raterId(s.rater))||![0,1].includes(s.score))throw Error('Invalid rating value');return {rater:raterId(s.rater),score:s.score}});
  if(scores[0].rater===scores[1].rater)throw Error('Independent raters required');
  const disagreement=scores[0].score!==scores[1].score;
  let adjudication;if(disagreement){const a=row.adjudication;if(!exact(a,['rater','score'])||!code(raterId(a.rater))||scores.some(s=>s.rater===raterId(a.rater))||![0,1].includes(a.score))throw Error('Third independent rater required');adjudication={rater:raterId(a.rater),score:a.score}}
  else if(row.adjudication!==undefined)throw Error('Unnecessary adjudication');
  if(!items.get(row.blindId).answer.trim()&&scores.some(s=>s.score!==0))throw Error('Blank response cannot be credited');
  by.set(row.blindId,{scores,...(adjudication?{adjudication}:{})});
 }
 if(by.size!==items.size)throw Error('Incomplete rating packet');
 return by;
}
export function scoreCaptures(study,sealed,captures,packet,ratings){
 check(study);verifySealed(sealed);check(packet);if(study.bankCommitment!==sealed.commitment||packet.studyCommitment!==study.commitment)throw Error('Study mismatch');
 const expected=new Map();for(const c of captures){check(c);if(c.studyCommitment!==study.commitment||c.bankCommitment!==sealed.commitment)throw Error('Capture mismatch');for(const r of c.rows){if(expected.has(r.blindId))throw Error('Duplicate blind ID');expected.set(r.blindId,r)}}
 if(packet.rows.length!==expected.size||packet.rows.some(r=>expected.get(r.blindId)?.answer!==r.answer))throw Error('Packet does not match captured responses');
 const itemMap=new Map(sealed.items.map(i=>[i.id,i]));
 for(const r of packet.rows){const item=itemMap.get(expected.get(r.blindId).itemId);if(!item||r.prompt!==item.prompt||r.rubric!==item.rubric||r.kind!==item.kind||r.audioPath!==item.audioPath)throw Error('Packet rubric mismatch')}
 const by=ratingsFor(packet,ratings),rows=captures.map(c=>{const ratings=c.rows.map(r=>({itemId:r.itemId,...by.get(r.blindId)}));return {participantId:c.participantId,visit:c.visit,form:c.form,captureCommitment:c.commitment,startedAt:c.startedAt,endedAt:c.endedAt,...scoreVisit(sealed,c.form,ratings)}});
 const all=[...by.values()].map(r=>r.scores.map(s=>s.score));const n=all.length,agree=n?all.filter(([a,b])=>a===b).length/n:null;
 // Rater slots may be swapped; report pooled prevalence-adjusted agreement
 // only as descriptive, not a fixed-pair Cohen kappa.
 const prevalence=n?all.flat().reduce((s,x)=>s+x,0)/(2*n):null,chance=prevalence===null?null:prevalence**2+(1-prevalence)**2;
 return seal({schemaVersion:1,studyCommitment:study.commitment,packetCommitment:packet.commitment,rows,reliability:{items:n,agreement:agree,disagreements:n?Math.round(n*(1-agree)):0,pooledKappa:chance===null||chance===1?null:(agree-chance)/(1-chance)}});
}
/** Treatment is generated only after every baseline in a block is scored. */
export function assignAfterBaseline(study,enrollment,baselineScores,assignedAt){
 check(study);check(enrollment);check(baselineScores);
 if(enrollment.studyCommitment!==study.commitment||baselineScores.studyCommitment!==study.commitment||!time(assignedAt))throw Error('Study mismatch');
 const by=new Map(baselineScores.rows.map(r=>[r.participantId,r]));
 if(by.size!==enrollment.slots.length||baselineScores.rows.length!==by.size||enrollment.slots.some(s=>{const r=by.get(s.id);return !r||r.visit!=='baseline'||r.form!==s.forms[0]||r.endedAt>=assignedAt}))throw Error('Score every baseline before treatment assignment');
 const rows=[];for(const block of new Set(enrollment.slots.map(s=>s.block)))for(const order of formOrders){
  const slots=enrollment.slots.filter(s=>s.block===block&&s.forms===order);if(slots.length!==4)throw Error('Unbalanced baseline block');
  const treatments=shuffle(arms);slots.forEach((s,i)=>rows.push({...s,arm:treatments[i]}));
 }
 return seal({schemaVersion:1,studyCommitment:study.commitment,enrollmentCommitment:enrollment.commitment,baselineCommitment:baselineScores.commitment,assignedAt,rows});
}
export function analyzeFrozenStudy(study,allocation,baseline,followup,diaries){
 check(study);check(allocation);check(baseline);check(followup);
 if([allocation,baseline,followup].some(x=>x.studyCommitment!==study.commitment)||allocation.baselineCommitment!==baseline.commitment||!Array.isArray(diaries)||diaries.length!==allocation.rows.length)throw Error('Study chain mismatch');
 const diary=new Map(diaries.map(d=>[d.id,d]));if(diary.size!==diaries.length)throw Error('Duplicate diary');
 const b=new Map(baseline.rows.map(r=>[r.participantId,r])),f=new Map();const slots=new Map(allocation.rows.map(a=>[a.id,a]));
 for(const v of followup.rows){const a=slots.get(v.participantId);if(!a||v.visit==='baseline'||!visits.includes(v.visit)||v.form!==formFor(a,v.visit)||v.startedAt<allocation.assignedAt||f.has(v.participantId+'|'+v.visit))throw Error('Invalid followup visit');f.set(v.participantId+'|'+v.visit,v)}
 const deviations=[];
 const rows=allocation.rows.map(a=>{const base=b.get(a.id),d=diary.get(a.id);if(!base||!d||!exact(d,['id','days','outsideMinutes','deviations'])||!Number.isFinite(d.outsideMinutes)||d.outsideMinutes<0||!Array.isArray(d.deviations)||d.deviations.some(x=>typeof x!=='string'||x.length>300))throw Error('Missing or invalid diary');
  const t=validateTime(d.days),read=v=>f.get(a.id+'|'+v),im=read('immediate'),del=read('day21'),end=read('day44');
  const start=base.endedAt;for(const day of d.days)for(const span of day.spans){if(span.start<allocation.assignedAt||span.end>start+16*DAY||span.end>(im?.startedAt??del?.startedAt??end?.startedAt??Infinity))throw Error('Training span outside intervention or overlapping assessment')}
  const validVisits=[im,del,end].filter(Boolean);for(let i=1;i<validVisits.length;i++)if(validVisits[i].startedAt<validVisits[i-1].endedAt)throw Error('Followup chronology mismatch');
  for(const v of validVisits){const observed=(v.startedAt-start)/DAY;if(Math.abs(observed-visitDays[v.visit])>1.5)deviations.push({id:a.id,kind:'visit-window',visit:v.visit})}
  if(!t.supervised||Math.abs(t.minutes-210)>15)deviations.push({id:a.id,kind:'training-dose'});
  if(d.outsideMinutes>0)deviations.push({id:a.id,kind:'outside-training'});
  if(d.deviations.length)deviations.push({id:a.id,kind:'reported-deviation',count:d.deviations.length});
  return {id:a.id,arm:a.arm,baseline:base.primary,baselineForm:base.form,immediate:im?.primary??null,immediateForm:im?.form,delayed:del?.primary??null,delayedForm:del?.form,followup:end?.primary??null,followupForm:end?.form,days:d.days,outsideMinutes:d.outsideMinutes};
 });
 const primary=analyzeStudy(rows,allocation.rows),mean=a=>a.length?a.reduce((s,v)=>s+v,0)/a.length:null;
 // The legacy gain/hour is assigned-training only. Report a separate denominator
 // including declared outside exposure, never treat missing outcomes as zero.
 const documentedExposure=arms.map(arm=>{
  const assigned=rows.filter(r=>r.arm===arm);
  const timed=assigned.map(r=>({...r,time:validateTime(r.days)}));
  const complete=timed.filter(r=>r.time.complete);
  const eligible=complete.filter(r=>r.delayed!==null&&r.time.minutes+r.outsideMinutes>0);
  return {arm,assigned:assigned.length,complete:complete.length,observedWithTime:eligible.length,
   meanAssignedMinutes:mean(complete.map(r=>r.time.minutes)),
   meanDeclaredOutsideMinutes:mean(complete.map(r=>r.outsideMinutes)),
   meanDocumentedExposureMinutes:mean(complete.map(r=>r.time.minutes+r.outsideMinutes)),
   descriptiveGainPerDocumentedHour:mean(eligible.map(r=>(r.delayed-r.baseline)/((r.time.minutes+r.outsideMinutes)/60)))};
 });
 const exposure={groups:documentedExposure,warning:'Assigned-training gain/hour is not total exposure efficiency. The additional denominator includes declared outside minutes; timing, overlap and completeness of outside exposure are not independently verified. Both are descriptive, not causal.'};
 const secondary=arms.map(arm=>({arm,visits:visits.map(visit=>{const a=allocation.rows.filter(r=>r.arm===arm).map(r=>visit==='baseline'?b.get(r.id):f.get(r.id+'|'+visit)).filter(Boolean);return {visit,n:a.length,written:mean(a.map(r=>r.written)),transfer:mean(a.map(r=>r.transfer)),listening:mean(a.map(r=>r.listening).filter(Number.isFinite)),primary:mean(a.map(r=>r.primary))}})}));
 return {status:'feasibility-exploratory',studyCommitment:study.commitment,allocationCommitment:allocation.commitment,primary,secondary,exposure,reliability:{baseline:baseline.reliability,followup:followup.reliability},deviations:{total:deviations.length,byKind:Object.fromEntries([...new Set(deviations.map(x=>x.kind))].map(k=>[k,deviations.filter(x=>x.kind===k).length]))},warning:'Documentary gate declarations and hashes do not prove independent authorship, honest blinding, equivalence or valid real participants. No superiority or causal efficiency claim.'};
}
