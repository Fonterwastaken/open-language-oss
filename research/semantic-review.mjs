// Private coordinator-side tool. Do not copy participant responses or ratings into the public build.
import {createHash} from 'node:crypto';
import {evaluateDetailed} from '../dist/packages/learning-runtime/src/index.js';
const digest=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const validId=s=>typeof s==='string'&&/^[a-zA-Z0-9_-]{1,100}$/.test(s);
const reviewKey=s=>s.normalize('NFKC').trim().toLowerCase();
export function prepareSemanticReview(pack,cases,revision){
 if(!/^[a-f0-9]{40}$/.test(revision)||!Array.isArray(cases)||!cases.length||cases.length>5000||new Set(cases.map(c=>c?.id)).size!==cases.length)throw Error('Use an exact revision and unique collected cases');
 const by=new Map(pack.exercises.map(e=>[e.id,e])),rows=cases.map(c=>{
  if(!c||!validId(c.id)||!validId(c.participantCode)||typeof c.response!=='string'||!c.response.trim()||c.response.length>500||Object.keys(c).some(k=>!['id','participantCode','exerciseId','response'].includes(k)))throw Error('Invalid collected case');
  const e=by.get(c.exerciseId);if(!e||e.partition!=='practice'||e.guidedStage||e.choices||e.probeFor?.length)throw Error('Use independent practice responses only');
  const item={id:c.id,prompt:e.prompt,display:e.display??null,scenario:e.scenario?{setting:e.scenario.setting,partner:e.scenario.partner}:null,response:c.response};
  const evaluation=evaluateDetailed(pack,e,c.response,true);
  return {item,caseDigest:digest(item),participantCode:c.participantCode,prediction:evaluation.correct?'accept':evaluation.confidence>=.7?'reject':'abstain'};
 });
 const body={schemaVersion:1,revision,packVersion:pack.version,rows};
 return {...body,commitment:digest(body)};
}
function checked(sealed){const {commitment,...body}=sealed??{};if(!Array.isArray(body.rows)||commitment!==digest(body))throw Error('Invalid case commitment');return body}
export function blindSemanticPacket(sealed){const body=checked(sealed);return {schemaVersion:1,commitment:sealed.commitment,cases:body.rows.map(({item,caseDigest})=>({...item,caseDigest}))}}
const ratio=(n,d)=>{if(!d)return {n,d,rate:null,approximate95CI:null};const p=n/d,z=1.96,t=1+z*z/d,m=(p+z*z/(2*d))/t,h=z*Math.sqrt(p*(1-p)/d+z*z/(4*d*d))/t;return {n,d,rate:p,approximate95CI:[Math.max(0,m-h),Math.min(1,m+h)]}};
export function summarizeSemanticReview(sealed,ratings){
 const body=checked(sealed);if(!Array.isArray(ratings)||ratings.length>2*body.rows.length)throw Error('Expected at most two ratings per case');
 const rows=new Map(body.rows.map(r=>[r.item.id,r])),by=new Map();
 for(const r of ratings){const row=rows.get(r?.id);if(!row||r.caseDigest!==row.caseDigest||typeof r.reviewer!=='string'||!r.reviewer.trim()||r.reviewer.length>100||!['valid','invalid','ambiguous'].includes(r.verdict)||typeof r.reason!=='string'||!r.reason.trim()||r.reason.length>1000)throw Error('Invalid or stale rating');
  const list=by.get(r.id)??[];if(list.length>=2||list.some(v=>reviewKey(v.reviewer)===reviewKey(r.reviewer)))throw Error('Need distinct reviewers');list.push(r);by.set(r.id,list)}
 let valid=0,invalid=0,fa=0,fr=0,abstainValid=0,abstainInvalid=0,disagreement=0,ambiguous=0,pending=0;const adjudication=[];
 for(const r of body.rows){const pair=by.get(r.item.id)??[];if(pair.length!==2){pending++;continue}if(pair[0].verdict!==pair[1].verdict){disagreement++;adjudication.push(r.item.id);continue}if(pair[0].verdict==='ambiguous'){ambiguous++;adjudication.push(r.item.id);continue}
  if(pair[0].verdict==='valid'){valid++;if(r.prediction==='reject')fr++;if(r.prediction==='abstain')abstainValid++}
  else {invalid++;if(r.prediction==='accept')fa++;if(r.prediction==='abstain')abstainInvalid++}
 }
 return {status:'reviewer-declarations-not-independently-verified',revision:body.revision,packVersion:body.packVersion,commitment:sealed.commitment,cases:body.rows.length,participants:new Set(body.rows.map(r=>r.participantCode)).size,pending,disagreement,ambiguous,agreedValid:valid,agreedInvalid:invalid,falseAcceptance:ratio(fa,invalid),falseRejection:ratio(fr,valid),abstentionOnValid:ratio(abstainValid,valid),abstentionOnInvalid:ratio(abstainInvalid,invalid),adjudication,warning:'Only double-rated agreement cases enter rates. Abstentions are separate; report coverage, disagreement and missing outcomes. Wilson intervals are descriptive and ignore participant clustering. Coordinator must verify genuine independent expertise, consent and sampling.'};
}
