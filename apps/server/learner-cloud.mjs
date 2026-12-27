// Runtime-neutral Web API + D1 interface. No email, password, raw answer or audio storage.
const SESSION='__Host-ol_session', TTL=30*86400, MAX=900000;
const empty=()=>({events:[],sessions:[],captures:[],assessmentExposures:[]});
const encode=new TextEncoder();
const hash=async s=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',encode.encode(s))),b=>b.toString(16).padStart(2,'0')).join('');
const secret=()=>Array.from(crypto.getRandomValues(new Uint8Array(32)),b=>b.toString(16).padStart(2,'0')).join('');
const secretOK=s=>typeof s==='string'&&/^[a-f0-9]{64}$/.test(s);
const cookie=(value,age=TTL)=>SESSION+'='+value+'; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age='+age;
const reply=(status,data,setCookie)=>Response.json(data,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff',...(setCookie?{'Set-Cookie':setCookie}:{})}});
const sql=(db,q,...args)=>db.prepare(q).bind(...args);
const canonical=v=>v===null||typeof v!=='object'?JSON.stringify(v):Array.isArray(v)?'['+v.map(canonical).join(',')+']':'{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+canonical(v[k])).join(',')+'}';
function uniqueMerge(a,b,key){
 const rows=new Map(a.map(r=>[key(r),r]));
 for(const r of b){const id=key(r),old=rows.get(id);if(old&&canonical(old)!==canonical(r))throw Error('Conflicting progress record. Nothing was overwritten.');rows.set(id,r)}
 return [...rows.values()]
}
function merge(a,b){
 const captures=new Map(a.captures.map(c=>[c.unitId,c]));
 for(const c of b.captures){const old=captures.get(c.unitId);if(!old||c.at<old.at)captures.set(c.unitId,c)}
 return {events:uniqueMerge(a.events,b.events,e=>e.id),sessions:uniqueMerge(a.sessions,b.sessions,s=>s.id),captures:[...captures.values()],assessmentExposures:[...new Set([...a.assessmentExposures,...b.assessmentExposures])]}
}
async function body(req){
 if(!/^application\/json(?:;|$)/i.test(req.headers.get('Content-Type')||''))throw Error('Expected JSON');
 const reader=req.body?.getReader();if(!reader)throw Error('Missing request body');
 const chunks=[];let n=0;
 try{for(;;){const {done,value}=await reader.read();if(done)break;n+=value.byteLength;if(n>MAX+4096){await reader.cancel();throw Error('Request too large')}chunks.push(value)}}finally{reader.releaseLock()}
 const bytes=new Uint8Array(n);let at=0;for(const c of chunks){bytes.set(c,at);at+=c.length}
 return JSON.parse(new TextDecoder().decode(bytes));
}
export function normalizeCloudSnapshot(raw,pack,readBackup,now=Date.now(),verifyReview=()=>false){
 if(!raw||typeof raw!=='object'||Array.isArray(raw)||Object.keys(raw).some(k=>!['events','sessions','captures','assessmentExposures'].includes(k)))throw Error('Invalid progress snapshot');
 if(!Array.isArray(raw.events)||raw.events.length>3000||!Array.isArray(raw.sessions)||raw.sessions.length>3000||!Array.isArray(raw.captures)||!Array.isArray(raw.assessmentExposures))throw Error('Progress exceeds beta storage limits');
 if(raw.captures.some(c=>!c||typeof c!=='object'||Object.keys(c).some(k=>!['unitId','at'].includes(k))))throw Error('Invalid saved vocabulary fields');
 const b=readBackup({schemaVersion:2,packId:pack.id,events:raw.events,captures:raw.captures,assessmentExposures:raw.assessmentExposures},pack,undefined,now);
 const canVerify=typeof verifyReview==='function'?verifyReview:()=>false;
 if(b.events.some(e=>e.humanReview&&!canVerify(e)))throw Error('Unverified human-review attestation. Nothing was imported.');
 const ids=new Set(b.events.map(e=>e.id)),allowed=['id','endedAt','policy','endReason','attempts','independent','assisted','notMatched','unverified','newDemonstrated','activeMs','mode'];
 const policies=['foundation-1','acquisition-2','acquisition-3','acquisition-4','acquisition-5','control-1'];
 const sessions=raw.sessions.map(s=>{
   if(!s||typeof s!=='object'||Object.keys(s).some(k=>!allowed.includes(k))||!ids.has(s.id)||!Number.isSafeInteger(s.endedAt)||s.endedAt<0||s.endedAt>now+86400000||!Number.isFinite(s.activeMs)||s.activeMs<0||s.activeMs>14400000||!Number.isInteger(s.attempts)||s.attempts<1||s.attempts>60||!['practice','placement','assessment'].includes(s.mode)||!policies.includes(s.policy)||(s.endReason!==undefined&&!['planned','manual','exhausted'].includes(s.endReason)))throw Error('Invalid session record');
   for(const k of ['independent','assisted','notMatched','newDemonstrated'])if(!Number.isInteger(s[k])||s[k]<0||s[k]>1000)throw Error('Invalid session counts');
   if(s.unverified!==undefined&&(!Number.isInteger(s.unverified)||s.unverified<0||s.unverified>s.attempts))throw Error('Invalid session counts');
   return s
 });
 const result={events:b.events,sessions:uniqueMerge([],sessions,s=>s.id),captures:b.captures,assessmentExposures:b.assessmentExposures};
 if(encode.encode(JSON.stringify(result)).length>MAX)throw Error('Progress exceeds beta storage limits. Export a local backup.');
 return result
}

