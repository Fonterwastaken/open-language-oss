// Reproducible corpus statistics. Every statistic must carry its corpus,
// version, sample size, sampling method, normalization, licence, limitations
// and known biases. Frequency is not difficulty and is never a learning claim.
import type { LanguageGraph } from './graph.js';

export type CorpusKind = 'synthetic' | 'rights-cleared' | 'public-licensed';
export type RightsStatus = 'cleared' | 'synthetic' | 'pending';
export type CorpusModality = 'written' | 'spoken' | 'mixed';
export type StatisticPurpose = 'lexical' | 'sense' | 'construction' | 'collocation' | 'morphological' | 'syntactic' | 'semantic' | 'phonological' | 'register' | 'domain' | 'dialect';

export interface CorpusMetadata {
  corpusId: string;
  version: string;
  title: string;
  kind: CorpusKind;
  language: string;
  modality: CorpusModality;
  license: string;
  rightsStatus: RightsStatus;
  sampleSize: number;
  sampleUnit: 'tokens' | 'words' | 'utterances' | 'documents' | 'characters';
  samplingMethod: string;
  normalization: string;
  collectedAt?: string;
  limitations: string[];
  biases: string[];
  provenance: string;
}

export interface CorpusStatistic {
  id: string;
  purpose: StatisticPurpose;
  nodeKind: 'unit' | 'sense' | 'construction' | 'concept' | 'token' | 'feature';
  nodeId: string;
  count: number;
  perMillion: number;
  register?: string[];
  domain?: string[];
  dialect?: string[];
  notes: string[];
}

export interface CorpusDataset {
  schemaVersion: 1;
  metadata: CorpusMetadata;
  statistics: CorpusStatistic[];
}

