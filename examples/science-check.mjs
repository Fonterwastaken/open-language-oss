// CI integrity audit for the scientific registry, contracts, mechanisms,
// experiments, fixtures and the reproducible simulation baseline.
import { readFile, access } from 'node:fs/promises';
import { validatePack } from '../dist/packages/language-ir/src/index.js';
import {
  auditRegistry,
  dependencyOrder,
  validateScienceRegistry,
  problemsByPackage,
  contractUsage,
  unresolvedDependencies
} from '../dist/packages/learning-science/src/registry.js';
import { contractIds, establishedContracts, validateContractManifest } from '../dist/packages/learning-science/src/contracts.js';
import {
  mechanismCoverage,
  mechanismsWithoutDurableMeasurement,
  validateMechanismManifest
} from '../dist/packages/learning-science/src/mechanisms.js';
import {
  completedSimulations,
  plannedHumanStudies,
  validateExperimentRegistry
} from '../dist/packages/learning-science/src/experiments.js';
import {
  validateRepertoire,
  generateTransferHypotheses,
  validateLanguagePairProgram
} from '../dist/packages/learning-science/src/transfer.js';
import { analyzeLearnerSlice } from '../dist/packages/learning-science/src/vertical-slice.js';
import { simulateDiagnosticSelection } from '../dist/packages/learning-science/src/simulation.js';

const here = new URL('./', import.meta.url);
const readJson = async path => JSON.parse(await readFile(new URL(path, here), 'utf8'));
const exists = async path => {
  try {
    await access(new URL(path, here));
    return true;
  } catch {
    return false;
  }
};

const errors = [];
const warnings = [];
const check = (condition, message) => {
  if (!condition) errors.push(message);
};
const close = (a, b, tolerance = 1e-9) => Math.abs(a - b) <= tolerance;

const contracts = validateContractManifest(await readJson('../science/contracts.json'));
const contractSet = contractIds(contracts);
const registry = validateScienceRegistry(await readJson('../science/registry.json'), contractSet);
const mechanisms = validateMechanismManifest(await readJson('../science/mechanisms.json'), registry);
const experiments = validateExperimentRegistry(await readJson('../science/experiments.json'), {
  problemIds: new Set(registry.problems.map(p => p.id))
});

// Registry integrity.
const order = dependencyOrder(registry);
check(order.length === registry.problems.length, 'Registry dependency order does not include every problem');
check(unresolvedDependencies(registry).length === 0, 'Registry has unresolved dependencies');
const audit = auditRegistry(registry);
warnings.push(...audit.warnings);
for (const problem of registry.problems) {
  check(problem.contractsNow.length > 0, `${problem.id} does not reference an architectural contract`);
  check(problem.theories.every(t => t.settled === false), `${problem.id} marks a contested theory as settled`);
  check(problem.evidenceStatus.limitations.length > 0, `${problem.id} has no evidence limitations`);
  check(problem.measurements.length > 0, `${problem.id} has no measurements`);
  check(problem.contributorProgram.verification.length > 0, `${problem.id} has no verification requirements`);
}

// Contract enforcement modules.
for (const contract of establishedContracts(contracts)) {
  if (!contract.module) {
    errors.push(`${contract.id} is established without an enforcing module`);
    continue;
  }
  check(await exists(`../${contract.module}`), `${contract.id} module is missing: ${contract.module}`);
}
const usage = contractUsage(registry);
for (const id of contractSet) {
  if (!usage[id]?.length) warnings.push(`${id} is not referenced by any science problem`);
}

// Mechanism governance.
const coverage = mechanismCoverage(mechanisms, registry);
check(coverage.uncoveredProblems.length === 0, `Mechanisms do not cover: ${coverage.uncoveredProblems.join(', ')}`);
check(mechanismsWithoutDurableMeasurement(mechanisms).length === 0, 'Some mechanisms lack a durable or independent measurement');

