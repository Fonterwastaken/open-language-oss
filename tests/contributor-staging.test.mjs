import test from 'node:test';
import assert from 'node:assert/strict';
import {stage} from '../scripts/stage-contributor-reports.mjs';
const src='content/mandarin/r93-contexts.tsv',revision='2f559315e06b68553530ce12cebb4028d41a825e';
const row={id:'r93-contexts-2',language:'zh',kind:'context_review',revision,context:{source_path:src,source_line:2,sentence:'测试。',translation:'Test.'},status:'accepted',owner:'a',submission:{verdict:'correct',explanation:'Test report'},review1_owner:'b',review2_owner:'c',review1:{verdict:'agree'},review2:{verdict:'agree'}};
const wrap=r=>({format:'open-language-staged-reports-v1',rows:[r]});
const read=async()=> '# draft\n测试。|Test.';
test('report export stays private staging and source is pinned',async()=>{const r=await stage(wrap(row),read);assert.equal(r.status,'not-approved');assert.equal(r.records[0].evidenceStatus,'unverified')});
test('rejects source drift, traversal, missing independence, wrong revision',async()=>{
 for(const r of [{...row,revision:'bad'},{...row,review2_owner:'a'},{...row,context:{...row.context,source_path:'../../secret'}},{...row,context:{...row.context,translation:'changed'}}])await assert.rejects(stage(wrap(r),read));
});
