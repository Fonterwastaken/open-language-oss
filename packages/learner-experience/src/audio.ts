export type AudioAsset={id:string;targetId:string;text:string;path:string;kind:'human'|'synthetic';speaker:string;reviewStatus:'reviewed';rights:'confirmed'};
export function usableAudio(raw:unknown):AudioAsset[]{if(!raw||typeof raw!=='object'||!Array.isArray((raw as {assets?:unknown}).assets))return [];return (raw as {assets:AudioAsset[]}).assets.filter(a=>a&&typeof a.text==='string'&&a.text.trim()&&typeof a.id==='string'&&a.path===`audio/${a.id}.wav`&&/^[\w.-]+$/.test(a.id)&&a.reviewStatus==='reviewed'&&a.rights==='confirmed'&&['human','synthetic'].includes(a.kind)&&typeof a.speaker==='string')}
export function audioFor(assets:AudioAsset[],text:string){return assets.find(a=>a.text.normalize('NFC')===text.normalize('NFC'))}

// Deliberately separate from reviewed assets: never used for held-out checks.
export type PracticeAudio={id:string;text:string;path:string;kind:'synthetic-preview';engine:string;sha256:string;durationSec:number};
export function usablePracticeAudio(raw:unknown):PracticeAudio[]{if(!raw||typeof raw!=='object'||!Array.isArray((raw as {assets?:unknown}).assets))return [];return (raw as {assets:PracticeAudio[]}).assets.filter(a=>a&&typeof a.text==='string'&&a.text.trim()&&/^cmn-[a-f0-9]{20}$/.test(a.id)&&a.path==='practice-audio/'+a.id+'.wav'&&a.kind==='synthetic-preview'&&typeof a.engine==='string'&&/^[a-f0-9]{64}$/.test(a.sha256)&&Number.isFinite(a.durationSec)&&a.durationSec>0)}
// Only a terminal full stop and Unicode-width variants are interchangeable.
// A question, exclamation or internal punctuation may change prosody.
export const utteranceKey=(s:string)=>s.normalize('NFKC').trim().replace(/[。.]$/u,'');
export function previewFor(assets:PracticeAudio[],text:string){return assets.find(a=>a.text.normalize('NFC')===text.normalize('NFC'))??assets.find(a=>utteranceKey(a.text)===utteranceKey(text))}
const licenseUrls:Record<string,string>={'CC BY-SA 3.0':'https://creativecommons.org/licenses/by-sa/3.0/','CC BY 2.0 FR':'https://creativecommons.org/licenses/by/2.0/fr/','CC BY-SA 4.0':'https://creativecommons.org/licenses/by-sa/4.0/','CC BY 4.0':'https://creativecommons.org/licenses/by/4.0/','CC BY 3.0':'https://creativecommons.org/licenses/by/3.0/','Apache-2.0':'https://www.apache.org/licenses/LICENSE-2.0'};

