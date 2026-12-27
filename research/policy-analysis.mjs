// Analysis of randomized policy comparison. Complete cases only for regression; all assigned rows for bounds.
// Independent outcomes and assignment must be collected externally. No causal claim for observational logs.
import {randomBytes,randomInt} from 'node:crypto';
const arms=['adaptive','control'];
const mean=a=>a.reduce((s,x)=>s+x,0)/a.length;
export function allocatePolicies(n){if(!Number.isSafeInteger(n)||n<6||n>100000||n%6)throw Error('N must be a multiple of 6, 6–100000');const rows=[];for(let i=0;i<n;i+=6){const b=arms.flatMap(arm=>['ABC','BCA','CAB'].map(forms=>({arm,forms})));for(let k=b.length-1;k>0;k--){const j=randomInt(k+1);[b[k],b[j]]=[b[j],b[k]]}rows.push(...b.map(r=>({...r,id:randomBytes(12).toString('hex')})))}return rows}
export function analyzePolicies(all){
 if(!Array.isArray(all)||all.length<2||new Set(all.map(r=>r?.id)).size!==all.length||all.some(r=>!r||typeof r.id!=='string'||!r.id||!arms.includes(r.arm)||!Number.isFinite(r.baseline)||r.baseline<0||r.baseline>100||r.delayed!=null&&(!Number.isFinite(r.delayed)||r.delayed<0||r.delayed>100)))throw Error('Invalid assigned outcome rows');
 const groups=arms.map(arm=>{const a=all.filter(r=>r.arm===arm),b=a.filter(r=>r.delayed!=null);if(!a.length)throw Error('Missing assigned arm');return {arm,assigned:a.length,observed:b.length,missing:a.length-b.length,low:mean(a.map(r=>r.delayed??0)),high:mean(a.map(r=>r.delayed??100))}});
 const bounds=[groups[0].low-groups[1].high,groups[0].high-groups[1].low];const rows=all.filter(r=>r.delayed!=null);const result={groups,missingOutcomeBounds:bounds,completeCaseAncova:null,warning:'Exploratory baseline-adjusted complete-case estimate. HC3 normal intervals are approximate; attrition may bias estimates. Bounds are unadjusted assigned-arm contrasts. Not a proof of optimality.'};
 if(rows.length<6||groups.some(g=>g.observed<2))return result;
 // Frisch-Waugh-Lovell: regress treatment on intercept + centered baseline; residualized treatment identifies treatment effect.
 const x0=mean(rows.map(r=>r.baseline)),z0=mean(rows.map(r=>Number(r.arm==='adaptive'))),y0=mean(rows.map(r=>r.delayed));const x=rows.map(r=>r.baseline-x0),z=rows.map(r=>Number(r.arm==='adaptive')-z0),y=rows.map(r=>r.delayed-y0),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),xx=dot(x,x);if(xx<1e-8)return result;
 const zx=dot(z,x)/xx,yx=dot(y,x)/xx,v=z.map((a,i)=>a-zx*x[i]),u=y.map((a,i)=>a-yx*x[i]),vv=dot(v,v);if(vv<1e-8)return result;const effect=dot(v,u)/vv;
 const h=x.map((a,i)=>1/rows.length+a*a/xx+v[i]*v[i]/vv);if(h.some(a=>a>=1-1e-8))return result;
 const se=Math.sqrt(v.reduce((s,a,i)=>s+(a*(u[i]-effect*a)/(1-h[i]))**2,0))/vv;
 return {...result,completeCaseAncova:{estimate:effect,robustSE:se,approximate95CI:[effect-1.96*se,effect+1.96*se],n:rows.length}};
}
