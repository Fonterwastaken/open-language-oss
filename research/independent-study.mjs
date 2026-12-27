// R39: private assessment and four-arm feasibility protocol. Never bundle into the app.
import {randomBytes,randomInt,createHash} from 'node:crypto';
import {coreLexemes} from '../scripts/mandarin-core-depth.mjs';
export const arms=['open-language','hellochinese','duolingo','srs-context'];
export const forms=['A','B','C','D'];
export const visits=['baseline','immediate','day21','day44'];
const sha=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const norm=s=>String(s??'').normalize('NFKC').toLowerCase().replace(/[\p{P}\p{S}\s]/gu,'');
const han=s=>String(s??'').match(/\p{Script=Han}+/gu)?.join('')??'';
function strings(value,out){if(typeof value==='string')out.push(value);else if(Array.isArray(value))for(const x of value)strings(x,out);else if(value&&typeof value==='object')for(const x of Object.values(value))strings(x,out);return out}
export function exposureIndex(...surfaces){
 const exact=new Set(),chinese=new Set();
 for(const s of surfaces.flatMap(x=>strings(x,[]))){if(norm(s))exact.add(norm(s));for(const part of s.split(/[\n。！？!?;；]/u)){const h=han(part);if(h.length>=4)chinese.add(h)}}
 return {exact,chinese};
}
export function overlap(text,index){const n=norm(text),h=han(text);return index.exact.has(n)||h.length>=4&&(index.chinese.has(h)||[...index.chinese].some(x=>x.length>=h.length&&x.includes(h)))}
/** Public draft coverage is a review queue, not test validity. */
export function reserveCoverage(pack,reserve){
 const core=coreLexemes(pack),by=new Map(pack.units.map(u=>[u.id,u])),candidates=new Map(reserve.items.map(i=>[i.unitId,i]));
 return {status:'public-draft-only',core:core.length,contextCandidates:core.filter(id=>candidates.has(id)).length,missing:core.filter(id=>!candidates.has(id)).length,reviewed:0,queue:core.map(id=>({unitId:id,form:by.get(id).form,gloss:by.get(id).gloss,contextCandidate:candidates.get(id)?.id??null,next:candidates.has(id)?'review and replace with private independent item':'author private contextual item'}))};
}
/** Each block balances app and form order. No assignments before baseline. */
export function allocateStudy(n){
 if(!Number.isSafeInteger(n)||n<16||n%16||n>10000)throw Error('Use complete 16-person blocks');
 const rows=[];for(let i=0;i<n;i+=16){const b=arms.flatMap(arm=>forms.map((_,j)=>({arm,forms:forms.slice(j).concat(forms.slice(0,j)).join('')})));for(let k=b.length-1;k>0;k--){const j=randomInt(k+1);[b[j],b[k]]=[b[k],b[j]]}rows.push(...b.map(x=>({...x,id:randomBytes(12).toString('hex')})))}return rows;
}
const textOK=s=>typeof s==='string'&&s.trim().length>0&&s.length<=2000;
/** Independent staff supply actual private items. A public draft cannot become
 * a sealed form by relabeling it. Validation is necessary, not sufficient for
 * linguistic validity; reviewer identifiers are declarations, not proof. */
