// Four interoperable learner models: Goal, Knowledge, Learning and Context.
// Routes are planned over one shared competency space. There is no hardcoded
// course per profile and no fixed learning-style classification.
import type { CompetencyNode, LearningObjective } from './competency.js';
import type { LanguageGraph } from './graph.js';

export interface LearningGoal {
  id: string;
  label: string;
  domain: 'travel' | 'heritage-literacy' | 'academic-reading' | 'professional' | 'social' | 'exam' | 'general' | 'other';
  competencyIds: string[];
  conceptIds: string[];
  constructionIds: string[];
  priority: number;
}

export interface GoalModel {
  goals: LearningGoal[];
  targetProficiency: 'foundation' | 'intermediate' | 'advanced';
  timeHorizonWeeks: number;
  modalityPriorities: string[];
  notes: string[];
}

export interface KnowledgeEvidence {
  competencyId: string;
  mean: number;
  uncertainty: number;
  independentSuccesses: number;
  delayedSuccesses: number;
  lastEvidenceAt?: string;
  contexts: string[];
  misconceptions: string[];
}

export interface KnowledgeModel {
  evidence: KnowledgeEvidence[];
  limitations: string[];
}

export interface LearningModel {
  interventionHistory: { competencyId: string; intervention: string; at: string; assistance: string; outcome: 'success' | 'partial' | 'failure' | 'unknown' }[];
  retentionRisk: Record<string, 'low' | 'moderate' | 'high' | 'unknown'>;
  effortNotes: string[];
  limitations: string[];
}

export interface ContextModel {
  minutesAvailable: number;
  audioAvailable: boolean;
  canSpeak: boolean;
  screen: 'small' | 'large' | 'audio-only';
  accessibilityNeeds: string[];
  environment: 'commute' | 'home' | 'classroom' | 'workplace' | 'other';
  voluntaryInterests: string[];
  limitations: string[];
}

export interface LearnerModels {
  goal: GoalModel;
  knowledge: KnowledgeModel;
  learning: LearningModel;
  context: ContextModel;
}

export interface RouteStep {
  competencyId: string;
  intervention: 'input' | 'guided-discovery' | 'retrieval' | 'use' | 'repair' | 'transfer' | 'conversation' | 'review';
  reason: string;
  expectedMinutes: number;
  assistance: 'none' | 'light' | 'guided';
  evidenceNeeded: string[];
}

export interface PlannedRoute {
  steps: RouteStep[];
  deferred: { competencyId: string; reason: string }[];
  warnings: string[];
  totalMinutes: number;
}

const isText = (x: unknown): x is string => typeof x === 'string' && x.trim().length > 0;
const isTexts = (x: unknown): x is string[] => Array.isArray(x) && x.every(isText);

