// Browser on-device speech recognition only. No fallback to a remote recognizer.
// This is an optional rehearsal aid, not pronunciation grading or speech evidence.
type LocalResult={results:ArrayLike<{isFinal?:boolean;0?:{transcript?:string}}>};
type Recognizer={processLocally:boolean;lang:string;continuous:boolean;interimResults:boolean;maxAlternatives:number;onresult:((event:LocalResult)=>void)|null;onerror:((event:unknown)=>void)|null;onend:(()=>void)|null;start():void;abort():void};
export type LocalRecognizerClass={new():Recognizer;available?:(options:{langs:string[];processLocally:true})=>Promise<string>};
export function browserRecognizer(w:unknown):LocalRecognizerClass|undefined{
 const o=w as {SpeechRecognition?:LocalRecognizerClass;webkitSpeechRecognition?:LocalRecognizerClass};return o?.SpeechRecognition??o?.webkitSpeechRecognition;
}
export async function makeLocalRecognizer(ctor:LocalRecognizerClass|undefined,lang:string):Promise<Recognizer|null>{
 if(typeof ctor!=='function'||typeof ctor.available!=='function')return null;
 try{const r=new ctor();if(!('processLocally' in r))return null;r.processLocally=true;if(r.processLocally!==true)return null;
  if(await ctor.available({langs:[lang],processLocally:true})!=='available')return null;
  r.lang=lang;r.continuous=false;r.interimResults=false;r.maxAlternatives=1;return r;
 }catch{return null}
}
export class LocalSpeechRehearsal{
 private active:Recognizer|null=null;private epoch=0;private timer:ReturnType<typeof setTimeout>|undefined;busy=false;
 stop(){this.epoch++;if(this.timer!==undefined)clearTimeout(this.timer);this.timer=undefined;const r=this.active;this.active=null;this.busy=false;if(r){r.onresult=null;r.onerror=null;r.onend=null;try{r.abort()}catch{}}}
 async start(ctor:LocalRecognizerClass|undefined,lang:string,emit:(text:string,status:'checking'|'unavailable'|'listening'|'transcript'|'error')=>void){
  this.stop();const epoch=this.epoch;this.busy=true;emit('','checking');const r=await makeLocalRecognizer(ctor,lang);if(epoch!==this.epoch)return;if(!r){this.busy=false;emit('','unavailable');return}this.active=r;let heard='';
  const finish=(status:'transcript'|'error')=>{if(epoch!==this.epoch)return;this.stop();emit(heard,status)};
  r.onresult=e=>{if(epoch!==this.epoch)return;heard=Array.from(e.results??[]).filter(x=>x.isFinal!==false).map(x=>x[0]?.transcript??'').join('').trim().slice(0,200);if(heard)finish('transcript')};
  r.onerror=()=>finish('error');r.onend=()=>finish(heard?'transcript':'error');
  try{if(r.processLocally!==true)throw Error('Local recognition required');emit('','listening');this.timer=setTimeout(()=>finish('error'),12000);r.start()}catch{finish('error')}
 }
}
