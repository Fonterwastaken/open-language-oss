import type {Exercise} from '../../language-ir/src/index.js';
const norm=(s:string)=>s.normalize('NFKC').toLowerCase().replace(/[\p{P}\s]/gu,'');
/** Conservative identity of a retrieval stimulus. Reworded English glosses
 * on the same Chinese cloze or repeated partner utterances are not new cues.
 * This is exact-form deduplication, not semantic equivalence detection. */
export function independentCueKey(e:Exercise){
 const line=e.prompt.split('\n')[0];
 if(e.immersiveCue&&line.includes('___'))return 'cloze:'+norm(line.replace('___','◇'));
 if(e.scenario?.partner?.trim())return 'partner:'+norm(e.scenario.partner);
 return 'prompt:'+norm(e.prompt);
}