export function validateLearnerModels(input: unknown): { valid: boolean; errors: string[]; warnings: string[] } {
  const errors: string[] = [];
  const warnings: string[] = [];
  if (!input || typeof input !== 'object' || Array.isArray(input)) return { valid: false, errors: ['Learner models must be an object'], warnings };
  const m = input as Partial<LearnerModels> & Record<string, unknown>;
  if ('learningStyle' in m || 'learningStyles' in m) errors.push('Fixed learning-style classification is not supported');
  if (!m.goal || !Array.isArray(m.goal.goals) || !m.goal.goals.length) errors.push('Goal model: at least one goal is required');
  else {
    for (const goal of m.goal.goals) {
      if (!isText(goal.id) || !isText(goal.label)) errors.push('Goal model: every goal needs an ID and label');
      if (!['travel', 'heritage-literacy', 'academic-reading', 'professional', 'social', 'exam', 'general', 'other'].includes(String(goal.domain))) errors.push(`Goal ${goal.id}: invalid domain`);
      if (!isTexts(goal.competencyIds) || !isTexts(goal.conceptIds) || !isTexts(goal.constructionIds)) errors.push(`Goal ${goal.id}: competency/concept/construction lists are required`);
      if (!Number.isFinite(goal.priority) || goal.priority < 0) errors.push(`Goal ${goal.id}: priority must be non-negative`);
    }
    if (!['foundation', 'intermediate', 'advanced'].includes(String(m.goal.targetProficiency))) errors.push('Goal model: invalid target proficiency');
    if (!Number.isFinite(m.goal.timeHorizonWeeks) || m.goal.timeHorizonWeeks <= 0) errors.push('Goal model: positive time horizon is required');
  }
  if (!m.knowledge || !Array.isArray(m.knowledge.evidence)) errors.push('Knowledge model: evidence must be an array');
  else for (const e of m.knowledge.evidence) {
    if (!isText(e.competencyId)) errors.push('Knowledge evidence needs a competencyId');
    if (!Number.isFinite(e.mean) || e.mean < 0 || e.mean > 1) errors.push(`Knowledge ${e.competencyId}: mean must be 0..1`);
    if (!Number.isFinite(e.uncertainty) || e.uncertainty < 0) errors.push(`Knowledge ${e.competencyId}: uncertainty must be non-negative`);
    if (!Number.isInteger(e.independentSuccesses) || e.independentSuccesses < 0 || !Number.isInteger(e.delayedSuccesses) || e.delayedSuccesses < 0) errors.push(`Knowledge ${e.competencyId}: success counts must be non-negative integers`);
    if (!isTexts(e.contexts) || !isTexts(e.misconceptions)) errors.push(`Knowledge ${e.competencyId}: contexts/misconceptions must be explicit lists`);
  }
  if (!m.learning || !Array.isArray(m.learning.interventionHistory)) errors.push('Learning model: intervention history must be an array');
  if (!m.context || !Number.isFinite(m.context.minutesAvailable) || m.context.minutesAvailable < 1) errors.push('Context model: positive minutesAvailable is required');
  else {
    if (typeof m.context.audioAvailable !== 'boolean' || typeof m.context.canSpeak !== 'boolean') errors.push('Context model: audio and speaking capabilities must be explicit');
    if (!['small', 'large', 'audio-only'].includes(String(m.context.screen))) errors.push('Context model: invalid screen');
    if (!isTexts(m.context.accessibilityNeeds)) errors.push('Context model: accessibility needs must be explicit');
    if (!isTexts(m.context.voluntaryInterests)) errors.push('Context model: voluntary interests must be explicit');
  }
  if (m.knowledge?.evidence && m.context?.minutesAvailable && m.context.minutesAvailable < 5) warnings.push('Very short sessions are suitable for review or input, not complex production tasks');
  return { valid: errors.length === 0, errors, warnings };
}

function evidenceFor(models: LearnerModels, competencyId: string): KnowledgeEvidence {
  return models.knowledge.evidence.find(e => e.competencyId === competencyId) ?? {
    competencyId, mean: 0.5, uncertainty: 1, independentSuccesses: 0, delayedSuccesses: 0, contexts: [], misconceptions: []
  };
}

function goalRelevant(models: LearnerModels, competencyId: string, conceptIds: string[], constructionIds: string[]): number {
  let score = 0;
  for (const goal of models.goal.goals) {
    if (goal.competencyIds.includes(competencyId)) score = Math.max(score, goal.priority + 2);
    if (goal.conceptIds.some(id => conceptIds.includes(id))) score = Math.max(score, goal.priority + 1);
    if (goal.constructionIds.some(id => constructionIds.includes(id))) score = Math.max(score, goal.priority + 1);
  }
  return score;
}

function prerequisitesMet(competencies: readonly CompetencyNode[], models: LearnerModels, id: string): boolean {
  const node = competencies.find(c => c.id === id);
  if (!node) return false;
  return node.prerequisites.every(pre => {
    const e = evidenceFor(models, pre);
    return e.mean >= 0.6 && (e.independentSuccesses >= 1 || e.delayedSuccesses >= 1);
  });
}

