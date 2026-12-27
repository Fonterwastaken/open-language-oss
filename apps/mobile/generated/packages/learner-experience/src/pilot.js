const DAY = 86400000;
export function localDay(at) { const d = new Date(at); return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY; }
const validTime = (t, now) => Number.isSafeInteger(t) && t >= 0 && t <= now;
export function activity(events, sessions, now, goalMinutes) {
    const today = localDay(now), clean = events.filter(e => validTime(e.at, now)), days = new Set(clean.map(e => localDay(e.at))), first = clean.length ? clean.reduce((min, e) => Math.min(min, e.at), Infinity) : null;
    const ended = sessions.filter(s => validTime(s.endedAt, now) && Number.isFinite(s.activeMs) && s.activeMs >= 0 && s.attempts > 0 && s.mode === 'practice');
    const minutes = ended.filter(s => localDay(s.endedAt) === today).reduce((n, s) => n + s.activeMs, 0) / 60000;
    const age = first === null ? null : today - localDay(first);
    const retained = (offset) => age === null || age < offset ? null : days.has(localDay(first) + offset);
    return { answers: clean.length, independentMatches: clean.filter(e => e.correct && !e.hintsUsed).length, activeDays: days.size, answersToday: clean.filter(e => localDay(e.at) === today).length, practiceSessionsEnded: ended.length, plannedSessionsCompleted: ended.filter(s => s.endReason === 'planned').length, legacySessions: ended.filter(s => s.endReason === undefined).length, estimatedPracticeMinutes: Math.round(ended.reduce((n, s) => n + s.activeMs, 0) / 6000) / 10, todayMinutes: Math.floor(minutes * 10) / 10, goalMinutes, goalReached: minutes >= goalMinutes, week: Array.from({ length: 7 }, (_, i) => days.has(today - 6 + i)), day1: retained(1), day7: retained(7), daysSinceFirstAnswer: age, firstAnswerAt: first };
}
export const ISSUE_KINDS = ['translation', 'answer', 'audio', 'layout', 'storage', 'other'];
export const DIAGNOSTIC_KINDS = ['startup', 'script', 'promise', 'save', 'audio', 'offline', 'update'];
export function diagnostics(raw) { const out = {}; if (raw && typeof raw === 'object')
    for (const k of DIAGNOSTIC_KINDS) {
        const v = raw[k];
        if (typeof v === 'number' && Number.isSafeInteger(v) && v > 0)
            out[k] = Math.min(v, 9999);
    } return out; }
export function issueReport(version, packId, kind, note, exerciseId) { if (!ISSUE_KINDS.includes(kind))
    throw Error('Choose a report category.'); const text = typeof note === 'string' ? note.trim().slice(0, 1000) : ''; return { schemaVersion: 1, version, packId, kind: kind, exerciseId: exerciseId ?? null, note: text }; }
export function pilotReport(version, packId, a, firstOpen, diag) { const { firstAnswerAt, ...summary } = a; return { schemaVersion: 1, version, packId, measure: 'device-local descriptive activity, not efficacy or unique users', ...summary, secondsToFirstAnswer: firstOpen !== null && firstAnswerAt !== null && validTime(firstOpen, firstAnswerAt) ? Math.round((firstAnswerAt - firstOpen) / 1000) : null, diagnostics: diagnostics(diag) }; }
