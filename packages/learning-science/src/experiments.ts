// Experiment registry with stable identifiers, preregistration, explicit
// evidence levels and controls for contamination, leakage and attrition.
// A simulation is never recorded as causal human evidence.
import type { EvidenceLevel } from './claims.js';

export type ExperimentStatus = 'planned' | 'running' | 'completed' | 'stopped' | 'withdrawn';
export type ExperimentDesign = 'randomized' | 'quasi-experimental' | 'observational' | 'simulation' | 'qualitative';

export interface ExperimentOutcome {
  id: string;
  construct: string;
  measurement: string;
  delayDays: number;
  independent: boolean;
  primary: boolean;
}

export interface ExperimentResults {
  completedAt: string;
  analyzedSampleSize: number;
  summary: string;
  primaryOutcomeResults: Record<string, number | null>;
  negativeResultsReported: boolean;
  resultFile: string | null;
  deviationsFromPlan: string[];
}

export interface ExperimentRecord {
  id: string;
  title: string;
  status: ExperimentStatus;
  design: ExperimentDesign;
  evidenceLevel: EvidenceLevel;
  problemIds: string[];
  hypotheses: string[];
  methodology: string;
  preregistration: {
    registered: boolean;
    registry: string | null;
    id: string | null;
    registeredAt: string | null;
  };
  participantCriteria: {
    humanParticipants: boolean;
    inclusion: string[];
    exclusion: string[];
    consent: string;
    privacy: string;
    plannedSampleSize: number;
    powerAnalysis: string | null;
  };
  interventionVersions: string[];
  outcomes: ExperimentOutcome[];
  results: ExperimentResults | null;
  attrition: { observed: number | null; handling: string };
  confounding: string[];
  contaminationControls: {
    benchmarkExposure: boolean;
    assessmentLeakage: boolean;
    independentAssessment: boolean;
    controlsDescription: string;
  };
  causalClaim: boolean;
  limitations: string[];
  replicationOf: string | null;
  review: { verifiedBy: string[]; verifiedAt: string; conflictsOfInterest: string[] };
}

export interface ExperimentRegistry {
  schemaVersion: 1;
  experiments: ExperimentRecord[];
}

