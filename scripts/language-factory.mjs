#!/usr/bin/env node
// Language Factory CLI. It validates program artifacts, reports gaps and
// readiness, generates bounded contributor tasks and builds the Lab snapshot.
// It never publishes content or writes a production database.
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync } from 'node:fs';
import { resolve, join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  validateLanguageSpec, validateLanguageGraph, validateCompetencyGraph,
  validateLearningObjectives, validateCorpus, validateLanguageProgram,
  readinessReport, overallReadiness, programGaps, programSummary,
  generateTasksFromGaps, validateTaskGraph, taskStats, taskSeed,
  corpusCoverage, corpusLimitations, buildLabSnapshot, publicTaskSummary,
  graphGaps, competencyGaps, planRoute, validateLearnerModels
} from '../dist/packages/language-intelligence/src/index.js';
import { validatePack } from '../dist/packages/language-ir/src/index.js';
import { audit } from '../packages/content-factory/index.mjs';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const arg = (name, fallback) => { const i = process.argv.indexOf(name); return i > 0 ? process.argv[i + 1] : fallback; };
const json = value => JSON.stringify(value, null, 2);
const read = file => JSON.parse(readFileSync(resolve(root, file), 'utf8'));
const lines = xs => xs.map(x => `  - ${x}`).join('\n');
function requireFile(path, label) { if (!existsSync(resolve(root, path))) throw new Error(`${label} not found: ${path}`); return read(path); }

function load(programPath = 'languages/es/program.json') {
  const program = requireFile(programPath, 'Program');
  const spec = requireFile(program.specPath, 'Spec');
  const graph = requireFile(program.graphPath, 'Graph');
  const competencies = requireFile(program.competencyGraphPath, 'Competency graph');
  const objectives = requireFile(program.objectivesPath, 'Objectives');
  const pack = program.packPath ? requireFile(program.packPath, 'Pack') : undefined;
  const corpora = (program.corpusPaths ?? []).map(path => requireFile(path, 'Corpus'));
  return { program, spec, graph, competencies, objectives, pack, corpora, artifacts: { spec, graph, competencies, objectives, pack, corpora } };
}

function validateAll(data) {
  const results = {
    program: validateLanguageProgram(data.program),
    spec: validateLanguageSpec(data.spec),
    graph: validateLanguageGraph(data.graph),
    competencies: validateCompetencyGraph(data.competencies, data.graph),
    objectives: validateLearningObjectives(data.objectives, data.graph, data.competencies),
    corpora: data.corpora.map(c => ({ corpusId: c.metadata?.corpusId, ...validateCorpus(c, data.graph) }))
  };
  if (data.pack) {
    try { validatePack(data.pack); results.pack = { valid: true, errors: [], warnings: [], audit: audit(data.pack) }; }
    catch (error) { results.pack = { valid: false, errors: [error instanceof Error ? error.message : String(error)], warnings: [] }; }
  } else results.pack = { valid: false, errors: ['No pack assigned'], warnings: [] };
  const valid = Object.values(results).every(r => Array.isArray(r) ? r.every(x => x.valid) : r.valid);
  return { valid, results };
}

function coverage(data) {
  return {
    program: programSummary(data.program, data.artifacts),
    corpus: data.corpora.map(c => ({ corpus: c.metadata.corpusId, ...corpusCoverage(data.graph, c), limitations: corpusLimitations(c) })),
    gaps: programGaps(data.program, data.artifacts).map(g => ({ id: g.id, kind: g.kind, severity: g.severity, description: g.description }))
  };
}

function tasks(data) {
  const gaps = programGaps(data.program, data.artifacts);
  const generated = generateTasksFromGaps(gaps, { id: data.program.contributorProgramId, language: data.program.language, provenance: data.program.provenance });
  const validation = validateTaskGraph(generated);
  return { gaps: gaps.length, tasks: generated, stats: taskStats(generated), validation, seeds: generated.map(taskSeed) };
}

function readiness(data) {
  const report = readinessReport(data.program, data.artifacts);
  return { ...report, overall: overallReadiness(report) };
}

