import { activeMilestone, demonstrated } from '../../learning-runtime/src/index.js';
import { prioritize } from './environment.js';
// Only reorders already eligible practice. No bypass of prerequisites or held-out partitions.
export function planWritten(pack, state, candidates, seen, prefs, captures) {
    if (!candidates.length)
        return null;
    const milestone = activeMilestone(pack, state);
    const skills = new Map(pack.competencies.map(s => [s.id, s]));
    if (Object.values(state).every(s => s.attempts === 0) && milestone) {
        for (const id of milestone.competencyIds) {
            const first = candidates.find(c => c.exercise.competencyIds.includes(id) && !c.exercise.probeFor?.length);
            if (first)
                return first.exercise;
        }
    }
    const focus = new Set();
    const visit = (id) => { if (focus.has(id) || demonstrated(state[id]))
        return; focus.add(id); for (const d of skills.get(id)?.prerequisites ?? [])
        visit(d); };
    for (const id of milestone?.competencyIds ?? [])
        visit(id);
    const previous = pack.exercises.find(e => e.id === seen.at(-1));
    const interleave = (cs) => { const alt = previous ? cs.filter(c => c.exercise.competencyIds.every(id => !previous.competencyIds.includes(id))) : cs; return alt.length ? alt : cs; };
    const urgent = candidates.filter(c => c.reason === 'retention' && c.components.retention > 5);
    if (urgent.length && seen.length % 5 === 4)
        return interleave(urgent)[0].exercise;
    const focused = candidates.filter(c => c.exercise.competencyIds.some(id => focus.has(id)));
    let pool = interleave(focused.length && seen.length % 5 !== 4 ? focused : candidates);
    // Repair known transfer failures, then reserve bounded slots for meaningful use.
    const repair = interleave(candidates.filter(c => !c.exercise.probeFor?.length && c.exercise.competencyIds.some(id => state[id].transferRepair)));
    if (repair.length && seen.length % 3 === 2)
        return repair[0].exercise;
    const context = interleave(candidates.filter(c => !!c.exercise.scenario && c.exercise.competencyIds.every(id => state[id].unassistedCorrect > 0) && !seen.includes(c.exercise.id)));
    if (context.length && seen.length >= 5 && seen.length % 5 === 0)
        return context[0].exercise;
    const reading = interleave(candidates.filter(c => !!c.exercise.readingStoryId && !seen.includes(c.exercise.id)));
    if (reading.length && seen.length >= 6 && seen.length % (prefs.goal === 'reading' ? 4 : 8) === 0)
        return reading[0].exercise;
    // Revisit supported attempts after a different skill, before adding unrelated items.
    const retrieval = pool.filter(c => !c.exercise.probeFor?.length && c.exercise.competencyIds.some(id => state[id].attempts > 0 && !state[id].unassistedCorrect));
    if (retrieval.length && seen.length % 3 !== 0)
        return retrieval[0].exercise;
    // Familiar sentence recall: same task, stable accuracy; no speed-based mastery credit.
    if (seen.length >= 7 && seen.length % 7 === 0) {
        const familiar = interleave(candidates.filter(c => c.exercise.type === 'construct' && !c.exercise.probeFor?.length && c.exercise.competencyIds.every(id => demonstrated(state[id]) && !state[id].recentFailure && state[id].exercises.includes(c.exercise.id))));
        if (familiar.length)
            return familiar[0].exercise;
    }
    const captured = prioritize(pool, pack, captures, seen);
    if (captured[0] !== pool[0])
        return captured[0].exercise;
    pool = captured;
    if (seen.length % 3 === 0) {
        const preferred = pool.find(c => prefs.goal === 'reading' ? c.exercise.type === 'recognize' && !!c.exercise.display : (prefs.goal === 'conversation' || prefs.goal === 'travel') && c.exercise.type === 'construct');
        if (preferred)
            return preferred.exercise;
    }
    return pool[0].exercise;
}
export function spokenExample(pack, e) {
    const unit = pack.units.find(u => u.id === pack.competencies.find(c => c.id === e.competencyIds[0])?.unitId);
    if (!unit || unit.kind === 'prosody' || unit.kind === 'grapheme' || unit.kind === 'phoneme')
        return '';
    if (e.type === 'construct')
        return e.answers[0] ?? '';
    return unit.kind === 'lexeme' || unit.kind === 'function' || unit.kind === 'morpheme' ? unit.form : '';
}
