import {createMcpHandler,isLegacyRequest,Server} from '@modelcontextprotocol/server';

export async function modernMcp(req,body,{serverInfo,instructions,tools,callTool}){
 if(await isLegacyRequest(req,body))return null;

 const handler=createMcpHandler(()=>{
  const server=new Server(serverInfo,{instructions,capabilities:{tools:{listChanged:false}}});
  server.setRequestHandler('tools/list',async()=>({tools}));
  server.setRequestHandler('tools/call',async({params})=>callTool(params.name,params.arguments));
  return server;
 },{
  legacy:'reject',
  onerror:error=>console.error(JSON.stringify({event:'contributor_mcp_failed',name:error?.name||'Error'})),
 });
 try{
  const response=await handler.fetch(req,{parsedBody:body});
  const headers=new Headers(response.headers);
  headers.set('Cache-Control','no-store');
  headers.set('X-Content-Type-Options','nosniff');
  return new Response(response.body,{status:response.status,headers});
 }finally{
  await handler.close();
 }
}
