import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
test('isolated Lab worker exposes only allowlisted read-only preview assets', async () => {
 const dir = mkdtempSync(join(tmpdir(), 'ol-lab-preview-'));
 try {
  const output = join(dir, 'worker.mjs');
  execFileSync(process.execPath,['scripts/build-lab-preview-worker.mjs','.',output,'test-snapshot']);
  const {default:worker}=await import(pathToFileURL(output).href);
  const request = (path,method='GET')=>worker.fetch(new Request('https://preview.example'+path,{method}));
  const home=await request('/');assert.equal(home.status,302);assert.equal(home.headers.get('Location'),'/apps/lab-explorer/');
  const page=await request('/apps/lab-explorer/');assert.equal(page.status,200);assert.match(page.headers.get('Content-Security-Policy'),/sha256-/);assert.equal(page.headers.get('X-Robots-Tag'),'noindex, nofollow');
  const html=await page.text();const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);assert.equal(ids.length,new Set(ids).size);
  const snapshot=await (await request('/apps/lab-explorer/snapshot.json')).json();assert.equal(snapshot.readOnly,true);assert.equal(snapshot.synthetic,true);assert.equal(snapshot.noLearnerData,true);assert.deepEqual(snapshot.activity,[]);
  const health=await (await request('/health')).json();assert.equal(health.revision,'test-snapshot');assert.equal(health.hostedContributorRegistration,false);
  for(const path of ['/admin/contributors','/mcp','/app','/private','/apps/lab-explorer/../secret'])assert.equal((await request(path)).status,404,path);
  for(const path of ['/LICENSE','/NOTICE','/CONTENT-LICENSE.md','/corpora/derived/ud-es-gsd.json','/docs/MCP-LAUNCH-PACKAGE.md'])assert.equal((await request(path)).status,200,path);
  for(const method of ['POST','PUT','PATCH','DELETE'])assert.equal((await request('/apps/lab-explorer/',method)).status,405);
  assert.equal(await (await request('/health','HEAD')).text(),'');
 } finally {rmSync(dir,{recursive:true,force:true});}
});
