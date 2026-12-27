import { clamp } from './memory.js';
export const probability = (h) => (1 + h.support) / (2 + h.support + h.contradiction);
export function updateHypotheses(prior, exercise, correct, assisted, matched, confidence) {
    if (assisted || confidence < .7)
        return prior;
    const out = { ...prior };
    const bump = (id, positive, weight) => { const h = out[id] ?? { support: 0, contradiction: 0 }; out[id] = { support: h.support + (positive ? weight : 0), contradiction: h.contradiction + (positive ? 0 : weight) }; };
    if (!correct)
        for (const id of matched)
            bump(id, true, confidence);
    for (const id of exercise.probeFor ?? [])
        bump(id, !correct, confidence);
    return out;
}
export function diagnosticValue(pack, e, h) { return (e.probeFor ?? []).reduce((sum, id) => { const p = h[id]; if (!p || p.support === 0 || p.contradiction >= p.support)
    return sum; const q = probability(p); return sum + clamp(q * 4 * (1 - q), 0, 1) * Math.min(1, p.support); }, 0); }
