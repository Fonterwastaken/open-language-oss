// Device speech is a practice aid; do not treat it as a reviewed recording.
// Prefer natural mainland Mandarin, retain the utterance until end, and report
// errors/cancellation rather than silently treating partial playback as complete.
export function chooseVoice(voices:SpeechSynthesisVoice[],lang:string){
 const key=lang.toLowerCase().replace(/_/g,'-'),mandarin=/^(zh|cmn)(-|$)/.test(key);
 const rank=(v:SpeechSynthesisVoice)=>{
  const l=(v.lang??'').toLowerCase().replace(/_/g,'-'),n=(v.name??'').toLowerCase();
  if(!v.localService)return -1;
  if(mandarin){if(!/^(zh|cmn)(-|$)/.test(l)||/cantonese|yue|hong kong/.test(n)||/-(hk|mo)(-|$)/.test(l))return -1;}
  else if(l.split('-')[0]!==key.split('-')[0])return -1;
  return 10+(mandarin&&/^(zh|cmn)-(cn|hans)(-|$)/.test(l)?40:l===key?35:0)+(/premium|enhanced|natural|neural|tingting|mei-jia|xiaoxiao/.test(n)?20:0)+(v.default?2:0);
 };
 return voices.map(v=>({v,score:rank(v)})).filter(x=>x.score>=0).sort((a,b)=>b.score-a.score)[0]?.v;
}
// Preserve all characters, including punctuation. Only segment at sentence
// boundaries to avoid destroying Mandarin tone sandhi within a phrase.
export function speechSegments(text:string):string[]{
 const pieces=text.match(/[^。！？!?；;\n]+[。！？!?；;\n]*|[。！？!?；;\n]+/gu)??[];
 const out:string[]=[];let current='';
 for(const p of pieces){if(current&&Array.from(current+p).length>72){out.push(current);current=''}current+=p}
 if(current)out.push(current);
 return out.filter(x=>x.trim());
}
export type SpeechStatus='playing'|'complete'|'unavailable'|'error';
export class DeviceSpeech{
 private cachedVoices:SpeechSynthesisVoice[]=[];private token=0;private active:SpeechSynthesisUtterance|null=null;private watchdog:ReturnType<typeof setTimeout>|undefined;
 private waiting:ReturnType<typeof setTimeout>|undefined;private removeVoiceListener:(()=>void)|undefined;
 constructor(private synth:SpeechSynthesis|undefined,private create:(text:string)=>SpeechSynthesisUtterance=(text)=>new SpeechSynthesisUtterance(text)){}
 prime(){try{const voices=this.synth?.getVoices()??[];if(voices.length)this.cachedVoices=voices}catch{/* Speech is optional. */}}
 private voices(){this.prime();return this.cachedVoices}
 stop(){this.token++;if(this.watchdog!==undefined)clearTimeout(this.watchdog);if(this.waiting!==undefined)clearTimeout(this.waiting);this.watchdog=undefined;this.waiting=undefined;this.removeVoiceListener?.();this.removeVoiceListener=undefined;const u=this.active;this.active=null;if(u){u.onend=null;u.onerror=null;u.onstart=null;}try{if(u||this.synth?.speaking||this.synth?.pending)this.synth?.cancel()}catch{}}
 play(text:string,lang:string,rate:number,emit:(status:SpeechStatus)=>void){
  this.stop();const token=this.token,synth=this.synth,parts=speechSegments(text);
  if(!synth||!parts.length){emit('unavailable');return}
  let index=0,finished=false;
  const finish=(status:SpeechStatus)=>{if(token!==this.token||finished)return;finished=true;this.stop();emit(status)};
  const begin=(voice:SpeechSynthesisVoice)=>{
   if(token!==this.token||finished)return;
   if(this.waiting!==undefined)clearTimeout(this.waiting);this.waiting=undefined;this.removeVoiceListener?.();this.removeVoiceListener=undefined;
   const next=()=>{
    if(token!==this.token||finished)return;
    if(index>=parts.length){finish('complete');return}
    const part=parts[index++];let u:SpeechSynthesisUtterance;try{u=this.create(part)}catch{finish('error');return}this.active=u;u.voice=voice;u.lang=voice.lang;u.rate=Math.min(1,Math.max(.7,rate));u.pitch=1;u.volume=1;
    const valid=()=>token===this.token&&this.active===u&&!finished;
    const fail=()=>{if(valid())finish('error')};
    u.onstart=()=>{if(!valid())return;if(this.watchdog!==undefined)clearTimeout(this.watchdog);this.watchdog=setTimeout(fail,Math.max(18000,Array.from(part).length*1000));emit('playing')};
    u.onend=()=>{if(!valid())return;if(this.watchdog!==undefined)clearTimeout(this.watchdog);this.watchdog=undefined;this.active=null;next()};
    u.onerror=fail;
    this.watchdog=setTimeout(fail,4500);
    try{if(synth.paused)synth.resume();synth.speak(u)}catch{fail()}
   };next();
  };
  const lookup=()=>{if(token!==this.token||finished)return;const voice=chooseVoice(this.voices(),lang);if(voice)begin(voice)};
  const voice=chooseVoice(this.voices(),lang);if(voice){begin(voice);return}
  // Browsers may populate voices incrementally: an English voice is not proof
  // that Mandarin is unavailable. Wait for the target voice, not just any voice.
  const listener=()=>lookup();synth.addEventListener?.('voiceschanged',listener);this.removeVoiceListener=()=>synth.removeEventListener?.('voiceschanged',listener);
  this.waiting=setTimeout(()=>{if(token!==this.token||finished)return;const v=chooseVoice(this.voices(),lang);if(v)begin(v);else finish('unavailable')},1200);
  lookup();
 }
}
