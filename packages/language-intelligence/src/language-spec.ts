// Machine-readable language specifications. The specification must not assume
// whitespace tokenization, Latin script, left-to-right direction or English
// grammatical categories. Language-specific hooks make those assumptions
// explicit and replaceable.
import type { Provenance } from './construction.js';

export type Direction = 'ltr' | 'rtl' | 'ttb';
export type TokenizationMode = 'whitespace' | 'character' | 'word-segmenter' | 'morpheme' | 'custom';
export type ValidationLevel = 'structural' | 'linguistic' | 'pedagogical' | 'independent-assessment' | 'human-learner';

export interface WritingSystem {
  id: string;
  script: string;
  direction: Direction;
  orthography: string;
  transliteration?: string;
  normalization?: string[];
  inputMethods: string[];
  notes: string[];
}

export interface Tokenization {
  mode: TokenizationMode;
  customPattern?: string;
  segmentationNotes: string;
  knownLimitations: string[];
}

export interface PhonologySpec {
  segments: string[];
  tones: string[];
  prosody: string[];
  connectedSpeech: string[];
  perceptualContrasts: string[];
  notes: string[];
}

export interface MorphologySpec {
  typology: string;
  categories: string[];
  inflectionNotes: string[];
  derivationalNotes: string[];
}

export interface SyntaxSpec {
  basicOrder: string;
  categories: string[];
  informationStructure: string[];
  notes: string[];
}

export interface LanguageVariant {
  tag: string;
  label: string;
  registerNotes: string[];
  dialectNotes: string[];
}

export interface LanguageSpec {
  schemaVersion: 1;
  id: string;
  targetLanguage: string;
  teachingLocale: string;
  title: string;
  variants: LanguageVariant[];
  writingSystems: WritingSystem[];
  tokenization: Tokenization;
  phonology: PhonologySpec;
  morphology: MorphologySpec;
  syntax: SyntaxSpec;
  register: string[];
  dialects: string[];
  audioRequirements: string[];
  competencyCategories: string[];
  assessmentRequirements: string[];
  validationHooks: string[];
  provenance: Provenance;
  limitations: string[];
}

