// Intervention registry (Phase 3, P0.3): the benchmark separates
// "what competency to teach" (the scheduling policy, policies.mjs) from
// "how to teach it" (the intervention assigned to an attempt).
//
// An intervention is a bundle of EXPLICIT, CONFIGURABLE assumptions about
// a teaching move, expressed in the simulated learner's semantics:
//
//   durationSec        time cost of one attempt (study-hour denominators
//                      are measured, so expensive interventions must earn
//                      their keep per hour, not per attempt);
//   assistance         0..1. 0 = unaided retrieval test; 1 = fully
//                      assisted (guaranteed-looking success: hint/exposure
//                      path). Partial values interpolate, in learner.mjs,
//                      the success boost, the durability growth factor
//                      (1 -> hintGrowthFactor) and the misconception
//                      weakening (x0.5 -> x0.85). These interpolations are
//                      modeling choices of THIS benchmark, not findings;
//   mode               practice-mode override, or null for the
//                      competency's own modality. Practicing a receptive
//                      competency in production mode is harder now and
//                      builds productive competence — a real trade-off the
//                      funnel's productive-gap metrics can see;
//   misconceptionDecay optional override of the misconception-weakening
//                      factor applied on a success (null = normal rules).
//                      Diagnostic/repair interventions claim a targeted
//                      effect here; the claim is varied by assumption set
//                      (see ASSUMPTION_SETS) so conclusions must state
//                      which assumption they depend on.
//
// No intervention is presumed universally superior: defaults encode
// trade-offs (cheap-but-weak vs expensive-but-strong vs targeted-but-
// narrow), and the intervention experiment (benchmark:interventions)
// reports outcomes across assumption sets, not under one baked-in truth.
//
// Alignment with the architecture branch (PR #3,
// packages/learning-science/src/misconceptions.ts ActivityFormat):
//   recognition              <-> recognition-practice
//   cued-recall              <-> cued-recall / delayed-retrieval (timing)
//   free-production          <-> independent-production
//   timed-production         <-> timed-production (PARTIAL: the simulated
//                                learner has no latency model, so time
//                                pressure/automaticity is not represented;
//                                see ASSESSMENT-INTEGRITY.md)
//   contrast-discrimination  <-> contrastive-examples
//   metalinguistic-reflection <-> explicit-explanation / error-diagnosis
// Benchmark-native additions: comprehensible-input, guided-discovery,
// guided-production, targeted-repair, conversation, and
// transfer-assessment (assessment-only; never assigned for training —
// the simulator rejects it, mirroring PR #3's contamination controls).

const D = (id, label, durationSec, assistance, mode, misconceptionDecay, trainable, alignsWith, description) =>
  Object.freeze({
    id, label, durationSec, assistance, mode, misconceptionDecay, trainable, alignsWith, description,
  });

export const INTERVENTIONS = Object.freeze([
  D('comprehensible-input', 'Comprehensible input', 40, 1.0, 'recognition', null, true, null,
    'Rich input/exposure with support. Guarantees an encoding trace but the weakest one (assisted path), and costs double a retrieval attempt.'),
  D('explicit-explanation', 'Explicit explanation', 60, 1.0, null, null, true, 'metalinguistic-reflection',
    'Rule teaching / metalinguistic explanation. Longest cheap-to-fake intervention: success looks perfect, durable growth is the assisted minimum.'),
  D('contrastive-examples', 'Contrastive examples', 45, 0.3, null, 0.7, true, 'contrast-discrimination',
    'Side-by-side contrasting forms with light scaffolding. Claims a modest targeted effect on confusable/misconception items, at >2x cost.'),
  D('guided-discovery', 'Guided discovery', 50, 0.5, null, 0.8, true, null,
    'Scaffolded noticing tasks. Half-assisted: stronger than pure exposure if it works, slower than retrieval practice.'),
  D('recognition-practice', 'Recognition practice', 15, 0, 'recognition', null, true, 'recognition',
    'Cheap receptive testing. Fast coverage and receptive gains; builds no reliable production competence by itself.'),
  D('cued-recall', 'Cued recall (unaided retrieval)', 20, 0, null, null, true, 'cued-recall',
    'The default unaided retrieval attempt at the competency modality. Full spacing-driven stability growth on unaided success.'),
  D('guided-production', 'Guided production', 30, 0.5, 'production', null, true, null,
    'Scaffolded output. Half-assisted production practice: more expensive than recall, targets the productive gap.'),
  D('independent-production', 'Independent production', 25, 0, 'production', null, true, 'free-production',
    'Unaided output. For receptive competencies this is cross-mode training: harder now, but it is the only practice that directly builds production recall.'),
  D('timed-production', 'Timed production', 20, 0, 'production', null, true, 'timed-production',
    'PARTIAL alignment: time-pressured production. The learner model has no latency/automaticity state, so this currently behaves as independent-production at lower cost; automaticity claims are NOT supported by this benchmark.'),
  D('error-diagnosis', 'Error diagnosis', 35, 0.5, null, 0.35, true, 'metalinguistic-reflection',
    'Identify and confront the underlying misconception, then re-attempt. Claims a strong targeted misconception decay; useless if the failure has another cause.'),
  D('targeted-repair', 'Targeted repair', 30, 0.25, null, 0.45, true, null,
    'Focused corrective practice on the failing form with light scaffolding. Claims moderate targeted misconception decay.'),
  D('conversation', 'Conversation', 120, 0, 'production', null, true, null,
    'Extended integrative production. Very expensive per attempt; plausible integrative/transfer value, terrible coverage economics. Included so "rich teaching" cannot win by hiding its time cost.'),
  D('delayed-retrieval', 'Delayed retrieval', 20, 0, null, null, true, 'cued-recall',
    'Same learner semantics as cued-recall; the difference is selection timing (policy-level: wait for the desirable-difficulty window). Listed separately because teaching frameworks name it separately.'),
  D('transfer-assessment', 'Transfer assessment', 30, 0, null, null, false, null,
    'ASSESSMENT ONLY. Held-out-variant transfer probe. Assigning it for training is assessment leakage; runSimulation rejects it (trainable: false), mirroring the variant leakage guard.'),
]);

