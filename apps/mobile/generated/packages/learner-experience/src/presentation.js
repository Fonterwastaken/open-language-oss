import { activeMilestone, demonstrated } from '../../learning-runtime/src/index.js';
/** Presentation derives from the same state and accepted formats as the engine. It does not award evidence. */
export function journeyPath(pack, state) {
    const active = activeMilestone(pack, state)?.id;
    return (pack.learningContent?.milestones ?? []).map((m, index) => { const done = m.competencyIds.filter(id => state[id] && demonstrated(state[id])).length; return { ...m, index: index + 1, done, total: m.competencyIds.length, status: done === m.competencyIds.length ? 'complete' : m.id === active ? 'current' : 'later' }; });
}
export function answerGuide(pack, e) {
    if (e.choices)
        return { label: 'Choose one answer', detail: '', numberedPinyin: false };
    if (!/^(zh|cmn)([-_]|$)/i.test(pack.targetLanguage))
        return { label: e.type === 'construct' ? 'Type a sentence' : 'Type your answer', detail: 'Use the spelling shown during practice.', numberedPinyin: false };
    const hanzi = e.answers.some(a => /\p{Script=Han}/u.test(a));
    const numberedPinyin = e.answers.some(a => /[a-züv][1-5]/i.test(a));
    return { label: e.type === 'construct' ? 'Type your sentence' : 'Type your answer', detail: hanzi && numberedPinyin ? 'Chinese characters or pinyin with tone marks or numbers.' : numberedPinyin ? 'Pinyin with tone marks or numbers.' : hanzi ? 'Use Chinese characters for this task.' : 'Use the requested notation.', numberedPinyin };
}
