// Separate from the existing two-arm pilot. This is a draft three-arm
// comparison, not collected evidence or a preregistration.
import {randomBytes,randomInt} from 'node:crypto';
import {analyzePolicies} from './policy-analysis.mjs';
export const arms=['open-language','hellochinese','duolingo'];
export function allocateComparison(n){
 if(!Number.isSafeInteger(n)||n<9||n%9||n>99999)throw Error('N must be a multiple of nine');
 const result=[];for(let i=0;i<n;i+=9){const block=arms.flatMap(arm=>['ABC','BCA','CAB'].map(forms=>({arm,forms})));for(let j=8;j>0;j--){const k=randomInt(j+1);[block[j],block[k]]=[block[k],block[j]]}result.push(...block.map(r=>({...r,id:randomBytes(12).toString('hex')})))}return result;
}
export function analyzeComparison(all,allocation){
 if(!Array.isArray(all)||!Array.isArray(allocation)||new Set(allocation.map(r=>r.id)).size!==allocation.length||new Set(all.map(r=>r.id)).size!==all.length)throw Error('Invalid assignment');
 const assigned=new Map(allocation.map(r=>[r.id,r]));
 if(allocation.some(r=>!arms.includes(r.arm)||typeof r.id!=='string'||!r.id)||all.some(r=>!assigned.has(r.id)||assigned.get(r.id).arm!==r.arm||!Number.isFinite(r.baseline)||r.baseline<0||r.baseline>100||[r.post,r.delayed].some(x=>x!=null&&(!Number.isFinite(x)||x<0||x>100))))throw Error('Invalid outcome or assignment');
 const data=new Map(all.map(r=>[r.id,r]));
 // Missing baseline is not imputed. Baseline must be captured before allocation.
 if(allocation.some(r=>!data.has(r.id)))throw Error('Provide baseline for every assigned participant, even if delayed outcome is missing');
 const contrasts=arms.slice(1).map(competitor=>({competitor,...analyzePolicies(all.filter(r=>r.arm==='open-language'||r.arm===competitor).map(r=>({...r,arm:r.arm==='open-language'?'adaptive':'control'})))}));
 return {contrasts,warning:'Exploratory pairwise baseline-adjusted complete-case estimates and all-assigned missing-outcome bounds. No confirmatory claim without prespecified multiplicity correction, independent outcome review, and participant-level uncertainty.'};
}
