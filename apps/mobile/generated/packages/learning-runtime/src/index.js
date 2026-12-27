import { DAY, clamp, dueAt, emptyMemory, retrievability, review } from './memory.js';
import { diagnosticValue, updateHypotheses } from './diagnostics.js';
import { emptyTransfer, transferEvidence } from './transfer.js';
export { dueAt, retrievability, DAY } from './memory.js';
export const POLICY_VERSION = 'acquisition-5';
export const CONTROL_POLICY = 'control-1';
const empty = () => ({ unverified: 0, transferRepair: false, forecast: { trials: 0, brierSum: 0, baselineBrierSum: 0 }, attempts: 0, unassistedCorrect: 0, assistedCorrect: 0, incorrect: 0, lastAt: 0, exercises: [], memory: emptyMemory(), alpha: 1, beta: 1, hypotheses: {}, transfer: emptyTransfer(), independentLatencyMs: null, recentFailure: false });
export function normalize(text, pack) { let s = text.normalize('NFKC').trim().replace(/\s+/gu, ' '); if (pack.normalization.caseFold)
    s = s.toLocaleLowerCase(pack.teachingLocale); if (pack.normalization.ignorePunctuation)
    s = s.replace(/[\p{P}]/gu, '').trim(); return s; }
// Context responses accept authored surface variants, including spacing between Hanzi.
// This is not a general-purpose semantic or grammatical evaluator.
function responseKey(pack, e, text) { const n = normalize(text, pack); return e.scenario && /^[\p{Script=Han}\s]+$/u.test(n) ? n.replace(/\s+/gu, '') : n; }
export function evaluate(pack, e, response) { return e.answers.some(a => responseKey(pack, e, a) === responseKey(pack, e, response)); }
export function evaluateDetailed(pack, e, response) {
    const correct = evaluate(pack, e, response);
    const errorIds = correct ? [] : (e.errorPatterns ?? []).filter(p => p.answers.some(a => responseKey(pack, e, a) === responseKey(pack, e, response))).map(p => p.id);
    // An unmatched contextual reply may be valid. Abstain rather than manufacture a diagnosis.
    const unverified = !correct && !!response.trim() && !!e.scenario && !errorIds.length;
    const skippedProbe = !response.trim() && !!e.probeFor?.length;
    return { correct, confidence: unverified || skippedProbe ? 0 : 1, errorIds, observedModality: (e.readingStoryId ? 'reading' : e.type === 'recognize' ? 'recognition' : e.type === 'construct' ? 'writing' : 'recall') };
}
export function invalidatedEvidence(pack, version, exerciseId) { return pack.evidenceInvalidations?.[version]?.includes(exerciseId) ?? false; }
export function validateEvidence(e, pack, byId) { return !!e && typeof e.id === 'string' && e.id.length > 0 && e.packId === pack.id && (e.packVersion === pack.version || (pack.compatibleVersions ?? []).includes(e.packVersion)) && !invalidatedEvidence(pack, e.packVersion, e.exerciseId) && (byId ? byId.has(e.exerciseId) : pack.exercises.some(x => x.id === e.exerciseId)) && Number.isSafeInteger(e.at) && e.at >= 0 && typeof e.correct === 'boolean' && Number.isSafeInteger(e.hintsUsed) && e.hintsUsed >= 0 && Number.isSafeInteger(e.durationMs) && e.durationMs >= 0 && [POLICY_VERSION, CONTROL_POLICY, 'acquisition-4', 'acquisition-3', 'acquisition-2', 'foundation-1'].includes(e.policyVersion) && (e.confidence === undefined || typeof e.confidence === 'number' && Number.isFinite(e.confidence) && e.confidence >= 0 && e.confidence <= 1) && (e.errorIds === undefined || Array.isArray(e.errorIds) && new Set(e.errorIds).size === e.errorIds.length && e.errorIds.every(id => typeof id === 'string' && (byId ? byId.get(e.exerciseId) : pack.exercises.find(x => x.id === e.exerciseId))?.errorPatterns?.some(p => p.id === id))) && (e.observedModality === undefined || ['recognition', 'recall', 'production', 'reading', 'writing'].includes(e.observedModality)); }
export function replay(pack, events) { const state = Object.fromEntries(pack.competencies.map(s => [s.id, empty()])); const byId = new Map(pack.exercises.map(e => [e.id, e])); const modalities = new Map(pack.competencies.map(c => [c.id, c.modality])); const seen = new Set(); for (const e of events.filter(e => e && typeof e.id === 'string' && Number.isFinite(e.at)).sort((a, b) => a.at - b.at || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))) {
    if (!validateEvidence(e, pack, byId) || seen.has(e.id))
        continue;
    seen.add(e.id);
    const exercise = byId.get(e.exerciseId);
    const confidence = e.confidence ?? 1;
    for (const id of exercise.competencyIds) {
        const modality = modalities.get(id);
        if (modality === 'listening' || modality === 'pronunciation')
            continue;
        const s = state[id];
        s.attempts++;
        s.lastAt = e.at;
        const assisted = e.hintsUsed > 0;
        const trusted = confidence >= .7;
        const practice = exercise.partition !== 'assessment';
        const diagnosticOnly = !!exercise.probeFor?.length;
        if (!trusted) {
            s.unverified++;
            if (!diagnosticOnly)
                s.transfer = transferEvidence(s.transfer, exercise.contextId ?? exercise.id, exercise.partition ?? 'practice', false, assisted, e.at, confidence);
            continue;
        }
        if (!e.correct)
            s.incorrect++;
        else if (assisted)
            s.assistedCorrect++;
        else if (trusted && practice && !diagnosticOnly) {
            s.unassistedCorrect++;
            if (!s.exercises.includes(e.exerciseId))
                s.exercises.push(e.exerciseId);
        }
        if (trusted && !assisted && practice && !diagnosticOnly) {
            if (s.memory.lastReviewAt !== null && e.at > s.memory.lastReviewAt) {
                const outcome = e.correct ? 1 : 0;
                const pred = retrievability(s.memory, e.at);
                const baseline = masteryEstimate(s);
                s.forecast.trials++;
                s.forecast.brierSum += (pred - outcome) ** 2;
                s.forecast.baselineBrierSum += (baseline - outcome) ** 2;
            }
            if (e.correct)
                s.transferRepair = false;
            s.alpha += e.correct ? confidence : 0;
            s.beta += e.correct ? 0 : confidence;
            s.memory = review(s.memory, e.at, e.correct, false);
            s.recentFailure = !e.correct;
            if (e.correct)
                s.independentLatencyMs = s.independentLatencyMs === null ? e.durationMs : .75 * s.independentLatencyMs + .25 * e.durationMs;
        }
        if (practice)
            s.hypotheses = updateHypotheses(s.hypotheses, exercise, e.correct, assisted, e.errorIds ?? [], confidence);
        if (!diagnosticOnly) {
            const context = exercise.contextId ?? exercise.id;
            const novel = !s.transfer.assessmentContexts.includes(context) && !s.transfer.trainingContexts.includes(context);
            if (!practice && !assisted && trusted && novel && !e.correct)
                s.transferRepair = true;
            s.transfer = transferEvidence(s.transfer, context, exercise.partition ?? 'practice', e.correct, assisted, e.at, confidence);
        }
    }
} return state; }
export const demonstrated = (s) => s.unassistedCorrect >= 2 && s.exercises.length >= 2;
export const introduced = (s) => s.unassistedCorrect >= 1;
export const masteryEstimate = (s) => s.alpha / (s.alpha + s.beta);
export const uncertainty = (s) => Math.sqrt(s.alpha * s.beta / ((s.alpha + s.beta) ** 2 * (s.alpha + s.beta + 1)));
export const durable = (s) => s.transfer.delayedContexts.length >= 1;
export function activeMilestone(pack, state) { return pack.learningContent?.milestones?.find(m => m.competencyIds.some(id => !demonstrated(state[id]))); }
function milestoneFocus(pack, state, skills) { const ids = new Set(); const visit = (id) => { if (ids.has(id) || demonstrated(state[id]))
    return; ids.add(id); for (const d of skills.get(id)?.prerequisites ?? [])
    visit(d); }; for (const id of activeMilestone(pack, state)?.competencyIds ?? [])
    visit(id); return ids; }
