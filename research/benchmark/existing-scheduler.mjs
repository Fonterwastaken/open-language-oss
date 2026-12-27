// Adapter: drive the PRODUCTION Open Language scheduler (from dist/)
// as a benchmark policy, read-only. No production code is modified; the
// NOTE (P0.2): this is the SIMPLIFIED experimental adapter — it calls
// chooseNext with an empty exclusion list, i.e. no session semantics.
// The production-faithful adapter (existing-scheduler-faithful.mjs)
// mirrors the app session loop (seen-list exclusion, session boundaries,
// resumption). Both are read-only; results differ exactly by session
// mechanics, which is itself a measured experimental condition.
// adapter translates the synthetic fixture into a language-ir Pack and
// the learner's observed outcomes into Evidence events, then asks the
// production `chooseNext` for each pick — exactly the loop examples/
// demo.mjs uses. Antigravity's replacement scheduler can be evaluated by
// pointing this same adapter at its POLICY_VERSION / branch build; the
// benchmark framework itself needs no changes.
//
// Known production behavior this adapter faithfully reproduces (see
// rankCandidates in packages/learning-runtime/src/index.ts, post-fix
// acquisition-5):
// - retention component for introduced skills: weight * max(0, 0.85 - r)
//   * 7.5 if demonstrated, * 12 if introduced-but-unmastered (maximum
//   12.75 * weight when unmastered and r -> 0)
// - acquisition component for never-attempted skills: 8 * weight
//   (x1.3 max with dependent-unlock bonus); 10 * weight if attempted but
//   never answered correctly unassisted
// - score = sum(components) / expectedSeconds
// Pre-fix, demonstrated retention reached 15 * weight and could
// permanently outscore new competencies — the starvation defect this
// benchmark detected (coverage 0.548 at full scale). The production fix
// bounded demonstrated retention below acquisition; this adapter
// measures whatever the current dist/ build does.
// Adapter fidelity note: production session code passes recently picked
// exercise ids as the `exclude` argument, which enables its +4w
// anti-starvation acquisition boost after consecutive demonstrated-only
// picks. This adapter passes no exclude list, so that boost path is not
// exercised here; measured post-fix coverage comes from the retention
// bound alone.
import {validatePack} from '../../dist/packages/language-ir/src/index.js';
import {
  chooseNext,
  EvidenceProjection,
  masteryEstimate,
  POLICY_VERSION,
} from '../../dist/packages/learning-runtime/src/index.js';

export const EXISTING_POLICY_ID = 'open-language-existing-scheduler';

export const OBSERVED_MODALITY = {
  recognition: 'recognition',
  recall: 'recall',
  production: 'production',
  pronunciation: 'production',
};

