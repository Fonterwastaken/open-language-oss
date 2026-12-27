import { planWritten } from './planner.js';
import { replay, rankCandidates, evaluateDetailed, assessmentCandidates, summarize, demonstrated, POLICY_VERSION, CONTROL_POLICY, validateEvidence, invalidatedEvidence } from '../../learning-runtime/src/index.js';
import { snapshot, restore } from '../../learning-runtime/src/session.js';
import { canonicalEvent } from '../../storage/src/index.js';
export const MINUTES = [5, 10, 15, 20];
export const GOALS = ['everyday', 'conversation', 'reading', 'travel'];
export const defaults = { minutes: 10, goal: 'everyday', start: 'beginner', showPinyin: true, audioRate: 1, theme: 'system' };
export function preferences(raw) { const r = (raw && typeof raw === 'object' ? raw : {}); return { minutes: MINUTES.includes(r.minutes) ? r.minutes : 10, goal: GOALS.includes(r.goal) ? r.goal : 'everyday', start: r.start === 'some' ? 'some' : 'beginner', showPinyin: r.showPinyin !== false, audioRate: r.audioRate === .75 ? .75 : 1, theme: r.theme === 'dark' || r.theme === 'light' ? r.theme : 'system' }; }
const LIMIT = 60;
export function activeDelta(started, now) { return Math.max(0, Math.min(120000, now - started)); }
export class Journey {
    pack;
    store;
    journal;
    clock;
    uuid;
    assessmentExposureJournal;
    assessmentExposures = [];
    focusTopic;
    captures = [];
    policy = POLICY_VERSION;
    sessionSink;
    feedbackStarted = null;
    events = [];
    item = null;
    mode = 'practice';
    paused = false;
    budgetMs = 600000;
    activeMs = 0;
    initialDemonstrated = [];
    eventIds = [];
    summary = null;
    busy = false;
    error = '';
    cached;
    constructor(pack, store, journal, clock = Date.now, uuid = () => globalThis.crypto.randomUUID()) {
        this.pack = pack;
        this.store = store;
        this.journal = journal;
        this.clock = clock;
        this.uuid = uuid;
    }
    get state() { return this.cached ??= replay(this.pack, this.events); }
    get stats() { return summarize(this.pack, this.state, this.clock()); }
    get elapsed() { return this.activeMs + (this.item && !this.paused ? (this.item.feedback && this.feedbackStarted !== null ? activeDelta(this.feedbackStarted, this.clock()) : !this.item.pending ? activeDelta(this.item.started, this.clock()) : 0) : 0); }
    get count() { return this.eventIds.length; }
    setEvents(e) { this.events = e; this.cached = undefined; }
    availableAssessments(delayedOnly = false) { return assessmentCandidates(this.pack, this.state, this.clock(), delayedOnly).filter(e => !this.assessmentExposures.includes(e.id)); }
    mergeAssessmentExposures(ids) { const allowed = new Set(this.pack.exercises.filter(e => e.partition === 'assessment').map(e => e.id)); if (ids.some(id => !allowed.has(id)))
        throw Error('Unknown assessment exposure'); const next = [...new Set([...this.assessmentExposures, ...ids])]; this.assessmentExposureJournal?.write(JSON.stringify(next)); this.assessmentExposures = next; }
    reserveAssessment(e) { try {
        this.mergeAssessmentExposures([e.id]);
        return true;
    }
    catch {
        this.error = 'Could not save this check safely. No new prompt was opened.';
        return false;
    } }
    async load() { this.setEvents(await this.store.list()); try {
        const exposureRaw = this.assessmentExposureJournal?.read();
        if (exposureRaw) {
            const values = JSON.parse(exposureRaw);
            if (!Array.isArray(values) || values.length > this.pack.exercises.length || !values.every(v => typeof v === 'string'))
                throw Error('Invalid assessment history');
            this.mergeAssessmentExposures(values);
        }
    }
    catch {
        this.error = 'Saved check history could not be read. New checks are disabled until storage is repaired.';
        this.assessmentExposures = this.pack.exercises.filter(e => e.partition === 'assessment').map(e => e.id);
    } try {
        const raw = this.journal.read();
        if (!raw)
            return;
        const d = JSON.parse(raw);
        if (d.schema === 1) {
            const r = restore(this.pack, d, this.events);
            if (r) {
                if (r.session.mode === 'assessment' && !this.reserveAssessment(r.session.current))
                    return;
                this.item = r.session;
                this.mode = r.session.mode;
                this.eventIds = r.session.pending && r.session.feedback ? [r.session.pending.id] : [];
                this.paused = true;
                this.activeMs = 0;
                this.initialDemonstrated = this.demonstratedIds();
                this.persist();
            }
            return;
        }
        if (d.schema !== 2 || (d.policy !== undefined && d.policy !== this.policy && !(['acquisition-3', 'acquisition-4'].includes(d.policy) && this.policy === POLICY_VERSION)) || !['practice', 'placement', 'assessment'].includes(d.mode) || !Number.isFinite(d.activeMs) || d.activeMs < 0 || !MINUTES.some(m => m * 60000 === d.budgetMs) || !Array.isArray(d.eventIds) || d.eventIds.length > LIMIT || !Array.isArray(d.initialDemonstrated))
            return;
        if (d.item && typeof d.item.packVersion === 'string' && [d.item.exerciseId, ...(Array.isArray(d.item.item?.seen) ? d.item.item.seen : [])].some(id => invalidatedEvidence(this.pack, d.item.packVersion, id))) {
            this.error = 'A course correction ended the saved session. Completed answer history remains available.';
            this.persist();
            return;
        }
        const r = restore(this.pack, d.item, this.events);
        if (!r || (d.mode === 'assessment') !== (r.session.mode === 'assessment') || (d.mode === 'placement' && (r.session.hints !== 0 || r.session.discovery)))
            return;
        if (d.mode === 'assessment' && !this.reserveAssessment(r.session.current))
            return;
        this.item = r.session;
        this.mode = d.mode;
        this.focusTopic = d.mode === 'practice' && typeof d.topic === 'string' && (r.session.current.scenario?.topic === d.topic || d.topic === 'reading:' + r.session.current.readingStoryId) ? d.topic : undefined;
        this.paused = true;
        this.budgetMs = d.budgetMs;
        this.activeMs = d.activeMs;
        this.initialDemonstrated = d.initialDemonstrated.filter((id) => typeof id === 'string' && id in this.state);
        const valid = new Set(this.events.filter(e => validateEvidence(e, this.pack)).map(e => e.id));
        this.eventIds = [...new Set(d.eventIds.filter((id) => typeof id === 'string' && valid.has(id)))];
        if (this.item.feedback && this.item.pending && !this.eventIds.includes(this.item.pending.id))
            this.eventIds.push(this.item.pending.id);
        this.persist();
    }
    catch {
        this.error = 'A saved session could not be restored. Your completed answers are preserved.';
    } }
    demonstratedIds() { return this.pack.competencies.filter(c => demonstrated(this.state[c.id])).map(c => c.id); }
    persist() { try {
        const d = this.item ? { schema: 2, policy: this.policy, ...(this.focusTopic ? { topic: this.focusTopic } : {}), item: snapshot(this.pack, this.item, this.count), mode: this.mode, paused: this.paused, budgetMs: this.budgetMs, activeMs: this.activeMs, initialDemonstrated: this.initialDemonstrated, eventIds: this.eventIds } : null;
        this.journal.write(d ? JSON.stringify(d) : null);
        return true;
    }
    catch {
        this.error = 'Session draft could not be saved on this device. Completed answers remain separate.';
        return false;
    } }
    pick(seen, prefs) { const remaining = Math.max(0, (this.budgetMs - this.activeMs) / 1000); const excluded = this.mode === 'practice' && this.policy !== CONTROL_POLICY ? [...new Set(seen)].filter(id => { const e = this.pack.exercises.find(e => e.id === id); return seen.filter(x => x === id).length >= 2 || seen.length - seen.lastIndexOf(id) < 4 || !e || !!e.probeFor?.length || e.competencyIds.every(id => demonstrated(this.state[id]) && !this.state[id].recentFailure); }) : seen; let candidates = rankCandidates(this.pack, this.state, this.clock(), excluded, remaining); if (this.focusTopic)
        return candidates.find(d => (d.exercise.scenario?.topic === this.focusTopic || this.focusTopic === 'reading:' + d.exercise.readingStoryId) && !seen.includes(d.exercise.id))?.exercise ?? null; if (this.mode === 'placement') {
        candidates = candidates.filter(d => !d.exercise.scenario && !d.exercise.readingStoryId && !d.exercise.probeFor?.length && d.exercise.competencyIds.every(id => this.state[id].attempts === 0));
        const distinct = candidates.find(d => d.exercise.type !== 'recognize');
        return distinct?.exercise ?? candidates[0]?.exercise ?? null;
    } if (this.policy === CONTROL_POLICY) {
        const order = new Map(this.pack.exercises.map((e, i) => [e.id, i]));
        return candidates.slice().sort((a, b) => { const attempts = (x) => x.exercise.competencyIds.reduce((n, id) => n + this.state[id].attempts, 0); return attempts(a) - attempts(b) || (order.get(a.exercise.id) - order.get(b.exercise.id)); }).find(c => !c.exercise.probeFor?.length)?.exercise ?? null;
    } return planWritten(this.pack, this.state, candidates, seen, prefs, this.captures); }
    make(e, seen) { const mode = e.partition === 'assessment' ? 'assessment' : 'practice'; const discovery = this.mode === 'practice' && !e.readingStoryId && !e.probeFor?.length && e.competencyIds.some(id => this.state[id].attempts === 0); return { current: e, seen, started: this.clock(), hints: discovery ? 1 : 0, answer: '', feedback: false, correct: false, discovery, mode }; }
    availableReading(storyId) { return rankCandidates(this.pack, this.state, this.clock()).filter(d => d.exercise.readingStoryId === storyId).map(d => d.exercise); }
    availableSituations() { return rankCandidates(this.pack, this.state, this.clock()).filter(d => !!d.exercise.scenario?.topic).map(d => d.exercise); }
    start(mode, prefs, topic) { if (this.busy || this.item)
        return false; this.focusTopic = mode === 'practice' && topic ? topic : undefined; this.mode = mode; this.summary = null; this.feedbackStarted = null; this.error = ''; this.budgetMs = prefs.minutes * 60000; this.activeMs = 0; this.eventIds = []; this.initialDemonstrated = this.demonstratedIds(); const now = this.clock(); const e = mode === 'assessment' ? this.availableAssessments(true)[0] ?? this.availableAssessments()[0] : this.pick([], prefs); if (!e) {
        this.focusTopic = undefined;
        return false;
    } if (mode === 'assessment' && !this.reserveAssessment(e))
        return false; this.item = this.make(e, []); this.paused = false; this.persist(); return true; }
    answer(value) { if (this.item && !this.item.feedback && !this.item.pending && !this.busy) {
        this.item.answer = value.slice(0, 10000);
        this.persist();
    } }
    discover() { if (this.item?.discovery && !this.paused) {
        this.activeMs += activeDelta(this.item.started, this.clock());
        this.item.discovery = false;
        this.item.started = this.clock();
        this.persist();
    } }
    hint() { if (this.item && this.mode !== 'assessment' && this.mode !== 'placement' && !this.item.pending && !this.item.feedback && !this.paused) {
        this.item.hints = 1;
        this.persist();
    } }
    pause() { if (this.item && !this.busy && !this.paused) {
        if (this.item.feedback && this.feedbackStarted !== null)
            this.activeMs += activeDelta(this.feedbackStarted, this.clock());
        else if (!this.item.pending)
            this.activeMs += activeDelta(this.item.started, this.clock());
        this.feedbackStarted = null;
        this.paused = true;
        this.persist();
    } }
    resume() { if (this.item && this.paused) {
        this.paused = false;
        this.item.started = this.clock();
        if (this.item.feedback)
            this.feedbackStarted = this.clock();
        this.persist();
    } }
    async submit(unknown = false) { const s = this.item; if (!s || this.paused || this.busy || s.feedback || s.discovery || (!unknown && !s.pending && !s.answer.trim()))
        return false; this.busy = true; this.error = ''; try {
        if (!s.pending) {
            if (unknown)
                s.answer = '';
            const durationMs = activeDelta(s.started, this.clock());
            this.activeMs += durationMs;
            s.pending = { id: this.uuid(), packId: this.pack.id, packVersion: this.pack.version, exerciseId: s.current.id, at: this.clock(), ...evaluateDetailed(this.pack, s.current, unknown ? '' : s.answer), hintsUsed: s.hints, durationMs, policyVersion: this.policy };
        }
        if (!this.persist())
            throw Error('Pending answer could not be saved safely');
        await this.store.append(s.pending);
        this.setEvents(await this.store.list());
        if (!this.events.some(e => e.id === s.pending.id && canonicalEvent(e) === canonicalEvent(s.pending)))
            throw Error('Missing or conflicting saved event');
        if (!this.eventIds.includes(s.pending.id))
            this.eventIds.push(s.pending.id);
        s.correct = s.pending.correct;
        s.feedback = true;
        this.feedbackStarted = this.clock();
        this.persist();
        return true;
    }
    catch {
        this.error = 'Could not safely save your answer. Keep this tab open and retry; completed answers are preserved.';
        return false;
    }
    finally {
        this.busy = false;
    } }
    next(prefs) { if (!this.item?.feedback || this.busy || this.paused)
        return; if (this.feedbackStarted !== null)
        this.activeMs += activeDelta(this.feedbackStarted, this.clock()); this.feedbackStarted = null; const seen = [...this.item.seen, this.item.current.id]; if ((this.mode === 'assessment' && this.count >= 3) || this.count >= LIMIT || (this.mode === 'placement' && this.count >= 6) || this.activeMs >= this.budgetMs) {
        this.finish('planned');
        return;
    } const e = this.mode === 'assessment' ? this.availableAssessments().find(e => !seen.includes(e.id) && e.durationSec <= (this.budgetMs - this.activeMs) / 1000) : this.pick(seen, prefs); if (!e) {
        this.finish('exhausted');
        return;
    } if (this.mode === 'assessment' && !this.reserveAssessment(e)) {
        this.finish('exhausted');
        return;
    } this.item = this.make(e, seen); this.persist(); }
    addSupplementTime(ms) { if (this.item && this.paused && Number.isFinite(ms) && ms >= 0) {
        this.activeMs += Math.min(ms, 120000);
        this.persist();
    } }
    finish(endReason = 'manual') { if (this.busy || this.item?.pending && !this.item.feedback)
        return; const selected = this.events.filter(e => this.eventIds.includes(e.id)); this.summary = { attempts: selected.length, independent: selected.filter(e => e.correct && !e.hintsUsed).length, assisted: selected.filter(e => e.correct && e.hintsUsed).length, notMatched: selected.filter(e => !e.correct && (e.confidence ?? 1) >= .7).length, unverified: selected.filter(e => (e.confidence ?? 1) < .7).length, newDemonstrated: this.demonstratedIds().filter(id => !this.initialDemonstrated.includes(id)).length, activeMs: this.elapsed, mode: this.mode, endReason }; if (selected.length && this.sessionSink)
        try {
            this.sessionSink({ ...this.summary, id: selected[0].id, endedAt: this.clock(), policy: this.policy, endReason });
        }
        catch {
            this.error = 'Session time could not be saved; answer history remains available.';
        } this.item = null; this.focusTopic = undefined; this.paused = false; this.feedbackStarted = null; this.persist(); }
    async clear() { if (this.busy)
        return; await this.store.clear(); this.assessmentExposureJournal?.write(null); this.assessmentExposures = []; this.setEvents([]); this.item = null; this.focusTopic = undefined; this.summary = null; this.eventIds = []; this.persist(); }
}
