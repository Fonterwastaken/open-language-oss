import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import worker,{hash} from '../deploy/contributor/worker.mjs';
function adapter(){
 const db=new DatabaseSync(':memory:');db.exec(readFileSync(new URL('../migrations/contributor/0001_queue.sql',import.meta.url),'utf8'));
 return {db,prepare(sql){return {bind(...args){const s=db.prepare(sql);return {first:async()=>s.get(...args)??null,all:async()=>({results:s.all(...args)}),run:async()=>s.run(...args)}}}}};
}
async function fixture(n=4){
 const DB=adapter();for(let i=0;i<n;i++)DB.db.prepare('INSERT INTO tasks(id,language,kind,revision,context) VALUES (?,?,?,?,?)').run('task'+i,'zh','context_review','v1',JSON.stringify({sentence:'我学习中文。',translation:'I study Chinese.'}));
 const tokens=[];for(let i=0;i<60;i++){let token='test-token-' + String(i).padStart(40,'0');tokens.push(token);DB.db.prepare('INSERT INTO contributors(id,token_hash,created_at) VALUES (?,?,?)').run('c'+i,await hash(token),Date.now())}
 const make=(token,body,headers={})=>worker.fetch(new Request('https://pilot.example/mcp',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+token,...headers},body:JSON.stringify(body)}),{CONTRIBUTOR_DB:DB});
 const call=async(i,name,args={})=>{const r=await make(tokens[i],{jsonrpc:'2.0',id:1,method:'tools/call',params:{name,arguments:args}});assert.equal(r.status,200);const v=(await r.json()).result;return {...JSON.parse(v.content[0].text),error:v.isError}};
 return {DB,tokens,make,call};
}
const source_url='https://www.example.org/dictionary';
const report=q=>({task_id:q.task_id,lease_id:q.lease_id,revision:q.revision,verdict:'correct',explanation:'Meaning and grammar match the supplied original.',suggestion:'',source_url});
const review=q=>({task_id:q.task_id,review_id:q.review_id,verdict:'agree',explanation:'Independently checked the Mandarin context and translation.',source_url});
test('MCP handshake, request validation, auth and Origin',async()=>{
 const {tokens,make}=await fixture();
 const r=await make(tokens[0],{jsonrpc:'2.0',id:1,method:'initialize',params:{protocolVersion:'2025-11-25'}});assert.equal((await r.json()).result.protocolVersion,'2025-11-25');
 assert.equal((await make('no',{jsonrpc:'2.0',id:2,method:'tools/list'})).status,401);
 assert.equal((await make(tokens[0],{jsonrpc:'2.0',id:2,method:'tools/list'},{Origin:'https://malicious.test'})).status,403);
 assert.equal((await make(tokens[0],{jsonrpc:'2.0',method:'notifications/initialized'})).status,202);
 assert.equal((await make(tokens[0],{jsonrpc:'2.0',id:2,method:'tools/list'},{'MCP-Protocol-Version':'bad'})).status,400);
});
test('50 simultaneous claims, atomic and one per contributor',async()=>{
 const {call}=await fixture(20);
 const results=await Promise.all(Array.from({length:50},(_,i)=>call(i,'claim_task')));
 const ids=results.filter(r=>r.task_id).map(r=>r.task_id);
 assert.equal(ids.length,20);assert.equal(new Set(ids).size,20);
 const i=results.findIndex(r=>r.task_id);const repeat=await call(i,'claim_task');assert.equal(repeat.lease_id,results[i].lease_id);
});
test('lease isolation, exact revision, schema, idempotency, independent review and staged receipt',async()=>{
 const {call}=await fixture(1);
 const q=await call(0,'claim_task');
 assert.equal((await call(1,'get_context',{task_id:q.task_id,lease_id:q.lease_id})).error,true);
 assert.equal((await call(0,'submit_result',{...report(q),revision:'wrong'})).error,true);
 assert.equal((await call(0,'submit_result',{...report(q),source_url:'http://localhost'})).error,true);
 assert.equal((await call(0,'submit_result',{...report(q),ignored:true})).error,true);
 const sub=await call(0,'submit_result',report(q));assert.equal(sub.status,'review');
 assert.equal((await call(0,'submit_result',report(q))).receipt,sub.receipt);
 assert.equal((await call(0,'submit_result',{...report(q),suggestion:'changed'})).error,true);
 assert.equal((await call(0,'claim_review')).task,null);
 const r1=await call(1,'claim_review');assert.equal(r1.task_id,q.task_id);
 assert.equal((await call(1,'claim_review')).review_id,r1.review_id);
 assert.equal((await call(2,'submit_review',review(r1))).error,true);
 assert.equal((await call(1,'submit_review',review(r1))).status,'review');
 assert.equal((await call(1,'claim_review')).task,null);
 const r2=await call(2,'claim_review');assert.equal(r2.task_id,q.task_id);
 assert.equal((await call(2,'submit_review',review(r2))).status,'accepted');
 assert.equal((await call(0,'get_receipt',{task_id:q.task_id})).publication,'staged only');
});
test('disagreement, stale review, expiry/requeue and kill switch',async()=>{
 const {call,DB}=await fixture(2);
 const q=await call(0,'claim_task');DB.db.prepare('UPDATE tasks SET expires=0 WHERE id=?').run(q.task_id);
 assert.equal((await call(0,'submit_result',report(q))).error,true);
 const reassigned=await call(1,'claim_task');assert.equal(reassigned.task_id,q.task_id);assert.notEqual(reassigned.lease_id,q.lease_id);
 await call(1,'submit_result',report(reassigned));
 const r=await call(2,'claim_review');DB.db.prepare('UPDATE tasks SET review1_expires=0 WHERE id=?').run(q.task_id);
 assert.equal((await call(2,'submit_review',review(r))).error,true);
 const r2=await call(3,'claim_review');assert.equal(r2.task_id,q.task_id);
 assert.equal((await call(3,'submit_review',{...review(r2),verdict:'uncertain'})).status,'quarantined');
 DB.db.prepare("UPDATE config SET value='1' WHERE key='paused'").run();
 assert.equal((await call(4,'claim_task')).error,true);
});
test('revocation and rate limiting',async()=>{
 const {DB,tokens,make,call}=await fixture(1);
 DB.db.prepare("UPDATE contributors SET revoked=1 WHERE id='c0'").run();
 const msg={jsonrpc:'2.0',id:2,method:'tools/list'};
 assert.equal((await make(tokens[0],msg)).status,401);
 for(let i=0;i<30;i++)assert.equal((await make(tokens[1],msg)).status,200);
 assert.equal((await make(tokens[1],msg)).status,401);
});
test('language filters validate optional fields and preserve single active lease',async()=>{
 const {DB,call}=await fixture(2);
 DB.db.prepare("UPDATE tasks SET language='ja' WHERE id='task0'").run();
 assert.equal((await call(0,'claim_task',{language:'invalid'})).error,true);
 const q=await call(0,'claim_task',{language:'ja'});assert.equal(q.language,'ja');
 assert.equal((await call(0,'claim_task',{language:'zh'})).task_id,q.task_id);
 assert.equal((await call(1,'list_tasks',{language:'ja'})).tasks.length,0);
 const q2=await call(1,'claim_task',{language:'zh'});assert.equal(q2.language,'zh');
});
test('heartbeat never crosses absolute lease ceiling',async()=>{
 const {DB,call}=await fixture(1);const q=await call(0,'claim_task');
 const t=Date.now();DB.db.prepare("UPDATE tasks SET lease_started=?,expires=? WHERE id=?").run(t-29*60000,t+1000,q.task_id);
 const res=await call(0,'heartbeat',{task_id:q.task_id,lease_id:q.lease_id});assert.ok(res.expires_at<=t+60000);
});
