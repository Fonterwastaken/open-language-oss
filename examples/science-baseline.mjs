// Reproducible simulation baseline for EXP-SIM-001. Simulation only.
// Run with `--write` to update the committed result file.
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { simulateDiagnosticSelection, comparePolicies } from '../dist/packages/learning-science/src/simulation.js';

const learners = 5000;
const seed = 20261227;
const probeCounts = [5, 12];
const resultPath = new URL('../science/results/EXP-SIM-001.json', import.meta.url);

function run(probes) {
  const result = simulateDiagnosticSelection({ learners, probes, seed });
  const comparison = comparePolicies(result);
  return {
    probes,
    policies: Object.fromEntries(
      comparison.map(row => [
        row.policy,
        {
          accuracyAtOneProbe: result.policies[row.policy].accuracyAtOneProbe,
          accuracyAtMaxProbes: row.accuracyAtMaxProbes,
          resolvedRate: row.resolvedRate,
          accuracyAmongResolved: result.policies[row.policy].accuracyAmongResolved,
          meanPosteriorEntropy: row.meanPosteriorEntropy,
          meanInformationGained: result.policies[row.policy].meanInformationGained,
          meanTopPosterior: result.policies[row.policy].meanTopPosterior,
          deltaVsRandom: row.deltaVsRandom
        }
      ])
    )
  };
}

const runs = probeCounts.map(run);
const five = runs.find(r => r.probes === 5);
const twelve = runs.find(r => r.probes === 12);
const document = {
  schemaVersion: 1,
  experimentId: 'EXP-SIM-001',
  evidenceLevel: 'simulation',
  simulationOnly: true,
  notEvidenceAboutHumans: true,
  generatedBy: 'examples/science-baseline.mjs',
  seed,
  learners,
  runs,
  primaryOutcome: {
    id: 'M-DIAG-ACC',
    description: 'Top-1 explanation accuracy after five probes, information-gain policy, 5,000 synthetic learners',
    value: five.policies['information-gain'].accuracyAtMaxProbes,
    randomBaseline: five.policies.random.accuracyAtMaxProbes,
    absoluteChance: 0.2,
    interpretation:
      'A small advantage over random probing, with absolute accuracy near chance for five explanations. Inconclusive and insufficient for learner-facing diagnosis.'
  },
  summary:
    'Information-gain selection produced a small simulation advantage over random probing at five probes. The advantage shrank with more probes and absolute accuracy remained far below a defensible diagnostic standard. The simulation is circular because the data-generating process and selector share heuristic priors.',
  limitations: [
    'Simulation only; not evidence about human learning or diagnostic accuracy.',
    'The selector and the synthetic outcome model share the same heuristic probability matrix.',
    'Five explanations are assumed exhaustive and mutually exclusive.',
    'No learning, fatigue, accessibility, affect or motivation is modelled.',
    'Not preregistered and not independently replicated by a human reviewer.'
  ],
  twelveProbeSensitivity: {
    informationGainAccuracy: twelve.policies['information-gain'].accuracyAtMaxProbes,
    randomAccuracy: twelve.policies.random.accuracyAtMaxProbes,
    note: 'Sensitivity run; the advantage is smaller than at five probes.'
  }
};

const write = process.argv.includes('--write');
if (write) {
  await mkdir(new URL('../science/results/', import.meta.url), { recursive: true });
  await writeFile(resultPath, JSON.stringify(document, null, 2) + '\n');
  console.log(`Wrote ${resultPath.pathname}`);
} else {
  const current = JSON.parse(await readFile(resultPath, 'utf8'));
  const same = JSON.stringify(current) === JSON.stringify(document);
  console.log('Simulation summary:');
  for (const r of runs) {
    const ig = r.policies['information-gain'];
    const rnd = r.policies.random;
    console.log(
      `  ${r.probes} probes: information-gain ${ig.accuracyAtMaxProbes.toFixed(4)} vs random ${rnd.accuracyAtMaxProbes.toFixed(4)} (delta ${ig.deltaVsRandom.toFixed(4)}), entropy ${ig.meanPosteriorEntropy.toFixed(3)}`
    );
  }
  console.log('Committed result matches:', same);
  if (!same) process.exitCode = 1;
}
