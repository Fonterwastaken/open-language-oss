import { replay, validateEvidence, DAY } from '../../learning-runtime/src/index.js';
const median = (xs) => { const a = xs.slice().sort((x, y) => x - y); return a.length ? (a[Math.floor((a.length - 1) / 2)] + a[Math.floor(a.length / 2)]) / 2 : null; };
// Like-for-like written retrieval timing, never a spoken-fluency score.
// Use only successful, independent practice of the exact same exercise on different days.
export function learningOutcomes(pack, events, state = replay(pack, events)) {
    const by = new Map(pack.exercises.map(e => [e.id, e])), seen = new Set();
    const clean = events.slice().sort((a, b) => a.at - b.at || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0)).filter(e => { if (!validateEvidence(e, pack, by) || seen.has(e.id))
        return false; seen.add(e.id); return true; });
    const practice = clean.filter(e => by.get(e.exerciseId)?.partition !== 'assessment' && !by.get(e.exerciseId)?.probeFor?.length);
    const contexts = practice.filter(e => !!by.get(e.exerciseId)?.scenario), independent = (e) => e.correct && !e.hintsUsed && (e.confidence ?? 1) >= .7;
    const timing = new Map();
    for (const e of practice) {
        const x = by.get(e.exerciseId);
        if (x.type !== 'construct' || !independent(e) || e.durationMs < 500 || e.durationMs >= 120000)
            continue;
        const list = timing.get(e.exerciseId) ?? [];
        list.push(e);
        timing.set(e.exerciseId, list);
    }
    const pairs = [...timing.values()].filter(es => es.length >= 2 && es.at(-1).at - es[0].at >= DAY).map(es => ({ first: es[0].durationMs, last: es.at(-1).durationMs }));
    const forecasts = Object.values(state).map(s => s.forecast).reduce((a, b) => ({ trials: a.trials + b.trials, brierSum: a.brierSum + b.brierSum, baselineBrierSum: a.baselineBrierSum + b.baselineBrierSum }), { trials: 0, brierSum: 0, baselineBrierSum: 0 });
    const checks = clean.filter(e => by.get(e.exerciseId)?.partition === 'assessment');
    return { contextAttempts: contexts.length, contextMatches: contexts.filter(independent).length, unverified: clean.filter(e => (e.confidence ?? 1) < .7).length, checks: checks.length, transferSkills: Object.values(state).filter(s => s.transfer.contexts.length > 0).length, delayedSkills: Object.values(state).filter(s => s.transfer.delayedContexts.length > 0).length, repairSkills: Object.values(state).filter(s => s.transferRepair).length, timing: { pairs: pairs.length, medianFirstMs: median(pairs.map(p => p.first)), medianLatestMs: median(pairs.map(p => p.last)), medianRelativeChange: median(pairs.map(p => (p.last - p.first) / p.first)) }, forecast: { trials: forecasts.trials, brier: forecasts.trials ? forecasts.brierSum / forecasts.trials : null, baselineBrier: forecasts.trials ? forecasts.baselineBrierSum / forecasts.trials : null } };
}
