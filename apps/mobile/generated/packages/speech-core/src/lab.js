import { surfaceTones } from './sandhi.js';
const clean = (s) => s.normalize('NFKC').trim().toLowerCase();
const transcript = (s) => clean(s).replace(/[\p{P}\s]/gu, '');
const unique = (xs) => new Set(xs).size === xs.length;
export function validateLab(raw) {
    const p = raw;
    if (!p || p.schema !== 1 || typeof p.id !== 'string' || !p.id || typeof p.version !== 'string' || !p.version || typeof p.locale !== 'string' || !Array.isArray(p.items) || !p.items.length || !Array.isArray(p.assessmentSpeakers) || !Array.isArray(p.practiceSpeakers) || ![...p.assessmentSpeakers, ...p.practiceSpeakers].every(s => typeof s === 'string' && s.trim()) || !unique([...p.assessmentSpeakers, ...p.practiceSpeakers]) || !unique(p.items.map(x => x.id)))
        throw Error('Invalid lab pack');
    if (p.compatibleVersions !== undefined && (!Array.isArray(p.compatibleVersions) || !unique(p.compatibleVersions) || p.compatibleVersions.some(v => typeof v !== 'string' || !/^\d+\.\d+\.\d+$/.test(v) || v === p.version)))
        throw Error('Invalid compatible lab versions');
    const practice = new Set();
    for (const i of p.items) {
        if (!i || !['tone', 'phoneme', 'listening', 'hanzi'].includes(i.kind) || !['practice', 'assessment'].includes(i.partition) || ![i.id, i.text, i.prompt, i.answer, i.explanation].every(s => typeof s === 'string' && s.trim()) || !Array.isArray(i.choices) || !i.choices.every(x => typeof x === 'string' && x.trim()) || !unique(i.choices.map(clean)) || (i.kind === 'hanzi' ? i.choices.length !== 0 || !!i.targetId || i.partition !== 'practice' : i.choices.length < 2 || !i.choices.includes(i.answer) || typeof i.targetId !== 'string' || !i.targetId))
            throw Error('Invalid lab item');
        if (i.relatedCompetencies !== undefined && (!Array.isArray(i.relatedCompetencies) || !unique(i.relatedCompetencies) || i.relatedCompetencies.some(id => typeof id !== 'string' || !id.trim())))
            throw Error('Invalid linked skills');
        if (i.introducedVersion !== undefined && i.introducedVersion !== p.version)
            throw Error('Invalid item introduction version');
        if (i.reviewStatus !== undefined && !['draft', 'reviewed'].includes(i.reviewStatus))
            throw Error('Invalid item review status');
        if (i.components !== undefined && (!Array.isArray(i.components) || i.components.some(x => typeof x !== 'string' || !x)))
            throw Error('Invalid character components');
        if (i.strokeGuide !== undefined && (i.kind !== 'hanzi' || !Array.isArray(i.strokeGuide) || !i.strokeGuide.length || i.strokeGuide.length > 30 || i.strokeGuide.some(stroke => !Array.isArray(stroke) || stroke.length < 2 || stroke.length > 100 || stroke.some(pt => !Array.isArray(pt) || pt.length !== 2 || pt.some(v => !Number.isFinite(v) || v < 0 || v > 100)))))
            throw Error('Invalid stroke guide');
        if (i.partition === 'practice' && i.targetId)
            practice.add(transcript(i.text));
    }
    for (const i of p.items)
        if (i.partition === 'assessment' && practice.has(transcript(i.text)))
            throw Error('Assessment transcript overlaps practice');
    if (!Array.isArray(p.contours) || !unique(p.contours.map(x => x.id)) || p.contours.some(x => typeof x.id !== 'string' || typeof x.label !== 'string' || !Array.isArray(x.values) || x.values.length !== 11 || x.values.some(v => !Number.isFinite(v) || Math.abs(v) > 24)) || !Array.isArray(p.sandhi) || p.sandhi.some(s => ![s.citation, s.surface, s.explanation].every(v => typeof v === 'string' && v.trim())))
        throw Error('Invalid reference data');
    for (const s of p.sandhi)
        if (s.syllables !== undefined)
            surfaceTones(s.syllables);
    return p;
}
export function eligibleAudio(p, i, assets) { if (i.kind === 'hanzi' || (i.partition === 'assessment' && i.reviewStatus !== 'reviewed'))
    return []; return assets.filter(a => a.targetId === i.targetId && a.text.normalize('NFC') === i.text.normalize('NFC') && a.reviewStatus === 'reviewed' && a.rights === 'confirmed' && a.kind === 'human' && a.speaker.trim() && (i.partition === 'assessment' ? p.assessmentSpeakers.includes(a.speaker) : !p.assessmentSpeakers.includes(a.speaker) && (!p.practiceSpeakers.length || p.practiceSpeakers.includes(a.speaker)))); }
