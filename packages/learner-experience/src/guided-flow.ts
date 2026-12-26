export type FlowStage='learn'|'recall'|'apply'|'review'|'check';
export type NextMode='written'|'listening'|'tone'|'dictation'|'phoneme'|'speaking'|'story'|'conversation';
export function flowStage(input:{mode:'practice'|'placement'|'assessment';discovery:boolean;review:boolean;repair:boolean;context:boolean}):{stage:FlowStage;label:string}{
 if(input.mode!=='practice')return {stage:'check',label:'Written check'};
 if(input.discovery)return {stage:'learn',label:'Learn'};
 if(input.repair||input.review)return {stage:'review',label:'Revisit'};
 if(input.context)return {stage:'apply',label:'Use it'};
 return {stage:'recall',label:'Recall'};
}
export function nextStep(kind:NextMode,confirmed:boolean,uncertain=false){
 if(!confirmed)return {label:'Continue',detail:uncertain?'Compare the example and continue.':'Your next prompt adapts to your answer.'};
 switch(kind){
 case 'listening':return {label:'Listen next',detail:'Recognize familiar language by ear.'};
 case 'tone':return {label:'Tone contrast next',detail:'Listen for a difference in tone.'};
 case 'phoneme':return {label:'Sound contrast next',detail:'Listen for a difference in sound.'};
 case 'dictation':return {label:'Dictation next',detail:'Hear a phrase and write it.'};
 case 'speaking':return {label:'Say it aloud next',detail:'Try a familiar phrase without seeing it.'};
 case 'story':return {label:'Read it in context',detail:'Use the language in a short text.'};
 case 'conversation':return {label:'Use it in a conversation',detail:'Reply in a familiar situation.'};
 default:return {label:'Continue',detail:'Your next prompt adapts to your answer.'};
 }
}

