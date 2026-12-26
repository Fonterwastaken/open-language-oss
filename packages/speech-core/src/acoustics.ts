// Local, bounded autocorrelation pitch estimator. No ASR, forced alignment or clinical claims.
export type PitchPoint={time:number;hz:number;strength:number};
export type PitchResult={status:'usable'|'insufficient';reason:string;points:PitchPoint[];contour:number[];voicedFraction:number;duration:number};
const median=(x:number[])=>{const a=[...x].sort((a,b)=>a-b);return a.length?(a[(a.length-1)>>1]+a[a.length>>1])/2:0};
export function analyzePitch(pcm:Float32Array,sampleRate:number):PitchResult{
 if(!Number.isFinite(sampleRate)||sampleRate<8000||sampleRate>192000||pcm.length>sampleRate*12||pcm.some(x=>!Number.isFinite(x)))throw Error('Expected finite mono PCM, 8–192 kHz, maximum 12 seconds');
 const duration=pcm.length/sampleRate,empty=(reason:string,points:PitchPoint[]=[],voicedFraction=0):PitchResult=>({status:'insufficient',reason,points,contour:[],voicedFraction,duration});
 if(duration<.18)return empty('Recording is too short.');
 // Low-pass box averaging + decimation bounds CPU. Remove frame DC before normalized correlation.
 const stride=Math.max(1,Math.floor(sampleRate/8000)),rate=sampleRate/stride,signal=new Float32Array(Math.floor(pcm.length/stride));
 let clipped=0;for(let i=0;i<pcm.length;i++)if(Math.abs(pcm[i])>=.995)clipped++;
 if(clipped/pcm.length>.03)return empty('Recording is clipped. Move away from the microphone.');
 for(let i=0;i<signal.length;i++){let s=0;for(let j=0;j<stride;j++)s+=pcm[i*stride+j];signal[i]=s/stride;}
 const frame=Math.round(rate*.045),hop=Math.round(rate*.015),lo=Math.floor(rate/500),hi=Math.ceil(rate/65),points:PitchPoint[]=[];let total=0;
 for(let start=0;start+frame<=signal.length;start+=hop){total++;let mean=0;for(let i=0;i<frame;i++)mean+=signal[start+i];mean/=frame;const x=signal.slice(start,start+frame);let power=0;for(let i=0;i<frame;i++){x[i]-=mean;power+=x[i]*x[i];}if(Math.sqrt(power/frame)<.009)continue;
 const corr=new Float64Array(hi+2);for(let lag=lo-1;lag<=hi+1;lag++){let ab=0,aa=0,bb=0;for(let i=0;i<frame-lag;i++){const a=x[i],b=x[i+lag];ab+=a*b;aa+=a*a;bb+=b*b;}corr[lag]=ab/(Math.sqrt(aa*bb)||1);}
 let best=0;for(let lag=lo;lag<=hi;lag++)if(corr[lag]>best)best=corr[lag];if(best<.77)continue;
 let chosen=0;for(let lag=lo;lag<=hi;lag++)if(corr[lag]>=Math.max(.77,best*.94)&&corr[lag]>=corr[lag-1]&&corr[lag]>=corr[lag+1]){chosen=lag;break;}if(!chosen)continue;
 const a=corr[chosen-1],b=corr[chosen],c=corr[chosen+1],den=a-2*b+c;const offset=den?Math.max(-.5,Math.min(.5,.5*(a-c)/den)):0;
 points.push({time:(start+frame/2)/rate,hz:rate/(chosen+offset),strength:b});}
 const fraction=points.length/Math.max(1,total);if(points.length<8||fraction<.3)return empty('Not enough reliable voiced audio. Try one clear syllable in a quiet room.',points,fraction);
 // Suppress isolated octave jumps, not genuine sustained pitch changes.
 const clean=points.filter((p,i)=>{if(i===0||i===points.length-1)return true;const before=points[i-1],after=points[i+1];return Math.abs(Math.log2(before.hz/after.hz))>.25||Math.abs(Math.log2(p.hz/Math.sqrt(before.hz*after.hz)))<.7;});
 const center=median(clean.map(p=>p.hz));const from=clean[0].time,to=clean[clean.length-1].time;if(to-from<.12||clean.length<8)return empty('Voiced region is too short.',clean,fraction);
 // Do not interpolate a long internal silence into an apparently continuous syllable.
 if(clean.some((p,i)=>i>0&&p.time-clean[i-1].time>.12))return empty('Separate voiced regions detected. Use a single syllable; no alignment available.',clean,fraction);
 const contour=Array.from({length:11},(_,i)=>{const t=from+(to-from)*i/10;let k=clean.findIndex(p=>p.time>=t);if(k<=0)return 12*Math.log2((k===-1?clean[clean.length-1]:clean[0]).hz/center);const a=clean[k-1],b=clean[k],f=(t-a.time)/(b.time-a.time);return 12*Math.log2(a.hz/center)*(1-f)+12*Math.log2(b.hz/center)*f;});
 return {status:'usable',reason:'Pitch track only; not a pronunciation score.',points:clean,contour,voicedFraction:fraction,duration};
}
export function compareContour(observed:number[],reference:number[]){if(observed.length!==reference.length||observed.length<3||[...observed,...reference].some(x=>!Number.isFinite(x)))throw Error('Incompatible contours');const a=median(observed),b=median(reference);return {rmse:Math.sqrt(observed.reduce((s,x,i)=>s+((x-a)-(reference[i]-b))**2,0)/observed.length),direction:observed[observed.length-1]-observed[0]};}
// PCM16 WAV decoder for portable fixtures, offline uploads and future native PCM bridge.
export function decodeWav(bytes:ArrayBuffer):{pcm:Float32Array;sampleRate:number}{const v=new DataView(bytes);const tag=(i:number)=>String.fromCharCode(...new Uint8Array(bytes,i,4));if(v.byteLength<44||tag(0)!=='RIFF'||tag(8)!=='WAVE'||v.getUint32(4,true)+8!==v.byteLength)throw Error('Expected RIFF/WAVE');let channels=0,rate=0,align=0,data=-1,n=0;for(let p=12;p+8<=v.byteLength;){const k=tag(p),len=v.getUint32(p+4,true),at=p+8;if(at+len>v.byteLength)throw Error('Truncated WAV');if(k==='fmt '){if(channels||len<16||v.getUint16(at,true)!==1||v.getUint16(at+14,true)!==16)throw Error('Expected PCM16');channels=v.getUint16(at+2,true);rate=v.getUint32(at+4,true);align=v.getUint16(at+12,true);if(![1,2].includes(channels)||align!==channels*2||rate<8000||rate>192000||v.getUint32(at+8,true)!==rate*align)throw Error('Invalid format');}if(k==='data'){if(data>=0)throw Error('Duplicate audio data');data=at;n=len;}p=at+len+len%2;}if(!channels||data<0||!n||n%align||n/align>rate*12)throw Error('Invalid/too long audio data');const pcm=new Float32Array(n/align);for(let i=0;i<pcm.length;i++)for(let ch=0;ch<channels;ch++)pcm[i]+=v.getInt16(data+i*align+ch*2,true)/(32768*channels);return {pcm,sampleRate:rate};}
// Qualitative, intentionally conservative shape coaching, NOT tone recognition or a score.
export type PitchCoaching={status:'insufficient'|'observed';message:string;direction?:'rising'|'falling'|'mostly level'|'changing direction';tip?:string};
export function pitchCoaching(r:PitchResult,target:string):PitchCoaching{
 if(r.status!=='usable'||r.voicedFraction<.5||r.points.length<12||r.contour.length!==11||r.contour.some(x=>!Number.isFinite(x))||r.points.at(-1)!.time-r.points[0].time<.20||r.points.some((p,i)=>i>0&&p.time-r.points[i-1].time>.065))return {status:'insufficient',message:'Not enough continuous pitch for coaching. Try one clear syllable in a quiet room.'};
 const a=r.contour,first=median(a.slice(0,3)),last=median(a.slice(-3)),mid=median(a.slice(4,7)),range=Math.max(...a)-Math.min(...a),delta=last-first;
 const direction=range<2?'mostly level':first-mid>=1.5&&last-mid>=1.5?'changing direction':delta>=2?'rising':delta<=-2?'falling':'changing direction';
 const tips:Record<string,string>={'1':'For an isolated first tone, try holding the pitch comfortably steady.','2':'For an isolated second tone, try a smooth upward movement.','3':'For an isolated third tone, try lowering the pitch and then letting it rise; in connected speech this often changes.','4':'For an isolated fourth tone, try a clear downward movement without forcing your voice.'};
 return {status:'observed',direction,message:`The recorded pitch is ${direction}.`,tip:tips[target]??'Listen to the example and compare the pitch movement.'};
}

