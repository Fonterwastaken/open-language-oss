import {readFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';
import {Client} from '@modelcontextprotocol/sdk/client/index.js';
import {StreamableHTTPClientTransport} from '@modelcontextprotocol/sdk/client/streamableHttp.js';
const base=(process.env.OL_CONTRIBUTOR_URL||'https://open-language-contributor-pilot.konradspyrka.workers.dev').replace(/\/$/,'');
const admin=process.env.OL_CONTRIBUTOR_ADMIN_TOKEN||readFileSync('.pilot-admin-token','utf8').trim();
function curlFetch(url,init={}){
 const req=new Request(url,init);
 return (async()=>{
  const cfg=['url = '+JSON.stringify(req.url),'request = '+JSON.stringify(req.method),...Array.from(req.headers,([k,v])=>'header = '+JSON.stringify(k+': '+v))];
  if(req.body)cfg.push('data = '+JSON.stringify(await req.text()));
  const p=spawnSync('curl',['-sS','--max-time','15','--config','-','--write-out','\n%{http_code}\n%{content_type}'],{input:cfg.join('\n')+'\n',encoding:'utf8'});
  if(p.status!==0)throw new Error('curl failed');
  const match=p.stdout.match(/\n(\d{3})\n([^\n]*)$/);if(!match)throw new Error('bad response');
  const status=Number(match[1]),body=p.stdout.slice(0,match.index);
  return new Response([204,205,304].includes(status)?null:body,{status,headers:{'content-type':match[2]||'application/json'}});
 })();
}
async function op(path,payload){const r=await curlFetch(base+path,{method:'POST',headers:{Authorization:'Bearer '+admin,'Content-Type':'application/json'},body:JSON.stringify(payload)});assert.ok(r.ok,'admin HTTP '+r.status);return r.json()}
const u=await op('/smoke/admin/contributors',{action:'create'});
const c=new Client({name:'Open Language SDK compatibility smoke',version:'1.0'});
try{
 const t=new StreamableHTTPClientTransport(new URL(base+'/smoke/mcp'),{requestInit:{headers:{Authorization:'Bearer '+u.token}},fetch:curlFetch});
 await c.connect(t);
 const list=await c.listTools();assert.ok(list.tools.find(x=>x.name==='claim_task'));
 const result=await c.callTool({name:'get_mission',arguments:{}});assert.equal(JSON.parse(result.content[0].text).project,'Open Language');
 console.log('Official MCP TypeScript SDK 1.32.3 client: initialize/listTools/callTool PASS');
 await c.close();
}finally{await op('/smoke/admin/contributors',{action:'revoke',id:u.id})}