export function prepareForms(bank,index,{minimumPerType=12}={}){
 if(!bank||bank.schemaVersion!==1||bank.origin!=='private-independent-authorship'||!Array.isArray(bank.items)||!bank.items.length)throw Error('Private independently authored item bank required');
 const ids=new Set(),cues=new Set(),contexts=new Set(),counts=new Map(),speakerMap=new Map();
 for(const i of bank.items){
  if(!i||!textOK(i.id)||ids.has(i.id)||!forms.includes(i.form)||!['written','transfer','listening'].includes(i.kind)||!textOK(i.objective)||!textOK(i.prompt)||!textOK(i.context)||!textOK(i.rubric)||!textOK(i.author)||!Array.isArray(i.reviewers)||new Set(i.reviewers.map(x=>typeof x==='string'?x.normalize('NFKC').trim().toLowerCase():x)).size<2||i.reviewers.some(x=>typeof x==='string'&&typeof i.author==='string'&&x.normalize('NFKC').trim().toLowerCase()===i.author.normalize('NFKC').trim().toLowerCase())||i.reviewers.some(x=>!textOK(x))||i.reviewStatus!=='approved'||i.origin!=='private-independent-authorship')throw Error('Unreviewed or invalid private item');
  const cue=norm(i.prompt),ctx=norm(i.context);
  if(cues.has(cue)||contexts.has(ctx)||overlap(i.prompt,index)||overlap(i.context,index))throw Error('Exposed or duplicated cue/context: '+i.id);
  if(i.kind==='listening'){
   if(!textOK(i.speaker)||!textOK(i.license)||!textOK(i.audioPath)||!/^private-study\/audio\/[a-zA-Z0-9._-]+$/.test(i.audioPath)||!(/^[a-f0-9]{64}$/.test(i.audioSha256??''))||i.speakerDisjoint!==true||i.rightsConfirmed!==true)throw Error('Listening item requires private reviewed speaker-disjoint licensed audio');
   const prior=speakerMap.get(i.speaker);if(prior&&prior!==i.form)throw Error('Speaker reused across test forms');speakerMap.set(i.speaker,i.form);
  }
  ids.add(i.id);cues.add(cue);contexts.add(ctx);const k=i.form+'|'+i.kind+'|'+i.objective;counts.set(k,(counts.get(k)??0)+1);
 }
 const blueprints=forms.map(f=>[...counts].filter(([k])=>k.startsWith(f+'|')).map(([k,v])=>[k.slice(2),v]).sort((a,b)=>a[0].localeCompare(b[0])));
 if(blueprints.some(b=>JSON.stringify(b)!==JSON.stringify(blueprints[0])))throw Error('Forms differ in objective/type composition');
 for(const f of forms)for(const kind of ['written','transfer'])if(bank.items.filter(i=>i.form===f&&i.kind===kind).length<minimumPerType)throw Error('Insufficient primary items per form');
 const sealed={schemaVersion:1,status:'review-declarations-validated-not-preregistered',items:bank.items};return {...sealed,commitment:sha(sealed)};
}
export function verifySealed(sealed){if(!sealed||typeof sealed.commitment!=='string')throw Error('Missing assessment commitment');const {commitment,...body}=sealed;if(sha(body)!==commitment)throw Error('Assessment commitment mismatch');return sealed}
export function participantForm(sealed,form){
 verifySealed(sealed);
 if(!forms.includes(form))throw Error('Unknown form');
 return {commitment:sealed.commitment,form,items:sealed.items.filter(i=>i.form===form).map(({id,kind,prompt,audioPath})=>({id,kind,prompt,...(audioPath?{audioPath}:{})}))};
}
/** Blinded assessors use the rubric. Missing answers are 0 only for a
 * completed form; missing visit is null. Disagreement requires adjudication. */
export function scoreVisit(sealed,form,ratings){
 verifySealed(sealed);
 const items=sealed.items.filter(i=>i.form===form),by=new Map();
 if(!items.length||!Array.isArray(ratings))throw Error('Invalid ratings');
 for(const r of ratings){if(!items.some(i=>i.id===r.itemId)||by.has(r.itemId)||!Array.isArray(r.scores)||r.scores.length!==2||new Set(r.scores.map(s=>s.rater)).size!==2||r.scores.some(s=>!textOK(s.rater)||![0,1].includes(s.score)))throw Error('Two blind ratings required');const [a,b]=r.scores;let score=a.score;if(a.score!==b.score){if(!r.adjudication||![0,1].includes(r.adjudication.score)||!textOK(r.adjudication.rater)||[a.rater,b.rater].includes(r.adjudication.rater))throw Error('Disagreement requires third rater');score=r.adjudication.score}by.set(r.itemId,{score,agree:a.score===b.score})}
 if(by.size!==items.length)throw Error('Incomplete visit; mark missing rather than treating as zero');
 const category=k=>{const a=items.filter(i=>i.kind===k);return a.length?100*a.reduce((s,i)=>s+by.get(i.id).score,0)/a.length:null};
 const written=category('written'),transfer=category('transfer');return {primary:(written+transfer)/2,written,transfer,listening:category('listening'),agreement:[...by.values()].filter(r=>r.agree).length/by.size,n:items.length};
}
/** Actual supervised start/stop spans, including instruction, failed attempts,
 * feedback and all learning modalities. No duplicate/overlapping spans. */