function demo() {
  const data = load();
  const validation = validateAll(data);
  if (!validation.valid) {
    console.error('Language demo failed structural validation.');
    console.error(json(validation.results));
    process.exitCode = 1;
    return;
  }
  const report = readiness(data);
  const generated = tasks(data);
  const corpus = data.corpora[0];
  const objectives = data.objectives;
  const competencyNodes = data.competencies.nodes;
  const learner = {
    goal: {
      goals: [
        { id: 'GOAL-TRAVEL', label: 'Handle a short café visit', domain: 'travel', competencyIds: ['ES-COMP-GREET-RECALL', 'ES-COMP-THANKS-RECALL', 'ES-COMP-REQUEST-RECALL'], conceptIds: ['CONCEPT-GREETING', 'CONCEPT-THANKS', 'CONCEPT-POLITE-REQUEST'], constructionIds: ['ES-CXN-GREET-NAME', 'ES-CXN-POLITE-REQUEST'], priority: 3 }
      ],
      targetProficiency: 'foundation', timeHorizonWeeks: 4, modalityPriorities: ['reading', 'writing'], notes: ['Synthetic demo learner; not a real person.']
    },
    knowledge: {
      evidence: [
        { competencyId: 'ES-COMP-GREET-RECALL', mean: 0.72, uncertainty: 0.35, independentSuccesses: 2, delayedSuccesses: 0, contexts: ['practice-greet-01'], misconceptions: [] },
        { competencyId: 'ES-COMP-THANKS-RECALL', mean: 0.55, uncertainty: 0.5, independentSuccesses: 1, delayedSuccesses: 0, contexts: ['practice-thanks-01'], misconceptions: [] },
        { competencyId: 'ES-COMP-REQUEST-RECALL', mean: 0.3, uncertainty: 0.8, independentSuccesses: 0, delayedSuccesses: 0, contexts: [], misconceptions: ['request formula may be confused with thanks'] }
      ],
      limitations: ['Synthetic demonstration evidence; not a claim about a learner.']
    },
    learning: {
      interventionHistory: [],
      retentionRisk: { 'ES-COMP-GREET-RECALL': 'moderate', 'ES-COMP-REQUEST-RECALL': 'high' },
      effortNotes: ['Synthetic demo'], limitations: ['No inferred learning style.']
    },
    context: {
      minutesAvailable: 15, audioAvailable: false, canSpeak: false, screen: 'large', accessibilityNeeds: [], environment: 'home', voluntaryInterests: ['cafés'], limitations: ['No audio in this demo.']
    }
  };
  const learnerValidation = validateLearnerModels(learner);
  const route = learnerValidation.valid ? planRoute(learner, competencyNodes, objectives, data.graph, { maxSteps: 3, now: '2026-12-27T00:00:00Z' }) : { steps: [], deferred: [], warnings: learnerValidation.errors, totalMinutes: 0 };
  const lab = buildLabSnapshot({
    dataVersion: '2026-12-27.language-demo.1',
    synthetic: true,
    generatedFrom: ['languages/es/program.json', 'languages/es/spec.json', 'languages/es/graph.json', 'languages/es/competencies.json', 'languages/es/objectives.json', 'languages/es/pack.json', 'corpora/es-synthetic.json'],
    programs: [programSummary(data.program, data.artifacts)],
    gaps: programGaps(data.program, data.artifacts),
    tasks: generated.tasks,
    corpora: data.corpora,
    activity: [],
    limitations: ['Synthetic vertical-slice demo; no real contributor activity.']
  });
  console.log(`Language Factory demo: ${data.program.id} (${data.program.language})`);
  console.log(`Structural validation: ${validation.valid ? 'PASS' : 'FAIL'}`);
  console.log(`Readiness: ${report.overall.toUpperCase()}; blockers: ${report.blockers.length ? report.blockers.join('; ') : 'none'}`);
  console.log('Verification checks:');
  console.log(report.checks.map(c => `  ${c.status.toUpperCase().padEnd(13)} ${c.id}: ${c.detail}`).join('\n'));
  console.log(`Pack audit: ${validation.results.pack.audit ? `${validation.results.pack.audit.errors.length} errors, ${validation.results.pack.audit.warnings.length} warnings` : 'not run'}`);
  console.log(`Graph coverage: ${report.coverage.realizedConcepts}/${report.coverage.concepts} concepts realized; ${report.coverage.constructionsWithCompetency}/${report.coverage.constructions} constructions mapped; ${report.coverage.pronunciationRecords}/${report.coverage.units} pronunciation records`);
  console.log(`Corpus: ${corpus.metadata.corpusId}@${corpus.metadata.version}, n=${corpus.metadata.sampleSize} ${corpus.metadata.sampleUnit}, status ${corpus.metadata.rightsStatus}`);
  console.log(`Corpus limitations: ${corpusLimitations(corpus).length} recorded; no frequency-to-difficulty conversion.`);
  console.log(`Gaps: ${generated.gaps}; generated contributor tasks: ${generated.tasks.length} (${Object.entries(generated.stats).filter(([, v]) => v).map(([k, v]) => `${k}=${v}`).join(', ')})`);
  console.log(`Route: ${route.steps.length} step(s), ${route.totalMinutes} min; ${route.steps.map(s => `${s.competencyId}:${s.intervention}`).join(' -> ') || 'none'}`);
  console.log(`Route warnings: ${route.warnings.join(' | ')}`);
  console.log(`Lab snapshot: ${lab.programs.length} program(s), ${lab.gaps.length} gap(s), ${lab.tasks.total} task(s), activity=${lab.activity.length} (empty is honest)`);
  console.log('Vertical slice: linguistic evidence -> semantic/construction nodes -> competency mappings -> objectives -> material -> held-out assessment -> gap -> contributor tasks -> validation -> staged contribution (simulated).');
}

