import type {Exercise,Pack} from '../../language-ir/src/index.js';
import {clamp} from './memory.js';
export type Hypotheses=Record<string,{support:number;contradiction:number}>;
export const probability=(h:{support:number;contradiction:number})=>(1+h.support)/(2+h.support+h.contradiction);
export function updateHypotheses(prior:Hypotheses,exercise:Exercise,correct:boolean,assisted:boolean,matched:readonly string[],confidence:number):Hypotheses{
 if(assisted||confidence<.7)return prior;
 const out={...prior};const bump=(id:string,positive:boolean,weight:number)=>{const h=out[id]??{support:0,contradiction:0};out[id]={support:h.support+(positive?weight:0),contradiction:h.contradiction+(positive?0:weight)}};
 if(!correct)for(const id of matched)bump(id,true,confidence);
 for(const id of exercise.probeFor??[])bump(id,!correct,confidence);
 return out;
}
export function diagnosticValue(pack:Pack,e:Exercise,h:Hypotheses){return (e.probeFor??[]).reduce((sum,id)=>{const p=h[id];if(!p||p.support===0||p.contradiction>=p.support)return sum;const q=probability(p);return sum+clamp(q*4*(1-q),0,1)*Math.min(1,p.support)},0)}