export interface ExperimentValidation {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

const isNonEmptyString = (x: unknown): x is string => typeof x === 'string' && x.trim().length > 0;
const isStringArray = (x: unknown): x is string[] => Array.isArray(x) && x.every(isNonEmptyString);

export function validateExperimentRecord(
  record: ExperimentRecord,
  known?: { problemIds?: ReadonlySet<string>; experimentIds?: ReadonlySet<string> }
): ExperimentValidation {
  const errors: string[] = [];
  const warnings: string[] = [];
  if (!/^EXP-[A-Z]{2,4}-\d{3}$/.test(record.id)) errors.push(`Invalid experiment ID: ${record.id}`);
  if (!isNonEmptyString(record.title)) errors.push(`${record.id}: title is required`);
  if (!['planned', 'running', 'completed', 'stopped', 'withdrawn'].includes(record.status)) errors.push(`${record.id}: invalid status`);
  if (!['randomized', 'quasi-experimental', 'observational', 'simulation', 'qualitative'].includes(record.design)) {
    errors.push(`${record.id}: invalid design`);
  }
  if (!isStringArray(record.problemIds) || !record.problemIds.length) errors.push(`${record.id}: at least one problem ID is required`);
  else if (known?.problemIds) {
    for (const id of record.problemIds) if (!known.problemIds.has(id)) errors.push(`${record.id}: unknown problem ID ${id}`);
  }
  if (!isStringArray(record.hypotheses) || !record.hypotheses.length) errors.push(`${record.id}: at least one hypothesis is required`);
  if (!isNonEmptyString(record.methodology)) errors.push(`${record.id}: methodology is required`);
  if (!isStringArray(record.interventionVersions) || !record.interventionVersions.length) errors.push(`${record.id}: intervention versions are required`);
  if (!isStringArray(record.limitations) || !record.limitations.length) errors.push(`${record.id}: limitations are required`);
  if (!isStringArray(record.confounding) || !record.confounding.length) errors.push(`${record.id}: potential confounding is required`);
  if (!Array.isArray(record.outcomes) || !record.outcomes.length) errors.push(`${record.id}: outcomes are required`);
  if (record.replicationOf !== null && known?.experimentIds && !known.experimentIds.has(record.replicationOf)) {
    errors.push(`${record.id}: unknown replication target ${record.replicationOf}`);
  }
  if (record.replicationOf === record.id) errors.push(`${record.id}: cannot replicate itself`);

  const prereg = record.preregistration;
  if (!prereg || typeof prereg.registered !== 'boolean') errors.push(`${record.id}: preregistration status is required`);
  else if (prereg.registered && (!isNonEmptyString(prereg.registry) || !isNonEmptyString(prereg.id) || !isNonEmptyString(prereg.registeredAt))) {
    errors.push(`${record.id}: registered experiments need registry, ID and date`);
  }

  const participants = record.participantCriteria;
  if (!participants) errors.push(`${record.id}: participant criteria are required`);
  else {
    if (typeof participants.humanParticipants !== 'boolean') errors.push(`${record.id}: humanParticipants must be explicit`);
    if (!isStringArray(participants.inclusion) || !participants.inclusion.length) errors.push(`${record.id}: inclusion criteria are required`);
    if (!isStringArray(participants.exclusion)) errors.push(`${record.id}: exclusion criteria must be an explicit list`);
    if (participants.humanParticipants) {
      if (!isNonEmptyString(participants.consent)) errors.push(`${record.id}: human participants require a consent procedure`);
      if (!isNonEmptyString(participants.privacy)) errors.push(`${record.id}: human participants require a privacy plan`);
      if (!Number.isInteger(participants.plannedSampleSize) || participants.plannedSampleSize <= 0) {
        errors.push(`${record.id}: human studies require a planned sample size`);
      }
      if (record.design === 'randomized' && !isNonEmptyString(participants.powerAnalysis)) {
        errors.push(`${record.id}: randomized human studies require a power analysis`);
      }
    } else if (record.design !== 'simulation') {
      errors.push(`${record.id}: non-simulation design must declare human participants`);
    }
  }

  const outcomes = Array.isArray(record.outcomes) ? record.outcomes : [];
  const primary = outcomes.filter(o => o.primary);
  if (!primary.length) errors.push(`${record.id}: at least one primary outcome is required`);
  for (const o of outcomes) {
    if (!isNonEmptyString(o.id) || !isNonEmptyString(o.construct) || !isNonEmptyString(o.measurement)) {
      errors.push(`${record.id}: outcome fields must be non-empty`);
    }
    if (!Number.isFinite(o.delayDays) || o.delayDays < 0) errors.push(`${record.id}/${o.id}: delayDays must be non-negative`);
    if (typeof o.independent !== 'boolean') errors.push(`${record.id}/${o.id}: independence must be explicit`);
  }

  const controls = record.contaminationControls;
  if (!controls || typeof controls.benchmarkExposure !== 'boolean' || typeof controls.assessmentLeakage !== 'boolean' || typeof controls.independentAssessment !== 'boolean') {
    errors.push(`${record.id}: contamination controls must be explicit`);
  } else {
    if (!isNonEmptyString(controls.controlsDescription)) errors.push(`${record.id}: contamination controls need a description`);
    if (controls.benchmarkExposure) errors.push(`${record.id}: benchmark exposure must be controlled`);
    if (controls.assessmentLeakage) errors.push(`${record.id}: assessment leakage must be controlled`);
  }

  if (record.design === 'simulation') {
    if (record.evidenceLevel !== 'simulation') errors.push(`${record.id}: simulation design requires simulation evidence level`);
    if (participants?.humanParticipants) errors.push(`${record.id}: simulation cannot claim human participants`);
  }
  if (record.design === 'observational' && record.evidenceLevel !== 'observational') {
    errors.push(`${record.id}: observational design requires observational evidence level`);
  }
  if (record.design === 'quasi-experimental' && record.evidenceLevel === 'causal-human') {
    errors.push(`${record.id}: quasi-experimental evidence cannot be labelled causal-human`);
  }
  if (record.design === 'qualitative' && record.evidenceLevel === 'causal-human') {
    errors.push(`${record.id}: qualitative evidence cannot be labelled causal-human`);
  }
  if (record.design === 'randomized' && record.evidenceLevel !== 'causal-human') {
    errors.push(`${record.id}: randomized design should declare causal-human evidence when results are complete`);
  }

  if (record.causalClaim) {
    if (record.design !== 'randomized') errors.push(`${record.id}: causal claims require a randomized comparison`);
    if (record.evidenceLevel !== 'causal-human') errors.push(`${record.id}: causal claims require causal-human evidence`);
    if (!prereg?.registered) errors.push(`${record.id}: causal claims require preregistration`);
    if (!controls?.independentAssessment) errors.push(`${record.id}: causal claims require independent assessment`);
    if (!primary.some(o => o.delayDays > 0 && o.independent)) errors.push(`${record.id}: causal claims require a delayed independent primary outcome`);
    if (!record.results) errors.push(`${record.id}: causal claims require reported results`);
    else if (!record.results.negativeResultsReported) errors.push(`${record.id}: causal claims require negative results to be reported`);
  }

  if (record.status === 'completed') {
    if (!record.results) errors.push(`${record.id}: completed experiment needs results`);
    else {
      if (!isNonEmptyString(record.results.summary)) errors.push(`${record.id}: result summary is required`);
      if (!Number.isInteger(record.results.analyzedSampleSize) || record.results.analyzedSampleSize <= 0) {
        errors.push(`${record.id}: analyzed sample size is required`);
      }
      for (const o of primary) {
        if (!(o.id in record.results.primaryOutcomeResults)) errors.push(`${record.id}: missing primary result for ${o.id}`);
      }
      if (!isStringArray(record.results.deviationsFromPlan)) errors.push(`${record.id}: deviations from plan must be explicit`);
      if (record.design !== 'simulation' && record.attrition.observed === null) errors.push(`${record.id}: completed human study needs attrition`);
    }
  } else if (record.results) {
    errors.push(`${record.id}: results are only valid for completed experiments`);
  }

  if (record.status === 'completed' && record.design === 'simulation' && !record.results?.resultFile) {
    warnings.push(`${record.id}: completed simulation should point to a reproducible result file`);
  }
  if (record.status === 'completed' && !record.results?.negativeResultsReported) {
    warnings.push(`${record.id}: negative results must be published even if no causal claim is made`);
  }
  if (!record.review || !isStringArray(record.review.verifiedBy) || !record.review.verifiedBy.length) {
    errors.push(`${record.id}: independent verification is required`);
  } else if (!isStringArray(record.review.conflictsOfInterest)) {
    errors.push(`${record.id}: conflicts of interest must be explicit`);
  } else if (!isNonEmptyString(record.review.verifiedAt)) {
    errors.push(`${record.id}: verification date is required`);
  }
  return { valid: errors.length === 0, errors, warnings };
}

export function validateExperimentRegistry(
  input: unknown,
  known?: { problemIds?: ReadonlySet<string>; experimentIds?: ReadonlySet<string> }
): ExperimentRegistry {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new Error('Experiment registry must be an object');
  const registry = input as ExperimentRegistry;
  if (registry.schemaVersion !== 1) throw new Error('Unsupported experiment registry schemaVersion');
  if (!Array.isArray(registry.experiments)) throw new Error('Experiment registry needs an experiments array');
  const ids = new Set<string>();
  const errors: string[] = [];
  for (const record of registry.experiments) {
    if (!record || typeof record !== 'object') {
      errors.push('Experiment record must be an object');
      continue;
    }
    if (ids.has(record.id)) errors.push(`Duplicate experiment ID: ${record.id}`);
    ids.add(record.id);
    const result = validateExperimentRecord(record, {
      ...known,
      experimentIds: new Set([...(known?.experimentIds ?? []), ...registry.experiments.map(r => r.id)])
    });
    errors.push(...result.errors);
  }
  if (errors.length) throw new Error(`Invalid experiment registry:\n${errors.join('\n')}`);
  return registry;
}

export function experimentById(registry: ExperimentRegistry, id: string): ExperimentRecord | undefined {
  return registry.experiments.find(e => e.id === id);
}

export function primaryOutcomes(record: ExperimentRecord): ExperimentOutcome[] {
  return record.outcomes.filter(o => o.primary);
}

export function completedSimulations(registry: ExperimentRegistry): ExperimentRecord[] {
  return registry.experiments.filter(e => e.status === 'completed' && e.design === 'simulation');
}

export function plannedHumanStudies(registry: ExperimentRegistry): ExperimentRecord[] {
  return registry.experiments.filter(
    e => e.status === 'planned' && e.participantCriteria.humanParticipants
  );
}

/** Claim labels permitted for an experiment, regardless of what an author
 * would like to say. */
export function permittedClaims(record: ExperimentRecord): {
  evidenceLevel: EvidenceLevel;
  permitted: string[];
  prohibited: string[];
} {
  const prohibited: string[] = [
    'Do not describe simulation results as human learning evidence.',
    'Do not describe observational associations as causal effects.',
    'Do not generalise beyond the sampled population and intervention version.'
  ];
  const permitted: string[] = [];
  if (record.design === 'simulation') permitted.push('A reproducible simulation result under stated assumptions.');
  if (record.design === 'observational') permitted.push('An association observed in the sampled product data.');
  if (record.causalClaim && record.design === 'randomized' && record.evidenceLevel === 'causal-human') {
    permitted.push('A causal effect estimate for the preregistered primary outcome in the sampled population.');
  }
  return { evidenceLevel: record.evidenceLevel, permitted, prohibited };
}
