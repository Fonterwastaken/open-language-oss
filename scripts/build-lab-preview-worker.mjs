import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { resolve } from 'node:path';
const files = [
  "apps/lab-explorer/index.html",
  "apps/lab-explorer/snapshot.json",
  "docs/OPEN-LANGUAGE-LAB.md",
  "docs/MCP-LAUNCH-PACKAGE.md",
  "docs/LANGUAGE-FACTORY.md",
  "docs/MCP-ONBOARDING.md",
  "docs/CONTRIBUTOR-LANGUAGE-TASKS.md",
  "docs/SEMANTIC-RESOURCES.md",
  "docs/TASK-AUDIT.md",
  "docs/PHASE4-TEN-ASSIGNMENTS.md",
  "LICENSE",
  "NOTICE",
  "CONTENT-LICENSE.md",
  "corpora/derived/ud-es-gsd.json"
];
const root = resolve(process.argv[2] || '.');
const output = process.argv[3] || '/tmp/open-language-lab-preview.mjs';
const revision = process.argv[4] || 'local-preview';
const assets = Object.fromEntries(files.map(path => ['/'+path, [
 path.endsWith('.html')?'text/html; charset=utf-8':path.endsWith('.json')?'application/json; charset=utf-8':'text/plain; charset=utf-8',
 readFileSync(resolve(root,path),'utf8')]]));
const snapshot = JSON.parse(assets['/apps/lab-explorer/snapshot.json'][1]);
if (!snapshot.synthetic || !snapshot.readOnly || !snapshot.noLearnerData || !Array.isArray(snapshot.activity) || snapshot.activity.length) throw Error('Refusing non-synthetic or active snapshot');
const html = assets['/apps/lab-explorer/index.html'][1];
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>"'sha256-"+createHash('sha256').update(m[1]).digest('base64')+"'");
if (!scripts.length) throw Error('No inline script available for strict CSP');
const health = {ok:true, mode:'read-only synthetic Lab preview', revision, readOnly:true, synthetic:true, noLearnerData:true, hostedContributorRegistration:false, externalContributors:0};
const headers = {'Cache-Control':'no-store','Content-Security-Policy':"default-src 'none'; script-src "+scripts.join(' ')+"; style-src 'unsafe-inline'; connect-src 'self'; img-src 'self' data:; base-uri 'none'; object-src 'none'; frame-ancestors 'none'",'X-Content-Type-Options':'nosniff','X-Robots-Tag':'noindex, nofollow','Referrer-Policy':'no-referrer'};
const code = 'const assets='+JSON.stringify(assets)+';\nconst headers='+JSON.stringify(headers)+';\nconst health='+JSON.stringify(health)+';\n'+"export default { async fetch(request) {\n const path = new URL(request.url).pathname;\n const head = request.method === 'HEAD';\n const reply = (body,status=200,extra={}) => new Response(head ? null : body,{status,headers:{...headers,...extra}});\n if (request.method !== 'GET' && !head) return reply('Method not allowed',405,{Allow:'GET, HEAD'});\n if (path === '/' || path === '/apps/lab-explorer') return reply(null,302,{Location:'/apps/lab-explorer/'});\n if (path === '/health') return reply(JSON.stringify(health),200,{'Content-Type':'application/json; charset=utf-8'});\n const key = path === '/apps/lab-explorer/' ? '/apps/lab-explorer/index.html' : path;\n if (!Object.hasOwn(assets,key)) return reply('Not found',404,{'Content-Type':'text/plain; charset=utf-8'});\n const [type,body] = assets[key];\n return reply(body,200,{'Content-Type':type});\n}};";
writeFileSync(output,code);
console.log('Generated a no-bindings read-only Lab worker:',files.length,'allowlisted files, revision',revision);