export interface CorpusValidation {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

const isText = (x: unknown): x is string => typeof x === 'string' && x.trim().length > 0;
const isTexts = (x: unknown): x is string[] => Array.isArray(x) && x.every(isText);

export function validateCorpus(input: unknown, graph?: LanguageGraph): CorpusValidation {
  const errors: string[] = [];
  const warnings: string[] = [];
  if (!input || typeof input !== 'object' || Array.isArray(input)) return { valid: false, errors: ['Corpus must be an object'], warnings };
  const d = input as Partial<CorpusDataset> & Record<string, unknown>;
  if (d.schemaVersion !== 1) errors.push('Unsupported corpus schemaVersion');
  const m = d.metadata;
  if (!m || typeof m !== 'object') errors.push('Corpus metadata is required');
  else {
    for (const key of ['corpusId', 'version', 'title', 'language', 'license', 'samplingMethod', 'normalization', 'provenance'] as const) if (!isText(m[key])) errors.push(`Corpus metadata: ${key} is required`);
    if (!['synthetic', 'rights-cleared', 'public-licensed'].includes(String(m.kind))) errors.push('Corpus metadata: invalid kind');
    if (!['written', 'spoken', 'mixed'].includes(String(m.modality))) errors.push('Corpus metadata: invalid modality');
    if (!['cleared', 'synthetic', 'pending'].includes(String(m.rightsStatus))) errors.push('Corpus metadata: invalid rights status');
    if (!Number.isInteger(m.sampleSize) || m.sampleSize <= 0) errors.push('Corpus metadata: positive sampleSize is required');
    if (!['tokens', 'words', 'utterances', 'documents', 'characters'].includes(String(m.sampleUnit))) errors.push('Corpus metadata: invalid sample unit');
    if (!isTexts(m.limitations) || !m.limitations.length) errors.push('Corpus metadata: limitations are required');
    if (!isTexts(m.biases) || !m.biases.length) errors.push('Corpus metadata: biases are required');
    if (m.rightsStatus === 'pending') warnings.push('Corpus rights are pending; statistics may not be published');
    if (m.kind === 'synthetic' && m.rightsStatus !== 'synthetic') warnings.push('Synthetic corpus should record synthetic rights status');
  }
  if (!Array.isArray(d.statistics)) { errors.push('Corpus statistics must be an array'); return { valid: false, errors, warnings }; }
  const ids = new Set<string>();
  const graphIds = graph ? new Set([...graph.units, ...graph.senses, ...graph.constructions, ...graph.concepts].map(n => n.id)) : undefined;
  const sampleSize = m?.sampleSize ?? 0;
  for (const [i, stat] of d.statistics.entries()) {
    if (!isText(stat.id) || !stat.id.startsWith('STAT-')) errors.push(`Statistic ${i}: ID must start with STAT-`);
    else if (ids.has(stat.id)) errors.push(`Statistic ${i}: duplicate ID ${stat.id}`);
    else ids.add(stat.id);
    if (!['lexical', 'sense', 'construction', 'collocation', 'morphological', 'syntactic', 'semantic', 'phonological', 'register', 'domain', 'dialect'].includes(String(stat.purpose))) errors.push(`Statistic ${stat.id}: invalid purpose`);
    if (!['unit', 'sense', 'construction', 'concept', 'token', 'feature'].includes(String(stat.nodeKind))) errors.push(`Statistic ${stat.id}: invalid node kind`);
    if (!isText(stat.nodeId)) errors.push(`Statistic ${stat.id}: nodeId is required`);
    if (graphIds && stat.nodeKind !== 'token' && stat.nodeKind !== 'feature' && !graphIds.has(stat.nodeId)) warnings.push(`Statistic ${stat.id}: node ${stat.nodeId} is not in the supplied graph`);
    if (!Number.isInteger(stat.count) || stat.count < 0) errors.push(`Statistic ${stat.id}: count must be a non-negative integer`);
    if (!Number.isFinite(stat.perMillion) || stat.perMillion < 0) errors.push(`Statistic ${stat.id}: perMillion must be non-negative`);
    if (sampleSize > 0 && Number.isInteger(stat.count)) {
      const expected = stat.count / sampleSize * 1_000_000;
      if (Math.abs(expected - stat.perMillion) > 0.02) errors.push(`Statistic ${stat.id}: perMillion ${stat.perMillion} != count/sampleSize (${expected.toFixed(4)})`);
    }
    if (!isTexts(stat.notes)) errors.push(`Statistic ${stat.id}: notes must be an explicit list`);
  }
  return { valid: errors.length === 0, errors, warnings };
}

export function frequencyTable(metadata: CorpusMetadata, rows: readonly { id: string; purpose: StatisticPurpose; nodeKind: CorpusStatistic['nodeKind']; nodeId: string; count: number; register?: string[]; domain?: string[]; dialect?: string[]; notes?: string[] }[]): CorpusStatistic[] {
  if (!Number.isInteger(metadata.sampleSize) || metadata.sampleSize <= 0) throw new Error('Corpus sample size must be positive');
  return rows.map(row => ({
    id: row.id,
    purpose: row.purpose,
    nodeKind: row.nodeKind,
    nodeId: row.nodeId,
    count: row.count,
    perMillion: row.count / metadata.sampleSize * 1_000_000,
    ...(row.register ? { register: row.register } : {}),
    ...(row.domain ? { domain: row.domain } : {}),
    ...(row.dialect ? { dialect: row.dialect } : {}),
    notes: row.notes ?? []
  }));
}

export function corpusCoverage(graph: LanguageGraph, corpus: CorpusDataset, topN = 50): {
  unitsInGraph: number;
  unitsObserved: number;
  constructionsInGraph: number;
  constructionsObserved: number;
  topUnits: string[];
  topConstructions: string[];
  coverageNote: string;
} {
  const observedUnits = new Set(corpus.statistics.filter(s => s.nodeKind === 'unit' || s.purpose === 'lexical').map(s => s.nodeId));
  const observedConstructions = new Set(corpus.statistics.filter(s => s.nodeKind === 'construction' || s.purpose === 'construction').map(s => s.nodeId));
  const top = (kind: CorpusStatistic['nodeKind']) => [...corpus.statistics].filter(s => s.nodeKind === kind).sort((a, b) => b.perMillion - a.perMillion).slice(0, topN).map(s => s.nodeId);
  return {
    unitsInGraph: graph.units.length,
    unitsObserved: graph.units.filter(u => observedUnits.has(u.id)).length,
    constructionsInGraph: graph.constructions.length,
    constructionsObserved: graph.constructions.filter(c => observedConstructions.has(c.id)).length,
    topUnits: top('unit'),
    topConstructions: top('construction'),
    coverageNote: `Coverage is against ${graph.id}; corpus ${corpus.metadata.corpusId}@${corpus.metadata.version}, sample ${corpus.metadata.sampleSize} ${corpus.metadata.sampleUnit}. Not a difficulty or mastery claim.`
  };
}

export function corpusLimitations(corpus: CorpusDataset): string[] {
  return [
    `Corpus ${corpus.metadata.corpusId}@${corpus.metadata.version}: ${corpus.metadata.samplingMethod}`,
    `Normalization: ${corpus.metadata.normalization}`,
    `Licence: ${corpus.metadata.license} (${corpus.metadata.rightsStatus})`,
    ...corpus.metadata.limitations,
    ...corpus.metadata.biases.map(b => `Known bias: ${b}`),
    'Frequency is a corpus property, not a measure of learning difficulty or communicative importance.'
  ];
}

export function evidenceStatus(corpus: CorpusDataset): 'publishable' | 'internal-only' | 'blocked' {
  if (corpus.metadata.rightsStatus === 'pending') return 'blocked';
  if (corpus.metadata.kind === 'synthetic') return 'internal-only';
  return 'publishable';
}
