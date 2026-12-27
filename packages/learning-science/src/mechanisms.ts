// Governance manifest for major scientific mechanisms. Every mechanism must
// document the problem, competing theories, evidence limits, architectural
// implications, measurable hypotheses, failure modes and revision criteria.
import type { EvidenceLevel } from './claims.js';
import type { ScienceRegistry } from './registry.js';

export type MechanismStatus = 'draft' | 'documented' | 'deprecated';

export interface MechanismTheory {
  name: string;
  summary: string;
  status: 'contested' | 'plausible' | 'supported-weakly' | 'partially-disconfirmed';
  evidenceLevel: EvidenceLevel;
}

export interface MechanismHypothesis {
  id: string;
  hypothesis: string;
  measurement: string;
  evidenceLevel: EvidenceLevel;
}

export interface MechanismMeasurement {
  id: string;
  construct: string;
  instrument: string;
  evidenceLevel: EvidenceLevel;
}

export interface MechanismDocumentation {
  id: string;
  title: string;
  ownerPackage: string;
  problemIds: string[];
  status: MechanismStatus;
  problem: string;
  theories: MechanismTheory[];
  existingEvidence: {
    level: EvidenceLevel;
    summary: string;
    sources: string[];
    limitations: string[];
  };
  architecturalImplications: string[];
  testableHypotheses: MechanismHypothesis[];
  requiredMeasurements: MechanismMeasurement[];
  failureModes: string[];
  revisionCriteria: string[];
  rejectionCriteria: string[];
}

export interface MechanismManifest {
  schemaVersion: 1;
  reviewedAt: string;
  mechanisms: MechanismDocumentation[];
}

const isNonEmptyString = (x: unknown): x is string => typeof x === 'string' && x.trim().length > 0;
const isStringArray = (x: unknown): x is string[] => Array.isArray(x) && x.every(isNonEmptyString);

export function validateMechanismManifest(
  input: unknown,
  registry?: ScienceRegistry
): MechanismManifest {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new Error('Mechanism manifest must be an object');
  const manifest = input as MechanismManifest;
  if (manifest.schemaVersion !== 1) throw new Error('Unsupported mechanism manifest schemaVersion');
  if (!isNonEmptyString(manifest.reviewedAt) || Number.isNaN(Date.parse(manifest.reviewedAt))) {
    throw new Error('Mechanism manifest needs an ISO reviewedAt date');
  }
  if (!Array.isArray(manifest.mechanisms) || !manifest.mechanisms.length) throw new Error('Mechanism manifest needs mechanisms');
  const problemIds = new Set(registry?.problems.map(p => p.id) ?? []);
  const errors: string[] = [];
  const ids = new Set<string>();
  for (const m of manifest.mechanisms) {
    if (!/^MECH-[A-Z]{3}-\d{2}$/.test(m.id)) errors.push(`Invalid mechanism ID: ${m.id}`);
    if (ids.has(m.id)) errors.push(`Duplicate mechanism ID: ${m.id}`);
    ids.add(m.id);
    for (const field of ['title', 'ownerPackage', 'problem'] as const) {
      if (!isNonEmptyString(m[field])) errors.push(`${m.id}: ${field} is required`);
    }
    if (!['draft', 'documented', 'deprecated'].includes(m.status)) errors.push(`${m.id}: invalid status`);
    if (!isStringArray(m.problemIds) || !m.problemIds.length) errors.push(`${m.id}: problem IDs are required`);
    else if (registry) {
      for (const id of m.problemIds) if (!problemIds.has(id)) errors.push(`${m.id}: unknown problem ID ${id}`);
    }
    if (!Array.isArray(m.theories) || m.theories.length < 2) errors.push(`${m.id}: at least two theories or competing explanations are required`);
    else for (const t of m.theories) {
      if (!isNonEmptyString(t.name) || !isNonEmptyString(t.summary)) errors.push(`${m.id}: theory text is empty`);
      if (!['contested', 'plausible', 'supported-weakly', 'partially-disconfirmed'].includes(t.status)) {
        errors.push(`${m.id}: invalid theory status`);
      }
    }
    const evidence = m.existingEvidence;
    if (!evidence || !['none', 'theory', 'simulation', 'observational', 'causal-human'].includes(evidence.level)) {
      errors.push(`${m.id}: existing evidence level is required`);
    } else {
      if (!isNonEmptyString(evidence.summary)) errors.push(`${m.id}: evidence summary is required`);
      if (!isStringArray(evidence.sources)) errors.push(`${m.id}: evidence sources must be a list`);
      if (!isStringArray(evidence.limitations) || !evidence.limitations.length) errors.push(`${m.id}: evidence limitations are required`);
    }
    if (!isStringArray(m.architecturalImplications) || !m.architecturalImplications.length) errors.push(`${m.id}: architectural implications are required`);
    if (!Array.isArray(m.testableHypotheses) || !m.testableHypotheses.length) errors.push(`${m.id}: testable hypotheses are required`);
    else for (const h of m.testableHypotheses) {
      if (!/^H-\d+$/.test(h.id)) errors.push(`${m.id}: invalid hypothesis ID ${h.id}`);
      if (!isNonEmptyString(h.hypothesis) || !isNonEmptyString(h.measurement)) errors.push(`${m.id}/${h.id}: hypothesis and measurement are required`);
    }
    if (!Array.isArray(m.requiredMeasurements) || !m.requiredMeasurements.length) errors.push(`${m.id}: required measurements are missing`);
    else for (const r of m.requiredMeasurements) {
      if (!isNonEmptyString(r.id) || !isNonEmptyString(r.construct) || !isNonEmptyString(r.instrument)) {
        errors.push(`${m.id}: measurement fields are required`);
      }
    }
    if (!isStringArray(m.failureModes) || !m.failureModes.length) errors.push(`${m.id}: failure modes are required`);
    if (!isStringArray(m.revisionCriteria) || !m.revisionCriteria.length) errors.push(`${m.id}: revision criteria are required`);
    if (!isStringArray(m.rejectionCriteria) || !m.rejectionCriteria.length) errors.push(`${m.id}: rejection criteria are required`);
  }
  if (errors.length) throw new Error(`Invalid mechanism manifest:\n${errors.join('\n')}`);
  return manifest;
}

export function mechanismCoverage(
  manifest: MechanismManifest,
  registry: ScienceRegistry
): { coveredProblems: string[]; uncoveredProblems: string[]; deprecated: string[] } {
  const covered = new Set(manifest.mechanisms.flatMap(m => m.problemIds));
  return {
    coveredProblems: [...covered].sort(),
    uncoveredProblems: registry.problems.filter(p => !covered.has(p.id)).map(p => p.id).sort(),
    deprecated: manifest.mechanisms.filter(m => m.status === 'deprecated').map(m => m.id).sort()
  };
}

/** Every mechanism must have at least one hypothesis with a delayed or
 * independent measurement, otherwise it cannot test durable learning. */
export function mechanismsWithoutDurableMeasurement(manifest: MechanismManifest): string[] {
  return manifest.mechanisms
    .filter(m => !m.requiredMeasurements.some(r => /delay|independent|retention|transfer|communicat/i.test(r.construct + ' ' + r.instrument)))
    .map(m => m.id);
}
