export function surfaceTones(syllables) {
    if (!Array.isArray(syllables) || !syllables.length || syllables.length > 64 || syllables.some(s => !s || ![1, 2, 3, 4, 5].includes(s.tone) || s.role !== undefined && !['ordinary', 'bu-negation', 'yi-numeral', 'yi-ordinal', 'yi-counting', 'unknown'].includes(s.role)))
        throw Error('Invalid contextual syllables');
    const result = syllables.map(s => ({ citation: s.tone, expected: s.tone, note: 'Citation category; actual contour depends on context.' }));
    for (let start = 0; start < syllables.length;) {
        let end = start;
        while (end < syllables.length - 1 && !syllables[end].boundaryAfter)
            end++;
        for (let i = start; i <= end; i++) {
            const s = syllables[i], next = i < end ? syllables[i + 1] : undefined;
            const set = (expected, note) => { result[i] = { citation: s.tone, expected, note }; };
            if (s.role === 'unknown') {
                set(null, 'Lexical/grammatical context is unknown.');
                continue;
            }
            if (s.role === 'bu-negation' && s.tone === 4 && next?.tone === 4) {
                set(2, '不 before a fourth tone commonly becomes rising.');
                continue;
            }
            if (s.role === 'yi-numeral' && s.tone === 1 && next) {
                if (next.tone === 4)
                    set(2, '一 before a fourth tone commonly becomes rising.');
                else if (next.tone !== 5)
                    set(4, '一 before a first, second or third tone commonly becomes falling.');
                else
                    set(null, 'Neutral-tone following context requires lexical review.');
                continue;
            }
            if (s.tone === 3 && next?.tone === 3) {
                let lo = i, hi = i + 1;
                while (lo > start && syllables[lo - 1].tone === 3)
                    lo--;
                while (hi < end && syllables[hi + 1].tone === 3)
                    hi++;
                if (hi - lo + 1 === 2)
                    set(2, 'First syllable of an adjacent two-third-tone sequence commonly becomes rising.');
                else
                    set(null, 'Three or more consecutive third tones: phrasing must be known.');
                continue;
            }
            if (s.tone === 3 && i > start && syllables[i - 1].tone === 3 && i > start + 1 && syllables[i - 2].tone === 3) {
                set(null, 'Multi-third-tone sequence: phrasing must be known.');
                continue;
            }
            if (s.tone === 3 && next)
                set(3, 'Non-final third tone often remains low without the full isolated dip-rise.');
        }
        start = end + 1;
    }
    return result;
}
