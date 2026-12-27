// Local lexicon lookup, not an answer-specific autocomplete. Use of this helper is assisted.
const pinyinKey = (s) => s.toLowerCase().replace(/u:/g, 'ü').replace(/v/g, 'ü').normalize('NFD').replace(/[\u0304\u0301\u030c\u0300]/gu, '').normalize('NFC').replace(/[\s1-5'’]/gu, '');
export function characterCandidates(pack, query, limit = 12) {
    if (!/^(zh|cmn)([-_]|$)/i.test(pack.targetLanguage))
        return [];
    const k = pinyinKey(query.trim());
    if (!k || k.length > 40 || !/^[a-zü]+$/u.test(k))
        return [];
    return pack.units.filter(u => ['lexeme', 'function', 'morpheme'].includes(u.kind) && !!u.transliteration && /^[\p{Script=Han}]+$/u.test(u.form)).map(u => ({ unit: u, key: pinyinKey(u.transliteration) })).filter(x => x.key.startsWith(k)).sort((a, b) => Number(b.key === k) - Number(a.key === k) || a.key.length - b.key.length || a.unit.id.localeCompare(b.unit.id, 'en')).slice(0, Math.max(1, Math.min(20, limit))).map(x => ({ form: x.unit.form, pinyin: x.unit.transliteration, gloss: x.unit.gloss }));
}
