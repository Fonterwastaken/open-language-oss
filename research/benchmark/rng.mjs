// Seeded deterministic RNG utilities for the learning-engine benchmark.
// All stochastic components in the benchmark draw from these streams so
// that a run is fully reproducible from its seed set. Mulberry32 is used
// deliberately: small, fast, well distributed for simulation purposes.
// It is NOT cryptographic and must never be used for security purposes.

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Stable string-to-uint32 hash (FNV-1a) for deriving named sub-seeds.
export function hashSeed(text) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function makeRng(seed) {
  const next = mulberry32(seed);
  let spare = null; // cached Box-Muller spare value
  const rng = {
    seed: seed >>> 0,
    next,
    int(n) {
      if (!Number.isInteger(n) || n <= 0) throw new RangeError(`rng.int: bad bound ${n}`);
      return Math.floor(next() * n);
    },
    range(min, max) {
      return min + next() * (max - min);
    },
    chance(p) {
      return next() < p;
    },
    gauss() {
      if (spare !== null) {
        const v = spare;
        spare = null;
        return v;
      }
      let u = 0;
      let v = 0;
      let s = 0;
      do {
        u = next() * 2 - 1;
        v = next() * 2 - 1;
        s = u * u + v * v;
      } while (s >= 1 || s === 0);
      const mul = Math.sqrt(-2 * Math.log(s) / s);
      spare = v * mul;
      return u * mul;
    },
    choice(arr) {
      if (!arr.length) return undefined;
      return arr[Math.floor(next() * arr.length)];
    },
    shuffle(arr) {
      const out = [...arr];
      for (let i = out.length - 1; i > 0; i--) {
        const j = Math.floor(next() * (i + 1));
        [out[i], out[j]] = [out[j], out[i]];
      }
      return out;
    },
    // Weighted index pick: weights must be non-negative and sum > 0.
    weightedIndex(weights) {
      let total = 0;
      for (const w of weights) total += w;
      if (!(total > 0)) throw new RangeError('rng.weightedIndex: weights must sum to > 0');
      let r = next() * total;
      for (let i = 0; i < weights.length; i++) {
        r -= weights[i];
        if (r < 0) return i;
      }
      return weights.length - 1;
    },
  };
  return rng;
}

// Derive an independent named sub-stream from a master seed so that, e.g.,
// learner stochasticity and policy stochasticity never share draws.
export function subRng(masterSeed, streamName) {
  return makeRng(hashSeed(`${masterSeed >>> 0}:${streamName}`));
}
