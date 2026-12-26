import {speakingProjection} from './unified-learning.js';
import type {SpeakingAttempt} from './speaking.js';
import type {Pack} from '../../language-ir/src/index.js';
import type {LearnerState} from '../../learning-runtime/src/index.js';
import type {LabPack,LabEvent} from '../../speech-core/src/lab.js';
import {readEvents,eligibleAudio} from '../../speech-core/src/lab.js';
import {openAudioMatches,type AudioAsset,type OpenAudio} from './audio.js';
import {attributedListeningEvidence} from './course-listening.js';
import {readPracticeRecords,practiceResult,type PracticeRecord} from './practice-records.js';
import {lexicalAcquisition} from './lexical-acquisition.js';
import type {Evidence} from '../../learning-runtime/src/index.js';
/** A unified read-only projection of validated evidence, not merged memory
 * scores. No story/mission success awards lexical or pronunciation credit.
 * Listening previews, reviewed recordings and written responses stay separate. */
export function learningProfile(pack:Pack,state:LearnerState,written:readonly Evidence[],lab:LabPack|undefined,labEvents:LabEvent[],assets:AudioAsset[],records:readonly PracticeRecord[],now:number,open:OpenAudio[]=[],speaking:readonly SpeakingAttempt[]=[]){
 const lexical=lexicalAcquisition(pack,written.filter(e=>e.at<=now)),listening=attributedListeningEvidence(pack,lab,labEvents.filter(e=>e.at<=now),assets,open);
 const labItems=new Map<string,{correct:boolean;at:number;reviewed:boolean}>();
 if(lab){const items=new Map(lab.items.map(i=>[i.id,i]));for(const e of readEvents(lab,labEvents).sort((a,b)=>a.at-b.at||a.id.localeCompare(b.id))){const i=items.get(e.itemId)!;if(i.partition!=='practice'||e.at>now||e.mode==='reviewed-human'&&!eligibleAudio(lab,i,assets).some(a=>a.id===e.assetId&&a.speaker===e.speaker))continue;if(e.mode==='human-source-preview'&&!open.some(a=>a.id===e.sourceId&&openAudioMatches(a,i.text)))continue;labItems.set(i.id,{correct:e.correct,at:e.at,reviewed:e.mode==='reviewed-human'})}}
 const content=new Map<string,{at:number;independent:number;total:number;achieved:boolean;mode:PracticeRecord['mode']}>();
 for(const r of readPracticeRecords(pack,records,now).sort((a,b)=>a.at-b.at||a.id.localeCompare(b.id))){if(r.at>now)continue;const result=practiceResult(pack,r);if(!result)continue;content.set(r.kind+'|'+r.contentId+'|'+r.mode,{at:r.at,independent:result.independent,total:result.total,achieved:result.achieved,mode:r.mode})}
 return {written:state,lexical,listening,labItems,content,speaking:speakingProjection(pack,speaking,now)};
}

