import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {once} from 'node:events';
import {readFileSync} from 'node:fs';
import {createServer} from 'node:http';
import {DatabaseSync} from 'node:sqlite';
import test from 'node:test';
import {Client,StreamableHTTPClientTransport} from '@modelcontextprotocol/client';
import {Client as LegacyClient} from '@modelcontextprotocol/sdk/client/index.js';
import {StreamableHTTPClientTransport as LegacyTransport} from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import {modernMcp} from '../apps/contributor/modern-mcp.mjs';
import queue,{hash} from '../apps/contributor/worker.mjs';

test('modern and legacy SDK clients complete one isolated HTTP review lifecycle',async()=>{
 const sql=new DatabaseSync(':memory:');
 sql.exec(readFileSync(new URL('../apps/contributor/schema.sql',import.meta.url),'utf8'));
 const context=JSON.stringify({sentence:'我学习中文。',translation:'I study Chinese.',synthetic:true});
 sql.prepare('INSERT INTO tasks(id,language,kind,revision,context) VALUES (?,?,?,?,?)')
  .run('synthetic-1','zh','context_review','fixture-v1',context);
 const tokens=await Promise.all(['author','reviewer-a','reviewer-b'].map(async id=>{
  const token=randomBytes(32).toString('hex');
  sql.prepare('INSERT INTO contributors(id,token_hash,created_at) VALUES (?,?,?)').run(id,await hash(token),Date.now());
  return token;
 }));
 const db={prepare(query){return {bind(...args){
  const statement=sql.prepare(query);
  return {first:async()=>statement.get(...args)??null,all:async()=>({results:statement.all(...args)}),run:async()=>statement.run(...args)};
 }}}};
 let origin;
 const server=createServer(async(req,res)=>{
  try{
   const chunks=[];
   for await(const chunk of req)chunks.push(chunk);
   const body=chunks.length?Buffer.concat(chunks):undefined;
   const request=new Request(origin+req.url,{method:req.method,headers:req.headers,body});
   const response=await queue.fetch(request,{CONTRIBUTOR_DB:db,CONTRIBUTOR_MODERN_MCP:modernMcp});
   res.writeHead(response.status,Object.fromEntries(response.headers));
   res.end(Buffer.from(await response.arrayBuffer()));
  }catch{res.writeHead(500).end();}
 });
 server.listen(0,'127.0.0.1');
 await once(server,'listening');
 origin=`http://127.0.0.1:${server.address().port}`;

 const modernVersion='2026-07-28';
 const clients=[new Client({name:'modern-author',version:'1'},{versionNegotiation:{mode:{pin:modernVersion}}}),
  new LegacyClient({name:'legacy-reviewer',version:'1'}),
  new Client({name:'modern-reviewer',version:'1'},{versionNegotiation:{mode:{pin:modernVersion}}})];
 const url=new URL('/mcp',origin);
 const call=async(client,name,args={})=>{
  const result=await client.callTool({name,arguments:args});
  assert.equal(result.isError,false,`${name} failed`);
  return JSON.parse(result.content[0].text);
 };
 try{
  await Promise.all(clients.map((client,i)=>{
   const Transport=i===1?LegacyTransport:StreamableHTTPClientTransport;
   return client.connect(new Transport(url,{requestInit:{headers:{Authorization:`Bearer ${tokens[i]}`}}}));
  }));
  assert(clients[0].getDiscoverResult()?.supportedVersions.includes(modernVersion));
  assert((await clients[1].listTools()).tools.some(tool=>tool.name==='submit_review'));

  const task=await call(clients[0],'claim_task',{language:'zh'});
  assert.equal(task.task_id,'synthetic-1');
  const source_url='https://example.org/synthetic-fixture';
  const report=await call(clients[0],'submit_result',{task_id:task.task_id,lease_id:task.lease_id,revision:task.revision,
   verdict:'correct',explanation:'Synthetic lifecycle example for protocol testing.',suggestion:'',source_url});
  assert.equal(report.status,'review');
  for(const [index,reviewer] of clients.slice(1).entries()){
   const review=await call(reviewer,'claim_review',{language:'zh'});
   const result=await call(reviewer,'submit_review',{task_id:review.task_id,review_id:review.review_id,
    verdict:'agree',explanation:'Synthetic fixture verified by another test identity.',source_url});
   assert.equal(result.status,index===0?'review':'accepted');
  }
  const receipt=await call(clients[0],'get_receipt',{task_id:task.task_id});
  assert.equal(receipt.status,'accepted');
  assert.equal(receipt.submission_id,report.receipt);
  assert.equal(receipt.publication,'staged only');
 }finally{
  await Promise.allSettled(clients.map(client=>client.close()));
  const closed=once(server,'close');server.close();await closed;
  sql.close();
 }
});
