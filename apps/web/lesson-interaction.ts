// Short, optional feedback tones. No audio files, no network requests.
let context:AudioContext|undefined;
export function primeFeedbackSound(){try{context??=new AudioContext();if(context.state==='suspended')void context.resume().catch(()=>{})}catch{/* Sound is optional. */}}
export function feedbackSound(correct:boolean){if(!context||context.state!=='running')return;try{const start=context.currentTime;const notes=correct?[523.25,659.25]:[330,262];for(const [i,f] of notes.entries()){const o=context.createOscillator(),g=context.createGain(),t=start+i*.09;o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.035,t+.015);g.gain.exponentialRampToValueAtTime(.001,t+.13);o.connect(g);g.connect(context.destination);o.start(t);o.stop(t+.14)}}catch{}}
export function bindDrawing(canvas:HTMLCanvasElement,clear:HTMLElement|null,undo?:HTMLElement|null){
 const ctx=canvas.getContext('2d');if(!ctx)return;
 let active=false;const history:ImageData[]=[];const strokes:[number,number][][]=[];ctx.strokeStyle=getComputedStyle(canvas).color;ctx.lineWidth=5;ctx.lineCap='round';ctx.lineJoin='round';
 const pos=(e:PointerEvent)=>{const r=canvas.getBoundingClientRect();return [(e.clientX-r.left)*canvas.width/r.width,(e.clientY-r.top)*canvas.height/r.height] as const};
 canvas.onpointerdown=e=>{if(active)return;history.push(ctx.getImageData(0,0,canvas.width,canvas.height));if(history.length>30){history.shift();strokes.shift()}active=true;canvas.setPointerCapture(e.pointerId);ctx.beginPath();const [x,y]=pos(e);strokes.push([[x/canvas.width,y/canvas.height]]);ctx.moveTo(x,y);ctx.lineTo(x+.1,y+.1);ctx.stroke()};
 canvas.onpointermove=e=>{if(!active)return;const [x,y]=pos(e);strokes.at(-1)?.push([x/canvas.width,y/canvas.height]);ctx.lineTo(x,y);ctx.stroke()};
 canvas.onpointerup=canvas.onpointercancel=()=>{active=false};
 if(clear)clear.onclick=()=>{history.length=0;strokes.length=0;ctx.clearRect(0,0,canvas.width,canvas.height)};if(undo)undo.onclick=()=>{const before=history.pop();if(before){strokes.pop();ctx.putImageData(before,0,0)}};
 return {strokes:()=>strokes.map(p=>p.slice()),clear:()=>{history.length=0;strokes.length=0;ctx.clearRect(0,0,canvas.width,canvas.height)}};
}

/** IME-safe entry: never submit partial composition on Enter, including
 * legacy Safari keyCode 229. Commit only the finished composition to draft. */
export function bindAnswerEntry(input:HTMLInputElement,check:HTMLButtonElement,save:(value:string)=>void,clearError:()=>void){
 let composing=false;
 const update=()=>{clearError();if(composing){check.disabled=true;return;}save(input.value);check.disabled=!input.value.trim();};
 input.addEventListener('compositionstart',()=>{composing=true;check.disabled=true;});
 input.addEventListener('compositionend',()=>{composing=false;update();});
 input.addEventListener('input',event=>{if((event as InputEvent).isComposing){check.disabled=true;return;}update();});
 input.addEventListener('keydown',event=>{if(event.key!=='Enter')return;if(composing||event.isComposing||event.keyCode===229)return;event.preventDefault();if(!check.disabled)check.click();});
}
