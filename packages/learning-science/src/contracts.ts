// Architectural contracts that must exist before scientific mechanisms
// proliferate. A contract is established only when a module enforces it.
import type { EvidenceLevel } from './claims.js';

export type ContractStatus = 'established' | 'planned' | 'deprecated';

export interface ContractRecord {
  id: string;
  title: string;
  status: ContractStatus;
  ownerPackage: string;
  /** Workspace-relative module path for established contracts. */
  module: string | null;
  rationale: string;
  guarantees: string[];
  consumers: string[];
  evidenceRelevance: EvidenceLevel;
  failureIfDeferred: string;
}

export interface ContractManifest {
  schemaVersion: 1;
  reviewedAt: string;
  contracts: ContractRecord[];
}

const KNOWN_PACKAGES = new Set([
  'language-ir',
  'learning-science',
  'learning-runtime',
  'learner-experience',
  'speech-core',
  'storage',
  'science-data',
  'docs'
]);

const isNonEmptyString = (x: unknown): x is string => typeof x === 'string' && x.trim().length > 0;
const isStringArray = (x: unknown): x is string[] => Array.isArray(x) && x.every(isNonEmptyString);

export function validateContractManifest(input: unknown): ContractManifest {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new Error('Contract manifest must be an object');
  const manifest = input as ContractManifest;
  if (manifest.schemaVersion !== 1) throw new Error('Unsupported contract manifest schemaVersion');
  if (!isNonEmptyString(manifest.reviewedAt) || Number.isNaN(Date.parse(manifest.reviewedAt))) {
    throw new Error('Contract manifest needs an ISO reviewedAt date');
  }
  if (!Array.isArray(manifest.contracts) || !manifest.contracts.length) throw new Error('Contract manifest needs contracts');
  const errors: string[] = [];
  const ids = new Set<string>();
  for (const c of manifest.contracts) {
    if (!/^CONTRACT-\d{2}$/.test(c.id)) errors.push(`Invalid contract ID: ${c.id}`);
    if (ids.has(c.id)) errors.push(`Duplicate contract ID: ${c.id}`);
    ids.add(c.id);
    for (const field of ['title', 'rationale', 'failureIfDeferred'] as const) {
      if (!isNonEmptyString(c[field])) errors.push(`${c.id}: ${field} is required`);
    }
    if (!['established', 'planned', 'deprecated'].includes(c.status)) errors.push(`${c.id}: invalid status`);
    if (!KNOWN_PACKAGES.has(c.ownerPackage)) errors.push(`${c.id}: unknown owner package ${c.ownerPackage}`);
    if (c.status === 'established' && !isNonEmptyString(c.module)) errors.push(`${c.id}: established contracts need an enforcing module`);
    if (c.status !== 'established' && c.module !== null) errors.push(`${c.id}: non-established contracts must not claim a module`);
    if (!isStringArray(c.guarantees) || !c.guarantees.length) errors.push(`${c.id}: guarantees are required`);
    if (!isStringArray(c.consumers) || !c.consumers.length) errors.push(`${c.id}: consumers are required`);
    if (!['none', 'theory', 'simulation', 'observational', 'causal-human'].includes(c.evidenceRelevance)) {
      errors.push(`${c.id}: invalid evidence relevance`);
    }
  }
  if (errors.length) throw new Error(`Invalid contract manifest:\n${errors.join('\n')}`);
  return manifest;
}

export function contractIds(manifest: ContractManifest): Set<string> {
  return new Set(manifest.contracts.map(c => c.id));
}

export function establishedContracts(manifest: ContractManifest): ContractRecord[] {
  return manifest.contracts.filter(c => c.status === 'established');
}

export function contractsByPackage(manifest: ContractManifest, packageName: string): ContractRecord[] {
  return manifest.contracts.filter(c => c.ownerPackage === packageName).sort((a, b) => a.id.localeCompare(b.id));
}