export function validLabEvent(p, e) { const i = p.items.find(x => x.id === e?.itemId); return !!i && e.packId === p.id && (e.packVersion === p.version || (!i.introducedVersion && (p.compatibleVersions ?? []).includes(e.packVersion))) && typeof e.id === 'string' && !!e.id && e.partition === i.partition && Number.isSafeInteger(e.at) && e.at >= 0 && Number.isSafeInteger(e.replays) && e.replays >= 0 && typeof e.answer === 'string' && e.answer.length <= 200 && e.correct === (clean(e.answer) === clean(i.answer)) && (i.kind === 'hanzi' ? e.mode === 'written' && !e.assetId && !e.speaker : i.choices.includes(e.answer) && ((e.mode === 'device-preview' && i.partition === 'practice' && !e.assetId && !e.speaker) || (e.mode === 'reviewed-human' && typeof e.assetId === 'string' && !!e.assetId && typeof e.speaker === 'string' && !!e.speaker && (i.partition === 'assessment' ? i.reviewStatus === 'reviewed' && p.assessmentSpeakers.includes(e.speaker) && e.replays === 0 : !p.assessmentSpeakers.includes(e.speaker) && (!p.practiceSpeakers.length || p.practiceSpeakers.includes(e.speaker)))))); }
export function readEvents(p, raw) { if (!Array.isArray(raw))
    return []; const seen = new Set(); return raw.filter(e => validLabEvent(p, e) && !seen.has(e.id) && !!seen.add(e.id)); }
export function makeEvent(p, i, answer, uuid, at, play, assets) { if (i.kind !== 'hanzi' && (!play.completed || !i.choices.includes(answer)))
    return null; const a = play.asset; if (a && !eligibleAudio(p, i, assets).some(x => x.id === a.id && x.speaker === a.speaker))
    return null; const e = { id: uuid, packId: p.id, packVersion: p.version, itemId: i.id, at, correct: clean(answer) === clean(i.answer), answer, mode: i.kind === 'hanzi' ? 'written' : a ? 'reviewed-human' : 'device-preview', partition: i.partition, replays: play.replays, ...(a ? { assetId: a.id, speaker: a.speaker } : {}) }; return validLabEvent(p, e) ? e : null; }
export function labStats(p, events) {
    const es = readEvents(p, events).slice().sort((a, b) => a.at - b.at || a.id.localeCompare(b.id)), by = new Map(p.items.map(i => [i.id, i]));
    const matrix = Array.from({ length: 4 }, () => [0, 0, 0, 0]);
    const seen = new Set();
    let speech = 0, checks = 0, written = 0, preview = 0;
    for (const e of es) {
        const i = by.get(e.itemId);
        if (e.mode === 'written') {
            written++;
            continue;
        }
        if (e.mode === 'device-preview') {
            preview++;
            continue;
        }
        const key = i.id + '|' + e.assetId;
        if (seen.has(key))
            continue;
        seen.add(key);
        if (i.partition === 'assessment') {
            checks++;
            continue;
        }
        speech++;
        if (i.kind === 'tone') {
            const a = Number(i.answer) - 1, b = Number(e.answer) - 1;
            if (a >= 0 && a < 4 && b >= 0 && b < 4)
                matrix[a][b]++;
        }
    }
    const confusion = dominantConfusion(matrix);
    return { speech, checks, written, preview, matrix, confusion };
}
export function dominantConfusion(matrix) { let best = null; for (let a = 0; a < 4; a++)
    for (let b = a + 1; b < 4; b++) {
        const errors = (matrix[a]?.[b] ?? 0) + (matrix[b]?.[a] ?? 0);
        if (errors > 0 && (!best || errors > best.errors))
            best = { tones: [a + 1, b + 1], errors };
    } return best; }
export function chooseLab(p, kind, events, assets, partition = 'practice', exclude = [], preferred = []) { const es = readEvents(p, events); const confusion = kind === 'tone' ? labStats(p, es).confusion : null; const lastSpeaker = es.filter(e => e.mode === 'reviewed-human' && e.partition === 'practice').at(-1)?.speaker; const items = p.items.filter(i => i.kind === kind && i.partition === partition && !exclude.includes(i.id)); const candidates = items.flatMap(i => { const aa = eligibleAudio(p, i, assets); if (aa.length)
    return aa.map(asset => ({ item: i, asset })); return partition === 'practice' ? [{ item: i, asset: undefined }] : []; }); const scores = candidates.filter(x => partition !== 'assessment' || !es.some(e => e.itemId === x.item.id || e.assetId === x.asset?.id)).map(x => { const prev = es.filter(e => e.itemId === x.item.id); const related = es.filter(e => p.items.find(i => i.id === e.itemId)?.contrast === x.item.contrast && !!x.item.contrast && e.mode === 'reviewed-human' && e.partition === 'practice'); const fresh = !prev.some(e => e.assetId === x.asset?.id); const score = (partition === 'practice' && preferred.includes(x.item.id) ? 30 : 0) + (fresh ? 4 : 0) + (!prev.length ? 6 : 0) + (prev.at(-1)?.correct === false ? 3 : 0) + Math.min(3, related.filter(e => !e.correct).length) - Math.min(6, prev.length) + (x.asset ? 5 : 0) + (x.asset && x.asset.speaker !== lastSpeaker ? 2 : 0) + (confusion && confusion.tones.includes(Number(x.item.answer)) ? Math.min(4, confusion.errors * 2) : 0); return { ...x, score }; }); return scores.sort((a, b) => b.score - a.score || a.item.id.localeCompare(b.item.id) || (a.asset?.id ?? '').localeCompare(b.asset?.id ?? ''))[0]; }
// Remove transliteration only on the basis of multiple distinct correct, unassisted written recalls.
export function canFadePinyin(independentCorrect, distinctExercises) { return independentCorrect >= 3 && distinctExercises >= 2; }
