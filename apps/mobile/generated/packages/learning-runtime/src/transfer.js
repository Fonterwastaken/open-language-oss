export const emptyTransfer = () => ({ contexts: [], delayedContexts: [], trainingContexts: [], lastTrainingAt: null, failedProbes: 0, assessmentContexts: [] });
const add = (a, v) => a.includes(v) ? a : [...a, v];
export function transferEvidence(s, context, partition, correct, assisted, at, confidence) {
    if (partition === 'practice')
        return { ...s, trainingContexts: add(s.trainingContexts, context), lastTrainingAt: at };
    if (assisted || confidence < .7)
        return { ...s, assessmentContexts: add(s.assessmentContexts, context) };
    const novel = !s.assessmentContexts.includes(context) && !s.trainingContexts.includes(context);
    const delayed = s.lastTrainingAt !== null && at - s.lastTrainingAt >= 86_400_000;
    return { ...s, assessmentContexts: add(s.assessmentContexts, context), contexts: novel && correct ? add(s.contexts, context) : s.contexts, delayedContexts: novel && correct && delayed ? add(s.delayedContexts, context) : s.delayedContexts, failedProbes: s.failedProbes + (novel && !correct ? 1 : 0) };
}
// Graph value is a curriculum prior, not an estimate of causal transfer.
export function downstreamWeight(pack, id) { return pack.competencies.filter(c => c.prerequisites.includes(id)).reduce((n, c) => n + c.weight, 0); }
