// Transient microphone capture; never stores or uploads a Blob or transcript.
export class SpeakingRecorder{
 private epoch=0;private stream:MediaStream|null=null;private rec:MediaRecorder|null=null;private timer:ReturnType<typeof setTimeout>|undefined;private url:string|null=null;
 status:'idle'|'requesting'|'recording'|'finalizing'|'ready'|'error'='idle';
 private release(){if(this.timer!==undefined)clearTimeout(this.timer);this.timer=undefined;this.stream?.getTracks().forEach(t=>t.stop());this.stream=null}
 cancel(){this.epoch++;const r=this.rec;this.rec=null;if(r){r.onstop=null;r.ondataavailable=null;r.onerror=null;try{if(r.state!=='inactive')r.stop()}catch{}}this.release();if(this.url)URL.revokeObjectURL(this.url);this.url=null;this.status='idle'}
 finish(){if(this.rec&&this.status==='recording'){this.status='finalizing';try{this.rec.stop()}catch{this.cancel();this.status='error'}}}
 async start(emit:(status:string,url?:string)=>void){
  this.cancel();const epoch=this.epoch;this.status='requesting';emit('requesting');
  const fail=()=>{if(epoch!==this.epoch)return;this.cancel();this.status='error';emit('error')};
  try{
   if(!navigator.mediaDevices?.getUserMedia||typeof MediaRecorder==='undefined')throw Error('Recording unavailable');
   const input=await navigator.mediaDevices.getUserMedia({audio:true});if(epoch!==this.epoch){input.getTracks().forEach(t=>t.stop());return}
   this.stream=input;const chunks:Blob[]=[];let size=0;const r=new MediaRecorder(input);this.rec=r;
   r.ondataavailable=e=>{if(epoch!==this.epoch||!e.data.size)return;size+=e.data.size;if(size>8_000_000){fail();return}chunks.push(e.data)};
   r.onerror=fail;r.onstop=()=>{if(epoch!==this.epoch)return;this.release();this.rec=null;const blob=new Blob(chunks,{type:r.mimeType||'audio/webm'});if(!blob.size){fail();return}this.url=URL.createObjectURL(blob);this.status='ready';emit('ready',this.url)};
   r.start(500);this.status='recording';emit('recording');this.timer=setTimeout(()=>{if(epoch===this.epoch&&this.status==='recording'){this.finish();if(String(this.status)==='error')emit('error')}},30000);
  }catch{fail()}
 }
}
