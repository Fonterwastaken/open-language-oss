export function canonicalEvent(value) { if (Array.isArray(value))
    return '[' + value.map(canonicalEvent).join(',') + ']'; if (value && typeof value === 'object')
    return '{' + Object.entries(value).filter(([, v]) => v !== undefined).sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0).map(([k, v]) => JSON.stringify(k) + ':' + canonicalEvent(v)).join(',') + '}'; return JSON.stringify(value) ?? 'null'; }
export function mergeJournal(local, incoming) { const m = new Map(); for (const e of [...local, ...incoming]) {
    const old = m.get(e.id);
    if (old && canonicalEvent(old) !== canonicalEvent(e))
        throw Error('Conflicting event ID: ' + e.id);
    m.set(e.id, e);
} return [...m.values()]; }
export class MemoryStore {
    events = new Map();
    async list() { return structuredClone([...this.events.values()]); }
    async append(e) { await this.merge([e]); }
    async merge(events) { const result = mergeJournal([...this.events.values()], events); this.events = new Map(result.map(e => [e.id, structuredClone(e)])); }
    async clear() { this.events.clear(); }
}
export class IndexedEventStore {
    db;
    constructor(name = 'open-language-v1') { this.db = new Promise((resolve, reject) => { const req = indexedDB.open(name, 1); req.onupgradeneeded = () => req.result.createObjectStore('events', { keyPath: 'id' }); req.onsuccess = () => { req.result.onversionchange = () => req.result.close(); resolve(req.result); }; req.onerror = () => reject(req.error); req.onblocked = () => reject(new Error('Database upgrade blocked')); }); }
    async list() { const db = await this.db; return new Promise((resolve, reject) => { const r = db.transaction('events').objectStore('events').getAll(); r.onsuccess = () => resolve(r.result); r.onerror = () => reject(r.error); }); }
    async append(e) { await this.merge([e]); }
    async merge(events) { const db = await this.db; const incoming = mergeJournal([], events); return new Promise((resolve, reject) => { const tx = db.transaction('events', 'readwrite'); const store = tx.objectStore('events'); let conflict; for (const e of incoming) {
        const r = store.get(e.id);
        r.onsuccess = () => { if (r.result && canonicalEvent(r.result) !== canonicalEvent(e)) {
            conflict = new Error('Conflicting event ID: ' + e.id);
            tx.abort();
        }
        else if (!r.result)
            store.add(e); };
    } tx.oncomplete = () => resolve(); tx.onerror = () => reject(conflict ?? tx.error); tx.onabort = () => reject(conflict ?? tx.error ?? new Error('Transaction aborted')); }); }
    async clear() { const db = await this.db; return new Promise((resolve, reject) => { const tx = db.transaction('events', 'readwrite'); tx.objectStore('events').clear(); tx.oncomplete = () => resolve(); tx.onerror = () => reject(tx.error); tx.onabort = () => reject(tx.error); }); }
}