export function planRoute(
  models: LearnerModels,
  competencies: readonly CompetencyNode[],
  objectives: readonly LearningObjective[],
  graph: LanguageGraph,
  options: { maxSteps?: number; now?: string } = {}
): PlannedRoute {
  const validation = validateLearnerModels(models);
  if (!validation.valid) throw new Error(`Invalid learner models: ${validation.errors.join('; ')}`);
  const maxSteps = Math.max(1, Math.min(8, options.maxSteps ?? 3));
  const deferred: { competencyId: string; reason: string }[] = [];
  const scored: { node: CompetencyNode; score: number; relevance: number; evidence: KnowledgeEvidence }[] = [];
  for (const node of competencies) {
    if (node.modality === 'speaking' && !models.context.canSpeak) { deferred.push({ competencyId: node.id, reason: 'Current context does not allow speaking' }); continue; }
    if ((node.modality === 'listening' || node.modality === 'speaking') && !models.context.audioAvailable) { deferred.push({ competencyId: node.id, reason: 'No audio in current context' }); continue; }
    if (!prerequisitesMet(competencies, models, node.id)) { deferred.push({ competencyId: node.id, reason: 'Prerequisites do not yet have independent evidence' }); continue; }
    const evidence = evidenceFor(models, node.id);
    const objective = objectives.find(o => o.competencyIds.includes(node.id));
    const relevance = goalRelevant(models, node.id, objective?.conceptIds ?? [], objective?.constructionIds ?? []);
    const uncertainty = evidence.uncertainty;
    const retention = models.learning.retentionRisk[node.id] === 'high' ? 2 : models.learning.retentionRisk[node.id] === 'moderate' ? 1 : 0;
    const freshness = evidence.lastEvidenceAt ? Math.max(0, Math.min(3, (Date.parse(options.now ?? new Date().toISOString()) - Date.parse(evidence.lastEvidenceAt)) / 86_400_000 / 14)) : 1;
    const score = relevance * 2 + uncertainty * 1.5 + retention * 1.2 + freshness * 0.8 + (evidence.misconceptions.length ? 1 : 0);
    scored.push({ node, score, relevance, evidence });
  }
  scored.sort((a, b) => b.score - a.score || a.node.id.localeCompare(b.node.id));
  const steps: RouteStep[] = [];
  let minutes = 0;
  for (const candidate of scored) {
    if (steps.length >= maxSteps || minutes >= models.context.minutesAvailable) break;
    const e = candidate.evidence;
    let intervention: RouteStep['intervention'] = 'guided-discovery';
    if (e.mean < 0.25 || e.independentSuccesses === 0) intervention = candidate.relevance > 0 ? 'input' : 'guided-discovery';
    else if (e.delayedSuccesses === 0 && e.mean >= 0.5) intervention = 'retrieval';
    else if (e.misconceptions.length) intervention = 'repair';
    else if (e.mean >= 0.7 && e.independentSuccesses >= 2 && candidate.node.modality === 'production') intervention = 'use';
    else if (candidate.node.modality === 'transfer') intervention = 'transfer';
    else if (candidate.node.modality === 'speaking' && models.context.canSpeak) intervention = 'conversation';
    else if (e.mean >= 0.7) intervention = 'review';
    const expected = intervention === 'conversation' ? 8 : intervention === 'input' ? 5 : 4;
    if (minutes + expected > models.context.minutesAvailable) break;
    minutes += expected;
    steps.push({
      competencyId: candidate.node.id,
      intervention,
      reason: `goal relevance ${candidate.relevance.toFixed(1)}; belief ${e.mean.toFixed(2)} ± ${e.uncertainty.toFixed(2)}; ${e.delayedSuccesses} delayed successes; ${e.contexts.length} contexts`,
      expectedMinutes: expected,
      assistance: e.mean < 0.4 ? 'guided' : e.mean < 0.7 ? 'light' : 'none',
      evidenceNeeded: [
        'independent response in a new context',
        ...(candidate.node.modality === 'production' ? ['productive use without a model'] : []),
        ...(e.delayedSuccesses === 0 ? ['delayed retention check'] : [])
      ]
    });
  }
  if (!steps.length) deferred.push({ competencyId: '(none)', reason: 'No competency fits the current time/context or prerequisites' });
  return {
    steps,
    deferred,
    warnings: [
      'A route is a hypothesis about useful practice, not a mastery diagnosis.',
      'One success never establishes mastery; delayed and independent evidence remain required.',
      ...validation.warnings
    ],
    totalMinutes: minutes
  };
}

export function applyGoalChange(models: LearnerModels, nextGoal: GoalModel): LearnerModels {
  return {
    ...models,
    goal: nextGoal,
    knowledge: { ...models.knowledge, evidence: models.knowledge.evidence.map(e => ({ ...e, contexts: [...e.contexts] })) },
    learning: { ...models.learning, interventionHistory: models.learning.interventionHistory.map(i => ({ ...i })) }
  };
}

export function diagnosisBypass(models: LearnerModels, competencyId: string): boolean {
  const e = evidenceFor(models, competencyId);
  return e.mean >= 0.8 && e.independentSuccesses >= 2 && e.contexts.length >= 2 && e.delayedSuccesses >= 1;
}

export function routeForGoalDomain(domain: LearningGoal['domain'], objectives: readonly LearningObjective[]): LearningObjective[] {
  return objectives.filter(o => o.goalDomains.includes(domain));
}
