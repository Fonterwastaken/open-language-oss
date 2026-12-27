import {createServer} from 'node:http';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {randomBytes} from 'node:crypto';
import worker,{hash} from './worker.mjs';
import {modernMcp} from './modern-mcp.mjs';
import {loadLanguageCatalog} from './catalog.mjs';
// Three distinct demo identities so the COMPLETE lifecycle (claim -> submit ->
// two independent reviews -> receipt) can be exercised locally. The hosted
// pilot seeds real contributor identities server-side; here they are ephemeral
// unless demo tokens are supplied through the environment.
const tokenFor=(env,legacy)=>process.env[env]||(legacy?process.env.OL_CONTRIBUTOR_TOKEN:null)||randomBytes(32).toString('hex');
const identities=[
 ['author',tokenFor('OL_DEMO_AUTHOR_TOKEN',true)],
 ['reviewer-a',tokenFor('OL_DEMO_REVIEWER_A_TOKEN')],
 ['reviewer-b',tokenFor('OL_DEMO_REVIEWER_B_TOKEN')],
];
const languageCatalog=await loadLanguageCatalog().catch(()=>null);
const sql=new DatabaseSync(':memory:');
sql.exec(readFileSync(new URL('./schema.sql',import.meta.url),'utf8'));
for(const [id,token] of identities)sql.prepare('INSERT INTO contributors(id,token_hash,created_at) VALUES (?,?,?)').run(id,await hash(token),Date.now());
sql.prepare('INSERT INTO tasks(id,language,kind,revision,context) VALUES (?,?,?,?,?)').run('demo-1','es','unit_review','demo-v1',JSON.stringify({form:'hola',gloss:'hello',objective:'Review this original demo fixture. This is not a real project submission.'}));
if(process.env.OL_LANGUAGE_TASKS==='1'&&languageCatalog){for(const seed of languageCatalog.taskSeeds)sql.prepare('INSERT INTO tasks(id,language,kind,priority,revision,context) VALUES (?,?,?,?,?,?)').run(seed.id,seed.language,seed.kind,seed.priority,seed.revision,JSON.stringify(seed.context));}
const db={prepare(q){return {bind(...args){const s=sql.prepare(q);return {first:async()=>s.get(...args)??null,all:async()=>({results:s.all(...args)}),run:async()=>s.run(...args)}}}}};
const port=Number(process.env.PORT||8788);
createServer(async(req,res)=>{try{
 const chunks=[];let total=0;for await(const c of req){total+=c.length;if(total>24576){res.writeHead(413);res.end();return}chunks.push(c)}
 const body=chunks.length?Buffer.concat(chunks):undefined;
 const r=await worker.fetch(new Request('http://127.0.0.1:'+port+req.url,{method:req.method,headers:req.headers,body}),{CONTRIBUTOR_DB:db,CONTRIBUTOR_MODERN_MCP:modernMcp,LANGUAGE_CATALOG:languageCatalog});
 res.writeHead(r.status,Object.fromEntries(r.headers));res.end(Buffer.from(await r.arrayBuffer()));
}catch{res.writeHead(500);res.end()}}).listen(port,'127.0.0.1',()=>console.log('Local synthetic contributor MCP: http://127.0.0.1:'+port+'/mcp\n'
 +'Demo identities (local only, do not share beyond this machine):\n'
 +identities.map(([id,t])=>`  ${id}: ${t}`).join('\n')
 +'\nRun the full lifecycle demo with: npm run contributor:demo'
 + (languageCatalog?'\nLanguage catalog loaded for read-only program/gap tools.':'\nLanguage catalog unavailable; build first for language tools.')
 + (process.env.OL_LANGUAGE_TASKS==='1'?'\nSeeded generated gap tasks as available work.':'\nSet OL_LANGUAGE_TASKS=1 to seed generated gap tasks.')));