export function validateTime(days){
 if(!Array.isArray(days)||days.length>14)throw Error('Invalid diary');const seen=new Set(),spans=[];
 for(const d of days){if(!Number.isInteger(d.day)||d.day<1||d.day>14||seen.has(d.day)||!Array.isArray(d.spans)||!['supervised','self-report'].includes(d.source))throw Error('Invalid day');seen.add(d.day);for(const s of d.spans){if(!Number.isSafeInteger(s.start)||!Number.isSafeInteger(s.end)||s.start<0||s.end<=s.start||s.end-s.start>3600000||!['training','break'].includes(s.kind))throw Error('Invalid time span');spans.push({...s,day:d.day})}}
 spans.sort((a,b)=>a.start-b.start);for(let i=1;i<spans.length;i++)if(spans[i].start<spans[i-1].end)throw Error('Overlapping time spans');
 const daily=days.map(d=>({day:d.day,minutes:d.spans.filter(s=>s.kind==='training').reduce((n,s)=>n+s.end-s.start,0)/60000,source:d.source}));
 const chronological=spans.every((s,i)=>i===0||s.day>=spans[i-1].day);if(!chronological)throw Error('Study day order mismatch');
 return {days:daily.length,minutes:daily.reduce((n,d)=>n+d.minutes,0),supervised:days.length===14&&days.every(d=>d.source==='supervised'),complete:days.length===14,daily};
}
const mean=a=>a.reduce((s,x)=>s+x,0)/a.length;
const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
function regress(rows,competitor){
 // Modified Gram-Schmidt: treatment residualized on intercept, baseline,
 // and balanced delayed-form indicators; HC3 participant-level SE.
 const n=rows.length;if(n<9)return null;
 const controls=[rows.map(()=>1),rows.map(r=>r.baseline),...forms.slice(1).map(f=>rows.map(r=>Number(r.form===f)))],Q=[];
 const residual=v=>{let a=v.slice();for(const q of Q){const c=dot(a,q);a=a.map((x,i)=>x-c*q[i])}return a};
 for(const c of controls){const v=residual(c),len=Math.sqrt(dot(v,v));if(len>1e-8)Q.push(v.map(x=>x/len))}
 const z=residual(rows.map(r=>Number(r.arm==='open-language'))),y=residual(rows.map(r=>r.delayed)),zz=dot(z,z);if(zz<1e-8||n<=Q.length+1)return null;
 const estimate=dot(z,y)/zz,h=z.map((v,i)=>Q.reduce((s,q)=>s+q[i]**2,0)+v*v/zz);if(h.some(x=>x>=1-1e-8))return null;
 const se=Math.sqrt(z.reduce((s,v,i)=>s+(v*(y[i]-estimate*v)/(1-h[i]))**2,0))/zz;
 return {estimate,robustSE:se,approximateFamilywise95CI:[estimate-2.394*se,estimate+2.394*se],n,competitor};
}
export function analyzeStudy(all,allocation){
 if(!Array.isArray(all)||!Array.isArray(allocation)||!allocation.length||new Set(allocation.map(a=>a.id)).size!==allocation.length||new Set(all.map(a=>a.id)).size!==all.length||allocation.some(a=>!arms.includes(a.arm)||!['ABCD','BCDA','CDAB','DABC'].includes(a.forms)))throw Error('Invalid assignment');
 const by=new Map(all.map(r=>[r.id,r]));
 if(all.length!==allocation.length||allocation.some(a=>{const r=by.get(a.id);return !r||r.arm!==a.arm||!Number.isFinite(r.baseline)||r.baseline<0||r.baseline>100||[r.immediate,r.delayed,r.followup].some(v=>v!=null&&(!Number.isFinite(v)||v<0||v>100))||r.baselineForm!==a.forms[0]||r.immediate!=null&&r.immediateForm!==a.forms[1]||r.delayed!=null&&r.delayedForm!==a.forms[2]||r.followup!=null&&r.followupForm!==a.forms[3]}))throw Error('All randomized baselines and assigned forms required');
 const rows=allocation.map(a=>({...by.get(a.id),form:a.forms[2],time:validateTime(by.get(a.id).days??[])}));
 const groups=arms.map(arm=>{const a=rows.filter(r=>r.arm===arm);if(!a.length)throw Error('Missing randomized arm');const observed=a.filter(r=>r.delayed!=null),timed=observed.filter(r=>r.time.complete&&r.time.minutes>0),gains=timed.map(r=>(r.delayed-r.baseline)/(r.time.minutes/60));return {arm,assigned:a.length,observed:observed.length,missing:a.length-observed.length,day44Observed:a.filter(r=>r.followup!=null).length,day44Mean:a.some(r=>r.followup!=null)?mean(a.filter(r=>r.followup!=null).map(r=>r.followup)):null,lower:mean(a.map(r=>r.delayed??0)),upper:mean(a.map(r=>r.delayed??100)),timeComplete:a.filter(r=>r.time.complete).length,supervised:a.filter(r=>r.time.supervised).length,meanMinutes:a.every(r=>r.time.complete)?mean(a.map(r=>r.time.minutes)):null,descriptiveGainPerHour:gains.length?mean(gains):null,efficiencyN:gains.length}});
 const a=groups[0],contrasts=groups.slice(1).map(b=>({competitor:b.arm,adjusted:regress(rows.filter(r=>r.delayed!=null&&(r.arm==='open-language'||r.arm===b.arm)),b.arm),missingOutcomeBounds:[a.lower-b.upper,a.upper-b.lower]}));
 return {status:'feasibility-exploratory',groups,contrasts,warning:'Approximate Bonferroni familywise 95% intervals across three contrasts; complete cases only, assigned-arm worst-case bounds. Gain/hour is descriptive, not a causal ratio. No superiority or 2x claim from feasibility data.'};
}
export function powerPlan(d,attrition=.2){if(!Number.isFinite(d)||d<=0||!Number.isFinite(attrition)||attrition<0||attrition>=1)throw Error('Invalid power assumptions');const perArm=Math.ceil(2*(2.394+.842)**2/d**2);return {perArm,withAttrition:Math.ceil(perArm/(1-attrition)),arms:4,assumptions:'Normal approximation, 80% power per contrast, Bonferroni alpha .05/3, equal groups, no baseline precision credit; not final power calculation'}}