/** One actionable adjustment to an isolated pitch gesture. This observes
 * movement, not the identity, lexical tone, or correctness of a syllable. */
export function toneAdjustment(r:PitchResult,target:string){
 const coach=pitchCoaching(r,target);if(coach.status!=='observed')return {status:'insufficient' as const,message:coach.message};
 const a=r.contour,first=median(a.slice(0,3)),mid=median(a.slice(4,7)),last=median(a.slice(-3)),range=Math.max(...a)-Math.min(...a),delta=last-first;
 let message='Listen to the example, then try the gesture again.';
 if(target==='1')message=range>=3?'Try a steadier pitch from start to finish, without forcing a high note.':'The track is fairly steady. Compare the sound and vowel with the example.';
 if(target==='2')message=delta<2?'Try a clearer rise toward the end of the syllable.':'An upward movement is visible. Compare the whole sound with the example.';
 if(target==='3')message=first-mid<1.5?'Try beginning with a gentle lowering of pitch.':last-mid<1.5?'For an isolated third-tone practice gesture, let the pitch rise again at the end.':'A dip and recovery are visible. In connected speech the third tone often changes.';
 if(target==='4')message=delta>-2?'Try a clearer downward movement across the syllable.':'A downward movement is visible. Compare the whole sound with the example.';
 return {status:'observed' as const,message,range,delta};
}