export function expectedTaskSeconds(e, state) { const observed = e.competencyIds.map(id => state[id].independentLatencyMs).filter((x) => x !== null && x >= 500 && x < 120000); if (!observed.length)
    return e.durationSec; const mean = observed.reduce((n, x) => n + x, 0) / observed.length / 1000; return clamp(.65 * e.durationSec + .35 * mean, .65 * e.durationSec, 1.75 * e.durationSec); }
export function rankCandidates(pack, state, now, exclude = [], budgetSec = Infinity) { const skills = new Map(pack.competencies.map(c => [c.id, c])); const banned = new Set(exclude); const focused = milestoneFocus(pack, state, skills); const weights = new Map(); for (const c of pack.competencies)
    for (const d of c.prerequisites)
        weights.set(d, (weights.get(d) ?? 0) + c.weight); return pack.exercises.filter(e => e.partition !== 'assessment' && (!e.probeFor?.length || e.competencyIds.some(id => diagnosticValue(pack, e, state[id].hypotheses) > 0)) && (e.requiresCompetencies ?? []).every(id => introduced(state[id])) && !banned.has(e.id) && e.durationSec <= budgetSec && e.competencyIds.every(id => skills.get(id).prerequisites.every(d => introduced(state[d])))).map(exercise => { const components = { repair: 0, diagnosis: 0, retention: 0, acquisition: 0, variation: 0, fluency: 0 }; for (const id of exercise.competencyIds) {
    const s = state[id], w = skills.get(id).weight * (focused.has(id) ? 1 + 1.1 / (1 + Math.max(0, s.incorrect - 2) * .3) : 1);
    const fresh = !s.exercises.includes(exercise.id);
    const r = retrievability(s.memory, now);
    components.acquisition += w * (s.attempts === 0 ? 8 : !introduced(s) ? 10 : 0) * (1 + Math.min(.3, (weights.get(id) ?? 0) * .03));
    components.repair += w * (s.recentFailure ? 8 : 0) + w * (s.transferRepair && !exercise.probeFor?.length ? 6 : 0);
    components.diagnosis += w * 6 * diagnosticValue(pack, exercise, s.hypotheses);
    components.retention += w * (introduced(s) ? Math.max(0, .85 - r) * 15 : 0);
    components.variation += w * (introduced(s) && !demonstrated(s) && fresh ? 7 : fresh ? 1 : 0) + w * (exercise.scenario && introduced(s) && fresh ? 2 : 0);
    components.fluency += w * (demonstrated(s) ? 1 : 0);
    if (!fresh && introduced(s) && !s.recentFailure && dueAt(s.memory) > now)
        components.retention -= 2 * w;
} const keys = Object.keys(components); const reason = keys.reduce((a, b) => components[b] > components[a] ? b : a); const expectedSeconds = expectedTaskSeconds(exercise, state); return { exercise, reason, components, expectedSeconds, score: Object.values(components).reduce((a, b) => a + b, 0) / expectedSeconds }; }).sort((a, b) => b.score - a.score || (a.exercise.id < b.exercise.id ? -1 : a.exercise.id > b.exercise.id ? 1 : 0)); }
export function chooseNext(pack, state, now, exclude = []) { return rankCandidates(pack, state, now, exclude)[0]?.exercise ?? null; }
export function assessmentCandidates(pack, state, now, delayedOnly = false) { return pack.exercises.filter(e => e.partition === 'assessment' && (e.requiresCompetencies ?? []).every(id => introduced(state[id])) && e.competencyIds.every(id => { const s = state[id]; return demonstrated(s) && !s.transfer.assessmentContexts.includes(e.contextId ?? e.id) && (!delayedOnly || (s.transfer.lastTrainingAt !== null && now - s.transfer.lastTrainingAt >= DAY)); })).sort((a, b) => { const delayed = (e) => e.competencyIds.every(id => state[id].transfer.lastTrainingAt !== null && now - state[id].transfer.lastTrainingAt >= DAY); return Number(delayed(b)) - Number(delayed(a)) || Number(!!b.scenario) - Number(!!a.scenario) || a.id.localeCompare(b.id, 'en'); }); }
export function summarize(pack, state, now = Date.now()) { return { total: pack.competencies.length, introduced: pack.competencies.filter(s => introduced(state[s.id])).length, demonstrated: pack.competencies.filter(s => demonstrated(state[s.id])).length, attempts: Object.values(state).reduce((n, s) => n + s.attempts, 0), due: Object.values(state).filter(s => introduced(s) && dueAt(s.memory) <= now).length, transfer: Object.values(state).filter(s => s.transfer.contexts.length > 0).length, durable: Object.values(state).filter(durable).length }; }