const command = process.argv[2] ?? 'demo';
const programPath = process.argv[3]?.startsWith('--') ? undefined : process.argv[3];
try {
  if (command === 'demo') demo();
  else if (command === 'all') {
    const failures = []; let checked = 0;
    const specs = readdirSync(resolve(root, 'languages')).filter(d => existsSync(resolve(root, 'languages', d, 'spec.json')));
    for (const dir of specs) { const file = `languages/${dir}/spec.json`; const result = validateLanguageSpec(requireFile(file, 'Spec')); checked += 1; if (!result.valid) failures.push({ file, errors: result.errors }); }
    const graphs = readdirSync(resolve(root, 'languages')).filter(d => existsSync(resolve(root, 'languages', d, 'graph.json')));
    for (const dir of graphs) { const file = `languages/${dir}/graph.json`; const result = validateLanguageGraph(requireFile(file, 'Graph')); checked += 1; if (!result.valid) failures.push({ file, errors: result.errors }); }
    for (const dir of readdirSync(resolve(root, 'languages'))) {
      const base = `languages/${dir}`;
      if (existsSync(resolve(root, base, 'competencies.json'))) { const g = requireFile(`${base}/graph.json`, 'Graph'); const c = requireFile(`${base}/competencies.json`, 'Competency graph'); const result = validateCompetencyGraph(c, g); checked += 1; if (!result.valid) failures.push({ file: `${base}/competencies.json`, errors: result.errors }); if (existsSync(resolve(root, base, 'objectives.json'))) { const o = requireFile(`${base}/objectives.json`, 'Objectives'); const ro = validateLearningObjectives(o, g, c); checked += 1; if (!ro.valid) failures.push({ file: `${base}/objectives.json`, errors: ro.errors }); } }
      if (existsSync(resolve(root, base, 'pack.json'))) { const pack = requireFile(`${base}/pack.json`, 'Pack'); try { validatePack(pack); const a = audit(pack); checked += 1; if (a.errors.length) failures.push({ file: `${base}/pack.json`, errors: a.errors }); } catch (error) { failures.push({ file: `${base}/pack.json`, errors: [error instanceof Error ? error.message : String(error)] }); } }
    }
    const corpora = readdirSync(resolve(root, 'corpora')).filter(f => f.endsWith('.json'));
    for (const file of corpora) { const c = requireFile(`corpora/${file}`, 'Corpus'); const result = validateCorpus(c); checked += 1; if (!result.valid) failures.push({ file: `corpora/${file}`, errors: result.errors }); }
    const programResult = validateAll(load()); checked += 1; if (!programResult.valid) failures.push({ file: 'languages/es/program.json', errors: Object.entries(programResult.results).flatMap(([k, v]) => Array.isArray(v) ? v.flatMap(x => x.errors ?? []) : (v.errors ?? [])).map(e => `${k}: ${e}`) });
    console.log(json({ checked, failures, pass: failures.length === 0, note: 'All checks are structural or deterministic; linguistic and learner evidence remain separate.' }));
    if (failures.length) process.exitCode = 1;
  }
  else if (command === 'validate') {
    const data = load(programPath); const result = validateAll(data); console.log(json(result)); if (!result.valid) process.exitCode = 1;
  } else if (command === 'spec') {
    const file = process.argv[3]; const result = validateLanguageSpec(requireFile(file, 'Spec')); console.log(json(result)); if (!result.valid) process.exitCode = 1;
  } else if (command === 'graph') {
    const file = process.argv[3]; const result = validateLanguageGraph(requireFile(file, 'Graph')); console.log(json(result)); if (!result.valid) process.exitCode = 1;
  } else if (command === 'pack') {
    const file = process.argv[3]; const pack = requireFile(file, 'Pack'); const result = validatePack(pack); console.log(json({ valid: true, audit: audit(pack) }));
  } else if (command === 'coverage') {
    const data = load(programPath); console.log(json(coverage(data)));
  } else if (command === 'missing') {
    const data = load(programPath); console.log(json(programGaps(data.program, data.artifacts))); process.exitCode = 0;
  } else if (command === 'tasks') {
    const data = load(programPath); const result = tasks(data); const out = arg('--write'); if (out) writeFileSync(resolve(root, out), json(result.tasks) + '\n'); console.log(json(result.tasks.length ? result.tasks.map(publicTaskSummary) : [])); if (!result.validation.valid) process.exitCode = 1;
  } else if (command === 'readiness') {
    const data = load(programPath); const result = readiness(data); console.log(json(result)); if (result.overall === 'fail') process.exitCode = 1;
  } else if (command === 'lab') {
    const data = load(programPath); const generated = tasks(data);
    const snapshot = buildLabSnapshot({
      dataVersion: '2026-12-27.lab.1', synthetic: true,
      generatedFrom: [programPath ?? 'languages/es/program.json', data.program.specPath, data.program.graphPath, data.program.competencyGraphPath, data.program.objectivesPath, ...(data.program.packPath ? [data.program.packPath] : []), ...data.program.corpusPaths],
      programs: [programSummary(data.program, data.artifacts)], gaps: programGaps(data.program, data.artifacts), tasks: generated.tasks, corpora: data.corpora, activity: [],
      limitations: ['Synthetic repository fixture; no learner or contributor activity.']
    });
    const out = arg('--write'); if (out) writeFileSync(resolve(root, out), json(snapshot) + '\n');
    console.log(json(snapshot));
  } else if (command === 'init') {
    const language = arg('--language', 'xx-XX'); const id = arg('--id', 'SPEC-XX-01'); const out = resolve(root, arg('--out', `languages/${language.split('-')[0].toLowerCase()}`));
    if (existsSync(out)) throw new Error(`Refusing to overwrite ${out}`);
    mkdirSync(out, { recursive: true });
    const code = language.slice(0, 2).toUpperCase();
    const provenance = { author: 'TODO: author', license: 'TODO: explicit licence', reviewStatus: 'draft', limitations: ['Scaffold only; no linguistic claims yet.'] };
    writeFileSync(join(out, 'spec.json'), json({ schemaVersion: 1, id, targetLanguage: language, teachingLocale: 'en-US', title: `${language} scaffold`, variants: [], writingSystems: [], tokenization: { mode: 'custom', customPattern: '\\S+', segmentationNotes: 'TODO', knownLimitations: ['TODO'] }, phonology: { segments: [], tones: [], prosody: [], connectedSpeech: [], perceptualContrasts: [], notes: [] }, morphology: { typology: 'TODO', categories: [], inflectionNotes: [], derivationalNotes: [] }, syntax: { basicOrder: 'TODO', categories: [], informationStructure: [], notes: ['Do not assume a universal word order.'] }, register: ['TODO'], dialects: ['TODO'], audioRequirements: [], competencyCategories: [], assessmentRequirements: [], validationHooks: ['L0 structural'], provenance, limitations: ['Scaffold; incomplete.'] }) + '\n');
    writeFileSync(join(out, 'graph.json'), json({ schemaVersion: 1, id: `GRAPH-${code}-01`, targetLanguage: language, teachingLocale: 'en-US', title: 'Scaffold graph', concepts: [], units: [], senses: [], constructions: [], mappings: [], provenance, limitations: ['Scaffold; incomplete.'] }) + '\n');
    writeFileSync(join(out, 'competencies.json'), json({ schemaVersion: 1, id: `COMP-${code}-01`, language, nodes: [], mappings: [], provenance, limitations: ['Scaffold; incomplete.'] }) + '\n');
    writeFileSync(join(out, 'objectives.json'), json([]) + '\n');
    console.log(`Scaffolded ${out}. Fill the TODOs; scaffold does not validate as a program.`);
  } else {
    console.error(`Unknown command: ${command}. Commands: demo, all, validate, spec, graph, pack, coverage, missing, tasks, readiness, lab, init.`);
    process.exitCode = 2;
  }
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
}
