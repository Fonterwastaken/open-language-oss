// Production-faithful adapter (P0.2): drives the PRODUCTION scheduler
// (from dist/) through the same session loop the app uses, read-only.
//
// What "faithful" means here, traced to production code:
// - Selection: rankCandidates(pack, state, now, exclude) with
//   exclude = every exercise id picked in the current session — the
//   pattern in examples/demo.mjs (`seen`) and the app's SessionItem.
//   (chooseNext is rankCandidates(...)[0]; this adapter calls
//   rankCandidates directly only to record the winning reason/components
//   in stats; the pick is identical by construction.)
// - Session boundaries: a session ends after 60 picks (the restore()
//   validity cap in session.ts: count <= 60, seen.length <= 59) or when
//   the simulated day rolls over. The seen list then resets; learner
//   state (the EvidenceProjection) persists across sessions, exactly as
//   replay() over the evidence log persists in production.
// - Anti-starvation boost: because `seen` is really passed, the
//   production +4w acquisition boost (last two picks demonstrated-only,
//   no urgent repair pending) fires on the same conditions as in the
//   app. The adapter replicates the condition check from its own
//   projection state to count boost-active picks in stats.
// - Resumption: snapshotState()/restoreState() mirror SessionDraft
//   semantics (seen list + count, validated with the production
//   validSequence: <=2 occurrences per exercise, repeats >=4 apart).
//   Invalid snapshots throw — resumption failures are loud, never silent.
//
// Failure policy (P0.2 requirement): if production ranking returns no
// candidate, this adapter returns null and increments stats.stalls.
// It NEVER substitutes its own pick. A stalled run surfaces in the
// artifact (stoppedReason='policy-exhausted', stats.stalls>0) instead of
// being papered over by a fallback policy.
//
// Scope honesty: the app layers overlay policies above rankCandidates
// (planGuidedCourse interventions in learner-experience: targeted
// intervention, recovery, fluency, goal practice...). Those need
// lessons/goals the synthetic fixture does not model. This adapter is
// faithful at the chooseNext/session layer — where exclusion, boosts,
// repair and retention priority live. Overlay fidelity is a named
// future extension (research/METHODOLOGY.md, P1.5 interfaces).
import {
  EvidenceProjection,
  masteryEstimate,
  demonstrated,
  rankCandidates,
  POLICY_VERSION,
} from '../../dist/packages/learning-runtime/src/index.js';
import {validSequence} from '../../dist/packages/learning-runtime/src/session.js';
import {buildBenchmarkPack, OBSERVED_MODALITY} from './existing-scheduler.mjs';

export const FAITHFUL_POLICY_ID = 'open-language-existing-scheduler-faithful';
export const FAITHFUL_ADAPTER_VERSION = `${POLICY_VERSION}+faithful-session-1`;
// Production session cap (session.ts restore(): count must be <= 60).
export const SESSION_MAX_PICKS = 60;

export function createFaithfulSchedulerPolicy(curriculum) {
  const pack = buildBenchmarkPack(curriculum);
  const exerciseById = new Map(pack.exercises.map(e => [e.id, e]));
  let projection = new EvidenceProjection(pack);
  let seq = 0;
  let seen = [];
  let sessionDay = null;
  const stats = {
    picks: 0,
    stalls: 0,
    rejectedEvents: 0,
    sessions: 0,
    boostEligiblePicks: 0,
    adapterKind: 'production-faithful-session',
    reasonCounts: {},
  };

  const newSession = day => {
    seen = [];
    sessionDay = day;
    stats.sessions += 1;
  };

  // Replicates rankCandidates' internal boost condition from adapter-side
  // state (same inputs production uses: last two excluded picks and the
  // projection's recentFailure/transferRepair flags).
  const boostConditionActive = () => {
    if (seen.length < 2) return false;
    const lastTwo = seen.slice(-2).map(id => exerciseById.get(id)).filter(Boolean);
    if (lastTwo.length < 2) return false;
    if (!lastTwo.every(ex => ex.competencyIds.every(cid => demonstrated(projection.state[cid])))) return false;
    return !pack.competencies.some(c => {
      const s = projection.state[c.id];
      return s.recentFailure || s.transferRepair;
    });
  };

  const policy = {
    id: FAITHFUL_POLICY_ID,
    version: FAITHFUL_ADAPTER_VERSION,
    mode: 'production-faithful',
    stats,
    pack,
    init() {
      projection = new EvidenceProjection(pack);
      seq = 0;
      seen = [];
      sessionDay = null;
      stats.picks = 0;
      stats.stalls = 0;
      stats.rejectedEvents = 0;
      stats.sessions = 0;
      stats.boostEligiblePicks = 0;
      stats.reasonCounts = {};
    },
    select(view) {
      const day = Math.floor(view.day);
      if (sessionDay === null) newSession(day);
      else if (day !== sessionDay || seen.length >= SESSION_MAX_PICKS) newSession(day);

      const boostActive = boostConditionActive();
      const [top] = rankCandidates(pack, projection.state, view.nowMs, seen);
      if (!top) {
        stats.stalls += 1;
        return null; // loud stall: no fallback pick, ever (see header)
      }
      stats.picks += 1;
      stats.reasonCounts[top.reason] = (stats.reasonCounts[top.reason] ?? 0) + 1;
      if (boostActive) stats.boostEligiblePicks += 1;
      seen.push(top.exercise.id);
      const exercise = top.exercise;
      return {
        competencyId: exercise.competencyIds[0],
        variant: exercise.id.endsWith('.v1') ? 'v1' : 'v0',
        durationSec: exercise.durationSec,
        exerciseId: exercise.id,
      };
    },
    observe(assignment, outcome) {
      const comp = curriculum.byId.get(assignment.competencyId);
      const ok = projection.append({
        id: `bench-faithful-${seq++}`,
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
    // SessionDraft-shaped snapshot (seen + count), production-validated.
    snapshotState() {
      return {schema: 1, seen: [...seen], count: seen.length, sessionDay};
    },
    restoreState(snap) {
      if (!snap || snap.schema !== 1 || !Array.isArray(snap.seen)
        || snap.seen.length > 59 || !Number.isInteger(snap.count) || snap.count !== snap.seen.length
        || snap.seen.some(id => typeof id !== 'string' || !exerciseById.has(id))
        || !validSequence(snap.seen)) {
        throw new RangeError('faithful adapter restoreState: invalid session snapshot (mirrors production restore() rejection)');
      }
      seen = [...snap.seen];
      sessionDay = Number.isInteger(snap.sessionDay) ? snap.sessionDay : null;
      return true;
    },
    // Adapter-side introspection for tests/diagnostics (read-only).
    sessionSeen() {
      return [...seen];
    },
  };
  return policy;
}