const PAGE=200,MAX_BATCH_BYTES=85000;
function recordsOf(s){
 return [...s.events.map(value=>({kind:'event',key:value.id,value})),...s.sessions.map(value=>({kind:'session',key:value.id,value})),...s.captures.map(value=>({kind:'capture',key:value.unitId+'|'+value.at,value})),...s.assessmentExposures.map(value=>({kind:'exposure',key:value,value}))];
}
function encodedRows(records){return JSON.stringify(records.map(r=>({kind:r.kind,key:r.key,payload:canonical(r.value)})))}
function splitRows(rows){const out=[];let chunk=[];for(const row of rows){const next=[...chunk,row];if(chunk.length&&(next.length>PAGE||encode.encode(encodedRows(next)).length>MAX_BATCH_BYTES)){out.push(chunk);chunk=[]}chunk.push(row);if(encode.encode(encodedRows(chunk)).length>MAX_BATCH_BYTES)throw Error('Sync record exceeds safe storage batch')}if(chunk.length)out.push(chunk);return out}
const insertRows="INSERT INTO learner_progress_records(account_id,kind,record_key,payload) SELECT ?,json_extract(value,'$.kind'),json_extract(value,'$.key'),json_extract(value,'$.payload') FROM json_each(?) WHERE 1 ON CONFLICT(account_id,kind,record_key) DO UPDATE SET payload=excluded.payload";
async function migrated(db,id){return !!await sql(db,'SELECT account_id FROM learner_sync_v2 WHERE account_id=?',id).first()}
async function ensureV2(db,id,pack,readBackup,now,verifyReview){
 if(await migrated(db,id))return;
 for(let attempt=0;attempt<5;attempt++){
  const old=await sql(db,'SELECT snapshot,revision FROM learner_accounts WHERE id=?',id).first();if(!old)throw Error('Account no longer exists');
  const snapshot=normalizeCloudSnapshot(JSON.parse(old.snapshot),pack,readBackup,now,verifyReview);
  const rows=recordsOf(snapshot);
  const guard=" AND EXISTS(SELECT 1 FROM learner_accounts WHERE id=? AND revision=?) AND NOT EXISTS(SELECT 1 FROM learner_sync_v2 WHERE account_id=?)";
  const guarded=insertRows.replace("WHERE 1","WHERE 1"+guard);
  const stmts=splitRows(rows).map(chunk=>sql(db,guarded,id,encodedRows(chunk),id,old.revision,id));
  stmts.push(sql(db,'INSERT INTO learner_sync_v2(account_id) SELECT id FROM learner_accounts WHERE id=? AND revision=? ON CONFLICT(account_id) DO NOTHING',id,old.revision));
  await db.batch(stmts);if(await migrated(db,id))return;
 }
 throw Error('Concurrent migration. Retry sync.');
}
async function normalizeChunk(db,id,records,pack,readBackup,now,verifyReview){
 if(!Array.isArray(records)||records.length>PAGE)throw Error('Invalid sync batch');
 const snapshot=empty(),seen=new Set();
 for(const r of records){
  if(!r||typeof r!=='object'||Object.keys(r).some(k=>!['kind','key','value'].includes(k))||typeof r.key!=='string'||!r.key||r.key.length>512||seen.has(r.kind+'|'+r.key))throw Error('Invalid or duplicate sync record');
  seen.add(r.kind+'|'+r.key);
  if(r.kind==='event'&&r.key===r.value?.id)snapshot.events.push(r.value);
  else if(r.kind==='session'&&r.key===r.value?.id)snapshot.sessions.push(r.value);
  else if(r.kind==='capture'&&r.key===r.value?.unitId+'|'+r.value?.at)snapshot.captures.push(r.value);
  else if(r.kind==='exposure'&&r.key===r.value)snapshot.assessmentExposures.push(r.value);
  else throw Error('Invalid sync record key');
 }
 const sessionIds=snapshot.sessions.map(s=>s.id).filter(k=>!snapshot.events.some(e=>e.id===k));
 const refs=sessionIds.length?(await sql(db,"SELECT payload FROM learner_progress_records WHERE account_id=? AND kind='event' AND record_key IN (SELECT value FROM json_each(?))",id,JSON.stringify(sessionIds)).all()).results.map(r=>JSON.parse(r.payload)):[];
 const normalized=normalizeCloudSnapshot({...snapshot,events:[...snapshot.events,...refs]},pack,readBackup,now,verifyReview);
 // Validation checks all related events, but only the caller's chunk is inserted.
 const allowed=new Set(records.map(r=>r.kind+'|'+r.key));
 const out=recordsOf(normalized).filter(r=>allowed.has(r.kind+'|'+r.key));
 if(out.length!==records.length)throw Error('Invalid sync record contents');
 return out;
}

