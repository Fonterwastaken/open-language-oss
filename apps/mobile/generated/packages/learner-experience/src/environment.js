export function tokenize(text, pack) {
    const input = text.normalize('NFC');
    const fold = (s) => pack.normalization.caseFold ? s.toLocaleLowerCase(pack.targetLanguage) : s;
    const index = new Map();
    for (const u of pack.units.filter(u => ['lexeme', 'function', 'morpheme'].includes(u.kind))) {
        const f = fold(u.form.normalize('NFC'));
        if (!f)
            continue;
        index.set(f, [...(index.get(f) ?? []), u]);
    }
    const forms = [...index.keys()].sort((a, b) => b.length - a.length || a.localeCompare(b));
    const out = [];
    let pos = 0;
    // Space-delimited scripts need whole-word boundaries; for unsegmented East Asian
    // scripts, dictionary longest-match is explicitly a heuristic, not morphology.
    const bounded = /^(Latn|Arab|Kore)$/.test(pack.script);
    const word = /[\p{L}\p{M}\p{N}]/u;
    while (pos < input.length) {
        const rest = input.slice(pos), frest = fold(rest);
        const prev = Array.from(input.slice(0, pos)).at(-1) ?? '';
        const match = forms.find(f => frest.startsWith(f) && (!bounded || (!word.test(prev) && !word.test(Array.from(rest.slice(f.length))[0] ?? ''))));
        let t;
        if (match)
            t = rest.slice(0, match.length);
        else if (bounded && word.test(rest[0]))
            t = rest.match(/^[\p{L}\p{M}\p{N}]+/u)[0];
        else
            t = Array.from(rest)[0];
        out.push({ text: t, units: match ? index.get(match) ?? [] : [], lexical: /[\p{L}\p{N}]/u.test(t) });
        pos += t.length;
    }
    return out;
}
export function coverage(story, pack, known) { const tokens = story.lines.flatMap(l => tokenize(l.text, pack)).filter(t => t.lexical); const matched = tokens.filter(t => t.units.some(u => known.has(u.id))).length; return { matched, total: tokens.length, unknown: tokens.filter(t => !t.units.length).length, ratio: tokens.length ? matched / tokens.length : 0 }; }
export function readCaptures(raw, pack) { if (!Array.isArray(raw))
    return []; const ids = new Set(pack.units.map(u => u.id)); const seen = new Set(); return raw.filter(x => x && ids.has(x.unitId) && Number.isSafeInteger(x.at) && x.at >= 0 && !seen.has(x.unitId) && !!seen.add(x.unitId)); }
export function prioritize(candidates, pack, captures, seen) { if (seen.length % 3 !== 0 || !captures.length)
    return candidates; const ids = new Set(captures.map(c => c.unitId)); const skills = new Set(pack.competencies.filter(c => ids.has(c.unitId)).map(c => c.id)); const i = candidates.findIndex(c => c.exercise.partition !== 'assessment' && c.exercise.competencyIds.some(id => skills.has(id))); return i < 0 ? candidates : [candidates[i], ...candidates.slice(0, i), ...candidates.slice(i + 1)]; }