export interface SpecValidation {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

const isText = (x: unknown): x is string => typeof x === 'string' && x.trim().length > 0;
const isTexts = (x: unknown): x is string[] => Array.isArray(x) && x.every(isText);

export function validateLanguageSpec(input: unknown): SpecValidation {
  const errors: string[] = [];
  const warnings: string[] = [];
  if (!input || typeof input !== 'object' || Array.isArray(input)) return { valid: false, errors: ['Language spec must be an object'], warnings };
  const s = input as Partial<LanguageSpec> & Record<string, unknown>;
  if (s.schemaVersion !== 1) errors.push('Unsupported language spec schemaVersion');
  if (!isText(s.id) || !/^SPEC-[A-Z0-9-]+$/.test(s.id)) errors.push('Spec ID must look like SPEC-ZH-01');
  for (const key of ['targetLanguage', 'teachingLocale', 'title'] as const) if (!isText(s[key])) errors.push(`Language spec: ${key} is required`);
  for (const key of ['targetLanguage', 'teachingLocale'] as const) if (isText(s[key])) { try { new Intl.Locale(s[key]); } catch { errors.push(`Language spec: invalid locale ${s[key]}`); } }
  if (!s.provenance || !isText(s.provenance.author) || !isText(s.provenance.license)) errors.push('Language spec: provenance author/license are required');
  if (!isTexts(s.limitations) || !s.limitations.length) errors.push('Language spec: limitations are required');

  if (!Array.isArray(s.writingSystems) || !s.writingSystems.length) errors.push('Language spec: at least one writing system is required');
  else for (const [i, ws] of s.writingSystems.entries()) {
    if (!isText(ws.id) || !isText(ws.script) || !isText(ws.orthography)) errors.push(`Writing system ${i}: id, script and orthography are required`);
    if (!['ltr', 'rtl', 'ttb'].includes(String(ws.direction))) errors.push(`Writing system ${i}: invalid direction`);
    if (!isTexts(ws.inputMethods) || !ws.inputMethods.length) errors.push(`Writing system ${i}: input methods are required`);
    if (!isTexts(ws.notes)) errors.push(`Writing system ${i}: notes must be an explicit list`);
    if (ws.direction === 'ttb') warnings.push(`Writing system ${i}: vertical text needs a rendering test before learner use`);
    if (!ws.transliteration) warnings.push(`Writing system ${i}: no transliteration; non-script learners may be excluded`);
  }
  if (!s.tokenization || typeof s.tokenization !== 'object') errors.push('Language spec: tokenization is required');
  else {
    if (!['whitespace', 'character', 'word-segmenter', 'morpheme', 'custom'].includes(String(s.tokenization.mode))) errors.push('Language spec: invalid tokenization mode');
    if (s.tokenization.mode === 'custom' && !isText(s.tokenization.customPattern)) errors.push('Language spec: custom tokenization needs a pattern');
    if (!isText(s.tokenization.segmentationNotes)) errors.push('Language spec: tokenization needs segmentation notes');
    if (!isTexts(s.tokenization.knownLimitations) || !s.tokenization.knownLimitations.length) errors.push('Language spec: tokenization limitations are required');
    if (['whitespace', 'word-segmenter'].includes(String(s.tokenization.mode))) warnings.push('Language spec: word-based tokenization is locale-specific and must be validated on connected text');
  }
  if (!s.phonology || !isTexts(s.phonology.segments) || !isTexts(s.phonology.tones) || !isTexts(s.phonology.prosody) || !isTexts(s.phonology.connectedSpeech) || !isTexts(s.phonology.perceptualContrasts)) {
    errors.push('Language spec: phonology fields must be explicit lists');
  }
  if (!s.morphology || !isText(s.morphology.typology) || !isTexts(s.morphology.categories)) errors.push('Language spec: morphology typology and categories are required');
  if (!s.syntax || !isText(s.syntax.basicOrder) || !isTexts(s.syntax.categories)) errors.push('Language spec: syntax basicOrder and categories are required');
  if (!isTexts(s.register) || !s.register.length) errors.push('Language spec: register dimensions are required');
  if (!isTexts(s.dialects)) errors.push('Language spec: dialects must be explicit');
  if (!isTexts(s.audioRequirements)) errors.push('Language spec: audio requirements are required');
  if (!isTexts(s.competencyCategories) || !s.competencyCategories.length) errors.push('Language spec: competency categories are required');
  if (!isTexts(s.assessmentRequirements)) errors.push('Language spec: assessment requirements are required');
  if (!isTexts(s.validationHooks) || !s.validationHooks.length) warnings.push('Language spec: no language-specific validation hooks');
  if (s.syntax?.basicOrder === 'SVO' && s.syntax?.notes?.some(n => /universal/i.test(n))) warnings.push('Language spec: do not treat basic order as a universal learning sequence');
  return { valid: errors.length === 0, errors, warnings };
}

/** Tokenize according to the declared language strategy. Custom patterns are
 * intentionally simple; production implementations need a reviewed segmenter. */
export function tokenizeWithSpec(spec: LanguageSpec, text: string): { tokens: string[]; mode: TokenizationMode; limitations: string[] } {
  const mode = spec.tokenization.mode;
  let tokens: string[] = [];
  if (mode === 'whitespace') tokens = text.split(/\s+/u).filter(Boolean);
  else if (mode === 'character') tokens = Array.from(text).filter(t => !/\s/u.test(t));
  else if (mode === 'word-segmenter' && typeof Intl.Segmenter === 'function') {
    const segmenter = new Intl.Segmenter(spec.targetLanguage, { granularity: 'word' });
    tokens = [...segmenter.segment(text)].filter(x => x.isWordLike).map(x => x.segment);
  } else if (mode === 'custom' && spec.tokenization.customPattern) {
    const pattern = new RegExp(spec.tokenization.customPattern, 'gu');
    tokens = text.match(pattern) ?? [];
  } else if (mode === 'morpheme') {
    tokens = Array.from(text).filter(t => !/\s/u.test(t));
  } else {
    tokens = text.split(/\s+/u).filter(Boolean);
  }
  return {
    tokens,
    mode,
    limitations: [
      ...spec.tokenization.knownLimitations,
      ...(mode === 'morpheme' ? ['Morpheme mode without a reviewed lexicon is a character fallback, not morphological analysis.'] : []),
      ...(mode === 'custom' ? ['Custom tokenization is a declared approximation and must be tested on held-out text.'] : []),
      'Tokenization affects coverage statistics; report the exact tokenizer version with every number.'
    ]
  };
}

export function specMatchesPack(spec: LanguageSpec, pack: { targetLanguage: string; script: string; direction: string }): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  if (spec.targetLanguage !== pack.targetLanguage) errors.push(`Spec target ${spec.targetLanguage} does not match pack ${pack.targetLanguage}`);
  const scripts = new Set(spec.writingSystems.map(w => w.script));
  if (!scripts.has(pack.script)) errors.push(`Pack script ${pack.script} is not declared in the language spec`);
  const directions = new Set(spec.writingSystems.map(w => w.direction));
  if (!directions.has(pack.direction as Direction)) errors.push(`Pack direction ${pack.direction} is not declared in the language spec`);
  return { valid: errors.length === 0, errors };
}

export function requiredValidationLevels(spec: LanguageSpec): ValidationLevel[] {
  const levels = new Set<ValidationLevel>(['structural']);
  if (spec.phonology.perceptualContrasts.length) levels.add('linguistic');
  if (spec.competencyCategories.length) levels.add('pedagogical');
  if (spec.assessmentRequirements.length) levels.add('independent-assessment');
  levels.add('human-learner');
  return [...levels];
}