/** Licensed source recordings are NOT approved assessment assets. */
export type OpenAudio={id:string;text:string;path:string;kind:'human-source-preview';creator:string;license:string;licenseUrl:string;source:string;sha256:string;reviewStatus:'unreviewed';changes:string;speaker?:string;attributionUrl?:string};
export function usableOpenAudio(raw:unknown):OpenAudio[]{
 if(!raw||typeof raw!=='object'||!Array.isArray((raw as {assets?:unknown}).assets))return [];
 return (raw as {assets:OpenAudio[]}).assets.filter(a=>a&&typeof a.text==='string'&&!!a.text.trim()&&typeof a.id==='string'&&/^(commons-[a-z]+|audiocmn-[a-f0-9]{20}|lingualibre-[a-f0-9]{20}|aishell3-SSB\d{8}|tatoeba-\d+)$/.test(a.id)&&a.path==='open-audio/'+a.id+(a.id.startsWith('lingualibre-')?'.wav':'.mp3')&&a.kind==='human-source-preview'&&a.reviewStatus==='unreviewed'&&typeof a.creator==='string'&&!!a.creator&&['CC BY-SA 3.0','CC BY 2.0 FR','CC BY-SA 4.0','CC BY 4.0','CC BY 3.0','Apache-2.0'].includes(a.license)&&typeof a.source==='string'&&(a.id.startsWith('commons-')&&a.source.startsWith('https://commons.wikimedia.org/wiki/File:')||a.id.startsWith('audiocmn-')&&a.license==='CC BY-SA 4.0'&&a.source.startsWith('https://github.com/hugolpz/audio-cmn/blob/3b48e380c5eb5d23c1d3d815d52c182a812c81c8/64k/hsk/')||a.id.startsWith('lingualibre-')&&['CC BY-SA 4.0','CC BY 4.0','CC BY-SA 3.0','CC BY 3.0'].includes(a.license)&&a.source.startsWith('https://commons.wikimedia.org/wiki/File:LL-Q9192')&&typeof a.speaker==='string'&&!!a.speaker||a.id.startsWith('aishell3-')&&a.license==='Apache-2.0'&&/^SSB\d{4}$/.test(a.speaker??'')&&a.source.startsWith('https://github.com/fbngrm/mandarin-sentence-audio/blob/431c2d31d96db79999366f3d2ae82603c7b80005/audio/aishell3/')||a.id.startsWith('tatoeba-')&&/^https:\/\/tatoeba\.org\/en\/sentences\/show\/\d+$/.test(a.source)&&typeof a.speaker==='string'&&/^tatoeba:[A-Za-z0-9_]{2,40}$/.test(a.speaker)&&typeof a.attributionUrl==='string'&&/^https?:\/\/[^\s<>]+$/.test(a.attributionUrl)&&a.attributionUrl.length<=500&&['CC BY 2.0 FR','CC BY 3.0','CC BY 4.0','CC BY-SA 3.0','CC BY-SA 4.0'].includes(a.license))&&a.licenseUrl===licenseUrls[a.license]&&/^[a-f0-9]{64}$/.test(a.sha256));
}
export function openAudioMatches(a:OpenAudio,text:string){return utteranceKey(a.text)===utteranceKey(text)}
export function openAudioChoices(assets:OpenAudio[],text:string){const seen=new Set<string>();return assets.filter(a=>openAudioMatches(a,text)&&!seen.has(a.speaker??a.creator)&&!!seen.add(a.speaker??a.creator))}
export function openAudioFor(assets:OpenAudio[],text:string):OpenAudio|undefined{return openAudioChoices(assets,text)[0]}

/** Ordered practice-only fallback. A protected check has exactly one reviewed asset or none. */
export type PlaybackCandidate={kind:'reviewed'|'source'|'synthetic'|'device';path?:string;source?:OpenAudio};
export function playbackCandidates(partition:'practice'|'assessment',reviewed:AudioAsset|undefined,source:OpenAudio|undefined,preview:PracticeAudio|undefined):PlaybackCandidate[]{
 if(partition==='assessment')return reviewed?.kind==='human'?[{kind:'reviewed',path:reviewed.path}]:[];
 const list:PlaybackCandidate[]=[];if(reviewed?.kind==='human')list.push({kind:'reviewed',path:reviewed.path});if(source)list.push({kind:'source',path:source.path,source});if(preview)list.push({kind:'synthetic',path:preview.path});list.push({kind:'device'});return list;
}
export function playbackLabel(kind:PlaybackCandidate['kind']){return kind==='reviewed'?'reviewed human recording':kind==='source'?'human source preview':kind==='synthetic'?'built-in synthetic voice':'device voice'}

export function completedPlaybackEvidence(kind:PlaybackCandidate['kind']|undefined,asset?:AudioAsset,source?:OpenAudio){return {asset:kind==='reviewed'&&asset?.kind==='human'?asset:undefined,source:kind==='source'?source:undefined,synthetic:kind==='synthetic'};}