export const INTERVENTION_BY_ID = new Map(INTERVENTIONS.map(i => [i.id, i]));
export const INTERVENTION_IDS = INTERVENTIONS.map(i => i.id);

function checkAssistance(v, id) {
  if (typeof v !== 'number' || Number.isNaN(v) || v < 0 || v > 1) {
    throw new RangeError(`intervention '${id}': assistance must be a number in [0,1], got ${v}`);
  }
  return v;
}

function checkDuration(v, id) {
  if (typeof v !== 'number' || !(v > 0) || v > 3600) {
    throw new RangeError(`intervention '${id}': durationSec must be in (0,3600], got ${v}`);
  }
  return v;
}

function checkDecay(v, id) {
  if (v !== null && (typeof v !== 'number' || Number.isNaN(v) || v < 0 || v > 1)) {
    throw new RangeError(`intervention '${id}': misconceptionDecay must be null or in [0,1], got ${v}`);
  }
  return v;
}

// Resolve an intervention id + optional per-run assumption overrides into
// the effective bundle the simulator applies. Overrides are the explicit
// "hypothetical effects" knob: experiments vary them by assumption set
// instead of hard-coding a preferred truth into the registry.
export function resolveIntervention(id, overrides = {}) {
  const base = INTERVENTION_BY_ID.get(id);
  if (!base) {
    throw new RangeError(`unknown intervention: ${id} (known: ${INTERVENTION_IDS.join(', ')})`);
  }
  const out = {...base};
  if (overrides.durationSec !== undefined) out.durationSec = checkDuration(overrides.durationSec, id);
  if (overrides.assistance !== undefined) out.assistance = checkAssistance(overrides.assistance, id);
  if (overrides.mode !== undefined) out.mode = overrides.mode;
  if (overrides.misconceptionDecay !== undefined) out.misconceptionDecay = checkDecay(overrides.misconceptionDecay, id);
  return Object.freeze(out);
}

// Named assumption sets for the intervention experiment. `base` uses the
// registry defaults. The diagnosis sets bracket the targeted-repair claim:
// strong = repair interventions really do extra misconception work;
// none = they do nothing beyond their assistance/cost profile (decay set
// to the fully-assisted default 0.85). Any conclusion about switching
// interventions must say which set it survives.
export const ASSUMPTION_SETS = Object.freeze({
  base: Object.freeze({}),
  'diagnosis-strong': Object.freeze({
    'error-diagnosis': Object.freeze({misconceptionDecay: 0.15}),
    'targeted-repair': Object.freeze({misconceptionDecay: 0.2}),
    'contrastive-examples': Object.freeze({misconceptionDecay: 0.4}),
  }),
  'diagnosis-none': Object.freeze({
    'error-diagnosis': Object.freeze({misconceptionDecay: 0.85}),
    'targeted-repair': Object.freeze({misconceptionDecay: 0.85}),
    'contrastive-examples': Object.freeze({misconceptionDecay: 0.85}),
  }),
});
