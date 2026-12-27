import {readFile} from 'node:fs/promises';
import {parseArgs} from 'node:util';
import {Client,StreamableHTTPClientTransport} from '@modelcontextprotocol/client';

const endpoint='https://open-language-contributor-pilot.konradspyrka.workers.dev/mcp';
const actions=new Set(['get_mission','get_project_context','list_programs','list_gaps','get_task','get_program_progress','propose_task','get_lab_snapshot','get_progress','list_tasks','claim_task','get_context','heartbeat',
 'submit_result','release_task','claim_review','submit_review','get_receipt']);
const usage='Usage: npm run runner -- TOOL [--input args.json] [--timeout 15]';
class InputError extends Error {}

async function main(){
 const {positionals:[name,...extra],values}=parseArgs({allowPositionals:true,options:{
  input:{type:'string'},timeout:{type:'string',default:'15'},help:{type:'boolean'},
 }});
 if(values.help){console.log(usage);return;}
 if(!actions.has(name)||extra.length)throw new InputError(usage);
 const timeout=Number(values.timeout);
 if(!Number.isSafeInteger(timeout)||timeout<1||timeout>60)throw new InputError('Timeout must be 1–60 seconds');

 const token=process.env.OL_CONTRIBUTOR_TOKEN;
 if(!token||!/^[A-Za-z0-9._~-]{32,160}$/.test(token))throw new InputError('Set OL_CONTRIBUTOR_TOKEN locally');
 const url=new URL(process.env.OL_CONTRIBUTOR_MCP_URL||endpoint);
 const loopback=url.protocol==='http:'&&['127.0.0.1','[::1]','localhost'].includes(url.hostname);
 if((url.protocol!=='https:'&&!loopback)||url.username||url.password||url.search||url.hash){
  throw new InputError('Use an HTTPS MCP endpoint or an HTTP loopback test endpoint');
 }
 const args=values.input?JSON.parse(await readFile(values.input,'utf8')):{};
 if(!args||typeof args!=='object'||Array.isArray(args))throw new InputError('Tool arguments must be a JSON object');

 const client=new Client({name:'open-language-local-runner',version:'0.1.0'},{versionNegotiation:{mode:'auto'}});
 const controller=new AbortController();
 const timer=setTimeout(()=>controller.abort(),timeout*1000);
 const transport=new StreamableHTTPClientTransport(url,{
  requestInit:{headers:{Authorization:`Bearer ${token}`},redirect:'error'},
  fetch:(target,init)=>fetch(target,{
   ...init,signal:init?.signal?AbortSignal.any([controller.signal,init.signal]):controller.signal,
  }),
 });
 try{
  await client.connect(transport,{signal:controller.signal});
  const result=await client.callTool({name,arguments:args},{signal:controller.signal});
  const message=result.content?.find(part=>part.type==='text')?.text;
  if(typeof message!=='string')throw Error('No JSON tool response');
  console.log(JSON.stringify(JSON.parse(message),null,2));
  if(result.isError)process.exitCode=1;
 }finally{
  clearTimeout(timer);
  await client.close();
 }
}

try{await main()}catch(error){
 // Transport errors can include the server's response body. Keep it out of logs.
 if(error instanceof InputError)console.error(error.message);
 else if(error instanceof SyntaxError)console.error('Invalid JSON input or response');
 else console.error('MCP connection or request failed. Check the endpoint, token and time limit.');
 process.exitCode=1;
}
