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

// Graph structures (P0.1/P1.2: prerequisite topology as an experimental
// variable). 'layered' is the original generator (hash continuity: the
// canonical form omits `structure` for the default, so layered fixtures
// keep their v1.0.0 hashes). The others exist to test whether scheduling
// pathologies amplify under different topologies:
// - chain: near-total order; one hard link gates everything downstream.
// - wide: half the curriculum is foundation material; shallow depth.
// - clustered: dense same-cluster prerequisites; interference-heavy.
export const CURRICULUM_STRUCTURES = ['layered', 'chain', 'wide', 'clustered'];

function foundationsFor(structure, size) {
  if (structure === 'chain') return 1;
  if (structure === 'wide') return Math.max(4, Math.ceil(size * 0.5));
  if (structure === 'clustered') return Math.max(4, Math.round(size * 0.10));
  return Math.max(4, Math.round(size * 0.08));
}

function layeredPrereqIndices(i, rng, clusterSize) {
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
  return [...chosen].sort((a, b) => a - b);
}

function prereqIndicesFor(structure, i, rng, clusterSize) {
  if (structure === 'chain') {
    const out = [i - 1];
    if (i >= 2 && rng.next() < 0.3) out.push(i - 2);
    return out.sort((a, b) => a - b);
  }
  if (structure === 'wide') {
    return [Math.floor(rng.next() * i)];
  }
  if (structure === 'clustered') {
    const wanted = Math.min(3, i, 1 + (rng.next() < 0.4 ? 1 : 0) + (rng.next() < 0.15 ? 1 : 0));
    const chosen = new Set();
    const lo = Math.floor(i / clusterSize) * clusterSize;
    let guard = 0;
    while (chosen.size < wanted && guard++ < 64) {
      let j;
      if (rng.next() < 0.75 && i - lo > 0) j = lo + Math.floor(rng.next() * (i - lo));
      else j = Math.floor(rng.next() * i);
      if (j >= 0 && j < i) chosen.add(j);
    }
    if (chosen.size === 0) chosen.add(Math.floor(rng.next() * i));
    return [...chosen].sort((a, b) => a - b);
  }
  return layeredPrereqIndices(i, rng, clusterSize);
}

export function generateCurriculum({seed = 20261227, size = 240, structure = 'layered'} = {}) {
  if (!Number.isInteger(size) || size < 8 || size > 9999) {
    throw new RangeError(`generateCurriculum: size must be an integer in [8, 9999], got ${size}`);
  }
  if (!CURRICULUM_STRUCTURES.includes(structure)) {
    throw new RangeError(`generateCurriculum: unknown structure '${structure}' (known: ${CURRICULUM_STRUCTURES.join(', ')})`);
  }
  const rng = subRng(seed, 'curriculum');
  const clusterSize = structure === 'clustered' ? 6 : 8;
  const foundations = foundationsFor(structure, size);
  const competencies = [];

  for (let i = 0; i < size; i++) {
    const id = `c${String(i + 1).padStart(4, '0')}`;
    const cluster = Math.floor(i / clusterSize);
    let prereqs = [];
    if (i >= foundations) {
      prereqs = prereqIndicesFor(structure, i, rng, clusterSize)
        .map(j => `c${String(j + 1).padStart(4, '0')}`);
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
    ...(structure !== 'layered' ? {structure} : {}),
    competencies: competencies.map(c => [c.id, c.prereqs, c.cluster, c.modality, c.itemType, c.weight]),
  });
  const hash = createHash('sha256').update(canonical).digest('hex');

  return {
    id: FIXTURE_ID,
    version: FIXTURE_VERSION,
    seed,
    size,
    structure,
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

// Build a curriculum from explicit competency definitions — for minimal,
// hand-designed counterexamples (P0.1) where the seeded generator's
// randomness would obscure the mechanism under test. Definitions are
// {id, prereqs?, modality?, weight?, cluster?}; prerequisites must refer
// to competencies defined EARLIER in the list (acyclic by construction).
// Depth, unlock counts, indices and the content hash are computed exactly
// as in generateCurriculum.
export function curriculumFromCompetencies(defs, {seed = 20261227, id = 'synthetic-benchmark-fixture'} = {}) {
  if (!Array.isArray(defs) || !defs.length) {
    throw new RangeError('curriculumFromCompetencies: defs must be a non-empty array');
  }
  const seen = new Set();
  const competencies = defs.map((d, i) => {
    if (!d.id || seen.has(d.id)) throw new RangeError(`curriculumFromCompetencies: duplicate or missing id '${d.id}'`);
    seen.add(d.id);
    const prereqs = d.prereqs ?? [];
    for (const p of prereqs) {
      if (!defs.slice(0, i).some(x => x.id === p)) {
        throw new RangeError(`curriculumFromCompetencies: prerequisite '${p}' of '${d.id}' is not an earlier competency`);
      }
    }
    const modality = d.modality ?? 'recall';
    return {
      id: d.id,
      index: i,
      prereqs: [...prereqs],
      cluster: d.cluster ?? i,
      modality,
      itemType: modality === 'recognition' ? 'choice' : 'constructed',
      weight: d.weight ?? 1,
    };
  });
  const byId = new Map(competencies.map(c => [c.id, c]));
  const depth = new Map();
  const depthOf = cid => {
    if (depth.has(cid)) return depth.get(cid);
    const c = byId.get(cid);
    const v = c.prereqs.length ? 1 + Math.max(...c.prereqs.map(depthOf)) : 0;
    depth.set(cid, v);
    return v;
  };
  const unlockCount = new Map(competencies.map(c => [c.id, 0]));
  for (const c of competencies) {
    c.depth = depthOf(c.id);
    for (const p of c.prereqs) unlockCount.set(p, unlockCount.get(p) + 1);
  }
  for (const c of competencies) c.unlockCount = unlockCount.get(c.id);
  const canonical = JSON.stringify({
    fixture: id,
    version: FIXTURE_VERSION,
    seed,
    custom: true,
    competencies: competencies.map(c => [c.id, c.prereqs, c.cluster, c.modality, c.itemType, c.weight]),
  });
  return {
    id,
    version: FIXTURE_VERSION,
    seed,
    size: competencies.length,
    structure: 'custom',
    competencies,
    byId,
    trainedVariants: [...TRAINED_VARIANTS],
    transferVariants: [...TRANSFER_VARIANTS],
    hash: createHash('sha256').update(canonical).digest('hex'),
    stats: {
      foundations: competencies.filter(c => !c.prereqs.length).length,
      edges: competencies.reduce((n, c) => n + c.prereqs.length, 0),
      maxDepth: Math.max(...competencies.map(c => c.depth)),
      clusters: new Set(competencies.map(c => c.cluster)).size,
    },
  };
}
