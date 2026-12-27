// Adapter between the existing pack/story tokenizer and the scientific
// comprehensibility contract. Predictions are planning heuristics, not tests.
import type { Pack, Story } from '../../language-ir/src/index.js';
import { coverage, tokenize } from './environment.js';
import {
  predictComprehensibility,
  rankExtensiveInput,
  type ComprehensibilityPrediction,
  type CoverageCounts,
  type ExtensiveInput,
  type InputRecommendation,
  type LearnerInputProfile
} from '../../learning-science/src/input.js';

export interface StoryCoverage {
  storyId: string;
  counts: CoverageCounts;
  prediction: ComprehensibilityPrediction;
  unknownTokenShare: number;
  note: string;
}

export interface StoryInputOptions {
  interestTags?: Readonly<Record<string, string[]>>;
  worldIds?: Readonly<Record<string, { worldId: string; episode: number }>>;
}

function storyInput(pack: Pack, story: Story, options: StoryInputOptions = {}): ExtensiveInput {
  const tokens = story.lines.flatMap(line => tokenize(line.text, pack));
  const lexical = tokens.filter(t => t.lexical);
  const characters = story.lines.reduce((n, l) => n + Array.from(l.text).length, 0);
  const punctuated = story.lines.reduce(
    (n, l) => n + Math.max(1, l.text.split(/[.!?。！？;；]/u).filter(Boolean).length),
    0
  );
  const world = options.worldIds?.[story.id];
  return {
    id: story.id,
    title: story.title,
    kind: 'story',
    ...(world ? { worldId: world.worldId, episode: world.episode } : {}),
    estimatedMinutes: Math.max(1, Math.round(characters / 120)),
    interestTags: options.interestTags?.[story.id] ?? [],
    discourse: {
      sentenceLength: lexical.length ? lexical.length / Math.max(1, punctuated) : 0,
      clauseDepth: punctuated ? story.lines.length / punctuated : 1,
      abstractness: 0.4,
      cohesion: story.lines.length > 1 ? 0.5 : 0.2,
      lexicalDensity: tokens.length ? lexical.length / tokens.length : 0
    },
    provenance: {
      author: story.provenance.author,
      license: story.provenance.license,
      reviewStatus: story.provenance.reviewStatus
    }
  };
}

export function storyCoverage(
  pack: Pack,
  story: Story,
  knownUnitIds: ReadonlySet<string>
): StoryCoverage {
  const base = coverage(story, pack, new Set(knownUnitIds));
  const tokens = story.lines.flatMap(line => tokenize(line.text, pack));
  const constructionUses = tokens.filter(t => t.units.some(u => u.kind === 'construction')).length;
  const knownConstructionUses = tokens.filter(t =>
    t.units.some(u => u.kind === 'construction' && knownUnitIds.has(u.id))
  ).length;
  const counts: CoverageCounts = {
    lexicalTokens: base.total,
    knownLexicalTokens: base.matched,
    ...(constructionUses ? { constructionUses, knownConstructionUses } : {}),
    unmatchedTokens: base.unknown
  };
  return {
    storyId: story.id,
    counts,
    prediction: predictComprehensibility(counts),
    unknownTokenShare: base.total ? base.unknown / base.total : 0,
    note: 'Story tokenization uses the existing longest-match heuristic and is not morphological analysis.'
  };
}

export function planStoryInput(
  pack: Pack,
  knownUnitIds: ReadonlySet<string>,
  profile: LearnerInputProfile,
  options: StoryInputOptions = {}
): (InputRecommendation & { coverage: Record<string, StoryCoverage> }) | null {
  const stories = pack.learningContent?.stories ?? [];
  if (!stories.length) return null;
  const coverageById: Record<string, CoverageCounts> = {};
  const detail: Record<string, StoryCoverage> = {};
  for (const story of stories) {
    const result = storyCoverage(pack, story, knownUnitIds);
    coverageById[story.id] = result.counts;
    detail[story.id] = result;
  }
  const recommendation = rankExtensiveInput(
    stories.map(story => storyInput(pack, story, options)),
    coverageById,
    profile
  );
  return { ...recommendation, coverage: detail };
}
