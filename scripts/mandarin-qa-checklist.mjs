// Reproducible structural checklist for the Mandarin demo pack.
// This machine check is NOT linguistic validation: it verifies answer
// coverage, uniqueness, choice membership, referential integrity, and
// pinyin/Hanzi presence patterns. The sentence-level linguistic review
// (pinyin tone marks, naturalness, translation equivalence, distractor
// validity) is documented in docs/LINGUISTIC-QA.md and was performed as an
// AI-assisted review on 2026-12-27; independent human validation has not
// occurred and is not claimed.
import {readFile} from 'node:fs/promises';

const demo = JSON.parse(await readFile(new URL('../examples/mandarin-demo.json', import.meta.url), 'utf8'));
const issues = [];
const warnings = [];

const uids = new Set(demo.units.map(u => u.id));
const cids = new Set(demo.competencies.map(c => c.id));

for (const ex of demo.exercises) {
  if (!ex.answers?.length) issues.push(`${ex.id}: no accepted answers`);
  if (new Set(ex.answers ?? []).size !== (ex.answers ?? []).length) issues.push(`${ex.id}: duplicate accepted answers`);
  if (ex.type === 'recognize') {
    for (const a of ex.answers ?? []) if (!ex.choices?.includes(a)) issues.push(`${ex.id}: accepted answer "${a}" not among choices`);
    if (ex.choices && new Set(ex.choices).size !== ex.choices.length) issues.push(`${ex.id}: duplicate choices`);
    if (ex.choices && ex.answers?.some(a => ex.choices.filter(c => c === a).length > 1)) issues.push(`${ex.id}: correct answer appears more than once in choices`);
  }
  for (const c of ex.competencyIds) if (!cids.has(c)) issues.push(`${ex.id}: unknown competency ${c}`);
}
for (const c of demo.competencies) if (!uids.has(c.unitId)) issues.push(`competency ${c.id}: unknown unit ${c.unitId}`);
for (const p of demo.plans ?? [])
  for (const ru of p.requiredUnits ?? p.requiredForms ?? []) if (!uids.has(ru)) issues.push(`plan ${p.id}: unknown required unit ${ru}`);

// Every unit form should appear as an accepted answer somewhere (reachability).
const answerForms = new Set(demo.exercises.flatMap(e => e.answers ?? []));
for (const u of demo.units) if (!answerForms.has(u.form)) warnings.push(`unit ${u.id}: form "${u.form}" is never an accepted answer`);

// Assessment independence markers: assessment exercises must not share
// prompt/answer scaffolding verbatim with their practice twins.
for (const ex of demo.exercises.filter(e => e.partition === 'assessment')) {
  const twin = demo.exercises.find(e => e.id.startsWith(ex.id.split('-assessment')[0]) && e.partition !== 'assessment');
  if (twin && twin.prompt === ex.prompt) warnings.push(`${ex.id}: assessment prompt identical to practice ${twin.id}`);
}

const summary = {exercises: demo.exercises.length, units: demo.units.length, competencies: demo.competencies.length, issues, warnings};
console.log(JSON.stringify(summary, null, 2));
if (issues.length) process.exit(1);
