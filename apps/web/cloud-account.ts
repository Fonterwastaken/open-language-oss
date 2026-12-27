// Same-origin account API. Credentials stay in a Secure HttpOnly session cookie.
export type CloudIdentity={accountId:string|null};
export type NewCloudAccount={accountId:string;recoveryKey:string};
export class CloudRequestError extends Error{
 constructor(message:string,readonly status:number,readonly retryAfterMs=0){super(message);this.name='CloudRequestError'}
}
export function transientCloudError(e:unknown){return e instanceof CloudRequestError&&(e.status===0||[408,425,429,500,502,503,504].includes(e.status))}
const delay=(ms:number)=>new Promise<void>(r=>setTimeout(r,ms));
export async function withSyncRetry<T>(fn:()=>Promise<T>,wait=delay){
 for(let attempt=0;;attempt++){try{return await fn()}catch(e){
  if(!transientCloudError(e)||attempt>=2)throw e;
  const retryAfter=(e as CloudRequestError).retryAfterMs;
  if(retryAfter>5000)throw e;
  await wait(Math.max(retryAfter,500*2**attempt));
 }}
}
export function retryableCloudOperation(path:string,data?:unknown){
 if(data===undefined)return path==='health'||path==='session';
 const action=(data as {action?:unknown}|null)?.action;
 return (path==='sync-v2'||path==='activity-sync')&&(action==='pull'||action==='push'||action==='status');
}
export async function learnerRequest<T>(path:string,data?:unknown):Promise<T>{
 const once=async()=>{
  let response:Response;try{response=await fetch('./api/learner/'+path,{method:data===undefined?'GET':'POST',credentials:'same-origin',cache:'no-store',signal:AbortSignal.timeout(10000),...(data===undefined?{}:{headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})})}catch{throw new CloudRequestError('Connection interrupted. Your local progress is unchanged.',0)}
  const retry=response.headers.get('Retry-After');const seconds=retry===null?0:Number(retry);const retryAfter=Number.isFinite(seconds)?Math.max(0,seconds*1000):Math.max(0,Date.parse(retry??'')-Date.now())||0;
  let result;try{result=await response.json()}catch{throw new CloudRequestError('Cloud accounts are not available on this deployment.',response.ok?502:response.status,retryAfter)}
  if(!response.ok)throw new CloudRequestError(typeof result?.error==='string'?result.error:'Cloud request failed. Your local progress is unchanged.',response.status,retryAfter);
  return result as T;
 };
 return retryableCloudOperation(path,data)?withSyncRetry(once):once();
}
import {canonicalEvent} from '../../packages/storage/src/index.js';
export type SyncRecord={kind:'event'|'session'|'capture'|'exposure'|'practice'|'lab-outcome';key:string;value:unknown};
export type SyncLedger={cursor:number;known:string[]};
const ident=(r:SyncRecord)=>r.kind+'|'+r.key;
const LIMIT=200,MAX_BYTES=85000;
export function chunkRecords(records:readonly SyncRecord[]){
 const chunks:SyncRecord[][]=[];let current:SyncRecord[]=[],bytes=0;const encoder=new TextEncoder();
 for(const r of records){const size=encoder.encode(JSON.stringify({kind:r.kind,key:r.key,payload:canonicalEvent(r.value)})).length+1;if(size>MAX_BYTES)throw Error('A sync record exceeds the safe batch size. Export a backup.');if(current.length&&(current.length>=LIMIT||bytes+size>MAX_BYTES)){chunks.push(current);current=[];bytes=0}current.push(r);bytes+=size}
 if(current.length)chunks.push(current);return chunks;
}
export async function exchangeProgress(accountId:string,local:readonly SyncRecord[],previous:SyncLedger|undefined,request=learnerRequest,onUploadCheckpoint?:(ledger:SyncLedger)=>Promise<void>,kinds:readonly SyncRecord['kind'][]=['event','session','capture','exposure']){
 const localBy=new Map<string,SyncRecord>();
 for(const r of local){if(!r||!kinds.includes(r.kind)||typeof r.key!=='string'||!r.key||r.key.length>512||r.value===undefined)throw Error('Invalid local sync record');const key=ident(r);if(localBy.has(key))throw Error('Duplicate local sync record. Export a backup before retrying.');localBy.set(key,r);}
 const cursor=previous&&Number.isSafeInteger(previous.cursor)&&previous.cursor>=0?previous.cursor:0,known=new Set(previous&&Array.isArray(previous.known)?previous.known:[]);
 const uploadedKnown=new Set(known);const received:SyncRecord[]=[],seenRemote=new Set<string>();let next=cursor,more=true,iterations=0;
 // Download first: an empty/new device does not re-upload remote records.
 while(more){if(++iterations>2000)throw Error('Cloud history is too large to refresh safely.');const page=await request<{accountId:string;records:SyncRecord[];cursor:number;more:boolean}>('sync-v2',{accountId,action:'pull',cursor:next});if(!page||page.accountId!==accountId||!Array.isArray(page.records)||page.records.length>LIMIT||typeof page.more!=='boolean'||!Number.isSafeInteger(page.cursor)||page.cursor<next||(page.more||page.records.length>0)&&page.cursor<=next||!page.records.length&&(page.more||page.cursor!==next))throw Error('Invalid cloud page');for(const r of page.records){if(!r||!kinds.includes(r.kind)||typeof r.key!=='string'||!r.key||r.key.length>512||r.value===undefined||seenRemote.has(ident(r)))throw Error('Invalid or duplicate cloud record');seenRemote.add(ident(r));const old=localBy.get(ident(r));if(old&&canonicalEvent(old.value)!==canonicalEvent(r.value))throw Error('Conflicting cloud record. Local progress was not overwritten.');received.push(r);known.add(ident(r))}next=page.cursor;more=page.more}
 // Events precede sessions because each session refers to a written event.
 const upload=local.filter(r=>!known.has(ident(r))).sort((a,b)=>Number(a.kind==='session')-Number(b.kind==='session'));
 const batches=chunkRecords(upload);for(let n=0;n<batches.length;n++){const records=batches[n];const response=await request<{accountId:string;accepted:number}>('sync-v2',{accountId,action:'push',records});if(response.accountId!==accountId||response.accepted!==records.length)throw Error('Incomplete cloud acknowledgement');for(const r of records){known.add(ident(r));uploadedKnown.add(ident(r))}if(onUploadCheckpoint&&((n+1)%10===0||n+1===batches.length))await onUploadCheckpoint({cursor,known:[...uploadedKnown]})}
 return {received,ledger:{cursor:next,known:[...known]},uploaded:upload.length};
}