export function cloudHandler({db,pack,readBackup,validateActivity,clock=Date.now,verifyReview}){
 const now=()=>clock();
 const find=async req=>{
  const token=(req.headers.get('Cookie')||'').split(';').map(x=>x.trim()).find(x=>x.startsWith(SESSION+'='))?.slice(SESSION.length+1);
  if(!secretOK(token))return null;
  const h=await hash(token),row=await sql(db,'SELECT a.id AS id FROM learner_accounts a JOIN learner_sessions s ON a.id=s.account_id WHERE s.token_hash=? AND s.expires_at>?',h,now()).first();
  return row?{id:row.id,h}:null
 };
 async function rate(req,kind,max){
  const hour=Math.floor(now()/3600000),ip=req.headers.get('CF-Connecting-IP')||'unknown';
  const bucket=await hash(kind+':'+hour+':'+ip);
  await sql(db,'DELETE FROM learner_rate WHERE expires_at<?',now()).run();
  const row=await sql(db,'INSERT INTO learner_rate(bucket,expires_at,attempts) VALUES(?,?,1) ON CONFLICT(bucket) DO UPDATE SET attempts=attempts+1 RETURNING attempts',bucket,(hour+2)*3600000).first();
  return row&&row.attempts<=max
 }
 async function makeSession(id){
  const token=secret(),h=await hash(token);
  await db.batch([sql(db,'DELETE FROM learner_sessions WHERE expires_at<?',now()),sql(db,'INSERT INTO learner_sessions(token_hash,account_id,expires_at) VALUES(?,?,?)',h,id,now()+TTL*1000)]);
  return cookie(token)
 }
 return async req=>{
  const path=new URL(req.url).pathname.replace(/^\/api\/learner\/?/,'').replace(/\/$/,'');
  const method=req.method;
  if(path==='health'&&method==='GET'){let syncVersion=1;if(db)try{await db.prepare('SELECT account_id FROM learner_sync_v2 LIMIT 1').bind().first();await db.prepare('SELECT seq FROM learner_progress_records LIMIT 1').bind().first();syncVersion=2}catch{}let activitySync=false;if(db&&validateActivity)try{await db.prepare('SELECT account_id FROM learner_activity_consent LIMIT 1').bind().first();await db.prepare('SELECT seq FROM learner_activity_records LIMIT 1').bind().first();activitySync=true}catch{}return reply(200,{available:!!db,syncVersion,activitySync})}
  if(!db)return reply(503,{error:'Cloud accounts are not available here.'});
  if(method!=='GET'&&(method!=='POST'||req.headers.get('Origin')!==new URL(req.url).origin))return reply(403,{error:'Same-origin request required'});
  try{
   const account=await find(req);
   if(path==='session'&&method==='GET')return reply(200,{accountId:account?.id??null});
   if(path==='register'&&method==='POST'){
    if(account)return reply(409,{error:'Already signed in'});
    if(!await rate(req,'register',8))return reply(429,{error:'Too many account requests. Try later.'});
    const data=await body(req);if(data?.consent!==true)return reply(400,{error:'Consent required'});
    const recoveryKey=secret(),id=crypto.randomUUID(),token=secret();
    await db.batch([sql(db,'INSERT INTO learner_accounts(id,recovery_hash,created_at) VALUES(?,?,?)',id,await hash(recoveryKey),now()),sql(db,'INSERT INTO learner_sessions(token_hash,account_id,expires_at) VALUES(?,?,?)',await hash(token),id,now()+TTL*1000)]);
    return reply(201,{accountId:id,recoveryKey},cookie(token));
   }
   if(path==='login'&&method==='POST'){
    if(account)return reply(409,{error:'Sign out first'});
    if(!await rate(req,'login',30))return reply(429,{error:'Too many login requests. Try later.'});
    const data=await body(req);if(!secretOK(data?.recoveryKey))return reply(401,{error:'Recovery key not recognized'});
    const row=await sql(db,'SELECT id FROM learner_accounts WHERE recovery_hash=?',await hash(data.recoveryKey)).first();
    if(!row)return reply(401,{error:'Recovery key not recognized'});
    return reply(200,{accountId:row.id},await makeSession(row.id));
   }
   if(!account)return reply(401,{error:'Sign in to sync progress'});
   if(path==='logout'&&method==='POST'){await sql(db,'DELETE FROM learner_sessions WHERE token_hash=?',account.h).run();return reply(200,{ok:true},cookie('',0))}
   if(path==='delete'&&method==='POST'){
    const data=await body(req);if(data?.confirm!==true||data?.accountId!==account.id)return reply(400,{error:'Deletion confirmation required'});
    await db.batch([sql(db,'DELETE FROM learner_sessions WHERE account_id=?',account.id),sql(db,'DELETE FROM learner_accounts WHERE id=?',account.id)]);
    return reply(200,{deleted:true},cookie('',0))
   }


   if(path==='activity-sync'&&method==='POST'){
    if(!validateActivity)return reply(503,{error:'Activity sync is unavailable'});
    let data;try{data=await body(req)}catch{return reply(400,{error:'Invalid activity request'})}if(data?.accountId!==account.id)return reply(409,{error:'Account changed'});
    let consent=await sql(db,'SELECT generation FROM learner_activity_consent WHERE account_id=?',account.id).first();
    if(data.action==='status')return reply(200,{accountId:account.id,generation:consent?.generation??null});
    if(data.action==='enable'){
     if(data.consent!==true)return reply(400,{error:'Separate activity consent required'});
     await sql(db,'INSERT INTO learner_activity_consent(account_id,generation,consented_at) VALUES(?,?,?) ON CONFLICT(account_id) DO NOTHING',account.id,crypto.randomUUID(),now()).run();
     consent=await sql(db,'SELECT generation FROM learner_activity_consent WHERE account_id=?',account.id).first();
     return reply(200,{accountId:account.id,generation:consent?.generation??null});
    }
    if(data.action==='revoke'){
     if(data.confirm!==true)return reply(400,{error:'Confirm removal of cloud activity history'});
     await sql(db,'DELETE FROM learner_activity_consent WHERE account_id=?',account.id).run();
     return reply(200,{accountId:account.id,generation:null});
    }
    if(!consent||data.generation!==consent.generation)return reply(409,{error:'Activity sync consent changed. Local records are preserved.'});
    if(data.action==='push'){
     let incoming;try{
      if(!Array.isArray(data.records)||data.records.length>PAGE)throw Error('Invalid activity batch');
      incoming=data.records.map(r=>validateActivity(r,now()));if(new Set(incoming.map(r=>r.kind+'|'+r.key)).size!==incoming.length)throw Error('Duplicate activity record');
      if(encode.encode(encodedRows(incoming)).length>MAX_BATCH_BYTES)throw Error('Activity batch exceeds limit');
     }catch(e){return reply(400,{error:e.message||'Invalid activity data'})}
     const insert=insertRows.replaceAll('learner_progress_records','learner_activity_records').replace('WHERE 1','WHERE EXISTS(SELECT 1 FROM learner_activity_consent WHERE account_id=? AND generation=?)');
     try{if(incoming.length)await sql(db,insert,account.id,encodedRows(incoming),account.id,consent.generation).run()}catch{return reply(409,{error:'Conflicting activity batch. No records overwritten.'})}
     const current=await sql(db,'SELECT generation FROM learner_activity_consent WHERE account_id=?',account.id).first();if(current?.generation!==consent.generation)return reply(409,{error:'Activity consent changed'});
     return reply(200,{accountId:account.id,accepted:incoming.length});
    }
    if(data.action==='pull'){
     const cursor=data.cursor??0;if(!Number.isSafeInteger(cursor)||cursor<0)return reply(400,{error:'Invalid cursor'});
     const rows=(await sql(db,'SELECT seq,kind,record_key,payload FROM learner_activity_records WHERE account_id=? AND seq>? AND EXISTS(SELECT 1 FROM learner_activity_consent WHERE account_id=? AND generation=?) ORDER BY seq LIMIT ?',account.id,cursor,account.id,consent.generation,PAGE+1).all()).results;
     const current=await sql(db,'SELECT generation FROM learner_activity_consent WHERE account_id=?',account.id).first();if(current?.generation!==consent.generation)return reply(409,{error:'Activity consent changed'});
     const page=rows.slice(0,PAGE);return reply(200,{accountId:account.id,records:page.map(r=>({kind:r.kind,key:r.record_key,value:JSON.parse(r.payload)})),cursor:page.at(-1)?.seq??cursor,more:rows.length>PAGE});
    }
    return reply(400,{error:'Unknown activity action'});
   }

   if(path==='sync-v2'&&method==='POST'){
    let data;try{data=await body(req);if(data?.accountId!==account.id)return reply(409,{error:'Account changed. Nothing was uploaded.'});if(!['push','pull'].includes(data.action))throw Error('Invalid sync action');}catch(e){return reply(400,{error:e.message})}
    try{await ensureV2(db,account.id,pack,readBackup,now(),verifyReview)}catch(e){return reply(503,{error:'Sync upgrade unavailable. Local progress stays on this device.'})}
    if(data.action==='push'){
     let incoming;try{incoming=await normalizeChunk(db,account.id,data.records,pack,readBackup,now(),verifyReview)}catch(e){return reply(400,{error:e.message||'Invalid sync records'})}
     try{if(incoming.length){const encoded=encodedRows(incoming);if(encode.encode(encoded).length>MAX_BATCH_BYTES)throw Error('Batch exceeds storage limit');await sql(db,insertRows,account.id,encoded).run()}}catch(e){return reply(409,{error:'Conflicting or unavailable progress batch. No records in this batch were overwritten.'})}
     return reply(200,{accountId:account.id,accepted:incoming.length});
    }
    const cursor=data.cursor??0;if(!Number.isSafeInteger(cursor)||cursor<0)return reply(400,{error:'Invalid sync cursor'});
    const rows=(await sql(db,'SELECT seq,kind,record_key,payload FROM learner_progress_records WHERE account_id=? AND seq>? ORDER BY seq LIMIT ?',account.id,cursor,PAGE+1).all()).results;
    const page=rows.slice(0,PAGE);return reply(200,{accountId:account.id,records:page.map(r=>({kind:r.kind,key:r.record_key,value:JSON.parse(r.payload)})),cursor:page.at(-1)?.seq??cursor,more:rows.length>PAGE});
   }
   if(path==='sync'&&method==='POST'){
    if(await migrated(db,account.id).catch(()=>false))return reply(409,{error:'Update Open Language before syncing. Local progress is preserved.'});
    let incoming;
    try{const data=await body(req);if(data?.accountId!==account.id)return reply(409,{error:'Account changed. Nothing was uploaded.'});incoming=normalizeCloudSnapshot(data.snapshot,pack,readBackup,now(),verifyReview)}catch(e){return reply(400,{error:e.message||'Invalid progress'})}
    for(let i=0;i<5;i++){
     const row=await sql(db,'SELECT snapshot,revision FROM learner_accounts WHERE id=?',account.id).first();
     if(!row)return reply(401,{error:'Account no longer exists'});
     let merged;try{merged=normalizeCloudSnapshot(merge(JSON.parse(row.snapshot),incoming),pack,readBackup,now(),verifyReview)}catch(e){return reply(409,{error:e.message||'Progress conflict'})}
     const json=JSON.stringify(merged);
     if(json===row.snapshot)return reply(200,{accountId:account.id,snapshot:merged});
     let updated;try{updated=await sql(db,'UPDATE learner_accounts SET snapshot=?,revision=revision+1 WHERE id=? AND revision=? AND NOT EXISTS(SELECT 1 FROM learner_sync_v2 WHERE account_id=?)',json,account.id,row.revision,account.id).run()}catch(e){if(!String(e).includes('no such table'))throw e;updated=await sql(db,'UPDATE learner_accounts SET snapshot=?,revision=revision+1 WHERE id=? AND revision=?',json,account.id,row.revision).run()}
     if(updated.meta?.changes===1)return reply(200,{accountId:account.id,snapshot:merged})
    }
    return reply(409,{error:'Concurrent update. Retry sync.'})
   }
   return reply(404,{error:'Not found'});
  }catch{return reply(503,{error:'Account service temporarily unavailable. Local progress stays on this device.'})}
 }
}
