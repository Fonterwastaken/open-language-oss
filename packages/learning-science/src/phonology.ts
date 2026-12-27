// Speech perception and production are distinct learning problems. Automatic
// speech recognition measures transcription under its own training
// distribution; it is not a pronunciation grade. Constructs stay separate.
export type PronunciationConstruct =
  | 'transcription-accuracy'
  | 'intelligibility'
  | 'phonetic-accuracy'
  | 'naturalness'
  | 'perceived-comprehensibility';

export type PronunciationInstrument =
  | 'asr'
  | 'naive-listener'
  | 'expert-listener'
  | 'acoustic-analysis'
  | 'self-report';

export interface PronunciationObservation {
  id: string;
  construct: PronunciationConstruct;
  instrument: PronunciationInstrument;
  at: number;
  /** 0..1 for proportion constructs, or a 1..7 naturalness rating. */
  score: number;
  scale: 'proportion' | 'ordinal-1-7';
  speakerId: string;
  listenerCount: number;
  tokenIds: string[];
  contrastIds: string[];
  limitations: string[];
}

export interface ConstructAssessment {
  construct: PronunciationConstruct;
  status: 'unobserved' | 'insufficient' | 'observed';
  instruments: PronunciationInstrument[];
  observations: number;
  speakers: number;
  permittedStatement: string;
  caveats: string[];
}

export interface PronunciationEvidenceReport {
  constructs: Record<PronunciationConstruct, ConstructAssessment>;
  permittedClaims: string[];
  prohibitedClaims: string[];
  warnings: string[];
  notes: string[];
}

const CONSTRUCTS: PronunciationConstruct[] = [
  'transcription-accuracy',
  'intelligibility',
  'phonetic-accuracy',
  'naturalness',
  'perceived-comprehensibility'
];

const instrumentSupports = (construct: PronunciationConstruct, instrument: PronunciationInstrument): boolean => {
  if (instrument === 'asr') return construct === 'transcription-accuracy';
  if (instrument === 'self-report') return false;
  if (construct === 'intelligibility') return instrument === 'naive-listener' || instrument === 'expert-listener';
  if (construct === 'naturalness' || construct === 'phonetic-accuracy' || construct === 'perceived-comprehensibility') {
    return instrument === 'naive-listener' || instrument === 'expert-listener' || instrument === 'acoustic-analysis';
  }
  return true;
};

export function assessPronunciationEvidence(
  observations: readonly PronunciationObservation[]
): PronunciationEvidenceReport {
  const constructs = Object.fromEntries(
    CONSTRUCTS.map(construct => {
      const relevant = observations.filter(o => o.construct === construct);
      const valid = relevant.filter(o => instrumentSupports(construct, o.instrument));
      const speakers = new Set(valid.map(o => o.speakerId)).size;
      const listenerCoverage = valid.some(o => o.listenerCount >= 2);
      const status: ConstructAssessment['status'] =
        !relevant.length ? 'unobserved' : valid.length >= 2 && speakers >= 2 && listenerCoverage ? 'observed' : 'insufficient';
      const instruments = [...new Set(relevant.map(o => o.instrument))];
      const permittedStatement =
        status === 'observed'
          ? `${construct} has repeated human or acoustic observations across at least two speakers.`
          : status === 'unobserved'
            ? `${construct} has not been measured.`
            : `${construct} has some observations but not enough independent speaker/listener evidence.`;
      return [
        construct,
        {
          construct,
          status,
          instruments,
          observations: valid.length,
          speakers,
          permittedStatement,
          caveats: [
            'Scores from different instruments and scales are not interchangeable.',
            'Listener ratings vary by listener background and task.',
            'A single speaker or token is insufficient for a pronunciation claim.'
          ]
        }
      ];
    })
  ) as Record<PronunciationConstruct, ConstructAssessment>;

  const asrOnly = observations.length > 0 && observations.every(o => o.instrument === 'asr');
  const warnings: string[] = [];
  if (asrOnly) warnings.push('All available evidence is ASR transcription; no pronunciation-quality claim is permitted.');
  if (observations.some(o => o.instrument === 'asr' && o.construct !== 'transcription-accuracy')) {
    warnings.push('ASR observations were labelled as a non-transcription construct and were excluded.');
  }
  if (observations.some(o => o.instrument === 'self-report')) {
    warnings.push('Self-reported pronunciation is excluded from evidence about intelligibility or accuracy.');
  }

  return {
    constructs,
    permittedClaims: [
      ...(constructs['intelligibility'].status === 'observed' ? ['Human listeners understood the sampled utterances.'] : []),
      ...(constructs['transcription-accuracy'].status === 'observed' ? ['ASR or human transcription matched the sampled tokens.'] : []),
      ...(constructs['phonetic-accuracy'].status === 'observed' ? ['Expert or acoustic analysis supports segmental observations.'] : []),
      ...(constructs['naturalness'].status === 'observed' ? ['Human raters provided naturalness ratings for the sampled speech.'] : [])
    ],
    prohibitedClaims: [
      'Speech recognition accuracy is not a measure of pronunciation quality.',
      'Comprehension of written text is not evidence of speech perception.',
      'Perception accuracy is not evidence of production accuracy.',
      'A single utterance is not evidence of general intelligibility or naturalness.',
      'Transcription accuracy does not establish naturalness.'
    ],
    warnings,
    notes: [
      'Report each construct with its instrument, listener count, speaker count and token sample.',
      'Connected speech and prosody require their own measurements.',
      'Accessibility and speaker variability must be reported alongside averages.'
    ]
  };
}

