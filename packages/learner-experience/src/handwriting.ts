
export type Point=readonly [number,number];
export type Stroke=readonly Point[];
function distance(a:Point,b:Point){return Math.hypot(a[0]-b[0],a[1]-b[1])}
function resample(path:Stroke,n=16):Point[]{if(!path.length)return [];const lengths=[0];for(let i=1;i<path.length;i++)lengths.push(lengths[i-1]+distance(path[i-1],path[i]));const total=lengths.at(-1)!;if(total<.001)return Array.from({length:n},()=>path[0]);let k=1;return Array.from({length:n},(_,i)=>{const at=i*total/(n-1);while(k<lengths.length-1&&lengths[k]<at)k++;const delta=lengths[k]-lengths[k-1],f=delta?(at-lengths[k-1])/delta:0;return [path[k-1][0]+f*(path[k][0]-path[k-1][0]),path[k-1][1]+f*(path[k][1]-path[k-1][1])] as Point})}
function discrepancy(a:Stroke,b:Stroke){const x=resample(a),y=resample(b);if(!x.length||!y.length)return Infinity;return x.reduce((n,p,i)=>n+distance(p,y[i]),0)/x.length}
export function handwritingFeedback(drawn:Stroke[],reference:Stroke[]){
 if(!reference.length)return {kind:'unavailable' as const,message:'No stroke guide is available.'};
 if(!drawn.length)return {kind:'empty' as const,message:'Draw the character first.'};
 if(drawn.length!==reference.length)return {kind:'count' as const,message:'You drew '+drawn.length+' strokes; the reference has '+reference.length+'. Compare the stroke count and order.'};
 for(let i=0;i<reference.length;i++){const forward=discrepancy(drawn[i],reference[i]),back=discrepancy([...drawn[i]].reverse(),reference[i]);if(back+.07<forward&&back<.19)return {kind:'direction' as const,message:'Check the direction of stroke '+(i+1)+'. Follow the numbered start.'};if(forward>.19)return {kind:'shape' as const,message:'Compare the shape and order of stroke '+(i+1)+' with the guide.'}}
 return {kind:'matched' as const,message:'Your stroke count, sequence and approximate paths match the guide. This is practice feedback, not a handwriting grade.'};
}

