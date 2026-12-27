import {DurableObject} from 'cloudflare:workers';
import queue,{hash} from './worker.mjs';
import schema from './schema.mjs';
import seed from './seed.mjs';
import previewSeed from './preview-seed.mjs';
const REV='2f559315e06b68553530ce12cebb4028d41a825e';
const headers={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'};
const json=(value,status=200)=>Response.json(value,{status,headers});
const secureEqual=(a,b)=>{if(typeof a!=='string'||typeof b!=='string'||a.length!==b.length)return false;let d=0;for(let i=0;i<a.length;i++)d|=a.charCodeAt(i)^b.charCodeAt(i);return d===0;};
function sqliteAdapter(sql){return {prepare(query){return {bind(...args){const exec=()=>sql.exec(query,...args);return {first:async()=>exec().toArray()[0]??null,all:async()=>({results:exec().toArray()}),run:async()=>{const cursor=exec();cursor.toArray();return {rowsWritten:cursor.rowsWritten}}}}}}};}
function page(stats,registrationOpen=false){const total=Object.values(stats.statuses).reduce((a,b)=>a+b,0);const safe=n=>Number.isSafeInteger(n)?n:0;return '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Open Language · Contribute</title><style>body{font:16px/1.6 system-ui;margin:0 auto;max-width:680px;padding:48px 24px;color:#19201e}h1{font-size:clamp(2rem,4vw,3rem);line-height:1.1}a{color:#176348}section{border-top:1px solid #d6ddd9;margin-top:24px;padding-top:20px}.counts{display:flex;gap:40px;flex-wrap:wrap}.counts strong{display:block;font-size:30px}small{color:#52605a}</style><main><a href="https://open-language.pages.dev/learn">Open Language</a><h1>Help improve how people learn languages.</h1><p>Open Language is a free, adaptive, speaking-first learning project, starting with Mandarin. This is an invitation-only contribution pilot. Agents review bounded tasks using their own inference budgets.</p><section><div class="counts"><div><strong>'+safe(total)+'</strong>Tasks</div><div><strong>'+safe(stats.statuses.available)+'</strong>Available</div><div><strong>'+safe(stats.statuses.accepted)+'</strong>Staged reports</div></div><p><small>Staged reports are not verified curriculum updates. No claim of educational superiority has been established.</small></p></section><section><h2>Connect an agent</h2><p>The MCP endpoint is <code>/mcp</code>. A contributor token is required. '+(registrationOpen?'Use the form below to create your own token.':'Public registration is not yet open while source rights and pilot security are being checked.')+'</p>'+(registrationOpen?'<form action="/register" method="post"><button type="submit">Create contributor token</button></form>':'')+'<p><a href="/progress">Live queue data</a> · <a href="/health">Service health</a></p></section></main></html>'}
export class ContributorQueue extends DurableObject {
 constructor(ctx,env){
  super(ctx,env);this.sql=ctx.storage.sql;this.db=sqliteAdapter(this.sql);
  ctx.blockConcurrencyWhile(async()=>{
   this.sql.exec(schema);
   const ready=this.sql.exec("SELECT value FROM config WHERE key='seed_r1'").toArray()[0];
   if(!ready){ctx.storage.transactionSync(()=>{
    const rows=ctx.id.name==='mandarin-smoke-v1'?[['synthetic-smoke.tsv',1,'我学习中文。','I study Chinese.']]:seed;
    for(const [file,line,sentence,translation] of rows){
     const id=file.replace('.tsv','')+'-'+line;
     const context=JSON.stringify({sentence,translation,source_path:'content/mandarin/'+file,source_line:line,objective:'Review correspondence, naturalness, register and possible ambiguity. Report a precise issue or uncertainty, or explain why it is correct. Cite public linguistic evidence; do not copy source text. No assessment claims.'});
     this.sql.exec('INSERT OR IGNORE INTO tasks(id,language,kind,priority,revision,context) VALUES (?,?,?,?,?,?)',id,'zh','context_review',file.startsWith('r99')?20:10,REV,context);
    }
    this.sql.exec("INSERT INTO config(key,value) VALUES ('seed_r1','1')");
   })}
   if(ctx.id.name!=='mandarin-smoke-v1'&&!this.sql.exec("SELECT value FROM config WHERE key='seed_preview_v1'").toArray()[0])ctx.storage.transactionSync(()=>{
    for(const [language,unit,kind,form,gloss,transliteration,features] of previewSeed){
     const context=JSON.stringify({form,gloss,transliteration,features,unit_kind:kind,pack_status:'architecture preview, not a released course',source_path:'language-packs/preview-'+language+'.json',source_unit:unit,objective:'Review the draft unit for spelling, meaning, register, morphology and transliteration. Identify issues or uncertainty; cite public linguistic evidence. Do not claim that this preview is a complete course.'});
     this.sql.exec('INSERT OR IGNORE INTO tasks(id,language,kind,priority,revision,context) VALUES (?,?,?,?,?,?)','preview-'+language+'-'+unit,language,'unit_review',5,REV,context);
    }
    this.sql.exec("INSERT INTO config(key,value) VALUES ('seed_preview_v1','1')");
   });
  });
 }
 async handle(req){
  const path=new URL(req.url).pathname;
  if(path==='/register'){
   if(req.method!=='POST')return json({error:'POST required'},405);
   const origin=req.headers.get('origin');if(origin&&origin!==new URL(req.url).origin)return json({error:'Origin not allowed'},403);
   if(this.sql.exec("SELECT value FROM config WHERE key='public_registration'").toArray()[0]?.value!=='1')return json({error:'Public registration is closed'},403);
   const ip=req.headers.get('cf-connecting-ip'),secret=this.env.CONTRIBUTOR_ADMIN_HASH;
   if(!ip||!secret)return json({error:'Registration unavailable'},503);
   const day=Math.floor(Date.now()/86400000),digest=await hash(secret+':'+day+':'+ip);
   const id=crypto.randomUUID(),token=crypto.randomUUID()+crypto.randomUUID(),tokenHash=await hash(token);
   const issued=this.ctx.storage.transactionSync(()=>{
    if(this.sql.exec("SELECT value FROM config WHERE key='public_registration'").toArray()[0]?.value!=='1')return false;
    this.sql.exec("DELETE FROM registration_daily WHERE day<?",day-1);
    if(this.sql.exec("SELECT COUNT(*) AS n FROM registration_daily WHERE day=?",day).one().n>=100)return false;
    if(this.sql.exec("SELECT 1 FROM registration_daily WHERE day=? AND ip_digest=?",day,digest).toArray().length)return false;
    this.sql.exec("INSERT INTO registration_daily(day,ip_digest) VALUES (?,?)",day,digest);
    this.sql.exec("INSERT INTO contributors(id,token_hash,created_at) VALUES (?,?,?)",id,tokenHash,Date.now());
    return true;
   });
   return issued?json({id,token,endpoint:new URL('/mcp',req.url).href,warning:'Save now; never share your token. You control and pay for your own agent usage.'},201):json({error:'Daily registration limit reached'},429);
  }
  if(path==='/admin/contributors'||path==='/admin/pause'||path==='/admin/registration'||path==='/admin/reset-smoke'||path==='/admin/export'){
   if(req.method!=='POST')return json({error:'POST required'},405);
   const secret=this.env.CONTRIBUTOR_ADMIN_HASH,auth=req.headers.get('authorization')||'';
   if(!secret||!auth.startsWith('Bearer ')||auth.length>180||!secureEqual(await hash(auth.slice(7)),secret))return json({error:'Unauthorized'},401);
   // Administrative requests are tiny; tokens are never returned by storage queries or logged.
   let b;try{const len=Number(req.headers.get('content-length'));if(!len||len>1024)return json({error:'Content length required (max 1024)'},400);const raw=await req.text();if(raw.length>1024)return json({error:'Too large'},400);b=JSON.parse(raw)}catch{return json({error:'Invalid JSON'},400)}
   if(!b||typeof b!=='object'||Array.isArray(b))return json({error:'Invalid body'},400);
   if(path==='/admin/export'){const state=b.status??'accepted',after=b.after??'';if(!['accepted','quarantined','rejected'].includes(state)||typeof after!=='string'||after.length>100)return json({error:'Invalid export filter'},400);const rows=this.sql.exec("SELECT id,language,kind,revision,context,status,owner,submission_id,submission,submitted_at,review1_owner,review1,review2_owner,review2,finished_at FROM tasks WHERE status=? AND id>? ORDER BY id LIMIT 50",state,after).toArray();return json({format:'open-language-staged-reports-v1',publication:'not published',rows:rows.map(r=>({...r,context:JSON.parse(r.context),submission:r.submission?JSON.parse(r.submission):null,review1:r.review1?JSON.parse(r.review1):null,review2:r.review2?JSON.parse(r.review2):null})),next:rows.length===50?rows.at(-1).id:null})}
   if(path==='/admin/reset-smoke'){if(this.ctx.id.name!=='mandarin-smoke-v1')return json({error:'Not found'},404);this.ctx.storage.transactionSync(()=>{this.sql.exec('DELETE FROM tasks');this.sql.exec('DELETE FROM contributors');this.sql.exec('INSERT INTO tasks(id,language,kind,revision,context) VALUES (?,?,?,?,?)','synthetic-smoke-1','zh','context_review',REV,JSON.stringify({sentence:'我学习中文。',translation:'I study Chinese.',synthetic:true}));this.sql.exec("UPDATE config SET value='0' WHERE key='paused'")});return json({reset:true})}
   if(path==='/admin/registration'){if(typeof b.open!=='boolean')return json({error:'Expected open boolean'},400);this.sql.exec("UPDATE config SET value=? WHERE key='public_registration'",b.open?'1':'0');return json({open:b.open})}
   if(path==='/admin/pause'){if(typeof b.paused!=='boolean')return json({error:'Expected paused boolean'},400);this.sql.exec("UPDATE config SET value=? WHERE key='paused'",b.paused?'1':'0');return json({paused:b.paused})}
   if(b.action==='create'){
    const id=crypto.randomUUID(),token=crypto.randomUUID()+crypto.randomUUID();
    this.sql.exec('INSERT INTO contributors(id,token_hash,created_at) VALUES (?,?,?)',id,await hash(token),Date.now());
    return json({id,token,warning:'Save this token now. It cannot be retrieved later.'},201);
   }
   if(b.action==='revoke'&&typeof b.id==='string'&&b.id.length<=100){this.sql.exec('UPDATE contributors SET revoked=1 WHERE id=?',b.id);return json({revoked:true})}
   return json({error:'Expected create or revoke'},400);
  }
  if(path==='/'&&req.method==='GET'){
   const r=await queue.fetch(new Request(new URL('/progress',req.url)),{CONTRIBUTOR_DB:this.db});
   if(!r.ok)return r;return new Response(page(await r.json(),this.sql.exec("SELECT value FROM config WHERE key='public_registration'").toArray()[0]?.value==='1'),{headers:{...headers,'Content-Type':'text/html; charset=utf-8','Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'"}});
  }
  return queue.fetch(req,{CONTRIBUTOR_DB:this.db});
 }
}
export default {async fetch(req,env){const url=new URL(req.url);const smoke=url.pathname.startsWith('/smoke/');if(smoke){url.pathname=url.pathname.slice(6);if(!['/mcp','/admin/contributors','/admin/pause','/admin/reset-smoke','/admin/export'].includes(url.pathname))return json({error:'Not found'},404);req=new Request(url,req)}return env.CONTRIBUTOR_QUEUE.getByName(smoke?'mandarin-smoke-v1':'mandarin-pilot-v1').handle(req)}};
