import { validateEvidence, invalidatedEvidence } from './index.js';
export function snapshot(pack, s, count) { const { current, ...item } = s; return { schema: 1, packId: pack.id, packVersion: pack.version, exerciseId: current.id, item, count }; }
export function validSequence(ids) { const last = new Map(), count = new Map(); return ids.every((id, i) => { const prev = last.get(id), n = (count.get(id) ?? 0) + 1; last.set(id, i); count.set(id, n); return n <= 2 && (prev === undefined || i - prev >= 4); }); }
export function restore(pack, raw, events) {
    if (!raw || typeof raw !== 'object')
        return null;
    const d = raw;
    if (d.schema !== 1 || d.packId !== pack.id || !(d.packVersion === pack.version || (pack.compatibleVersions ?? []).includes(d.packVersion)) || !Number.isInteger(d.count) || d.count < 0 || d.count > 60)
        return null;
    const current = pack.exercises.find(e => e.id === d.exerciseId), i = d.item;
    if (!current || invalidatedEvidence(pack, d.packVersion, d.exerciseId) || !i || !Array.isArray(i.seen) || i.seen.length > 59 || !validSequence([...i.seen, current.id]) || i.seen.some(id => typeof id !== 'string' || invalidatedEvidence(pack, d.packVersion, id) || !pack.exercises.some(e => e.id === id)) || typeof i.answer !== 'string' || i.answer.length > 10000 || !Number.isSafeInteger(i.started) || i.started < 0 || !Number.isInteger(i.hints) || i.hints < 0 || i.hints > 1 || typeof i.feedback !== 'boolean' || typeof i.correct !== 'boolean' || i.mode !== (current.partition === 'assessment' ? 'assessment' : 'practice'))
        return null;
    if (i.pending && (!validateEvidence(i.pending, pack) || i.pending.exerciseId !== current.id))
        return null;
    const committed = i.pending ? events.find(e => e.id === i.pending.id) : undefined;
    if (i.feedback && !committed)
        return null;
    if (committed && i.pending && ['packId', 'packVersion', 'exerciseId', 'at', 'correct', 'hintsUsed', 'durationMs', 'policyVersion', 'confidence', 'observedModality', 'errorIds'].some(k => JSON.stringify(committed[k]) !== JSON.stringify(i.pending[k])))
        return null;
    return { session: { ...i, current, feedback: !!committed, correct: committed?.correct ?? false }, count: d.count + (committed && !i.feedback ? 1 : 0) };
}
