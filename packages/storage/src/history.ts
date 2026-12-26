
import {canonicalEvent} from './index.js';
export type HistoryKind='session'|'practice'|'lab'|'lab-sync'|'study-time'|'speaking';
export type HistoryRow={kind:HistoryKind;id:string;value:{id:string}};
export type HistoryBackend={list():Promise<HistoryRow[]>;merge(rows:HistoryRow[]):Promise<void>;clear():Promise<void>;readMeta(key:string):Promise<unknown>;writeMeta(key:string,value:unknown):Promise<void>};
const key=(r:HistoryRow)=>r.kind+'|'+r.id;
function mergeRows(base:Map<string,HistoryRow>,rows:readonly HistoryRow[]){
 const next=new Map(base);for(const r of rows){if(!r||!['session','practice','lab','lab-sync','study-time','speaking'].includes(r.kind)||typeof r.id!=='string'||!r.id||r.id!==r.value?.id)throw Error('Invalid local history record');const k=key(r),old=next.get(k);if(old&&canonicalEvent(old.value)!==canonicalEvent(r.value))throw Error('Conflicting local history record: '+r.id);next.set(k,r)}return next;
}
export class IndexedHistoryStore implements HistoryBackend{
 private db:Promise<IDBDatabase>;
 constructor(name:string){this.db=new Promise((resolve,reject)=>{const req=indexedDB.open(name,1);req.onupgradeneeded=()=>{req.result.createObjectStore('history',{keyPath:['kind','id']});req.result.createObjectStore('meta')};req.onsuccess=()=>{req.result.onversionchange=()=>req.result.close();resolve(req.result)};req.onerror=()=>reject(req.error);req.onblocked=()=>reject(Error('History database blocked'))})}
 async list(){const db=await this.db;return new Promise<HistoryRow[]>((resolve,reject)=>{const r=db.transaction('history').objectStore('history').getAll();r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})}
 async merge(rows:HistoryRow[]){const db=await this.db,unique=[...mergeRows(new Map(),rows).values()];return new Promise<void>((resolve,reject)=>{const tx=db.transaction('history','readwrite'),store=tx.objectStore('history');let conflict:Error|undefined;for(const row of unique){const r=store.get([row.kind,row.id]);r.onsuccess=()=>{if(r.result&&canonicalEvent(r.result.value)!==canonicalEvent(row.value)){conflict=Error('Conflicting local history record');tx.abort()}else if(!r.result)store.add(row)}}tx.oncomplete=()=>resolve();tx.onerror=()=>reject(conflict??tx.error);tx.onabort=()=>reject(conflict??tx.error??Error('History transaction aborted'))})}
 async clear(){const db=await this.db;return new Promise<void>((resolve,reject)=>{const tx=db.transaction(['history','meta'],'readwrite');tx.objectStore('history').clear();tx.objectStore('meta').clear();tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error??Error('History clear aborted'))})}
 async readMeta(key:string){const db=await this.db;return new Promise<unknown>((resolve,reject)=>{const r=db.transaction('meta').objectStore('meta').get(key);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})}
 async writeMeta(key:string,value:unknown){const db=await this.db;return new Promise<void>((resolve,reject)=>{const tx=db.transaction('meta','readwrite');tx.objectStore('meta').put(value,key);tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error??Error('Meta transaction aborted'))})}
}
/** A small write-ahead journal bridges synchronous activity UI and durable
 * IndexedDB. Legacy arrays are removed only after migration commits. */
export class HistoryJournal{
 private cache=new Map<string,HistoryRow>();private views=new Map<HistoryKind,{id:string}[]>();private pending=new Map<string,HistoryRow>();private chain:Promise<void>=Promise.resolve();
 constructor(readonly backend:HistoryBackend,private wal:{read:()=>string|null;write:(value:string|null)=>void},private error:(e:unknown)=>void=()=>{}){}
 async load(legacy:HistoryRow[]=[]){const raw=this.wal.read(),pending=raw?JSON.parse(raw):[];if(!Array.isArray(pending))throw Error('Invalid pending history');const stored=await this.backend.list(),next=mergeRows(mergeRows(new Map(),stored),[...legacy,...pending]);await this.backend.merge([...legacy,...pending]);this.cache=next;this.views.clear();this.pending.clear();this.wal.write(null)}
 list<T extends {id:string}>(kind:HistoryKind):T[]{let rows=this.views.get(kind);if(!rows){rows=[...this.cache.values()].filter(r=>r.kind===kind).map(r=>r.value);this.views.set(kind,rows)}return rows as T[]}
 stage<T extends {id:string}>(kind:HistoryKind,value:T){const row={kind,id:value.id,value};const old=this.cache.get(key(row));if(old){if(canonicalEvent(old.value)!==canonicalEvent(value))throw Error('Conflicting activity record');return}if(this.list(kind).length>=100000)throw Error('Activity history limit reached. Export a backup before continuing.');const pending=mergeRows(this.pending,[row]);this.wal.write(JSON.stringify([...pending.values()]));this.pending=pending;this.cache.set(key(row),row);this.views.delete(kind);void this.flush().catch(this.error)}
 flush(){const work=this.chain.catch(()=>{}).then(async()=>{const rows=[...this.pending.values()];if(!rows.length)return;await this.backend.merge(rows);const next=new Map(this.pending);for(const row of rows)next.delete(key(row));this.wal.write(next.size?JSON.stringify([...next.values()]):null);this.pending=next});this.chain=work;return work}
 async merge(rows:HistoryRow[]){await this.flush();const next=mergeRows(this.cache,rows);await this.backend.merge(rows);this.cache=next;for(const row of rows)this.views.delete(row.kind)}
 async clear(){await this.chain.catch(()=>{});await this.backend.clear();this.wal.write(null);this.cache.clear();this.views.clear();this.pending.clear()}
}

