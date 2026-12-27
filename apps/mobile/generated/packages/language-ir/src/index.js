const fail = (s) => { throw new Error(s); };
function obj(x) { if (!x || typeof x !== 'object' || Array.isArray(x))
    fail('Expected object'); return x; }
function str(x, label) { if (typeof x !== 'string' || !x.trim())
    fail(`Invalid ${label}`); return x; }
function arr(x, label) { if (!Array.isArray(x))
    fail(`Invalid ${label}`); return x; }
function strings(x, label) { return arr(x, label).map(v => str(v, label)); }
function enumValue(x, values, label) { if (typeof x !== 'string' || !values.includes(x))
    fail(`Invalid ${label}`); }
function positive(x, label) { if (typeof x !== 'number' || !Number.isFinite(x) || x <= 0)
    fail(`Invalid ${label}`); }
function unique(xs, label) { if (new Set(xs).size !== xs.length)
    fail(`Duplicate ${label}`); }
function validateProvenance(input) { const p = obj(input); str(p.author, 'author'); str(p.license, 'license'); enumValue(p.reviewStatus, ['draft', 'reviewed'], 'reviewStatus'); }
export function validatePack(input) {
    const p = obj(input);
    if (p.schemaVersion !== 1)
        fail('Unsupported schemaVersion');
    for (const k of ['id', 'version', 'targetLanguage', 'teachingLocale', 'title', 'script'])
        str(p[k], k);
    if (!/^\d+\.\d+\.\d+$/.test(p.version))
        fail('Invalid pack version');
    if (p.compatibleVersions !== undefined) {
        const versions = strings(p.compatibleVersions, 'compatibleVersions');
        unique(versions, 'compatible version');
        if (versions.some(v => !/^\d+\.\d+\.\d+$/.test(v) || v === p.version))
            fail('Invalid compatible version');
    }
    for (const k of ['targetLanguage', 'teachingLocale']) {
        try {
            new Intl.Locale(p[k]);
        }
        catch {
            fail(`Invalid locale ${k}`);
        }
    }
    enumValue(p.direction, ['ltr', 'rtl'], 'direction');
    const n = obj(p.normalization);
    for (const k of ['caseFold', 'ignorePunctuation'])
        if (typeof n[k] !== 'boolean')
            fail(`Invalid normalization ${k}`);
    validateProvenance(p.provenance);
    const units = arr(p.units, 'units').map(obj), skills = arr(p.competencies, 'competencies').map(obj), exercises = arr(p.exercises, 'exercises').map(obj);
    for (const [items, label] of [[units, 'unit'], [skills, 'competency'], [exercises, 'exercise']]) {
        if (!items.length)
            fail(`Empty ${label}`);
        unique(items.map(x => str(x.id, 'id')), label);
    }
    const ui = new Set(units.map(x => x.id)), si = new Set(skills.map(x => x.id));
    for (const u of units) {
        if (u.group !== undefined)
            str(u.group, 'group');
        if (u.linguisticFeatures !== undefined)
            obj(u.linguisticFeatures);
        if (u.provenance !== undefined)
            validateProvenance(u.provenance);
        enumValue(u.kind, ['lexeme', 'construction', 'grapheme', 'phoneme', 'prosody', 'morpheme', 'function', 'text'], 'kind');
        str(u.form, 'form');
        str(u.gloss, 'gloss');
        if (u.transliteration !== undefined)
            str(u.transliteration, 'transliteration');
        if (u.relations !== undefined)
            for (const r0 of arr(u.relations, 'relations')) {
                const r = obj(r0);
                str(r.type, 'relation type');
                if (!ui.has(r.target))
                    fail('Unknown relation target');
            }
    }
    for (const s of skills) {
        if (!ui.has(s.unitId))
            fail('Unknown unit');
        enumValue(s.modality, ['recognition', 'recall', 'production', 'listening', 'pronunciation', 'reading', 'writing'], 'modality');
        str(s.label, 'label');
        positive(s.weight, 'weight');
        const deps = strings(s.prerequisites, 'prerequisites');
        unique(deps, 'prerequisite');
        for (const d of deps)
            if (!si.has(d))
                fail(`Unknown prerequisite ${d}`);
    }
    const graph = new Map(skills.map(s => [s.id, s.prerequisites]));
    const visiting = new Set(), done = new Set();
    function visit(id) { if (visiting.has(id))
        fail(`Cycle at ${id}`); if (done.has(id))
        return; visiting.add(id); for (const d of graph.get(id))
        visit(d); visiting.delete(id); done.add(id); }
    for (const id of graph.keys())
        visit(id);
    if (p.evidenceInvalidations !== undefined) {
        const invalidations = obj(p.evidenceInvalidations);
        const versions = new Set((p.compatibleVersions ?? []));
        const exerciseIds = new Set(exercises.map(e => e.id));
        for (const [version, list] of Object.entries(invalidations)) {
            if (!versions.has(version))
                fail('Invalid evidence migration version');
            const ids = strings(list, 'invalidated exercises');
            unique(ids, 'invalidated exercise');
            if (ids.some(id => !exerciseIds.has(id)))
                fail('Unknown invalidated exercise');
        }
    }
    const covered = new Set();
    for (const e of exercises) {
        if (e.readingStoryId !== undefined) {
            str(e.readingStoryId, 'reading story ID');
            if (e.type !== 'recognize' || !e.display || e.scenario)
                fail('Reading practice requires displayed text and a comprehension choice');
            if (!e.competencyIds.every(id => skills.find(s => s.id === id)?.modality === 'reading'))
                fail('Reading exercise needs reading competencies');
        }
        if (e.scenario !== undefined) {
            const sc = obj(e.scenario);
            str(sc.setting, 'scenario setting');
            str(sc.partner, 'scenario partner');
            if (sc.topic !== undefined)
                str(sc.topic, 'scenario topic');
            for (const k of ['partnerMeaning', 'reactionMeaning'])
                if (sc[k] !== undefined) {
                    str(sc[k], k);
                    if (e.partition === 'assessment')
                        fail('Assessment cannot contain a teaching gloss');
                }
            if (sc.reaction !== undefined) {
                str(sc.reaction, 'scenario reaction');
                if (e.partition === 'assessment')
                    fail('Assessment cannot contain a partner reaction');
            }
            if (e.type !== 'construct')
                fail('Scenario requires a constructed response');
        }
        if (e.provenance !== undefined)
            validateProvenance(e.provenance);
        const ids = strings(e.competencyIds, 'competencyIds');
        if (!ids.length)
            fail('Exercise without competency');
        unique(ids, 'exercise competency');
        for (const id of ids) {
            if (!si.has(id))
                fail('Unknown exercise competency');
            covered.add(id);
        }
        enumValue(e.type, ['recall', 'recognize', 'construct'], 'exercise type');
        for (const k of ['prompt', 'hint', 'explanation'])
            str(e[k], k);
        for (const k of ['display', 'transliteration'])
            if (e[k] !== undefined)
                str(e[k], k);
        const a = strings(e.answers, 'answers');
        if (!a.length)
            fail('Empty answers');
        unique(a, 'answer');
        positive(e.durationSec, 'durationSec');
        if (e.type === 'recognize') {
            const c = strings(e.choices, 'choices');
            unique(c, 'choice');
            if (c.length < 2 || !a.every(v => c.includes(v)))
                fail('Invalid choices');
        }
    }
    const practiceContexts = new Set(), assessmentContexts = new Set(), errorIds = new Set();
    for (const e of exercises) {
        if (e.partition !== undefined)
            enumValue(e.partition, ['practice', 'assessment'], 'partition');
        if (e.contextId !== undefined)
            str(e.contextId, 'contextId');
        if (e.requiresCompetencies !== undefined) {
            const req = strings(e.requiresCompetencies, 'requiresCompetencies');
            unique(req, 'required competency');
            if (req.some(id => !si.has(id)))
                fail('Unknown required competency');
        }
        if (e.partition === 'assessment' && !e.contextId)
            fail('Assessment requires contextId');
        if (e.partition === 'assessment') {
            if (e.type === 'recognize')
                fail('Assessment must require active response');
            if (e.errorPatterns || e.probeFor)
                fail('Assessment cannot contain diagnostic teaching metadata');
            if (assessmentContexts.has(e.contextId))
                fail('Duplicate assessment context');
            assessmentContexts.add(e.contextId);
        }
        else {
            practiceContexts.add((e.contextId ?? e.id));
        }
        if (e.errorPatterns !== undefined) {
            for (const x of arr(e.errorPatterns, 'errorPatterns')) {
                const ep = obj(x);
                errorIds.add(str(ep.id, 'error pattern ID'));
                if (ep.feedback !== undefined)
                    str(ep.feedback, 'error feedback');
                const a = strings(ep.answers, 'error answers');
                if (!a.length || a.some(v => e.answers.includes(v)))
                    fail('Invalid error answer');
            }
        }
    }
    for (const e of exercises)
        if (e.probeFor !== undefined) {
            const ids = strings(e.probeFor, 'probeFor');
            unique(ids, 'probeFor');
            if (ids.some(id => !errorIds.has(id)))
                fail('Unknown diagnostic hypothesis');
        }
    for (const c of assessmentContexts)
        if (practiceContexts.has(c))
            fail('Assessment context leaks into practice');
    const taught = new Set(exercises.filter(e => e.partition !== 'assessment').flatMap(e => e.competencyIds));
    for (const id of si)
        if (!taught.has(id))
            fail('Competency lacks practice');
    for (const id of si)
        if (!covered.has(id))
            fail(`Uncovered competency ${id}`);
    if (p.learningContent !== undefined) {
        const content = obj(p.learningContent);
        if (content.languageFeatures !== undefined)
            obj(content.languageFeatures);
        if (content.milestones !== undefined) {
            const milestones = arr(content.milestones, 'milestones').map(obj);
            unique(milestones.map(m => str(m.id, 'milestone id')), 'milestone');
            for (const m of milestones) {
                str(m.title, 'milestone title');
                str(m.description, 'milestone description');
                const ids = strings(m.competencyIds, 'milestone skills');
                unique(ids, 'milestone skill');
                if (!ids.length || ids.some(id => !si.has(id)))
                    fail('Unknown or empty milestone skill');
            }
        }
        const stories = arr(content.stories, 'stories').map(obj);
        unique(stories.map(s => str(s.id, 'story id')), 'story');
        for (const story of stories) {
            str(story.title, 'story title');
            str(story.translation, 'story translation');
            validateProvenance(story.provenance);
            const req = strings(story.requiredUnits, 'requiredUnits');
            unique(req, 'story unit');
            if (req.some(id => !ui.has(id)))
                fail('Unknown story unit');
            const lines = arr(story.lines, 'story lines').map(obj);
            if (!lines.length)
                fail('Empty story');
            for (const l of lines) {
                str(l.text, 'story text');
                str(l.transliteration, 'story transliteration');
                str(l.translation, 'story line translation');
            }
        }
    }
    for (const e of exercises)
        if (e.readingStoryId !== undefined && !p.learningContent?.stories.some(s => s.id === e.readingStoryId))
            fail('Unknown reading story');
    return input;
}
