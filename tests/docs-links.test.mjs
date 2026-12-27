// Internal documentation links must resolve (P1). External URLs are not
// fetched (offline reproducibility); they are covered by human review.
import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync, readFileSync, readdirSync} from 'node:fs';
import {dirname, join, resolve} from 'node:path';

const root = resolve(import.meta.dirname, '..');
const files = [
  'README.md', 'CONTRIBUTING.md', 'CONTENT-LICENSE.md', 'RELEASE-SCOPE.md', 'SECURITY.md',
  ...readdirSync(join(root, 'docs')).filter(f => f.endsWith('.md')).map(f => 'docs/' + f),
];
test('all relative markdown links resolve to existing files', () => {
  const broken = [];
  for (const rel of files) {
    const text = readFileSync(join(root, rel), 'utf8');
    for (const [, target] of text.matchAll(/\[[^\]]*\]\(([^)\s]+)\)/g)) {
      if (/^(https?:|mailto:|#)/.test(target)) continue;
      const path = target.split('#')[0];
      if (path && !existsSync(resolve(dirname(join(root, rel)), path))) broken.push(`${rel} -> ${target}`);
    }
  }
  assert.deepEqual(broken, []);
});
