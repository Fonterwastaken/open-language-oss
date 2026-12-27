// Synthetic, rights-cleared curriculum fixture generator for the benchmark.
//
// The complete Mandarin curriculum is not used here (and must not be
// claimed when this fixture is used). Instead we generate a seeded
// prerequisite DAG with clusters (for interference/similarity), mixed
// modalities and item types, at configurable scale. The same generator
// at size 2287 approximates the scale of the production curriculum where
// the known acquisition-starvation defect was observed (492 of 2,287
// competencies completed by a perfect learner after 5,000 attempts).
//
// Fixture invariants (asserted by tests):
// - prerequisite ids always refer to lower indices (acyclic by construction)
// - every competency has 2 trained prompt variants and 2 held-out
//   transfer variants; transfer variants are never part of training
// - generation is deterministic for a given seed
import {createHash} from 'node:crypto';
import {makeRng, subRng} from './rng.mjs';

export const FIXTURE_ID = 'synthetic-benchmark-fixture';
export const FIXTURE_VERSION = '1.0.0';
export const TRAINED_VARIANTS = ['v0', 'v1'];
export const TRANSFER_VARIANTS = ['t0', 't1'];

const MODALITY_TABLE = [
  [0.45, 'recall'],
  [0.70, 'production'],
  [0.90, 'recognition'],
  [1.00, 'pronunciation'],
];

function pickModality(rng) {
  const r = rng.next();
  for (const [upTo, modality] of MODALITY_TABLE) {
    if (r < upTo) return modality;
  }
  return 'recall';
}

export function generateCurriculum({seed = 20261227, size = 240} = {}) {
  if (!Number.isInteger(size) || size < 8 || size > 9999) {
    throw new RangeError(`generateCurriculum: size must be an integer in [8, 9999], got ${size}`);
  }
  const rng = subRng(seed, 'curriculum');
  const clusterSize = 8;
  const foundations = Math.max(4, Math.round(size * 0.08));
  const competencies = [];

  for (let i = 0; i < size; i++) {
    const id = `c${String(i + 1).padStart(4, '0')}`;
    const cluster = Math.floor(i / clusterSize);
    let prereqs = [];
    if (i >= foundations) {
      const wanted = Math.min(3, i, 1 + (rng.next() < 0.35 ? 1 : 0) + (rng.next() < 0.12 ? 1 : 0));
      const chosen = new Set();
      let guard = 0;
      while (chosen.size < wanted && guard++ < 64) {
        let j;
        if (rng.next() < 0.55) {
          // Same-cluster prerequisite: builds similarity/interference structure.
          const lo = Math.floor(i / clusterSize) * clusterSize;
          j = lo + Math.floor(rng.next() * Math.max(1, i - lo));
          if (j >= i || j < 0) j = i - 1 - Math.floor(rng.next() * Math.min(i, clusterSize));
        } else {
          // Skew toward recent predecessors: chain-like curriculum with skips.
          const window = Math.max(1, Math.floor(Math.pow(rng.next(), 1.6) * i));
          j = i - window;
        }
        if (j >= 0 && j < i) chosen.add(j);
      }
      if (chosen.size === 0) chosen.add(Math.floor(rng.next() * i));
      prereqs = [...chosen].sort((a, b) => a - b).map(j => `c${String(j + 1).padStart(4, '0')}`);
    }
    const modality = pickModality(rng);
    competencies.push({
      id,
      index: i,
      prereqs,
      cluster,
      modality,
      itemType: modality === 'recognition' ? 'choice' : 'constructed',
      weight: Math.round((0.8 + rng.next() * 0.6) * 100) / 100,
    });
  }

  const byId = new Map(competencies.map(c => [c.id, c]));
  const depth = new Map();
  const depthOf = id => {
    if (depth.has(id)) return depth.get(id);
    const c = byId.get(id);
    const d = c.prereqs.length ? 1 + Math.max(...c.prereqs.map(depthOf)) : 0;
    depth.set(id, d);
    return d;
  };
  const unlockCount = new Map(competencies.map(c => [c.id, 0]));
  for (const c of competencies) {
    c.depth = depthOf(c.id);
    for (const p of c.prereqs) unlockCount.set(p, unlockCount.get(p) + 1);
  }
  for (const c of competencies) c.unlockCount = unlockCount.get(c.id);

  const canonical = JSON.stringify({
    fixture: FIXTURE_ID,
    version: FIXTURE_VERSION,
    seed,
    size,
    competencies: competencies.map(c => [c.id, c.prereqs, c.cluster, c.modality, c.itemType, c.weight]),
  });
  const hash = createHash('sha256').update(canonical).digest('hex');

  return {
    id: FIXTURE_ID,
    version: FIXTURE_VERSION,
    seed,
    size,
    competencies,
    byId,
    trainedVariants: [...TRAINED_VARIANTS],
    transferVariants: [...TRANSFER_VARIANTS],
    hash,
    stats: {
      foundations,
      edges: competencies.reduce((n, c) => n + c.prereqs.length, 0),
      maxDepth: Math.max(...competencies.map(c => c.depth)),
      clusters: new Set(competencies.map(c => c.cluster)).size,
    },
  };
}
