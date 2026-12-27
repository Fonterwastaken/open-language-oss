/** Import a private export as a source-bound review inbox, never as an approval. */
import {readFile,mkdir,writeFile,rename} from 'node:fs/promises';
import {resolve,dirname} from 'node:path';
import {createHash,randomUUID} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {inspectContribution} from '../apps/contributor/policy.mjs';
const rev='2f559315e06b68553530ce12cebb4028d41a825e';
const allowed=new Set(['content/mandarin/r93-contexts.tsv','content/mandarin/r99-contexts.tsv',...['ar','es','ja','ko','pl'].map(l=>'language-packs/preview-'+l+'.json')]);
const check=(v,m)=>{if(!v)throw Error(m)};
const text=(v,max)=>typeof v==='string'&&v.trim().length>0&&v.length<=max;
const digest=v=>createHash('sha256').update(JSON.stringify(v)).digest('hex');
export async function stage(exported,readSource){
 check(exported?.format==='open-language-staged-reports-v1'&&Array.isArray(exported.rows)&&exported.rows.length<=50,'Invalid export page');
 const inbox=[],seen=new Set();
 for(const r of exported.rows){
  check(r&&text(r.id,100)&&!seen.has(r.id)&&r.revision===rev&&allowed.has(r.context?.source_path),'Invalid, duplicate or untrusted source row');seen.add(r.id);
  check(['accepted','quarantined','rejected'].includes(r.status),'Not a staged result');
  if(r.status==='accepted')check(r.submission&&r.review1?.verdict==='agree'&&r.review2?.verdict==='agree'&&new Set([r.owner,r.review1_owner,r.review2_owner]).size===3&&[r.owner,r.review1_owner,r.review2_owner].every(x=>text(x,100)),'Missing independent review identities');
  if(r.submission){check(['correct','issue','uncertain'].includes(r.submission.verdict)&&text(r.submission.explanation,1500),'Invalid report');if(r.submission.verdict==='issue')check(text(r.submission.suggestion,500),'Missing proposal');const policy=inspectContribution({explanation:r.submission.explanation,suggestion:r.submission.suggestion});check(policy.valid,policy.errors[0]??'Unsupported contribution')}
  for(const review of [r.review1,r.review2])if(review){const policy=inspectContribution({explanation:review.explanation??''});check(policy.valid,policy.errors[0]??'Unsupported review')}
  const p=r.context.source_path,source=await readSource(p);
  let exact=false;
  if(p.endsWith('.tsv')){
   const n=r.context.source_line;check(Number.isSafeInteger(n)&&n>0,'Invalid source line');
   exact=source.split(/\r?\n/)[n-1]===r.context.sentence+'|'+r.context.translation;
  }else{
   const unit=JSON.parse(source).units.find(u=>u.id===r.context.source_unit);
   exact=!!unit&&unit.form===r.context.form&&unit.gloss===r.context.gloss&&(unit.transliteration??'')===r.context.transliteration;
  }
  check(exact,'Source revision mismatch for '+r.id);
  inbox.push({taskId:r.id,language:r.language,kind:r.kind,sourceRevision:r.revision,sourcePath:p,sourceContext:r.context,report:r.submission,review1:r.review1,review2:r.review2,queueStatus:r.status,evidenceStatus:'unverified',disposition:'draft-review-inbox',digest:digest(r)});
 }
 return {schemaVersion:1,sourceRevision:rev,status:'not-approved',notes:'No automatic content factory approval, citation validation, rights clearance or curriculum edit is implied.',records:inbox};
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const [input,output='work/contributor-review-inbox.json']=process.argv.slice(2);
 check(input,'Usage: node scripts/stage-contributor-reports.mjs export.json [work/output.json]');
 check(resolve(output).startsWith(resolve('work')+'/'),'Output must be in work/');
 const inbox=await stage(JSON.parse(await readFile(input,'utf8')),p=>readFile(p,'utf8'));
 await mkdir(dirname(output),{recursive:true});const tmp=output+'.'+randomUUID()+'.tmp';await writeFile(tmp,JSON.stringify(inbox,null,2)+'\n',{mode:0o600});await rename(tmp,output);
 console.log('Staged '+inbox.records.length+' reports for evidence validation; no curriculum changes.');
}
