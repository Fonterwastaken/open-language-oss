// End-to-end scientific projection over the existing pack/evidence slice.
// This is observational product-data analysis, not a causal study.
import { readFile } from 'node:fs/promises';
import { validatePack } from '../dist/packages/language-ir/src/index.js';
import { analyzeLearnerSlice, DAY_MS } from '../dist/packages/learning-science/src/vertical-slice.js';
import { planStoryInput } from '../dist/packages/learner-experience/src/extensive-input.js';

const pack = validatePack(
  JSON.parse(await readFile(new URL('../science/fixtures/mandarin-diagnostics-demo.json', import.meta.url), 'utf8'))
);

const base = 1_800_000_000_000;
const observations = [
  { id: 's1', exerciseId: 'hello-1', at: base, correct: true, hintsUsed: 0, durationMs: 3000 },
  { id: 's2', exerciseId: 'thanks-1', at: base + 60_000, correct: false, hintsUsed: 0, durationMs: 6000, errorIds: ['mis-thanks-hello'] },
  { id: 's3', exerciseId: 'probe-thanks-production', at: base + 120_000, correct: false, hintsUsed: 0, durationMs: 3500, errorIds: ['mis-thanks-hello'] },
  { id: 's4', exerciseId: 'probe-thanks-recognition', at: base + 150_000, correct: true, hintsUsed: 0, durationMs: 2500 },
  { id: 's5', exerciseId: 'hello-2', at: base + 200_000, correct: true, hintsUsed: 0, durationMs: 2500 },
  { id: 's6', exerciseId: 'goodbye-1', at: base + 260_000, correct: false, hintsUsed: 0, durationMs: 7000, errorIds: ['mis-goodbye-thanks'] },
  { id: 's7', exerciseId: 'hello-1', at: base + DAY_MS + 30_000, correct: true, hintsUsed: 0, durationMs: 2200 }
];

const report = analyzeLearnerSlice(pack, observations, { now: base + DAY_MS + 60_000 });

console.log('Scientific slice report (observational product evidence only)');
console.log('Pack:', report.packId, report.packVersion, '| observations:', report.observations);
console.log('\nBeliefs:');
for (const [id, belief] of Object.entries(report.beliefs)) {
  console.log(
    `  ${id}: ${belief.status} | posterior ${belief.mean.toFixed(2)} ± ${belief.standardDeviation.toFixed(2)} | independent ${belief.independentSuccesses}, recognition ${belief.recognitionSuccesses}, contexts ${belief.distinctContexts.length}, delayed ${belief.delayedSuccesses}`
  );
  if (belief.status === 'insufficient-evidence') console.log('    missing:', belief.reasons.join('; '));
}

console.log('\nAcquisition dimensions (evidence states, not a ladder):');
for (const [id, profile] of Object.entries(report.acquisition)) {
  const observed = Object.values(profile.dimensions).filter(d => d.status === 'observed').map(d => d.dimension);
  const emerging = Object.values(profile.dimensions).filter(d => d.status === 'emerging').map(d => d.dimension);
  console.log(`  ${id}: observed [${observed.join(', ') || 'none'}] emerging [${emerging.join(', ') || 'none'}]`);
}

console.log('\nMisconception graph:');
const summary = report.misconceptionGraph.summary;
console.log(
  `  ${summary.errorPatterns} authored error patterns, ${summary.explanations} explanation nodes, ${summary.diagnosticActivities} diagnostic activities`
);
for (const [competencyId, inference] of Object.entries(report.misconceptionGraph.explanationsByCompetency)) {
  console.log(`  ${competencyId}: ${inference.status}`);
  for (const row of inference.ranked.slice(0, 3)) {
    console.log(`    ${row.kind}: ${(row.posterior * 100).toFixed(1)}%`);
  }
  console.log(`    ${inference.limitations[0]}`);
}
const recommendation = report.misconceptionGraph.recommendation;
if (recommendation) {
  console.log(
    `  next informative activity: ${recommendation.activity.exerciseId ?? recommendation.activity.id} (${recommendation.activity.format}, ${recommendation.activity.expectedSeconds}s, expected gain ${recommendation.expectedInformationGain.toFixed(3)})`
  );
} else {
  console.log('  no further diagnostic activity selected');
}

const knownUnits = new Set(
  observations
    .filter(o => o.correct && !o.hintsUsed)
    .flatMap(o => pack.exercises.find(e => e.id === o.exerciseId)?.competencyIds ?? [])
    .map(id => pack.competencies.find(c => c.id === id)?.unitId)
    .filter(Boolean)
);
const storyPlan = planStoryInput(
  pack,
  knownUnits,
  {
    interests: ['greetings'],
    goal: 'reading',
    preferredSessionMinutes: 10,
    challengePreference: 'supportive',
    accessibilityNotes: []
  },
  { interestTags: { 'greeting-story': ['greetings'] } }
);
if (storyPlan?.selected) {
  console.log('\nExtended input planning:');
  console.log(
    `  ${storyPlan.selected.input.id}: predicted comprehensibility ${(storyPlan.selected.prediction.score * 100).toFixed(0)}% (range ${(storyPlan.selected.prediction.low * 100).toFixed(0)}–${(storyPlan.selected.prediction.high * 100).toFixed(0)}%), coverage ${(storyPlan.selected.prediction.lexicalCoverage * 100).toFixed(0)}%`
  );
  console.log('  note:', storyPlan.limitations[0]);
}

console.log('\nIntegrity flags:', report.integrity);
console.log('Claims:');
for (const claim of report.claims) {
  console.log(`  ${claim.id} [${claim.claimStrength}/${claim.evidenceLevel}]: ${claim.statement}`);
}
console.log('\nLimitations:');
for (const limitation of report.limitations) console.log('  -', limitation);