// Experiments and reproducible results.
for (const record of experiments.experiments) {
  if (record.status === 'completed' && record.results?.resultFile) {
    check(await exists(`../${record.results.resultFile}`), `${record.id} result file is missing`);
  }
  if (record.design === 'simulation') {
    check(record.participantCriteria.humanParticipants === false, `${record.id}: simulation claims human participants`);
    check(record.evidenceLevel === 'simulation', `${record.id}: simulation has the wrong evidence level`);
  }
  if (record.status === 'planned') check(record.results === null, `${record.id}: planned experiment has results`);
  for (const outcome of record.outcomes.filter(o => o.primary)) {
    if (record.results) check(outcome.id in record.results.primaryOutcomeResults, `${record.id}: missing primary result ${outcome.id}`);
  }
}
check(completedSimulations(experiments).length >= 1, 'No completed simulation result is registered');
check(plannedHumanStudies(experiments).length >= 1, 'No planned human study is registered');

const simulationRecord = experiments.experiments.find(e => e.id === 'EXP-SIM-001');
const simulationResult = await readJson('../science/results/EXP-SIM-001.json');
check(simulationResult.experimentId === 'EXP-SIM-001', 'Simulation result has the wrong experiment ID');
check(simulationResult.simulationOnly === true && simulationResult.notEvidenceAboutHumans === true, 'Simulation result is not clearly labelled');
check(simulationResult.evidenceLevel === 'simulation', 'Simulation result has the wrong evidence level');

for (const run of simulationResult.runs) {
  const recomputed = simulateDiagnosticSelection({
    learners: simulationResult.learners,
    probes: run.probes,
    seed: simulationResult.seed
  });
  for (const policy of Object.keys(run.policies)) {
    const committed = run.policies[policy];
    const fresh = recomputed.policies[policy];
    check(close(committed.accuracyAtMaxProbes, fresh.accuracyAtMaxProbes), `Simulation drift: ${policy} accuracy at ${run.probes} probes`);
    check(close(committed.meanPosteriorEntropy, fresh.meanPosteriorEntropy), `Simulation drift: ${policy} entropy at ${run.probes} probes`);
    check(close(committed.meanInformationGained, fresh.meanInformationGained), `Simulation drift: ${policy} information gain at ${run.probes} probes`);
  }
}
const fiveProbe = simulationResult.runs.find(r => r.probes === 5);
check(
  fiveProbe && close(fiveProbe.policies['information-gain'].accuracyAtMaxProbes, simulationRecord.results.primaryOutcomeResults['M-DIAG-ACC']),
  'Registered primary outcome does not match the reproducible simulation result'
);
check(
  simulationRecord.results.summary.toLowerCase().includes('negative') || simulationRecord.results.summary.toLowerCase().includes('inconclusive'),
  'Simulation record must publish its inconclusive or negative finding'
);

// Transfer fixtures.
const repertoire = await readJson('../science/fixtures/repertoire.json');
const repertoireValidation = validateRepertoire(repertoire);
check(repertoireValidation.valid, `Repertoire fixture is invalid: ${repertoireValidation.errors.join('; ')}`);
const featureFile = await readJson('../science/fixtures/transfer-features.json');
const hypotheses = generateTransferHypotheses(repertoire, featureFile.features, featureFile.targetLanguage);
check(hypotheses.length === featureFile.features.length, 'Transfer hypothesis generation dropped features');
check(hypotheses.every(h => h.limitations.length > 0 && h.predictedObservation), 'Transfer hypotheses lack limitations or predictions');
check(new Set(hypotheses.map(h => h.id)).size === hypotheses.length, 'Transfer hypothesis IDs are not unique');
const programFile = await readJson('../science/fixtures/language-pair-program.json');
check(Array.isArray(programFile.programs) && programFile.programs.length >= 1, 'No language-pair research program is recorded');
for (const program of programFile.programs) {
  const result = validateLanguagePairProgram(program, featureFile.features);
  check(result.valid, `Language-pair program ${program.id} is invalid: ${result.errors.join('; ')}`);
}