export interface PerceptionTrainingBlock {
  id: string;
  contrastIds: string[];
  modality: 'perception' | 'production';
  speakers: { id: string; tokenIds: string[] }[];
  trialsPerToken: number;
  feedback: 'immediate' | 'delayed' | 'none';
  variability: 'high' | 'low';
  contextKinds: ('isolated-word' | 'phrase' | 'connected-speech')[];
  limitations: string[];
}

export interface TrainingValidation {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

/** Validate a High Variability Phonetic Training fixture. HVPT is one
 * investigated approach, not a settled universal method. */
export function validatePerceptionTrainingBlock(block: PerceptionTrainingBlock): TrainingValidation {
  const errors: string[] = [];
  const warnings: string[] = [];
  if (!/^HVPT-[A-Z0-9-]{2,40}$/.test(block.id)) errors.push('Block ID must look like HVPT-ZH-TONE-01');
  if (!block.contrastIds.length) errors.push('At least one phonological contrast is required');
  if (block.modality !== 'perception') errors.push('An HVPT perception block must target perception; production is a separate block');
  if (block.speakers.length < 3) errors.push('High variability requires at least three speakers');
  const speakerIds = new Set(block.speakers.map(s => s.id));
  if (speakerIds.size !== block.speakers.length) errors.push('Speaker IDs must be unique');
  for (const speaker of block.speakers) {
    if (speaker.tokenIds.length < 2) errors.push(`Speaker ${speaker.id} needs at least two tokens`);
    if (new Set(speaker.tokenIds).size !== speaker.tokenIds.length) errors.push(`Speaker ${speaker.id} has duplicate tokens`);
  }
  if (block.trialsPerToken < 2) warnings.push('Fewer than two trials per token limits learning and measurement');
  if (block.feedback === 'none') warnings.push('Feedback-free blocks are a valid research condition but not a default recommendation');
  if (block.variability !== 'high') warnings.push('A low-variability block does not test the high-variability hypothesis');
  if (!block.contextKinds.includes('connected-speech')) warnings.push('Connected speech is not represented; isolated syllables may not transfer');
  if (!block.contextKinds.length) errors.push('At least one context kind is required');
  return {
    valid: errors.length === 0,
    errors,
    warnings: [
      ...warnings,
      'Training effects may not transfer to spontaneous production.',
      'Speaker and token sampling must be reported with results.'
    ]
  };
}

export interface ProsodyObservation {
  id: string;
  at: number;
  feature: 'stress' | 'rhythm' | 'intonation' | 'tone' | 'connected-speech';
  method: 'expert-listener' | 'acoustic-analysis' | 'naive-listener';
  score: number;
  sampleCount: number;
  limitations: string[];
}

export function summarizeProsody(
  observations: readonly ProsodyObservation[]
): { features: string[]; observed: number; limitations: string[] } {
  const features = [...new Set(observations.map(o => o.feature))];
  return {
    features,
    observed: observations.filter(o => o.sampleCount >= 2).length,
    limitations: [
      'Prosody is under-described by segmental accuracy.',
      'Tone and intonation require connected-speech evidence for communicative claims.',
      'Expert and acoustic judgments should be reported separately.'
    ]
  };
}
