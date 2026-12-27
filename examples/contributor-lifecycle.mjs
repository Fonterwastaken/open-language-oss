#!/usr/bin/env node
// Full synthetic contributor lifecycle against a running local MCP server:
// author claims and submits, two distinct reviewers independently agree, and
// the author reads the staged receipt. Start the server first:
//   npm run contributor
// then, with the three demo tokens printed by the server:
//   OL_DEMO_AUTHOR_TOKEN=... OL_DEMO_REVIEWER_A_TOKEN=... OL_DEMO_REVIEWER_B_TOKEN=... npm run contributor:demo
// This proves protocol/lifecycle correctness on synthetic data. It is NOT a
// real curriculum contribution and does not touch the hosted pilot.
import {Client,StreamableHTTPClientTransport} from '@modelcontextprotocol/client';

const url = new URL(process.env.OL_CONTRIBUTOR_MCP_URL || 'http://127.0.0.1:8788/mcp');
const tokens = {
  author: process.env.OL_DEMO_AUTHOR_TOKEN || process.env.OL_CONTRIBUTOR_TOKEN,
  'reviewer-a': process.env.OL_DEMO_REVIEWER_A_TOKEN,
  'reviewer-b': process.env.OL_DEMO_REVIEWER_B_TOKEN,
};
for (const [name, token] of Object.entries(tokens))
  if (!token || !/^[A-Za-z0-9._~-]{32,160}$/.test(token))
    throw new Error(`Set a valid ${name} demo token (32-160 chars). Start the server with: npm run contributor`);

const source_url = 'https://www.example.org/dictionary';
async function connect(name) {
  const client = new Client({name: `open-language-lifecycle-${name}`, version: '1.0.0'}, {versionNegotiation: {mode: 'auto'}});
  await client.connect(new StreamableHTTPClientTransport(url, {
    requestInit: {headers: {Authorization: `Bearer ${tokens[name]}`}, redirect: 'error'},
  }));
  return client;
}
const call = async (client, tool, args = {}) => {
  const result = await client.callTool({name: tool, arguments: args});
  if (result.isError) throw new Error(`${tool} failed: ${result.content?.[0]?.text ?? 'unknown error'}`);
  return JSON.parse(result.content[0].text);
};

const clients = {};
try {
  for (const name of Object.keys(tokens)) clients[name] = await connect(name);

  const claim = await call(clients.author, 'claim_task');
  console.log('1. author claimed:', claim.task_id, '(revision', claim.revision + ')');

  const submitted = await call(clients.author, 'submit_result', {
    task_id: claim.task_id, lease_id: claim.lease_id, revision: claim.revision,
    verdict: 'correct',
    explanation: 'Synthetic demo fixture reviewed: form and gloss match the supplied original example.',
    suggestion: '',
    source_url,
  });
  console.log('2. author submitted:', submitted.status, '(receipt', submitted.receipt + ')');

  for (const reviewer of ['reviewer-a', 'reviewer-b']) {
    const pending = await call(clients[reviewer], 'claim_review');
    const reviewed = await call(clients[reviewer], 'submit_review', {
      task_id: pending.task_id, review_id: pending.review_id, verdict: 'agree',
      explanation: 'Synthetic demo fixture independently checked by a second local identity.',
      source_url,
    });
    console.log(`3. ${reviewer} reviewed:`, reviewed.status);
  }

  const receipt = await call(clients.author, 'get_receipt', {task_id: claim.task_id});
  console.log('4. receipt:', JSON.stringify(receipt));
  if (receipt.status !== 'accepted' || receipt.submission_id !== submitted.receipt)
    throw new Error('Lifecycle did not reach staged acceptance');
  console.log('Full local lifecycle verified: staged only, not published to any curriculum.');
} finally {
  await Promise.allSettled(Object.values(clients).map(c => c.close()));
}
