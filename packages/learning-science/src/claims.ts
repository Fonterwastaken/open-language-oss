// Evidence levels and claim strength are deliberately conservative. A product
// observation is not a controlled study, and a simulation is not human evidence.
export const EVIDENCE_LEVELS = ['none', 'theory', 'simulation', 'observational', 'causal-human'] as const;
export type EvidenceLevel = (typeof EVIDENCE_LEVELS)[number];

export const CLAIM_STRENGTHS = ['hypothesis', 'provisional', 'supported', 'established', 'contested'] as const;
export type ClaimStrength = (typeof CLAIM_STRENGTHS)[number];

const LEVEL_RANK: Record<EvidenceLevel, number> = {
  none: 0,
  theory: 1,
  simulation: 2,
  observational: 3,
  'causal-human': 4
};

export interface Claim {
  id: string;
  statement: string;
  scope: string;
  evidenceLevel: EvidenceLevel;
  claimStrength: ClaimStrength;
  /** Independent replications, not repeated analyses of the same sample. */
  replications: number;
  preregistered: boolean;
  limitations: string[];
}

export interface ClaimLimits {
  /** Observational data may support association but never a causal claim. */
  allowCausalLanguage?: boolean;
}

export function compareEvidenceLevel(a: EvidenceLevel, b: EvidenceLevel): number {
  return LEVEL_RANK[a] - LEVEL_RANK[b];
}

/** Detect language that asserts causation. The check is intentionally simple
 * and auditable; it is not a semantic classifier. */
export function usesCausalLanguage(statement: string): boolean {
  return /\b(causes?|caused|causal|leads? to|results? in|produces?|because of|due to|effect of|improves?|increases?|reduces?)\b/i.test(
    statement
  );
}

/**
 * Validate a scientific claim against the evidence that supposedly supports it.
 *
 * The maximum strength is capped by the evidence level:
 * - theory -> hypothesis
 * - simulation -> hypothesis
 * - observational -> provisional (association only; causal language rejected)
 * - causal-human -> supported, or established after preregistered independent
 *   replication with explicit limitations retained.
 */
export function validateClaim(claim: Claim, limits: ClaimLimits = {}): string[] {
  const errors: string[] = [];
  if (!/^[A-Z][A-Z0-9-]{2,60}$/.test(claim.id)) errors.push('Claim ID must be a stable upper-case identifier');
  if (!claim.statement.trim()) errors.push('Claim statement is empty');
  if (!claim.scope.trim()) errors.push('Claim scope is empty');
  if (!EVIDENCE_LEVELS.includes(claim.evidenceLevel)) errors.push('Unknown evidence level');
  if (!CLAIM_STRENGTHS.includes(claim.claimStrength)) errors.push('Unknown claim strength');
  if (!Number.isInteger(claim.replications) || claim.replications < 0) errors.push('Replications must be a non-negative integer');
  if (!claim.limitations.length) errors.push('Every claim must retain its limitations');

  const causal = usesCausalLanguage(claim.statement);
  if (causal && claim.evidenceLevel !== 'causal-human' && !limits.allowCausalLanguage) {
    errors.push('Causal language requires causal-human evidence');
  }

  if (claim.claimStrength === 'established') {
    if (claim.evidenceLevel !== 'causal-human') errors.push('Established claims require causal-human evidence');
    if (!claim.preregistered) errors.push('Established claims require preregistration');
    if (claim.replications < 2) errors.push('Established claims require at least two independent replications');
    if (causal && !limits.allowCausalLanguage) errors.push('Established causal claims require causal-human evidence');
  }
  if (claim.claimStrength === 'supported' && claim.evidenceLevel !== 'causal-human') {
    errors.push('Supported claims require causal-human evidence; observational evidence is provisional at most');
  }
  if (claim.claimStrength === 'provisional' && compareEvidenceLevel(claim.evidenceLevel, 'observational') < 0) {
    errors.push('Provisional claims require observational or better evidence');
  }
  if (claim.evidenceLevel === 'causal-human' && !claim.preregistered) {
    errors.push('Causal-human claims must be preregistered');
  }
  if (claim.claimStrength === 'established' && claim.statement.trim().length < 12) {
    errors.push('An established claim needs a precise statement');
  }
  return errors;
}

/** A single correct response can never establish mastery or durable learning.
 * This guard is used by the vertical-slice report and by external consumers. */
export function mayInferMastery(input: {
  independentSuccesses: number;
  distinctContexts: number;
  delayedSuccesses: number;
  evidenceLevel: EvidenceLevel;
}): { allowed: boolean; reasons: string[] } {
  const reasons: string[] = [];
  if (input.independentSuccesses < 2) reasons.push('Fewer than two independent successes');
  if (input.distinctContexts < 2) reasons.push('Success has not been observed in distinct contexts');
  if (input.delayedSuccesses < 1) reasons.push('No delayed retention observation');
  if (compareEvidenceLevel(input.evidenceLevel, 'observational') < 0) reasons.push('Evidence level is below observational');
  return { allowed: reasons.length === 0, reasons };
}