export function buildBenchmarkPack(curriculum) {
  const units = curriculum.competencies.map(c => ({
    id: `u-${c.id}`,
    kind: 'lexeme',
    form: `form-${c.id}`,
    gloss: `gloss-${c.id}`,
  }));
  // Adapter mapping note: the benchmark fixture uses a 'pronunciation'
  // modality, but the production EvidenceProjection deliberately skips
  // 'listening'/'pronunciation' competencies when applying evidence
  // (applyEvidence in learning-runtime). Mapping fixture pronunciation
  // to production 'production' keeps the evaluation about scheduling
  // dynamics rather than modality routing. The skipped-modality behavior
  // is itself a benchmark FINDING (documented in METHODOLOGY.md): if a
  // production pack contains pronunciation-only exercises, the current
  // scheduler can select them forever without state ever advancing.
  const competencies = curriculum.competencies.map(c => ({
    id: c.id,
    unitId: `u-${c.id}`,
    modality: c.modality === 'pronunciation' ? 'production' : c.modality,
    prerequisites: [...c.prereqs],
    label: `Competency ${c.id}`,
    weight: c.weight,
  }));
  const exercises = [];
  for (const c of curriculum.competencies) {
    for (const variant of curriculum.trainedVariants) {
      const isRecognize = c.modality === 'recognition';
      exercises.push({
        id: `${c.id}.${variant}`,
        competencyIds: [c.id],
        type: isRecognize ? 'recognize' : 'recall',
        prompt: `Benchmark prompt ${c.id} variant ${variant}`,
        answers: [`answer-${c.id}`],
        ...(isRecognize
          ? {choices: [`answer-${c.id}`, `distractor-${c.id}-a`, `distractor-${c.id}-b`]}
          : {}),
        hint: `Hint for ${c.id}`,
        explanation: `Explanation for ${c.id}`,
        durationSec: 20,
        contextId: `ctx-${variant}`,
      });
    }
  }
  const milestones = [];
  const chunk = 40;
  for (let i = 0; i < curriculum.competencies.length; i += chunk) {
    const slice = curriculum.competencies.slice(i, i + chunk);
    milestones.push({
      id: `m-${String(milestones.length + 1).padStart(3, '0')}`,
      title: `Milestone ${milestones.length + 1}`,
      description: 'Synthetic benchmark fixture milestone (machine-generated).',
      competencyIds: slice.map(c => c.id),
    });
  }
  const pack = validatePack({
    schemaVersion: 1,
    id: 'benchmark-fixture-pack',
    version: '1.0.0',
    targetLanguage: 'und',
    teachingLocale: 'en',
    direction: 'ltr',
    title: 'Synthetic Benchmark Fixture',
    script: 'synthetic',
    normalization: {caseFold: true, ignorePunctuation: true},
    provenance: {author: 'open-language-benchmark', license: 'CC0-1.0', reviewStatus: 'draft'},
    learningContent: {stories: [], milestones},
    units,
    competencies,
    exercises,
  });
  return pack;
}

export function createExistingSchedulerPolicy(curriculum) {
  const pack = buildBenchmarkPack(curriculum);
  let projection = new EvidenceProjection(pack);
  let seq = 0;
  const stats = {fallbacks: 0, rejectedEvents: 0, picks: 0};

  const policy = {
    id: EXISTING_POLICY_ID,
    version: POLICY_VERSION,
    stats,
    pack,
    init() {
      projection = new EvidenceProjection(pack);
      seq = 0;
      stats.fallbacks = 0;
      stats.rejectedEvents = 0;
      stats.picks = 0;
    },
    select(view) {
      const exercise = chooseNext(pack, projection.state, view.nowMs);
      if (exercise) {
        stats.picks += 1;
        const variant = exercise.id.endsWith('.v1') ? 'v1' : 'v0';
        return {
          competencyId: exercise.competencyIds[0],
          variant,
          durationSec: exercise.durationSec,
          exerciseId: exercise.id,
        };
      }
      // Production returned null (everything gated/blocked). Fall back to
      // the view's eligibility so the simulation can continue; counted.
      stats.fallbacks += 1;
      if (view.eligibleNew.length) {
        const id = view.eligibleNew[0];
        return {competencyId: id, variant: 'v0', durationSec: 20, exerciseId: `${id}.v0`};
      }
      let worst = null;
      for (const id of view.order) {
        const it = view.items.get(id);
        if (it.attempted && (!worst || it.estRecall < worst.estRecall)) worst = it;
      }
      if (worst) return {competencyId: worst.id, variant: 'v0', durationSec: 20, exerciseId: `${worst.id}.v0`};
      return null;
    },
    observe(assignment, outcome) {
      const comp = curriculum.byId.get(assignment.competencyId);
      const ok = projection.append({
        id: `bench-${seq++}`,
        packId: pack.id,
        packVersion: pack.version,
        exerciseId: assignment.exerciseId ?? `${assignment.competencyId}.${assignment.variant ?? 'v0'}`,
        at: assignment.atMs,
        correct: outcome.correct,
        hintsUsed: assignment.hint ? 1 : 0,
        durationMs: Math.round((assignment.durationSec ?? 20) * 1000),
        policyVersion: POLICY_VERSION,
        responseForm: 'other',
        observedModality: OBSERVED_MODALITY[comp?.modality] ?? 'recall',
      });
      if (!ok) stats.rejectedEvents += 1;
    },
    estimate(itemView) {
      const s = projection.state[itemView.id];
      return s ? masteryEstimate(s) : 0;
    },
  };
  return policy;
}
