// Compositional capacity is not demonstrated composition. A system can generate
// an unlimited set of well-formed strings without evidence that a learner can
// compose or understand novel combinations.
import type { EvidenceLevel } from './claims.js';

export interface CompositionalMechanism {
  id: string;
  kind: 'lexeme' | 'construction' | 'morpheme' | 'phonological' | 'pragmatic' | 'discourse';
  label: string;
  prerequisites: string[];
  evidenceLevel: EvidenceLevel;
}

export interface NovelCombinationTest {
  id: string;
  components: string[];
  taughtExamples: string[];
  context: string;
  independent: boolean;
  hintsAllowed: boolean;
  heldOut: boolean;
  expectedMeaning: string;
  result?: { correct: boolean; at: number; assisted: boolean };
  limitations: string[];
}

export interface CompositionalCompetence {
  id: string;
  label: string;
  mechanisms: string[];
  teachingCorpus: string[];
  novelTests: NovelCombinationTest[];
  evidenceLevel: EvidenceLevel;
  notes: string[];
}

export interface TestValidation {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

const normalize = (s: string) => s.normalize('NFKC').replace(/\s+/gu, '').toLowerCase();

/** A novel-combination test must be independent, held out and not a taught
 * exemplar. Leakage turns a transfer test into a memory test. */
export function validateNovelCombinationTest(
  test: NovelCombinationTest,
  teachingCorpus: readonly string[]
): TestValidation {
  const errors: string[] = [];
  const warnings: string[] = [];
  if (!/^NOVEL-[A-Z0-9-]{2,40}$/.test(test.id)) errors.push('Test ID must look like NOVEL-ZH-VP-01');
  if (test.components.length < 2) errors.push('A novel combination needs at least two components');
  if (!test.independent) errors.push('Novel-combination tests must be independent of teaching support');
  if (test.hintsAllowed) errors.push('Hints make a novel-combination test ineligible as independent evidence');
  if (!test.heldOut) errors.push('The test must be held out from the teaching corpus');
  if (!test.context.trim()) errors.push('The test needs a described context');
  if (!test.expectedMeaning.trim()) errors.push('The test needs an expected meaning or intention');
  if (!test.limitations.length) errors.push('The test must record its limitations');
  const corpus = new Set(teachingCorpus.map(normalize));
  if (corpus.has(normalize(test.components.join(' ')))) {
    errors.push('The exact combination appears in the teaching corpus');
  }
  for (const example of test.taughtExamples) {
    if (corpus.has(normalize(example)) === false) {
      warnings.push(`Taught example not found in the declared corpus: ${example}`);
    }
    if (normalize(example) === normalize(test.components.join(' '))) {
      errors.push('A taught example duplicates the novel combination');
    }
  }
  return { valid: errors.length === 0, errors, warnings };
}

export interface CompositionSummary {
  mechanisms: number;
  combinationsPossible: number;
  tests: number;
  independentTests: number;
  demonstrated: number;
  generalizationRate: number | null;
  capacityClaim: 'compositional-capacity' | 'no-capacity-claim';
  demonstratedClaim: 'demonstrated-composition' | 'not-demonstrated';
  warnings: string[];
  notes: string[];
}

export function combinationsOf(
  mechanisms: readonly CompositionalMechanism[],
  minSize = 2,
  maxSize = 3
): string[][] {
  const ids = mechanisms.map(m => m.id).sort();
  const out: string[][] = [];
  const build = (start: number, current: string[]) => {
    if (current.length >= minSize) out.push([...current]);
    if (current.length === maxSize) return;
    for (let i = start; i < ids.length; i++) build(i + 1, [...current, ids[i]]);
  };
  build(0, []);
  return out;
}

export function summarizeComposition(
  competence: CompositionalCompetence
): CompositionSummary {
  const tests = competence.novelTests.length;
  const independentTests = competence.novelTests.filter(t => t.independent && !t.hintsAllowed && t.heldOut).length;
  const validResults = competence.novelTests.filter(
    t => t.result && t.independent && !t.hintsAllowed && t.heldOut
  );
  const demonstrated = validResults.filter(t => t.result!.correct && !t.result!.assisted).length;
  const rate = validResults.length ? demonstrated / validResults.length : null;
  return {
    mechanisms: competence.mechanisms.length,
    combinationsPossible: combinationsOf(
      competence.mechanisms.map(id => ({
        id,
        kind: 'construction',
        label: id,
        prerequisites: [],
        evidenceLevel: 'theory'
      })),
      2,
      3
    ).length,
    tests,
    independentTests,
    demonstrated,
    generalizationRate: rate,
    capacityClaim: competence.mechanisms.length >= 2 ? 'compositional-capacity' : 'no-capacity-claim',
    demonstratedClaim: demonstrated > 0 ? 'demonstrated-composition' : 'not-demonstrated',
    warnings: [
      ...(tests === 0 ? ['No novel-combination test; do not claim compositional ability.'] : []),
      ...(tests > 0 && independentTests === 0 ? ['All tests were assisted or leaked; no independent evidence.'] : []),
      ...(rate !== null && rate < 0.5 ? ['Generalisation rate is low; capacity does not imply ability.'] : [])
    ],
    notes: [
      'Compositional capacity is a property of the representational system.',
      'Demonstrated composition requires independent, novel, held-out human performance.',
      'Generalisation to one combination does not establish broad competence.'
    ]
  };
}

export interface ConstructionEfficiencyStudy {
  id: string;
  question: string;
  reusableConstructionIds: string[];
  comparison: string;
  primaryOutcome: 'durable-communicative-competence-per-hour';
  measurement: string[];
  evidenceLevel: EvidenceLevel;
  status: 'proposed' | 'running' | 'completed';
  limitations: string[];
  requiredVerification: string[];
}

export function validateConstructionEfficiencyStudy(study: ConstructionEfficiencyStudy): TestValidation {
  const errors: string[] = [];
  const warnings: string[] = [];
  if (!/^CMP-[A-Z0-9-]{2,40}$/.test(study.id)) errors.push('Study ID must look like CMP-ZH-01');
  if (!study.question.trim()) errors.push('Study needs a research question');
  if (study.reusableConstructionIds.length < 1) errors.push('Study needs at least one reusable construction');
  if (!study.measurement.length) errors.push('Study needs outcome measurements');
  if (study.primaryOutcome !== 'durable-communicative-competence-per-hour') {
    errors.push('Primary outcome must be durable communicative competence per hour');
  }
  if (study.evidenceLevel === 'simulation' && study.status === 'completed') {
    warnings.push('Simulation completion is not evidence that teaching reusable constructions improves human competence.');
  }
  if (!study.requiredVerification.length) errors.push('Study needs independent verification requirements');
  return { valid: errors.length === 0, errors, warnings };
}
