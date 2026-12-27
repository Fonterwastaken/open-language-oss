// Pilot analysis pipeline (Phase 4, P0.6). Dependency-free Node >= 18.
//
// Usage:
//   node analysis.mjs --data ./pilot_export [--out result.json]
//   node analysis.mjs --selftest
//
// --selftest generates a tiny SYNTHETIC fixture (code-validation data
// only — explicitly NOT participant data), runs the full pipeline on
// it, and asserts the adjusted arm coefficient recovers the injected
// effect. It writes only to the OS temp directory.
//
// Inputs (see 06-data-dictionary.md): participants.csv,
// assessments.csv, telemetry_daily.csv (+ optional items.csv for
// coverage; omitted gracefully).
// Primary estimand (confirmatory spec; pilot reports it descriptively):
// ANCOVA of +30d composite on arm + baseline + strata, complete-case,
// with unadjusted diff alongside. Masked-arm discipline is procedural
// (run with masked labels); this script does not enforce blinding.
import {readFileSync, writeFileSync, mkdtempSync, rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';

function parseCsv(text) {
  const lines = text.split('\n').filter(l => l.trim().length > 0);
  if (!lines.length) return [];
  const head = lines[0].trim().split(',').map(s => s.trim());
  return lines.slice(1).map(line => {
    const cells = line.split(',').map(s => s.trim());
    const row = {};
    head.forEach((h, i) => { row[h] = cells[i] ?? ''; });
    return row;
  });
}

function readCsv(dir, name, required = true) {
  try {
    return parseCsv(readFileSync(join(dir, name), 'utf8'));
  } catch (e) {
    if (required) throw new Error(`missing required input ${name} in ${dir}: ${e.message}`);
    return null;
  }
}

// Solve A x = b via Gauss-Jordan with partial pivoting; also returns A^-1.
function solveWithInverse(A, b) {
  const n = A.length;
  const M = A.map((row, i) => [...row, b[i], ...Array.from({length: n}, (_, j) => (i === j ? 1 : 0))]);
  for (let col = 0; col < n; col++) {
    let piv = col;
    for (let r = col + 1; r < n; r++) if (Math.abs(M[r][col]) > Math.abs(M[piv][col])) piv = r;
    if (Math.abs(M[piv][col]) < 1e-12) throw new Error('singular design matrix (collinear covariates?)');
    [M[col], M[piv]] = [M[piv], M[col]];
    const d = M[col][col];
    for (let j = 0; j < M[col].length; j++) M[col][j] /= d;
    for (let r = 0; r < n; r++) {
      if (r === col) continue;
      const factor = M[r][col];
      if (factor === 0) continue;
      for (let j = 0; j < M[col].length; j++) M[r][j] -= factor * M[col][j];
    }
  }
  return {
    x: M.map(row => row[n]),
    inv: M.map(row => row.slice(n + 1)),
  };
}

function ols(X, y) {
  const n = X.length;
  const p = X[0].length;
  const XtX = Array.from({length: p}, () => Array(p).fill(0));
  const XtY = Array(p).fill(0);
  for (let i = 0; i < n; i++) {
    for (let a = 0; a < p; a++) {
      XtY[a] += X[i][a] * y[i];
      for (let b = 0; b < p; b++) XtX[a][b] += X[i][a] * X[i][b];
    }
  }
  const {x: beta, inv} = solveWithInverse(XtX, XtY);
  let rss = 0;
  for (let i = 0; i < n; i++) {
    const pred = X[i].reduce((s, v, j) => s + v * beta[j], 0);
    rss += (y[i] - pred) ** 2;
  }
  const dof = Math.max(1, n - p);
  const sigma2 = rss / dof;
  const se = beta.map((_, j) => Math.sqrt(Math.max(0, sigma2 * inv[j][j])));
  return {beta, se, n, p, dof, sigma: Math.sqrt(sigma2)};
}

export function analyze(dir) {
  const participants = readCsv(dir, 'participants.csv');
  const assessments = readCsv(dir, 'assessments.csv');
  const telemetry = readCsv(dir, 'telemetry_daily.csv');

  const byId = new Map();
  for (const a of assessments) {
    if (!byId.has(a.participant_id)) byId.set(a.participant_id, new Map());
    byId.get(a.participant_id).set(a.wave, a);
  }
  const minutesById = new Map();
  for (const t of telemetry) {
    minutesById.set(t.participant_id, (minutesById.get(t.participant_id) ?? 0) + (parseFloat(t.minutes) || 0));
  }

  const composite30 = p => {
    const row = byId.get(p.participant_id)?.get('post30');
    if (!row) return null;
    const prod = parseFloat(row.score_production);
    const rec = parseFloat(row.score_recognition);
    if (Number.isNaN(prod) || Number.isNaN(rec)) return null;
    return (prod + rec) / 2;
  };

  const arms = ['A', 'B'];
  const flow = {};
  const rows = [];
  for (const arm of arms) {
    const ps = participants.filter(p => p.arm === arm);
    const withPrimary = ps.filter(p => composite30(p) !== null);
    flow[arm] = {
      randomized: ps.length,
      primaryCompleted: withPrimary.length,
      attritionRate: ps.length ? 1 - withPrimary.length / ps.length : null,
      meanAdherence: ps.length
        ? ps.reduce((s, p) => s + (minutesById.get(p.participant_id) ?? 0), 0) / ps.length / (30 * 42)
        : null,
    };
    for (const p of withPrimary) {
      rows.push({
        y: composite30(p),
        armB: arm === 'B' ? 1 : 0,
        baseline: parseFloat(p.baseline_score) || 0,
        stratum: p.stratum_tertile || '',
        band: p.availability_band || '',
      });
    }
  }

  let primary = null;
  if (rows.length > 10) {
    const X = rows.map(r => [
      1,
      r.armB,
      r.baseline,
      r.stratum === 'T2' ? 1 : 0,
      r.stratum === 'T3' ? 1 : 0,
      r.band === 'weekend' ? 1 : 0,
    ]);
    const fit = ols(X, rows.map(r => r.y));
    const meanA = rows.filter(r => !r.armB).reduce((s, r) => s + r.y, 0) / Math.max(1, rows.filter(r => !r.armB).length);
    const meanB = rows.filter(r => r.armB).reduce((s, r) => s + r.y, 0) / Math.max(1, rows.filter(r => r.armB).length);
    primary = {
      n: fit.n,
      unadjustedDiffBminusA: meanB - meanA,
      adjustedDiffBminusA: fit.beta[1],
      adjustedSE: fit.se[1],
      ci95: [fit.beta[1] - 1.96 * fit.se[1], fit.beta[1] + 1.96 * fit.se[1]],
      residualSD: fit.sigma,
      note: 'Pilot: descriptive only — no efficacy claim (see protocol).',
    };
  }
  return {flow, primary, generatedAt: new Date().toISOString()};
}

function selftest() {
  const dir = mkdtempSync(join(tmpdir(), 'pilot-selftest-'));
  try {
    let s = 123456789;
    const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
    const P = [];
    const A = [];
    const T = [];
    const EFFECT = 0.12;
    for (let i = 0; i < 40; i++) {
      const id = `P-${String(i + 1).padStart(4, '0')}`;
      const arm = i < 20 ? 'A' : 'B';
      const baseline = 0.1 + rnd() * 0.3;
      P.push([id, arm, ['T1', 'T2', 'T3'][i % 3], i % 2 ? 'weekend' : 'weekday', baseline.toFixed(4), '2027-01-01', '', ''].join(','));
      const y = Math.min(0.98, 0.25 + 0.5 * baseline + (arm === 'B' ? EFFECT : 0) + (rnd() - 0.5) * 0.08);
      A.push([id, 'post30', 'formA', y.toFixed(4), '', y.toFixed(4), '', 'true', '2027-03-01T00:00:00Z', 'true'].join(','));
      for (let d = 1; d <= 42; d++) T.push([id, d, (25 + rnd() * 5).toFixed(1), 10, 2, 6, 'false'].join(','));
    }
    writeFileSync(join(dir, 'participants.csv'),
      'participant_id,arm,stratum_tertile,availability_band,baseline_score,enrolled_at,withdrew_at,withdrawal_reason\n' + P.join('\n') + '\n');
    writeFileSync(join(dir, 'assessments.csv'),
      'participant_id,wave,form_id,score_recognition,score_recall,score_production,score_transfer,raterFlag,completed_at,in_window\n' + A.join('\n') + '\n');
    writeFileSync(join(dir, 'telemetry_daily.csv'),
      'participant_id,day_index,minutes,attempts,introductions,correct_unaided,technical_issue\n' + T.join('\n') + '\n');

    const res = analyze(dir);
    if (res.flow.A.randomized !== 20 || res.flow.B.primaryCompleted !== 20) {
      throw new Error(`selftest flow mismatch: ${JSON.stringify(res.flow)}`);
    }
    const est = res.primary.adjustedDiffBminusA;
    if (!res.primary || Math.abs(est - EFFECT) > 0.05) {
      throw new Error(`selftest effect recovery failed: est=${est} injected=${EFFECT}`);
    }
    console.log('SELFTEST PASS (synthetic code-validation fixture, not participant data)');
    console.log(`  injected effect=${EFFECT}, adjusted estimate=${est.toFixed(4)} (SE ${res.primary.adjustedSE.toFixed(4)})`);
  } finally {
    rmSync(dir, {recursive: true, force: true});
  }
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
  const args = process.argv.slice(2);
  if (args.includes('--selftest')) {
    selftest();
  } else {
    const di = args.indexOf('--data');
    const dir = di >= 0 ? args[di + 1] : './pilot_export';
    const result = analyze(dir);
    const oi = args.indexOf('--out');
    if (oi >= 0) writeFileSync(args[oi + 1], JSON.stringify(result, null, 2));
    console.log(JSON.stringify(result, null, 2));
  }
}