// Vertical-slice fixture.
const pack = validatePack(await readJson('../science/fixtures/mandarin-diagnostics-demo.json'));
check(pack.exercises.some(e => e.probeFor?.length), 'Diagnostic fixture has no probe activities');
const base = 1_800_000_000_000;
const slice = analyzeLearnerSlice(
  pack,
  [
    { id: 'c1', exerciseId: 'hello-1', at: base, correct: true, hintsUsed: 0, durationMs: 3000 },
    { id: 'c2', exerciseId: 'thanks-1', at: base + 60_000, correct: false, hintsUsed: 0, durationMs: 6000, errorIds: ['mis-thanks-hello'] },
    { id: 'c3', exerciseId: 'probe-thanks-production', at: base + 120_000, correct: false, hintsUsed: 0, durationMs: 3500, errorIds: ['mis-thanks-hello'] },
    { id: 'c4', exerciseId: 'probe-thanks-recognition', at: base + 150_000, correct: true, hintsUsed: 0, durationMs: 2500 }
  ],
  { now: base + 200_000 }
);
check(slice.evidenceLevel === 'observational', 'Vertical slice must be labelled observational');
check(slice.integrity.causalClaims === false, 'Vertical slice must not make causal claims');
check(slice.integrity.masteryFromSingleResponse === false, 'Vertical slice permits single-response mastery');
check(slice.integrity.asrPronunciationClaims === false, 'Vertical slice makes speech claims');
check(slice.integrity.demographicInference === false, 'Vertical slice permits demographic inference');
check(
  Object.values(slice.beliefs).every(b => b.independentSuccesses !== 1 || b.status !== 'demonstrated'),
  'Vertical slice demonstrates mastery from one independent success'
);
check(
  Object.keys(slice.misconceptionGraph.explanationsByCompetency).every(id => pack.competencies.some(c => c.id === id)),
  'Misconception inference escaped the competency scope'
);

// Documentation referenced by the registry.
const docs = [
  '../VISION.md',
  '../PRINCIPLES.md',
  '../AGENTS.md',
  '../docs/ARCHITECTURE.md',
  '../docs/SCIENCE-GOVERNANCE.md',
  '../docs/ROADMAP.md',
  '../science/README.md'
];
for (const doc of docs) check(await exists(doc), `Required document is missing: ${doc}`);

// JSON schemas are documentation-facing contracts; they must exist and parse.
const schemas = [
  '../science/schema/registry.schema.json',
  '../science/schema/contracts.schema.json',
  '../science/schema/mechanisms.schema.json',
  '../science/schema/experiments.schema.json',
  '../science/schema/result.schema.json',
  '../science/schema/repertoire.schema.json',
  '../science/schema/transfer-features.schema.json',
  '../science/schema/language-pair-program.schema.json'
];
for (const schema of schemas) {
  check(await exists(schema), `JSON schema is missing: ${schema}`);
  try {
    const parsed = await readJson(schema);
    check(parsed['$schema'] === 'https://json-schema.org/draft/2020-12/schema', `JSON schema has an unexpected dialect: ${schema}`);
  } catch {
    errors.push(`JSON schema does not parse: ${schema}`);
  }
}

// Report.
const packageCounts = ['language-ir', 'learning-science', 'learning-runtime', 'learner-experience', 'speech-core', 'storage']
  .map(name => `${name}:${problemsByPackage(registry, name).length}`)
  .join(' ');
console.log('Scientific integrity check');
console.log(`  problems: ${audit.problems} across ${audit.domains} domains; theories: ${audit.theories}; open/contested questions: ${audit.openQuestions}`);
console.log(`  evidence: ${JSON.stringify(audit.byEvidence)}`);
console.log(`  contracts: ${contracts.contracts.length} (${establishedContracts(contracts).length} established)`);
console.log(`  mechanisms: ${mechanisms.mechanisms.length}; uncovered problems: ${coverage.uncoveredProblems.length}`);
console.log(`  experiments: ${experiments.experiments.length} (${completedSimulations(experiments).length} completed simulation, ${plannedHumanStudies(experiments).length} planned human)`);
console.log(`  package mapping: ${packageCounts}`);
console.log(`  dependency order: ${order.slice(0, 8).join(' -> ')} ...`);
console.log(`  simulation: information-gain ${fiveProbe.policies['information-gain'].accuracyAtMaxProbes.toFixed(4)} vs random ${fiveProbe.policies.random.accuracyAtMaxProbes.toFixed(4)}; absolute chance 0.2`);
if (warnings.length) {
  console.log('Warnings:');
  for (const warning of warnings) console.log('  -', warning);
}
if (errors.length) {
  console.error('Errors:');
  for (const error of errors) console.error('  -', error);
  process.exit(1);
}
console.log('All scientific integrity checks passed.');
