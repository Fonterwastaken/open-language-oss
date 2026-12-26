import type {Evidence} from '../../learning-runtime/src/index.js';
import type {EventStore} from './index.js';
// Synchronous driver port used by Expo SQLite; also exercised against node:sqlite.
export interface SqlDriver{exec(sql:string):void;run(sql:string,...params:string[]):void;all<T>(sql:string,...params:string[]):T[]}
export class SqliteJournal implements EventStore{
 constructor(private db:SqlDriver){db.exec('CREATE TABLE IF NOT EXISTS learning_events (id TEXT PRIMARY KEY NOT NULL, payload TEXT NOT NULL); CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY NOT NULL, value TEXT NOT NULL);')}
 async list(){return this.db.all<{payload:string}>('SELECT payload FROM learning_events').map(r=>JSON.parse(r.payload) as Evidence)}
 async append(e:Evidence){this.db.run('INSERT OR IGNORE INTO learning_events (id,payload) VALUES (?,?)',e.id,JSON.stringify(e))}
 async clear(){this.db.run('DELETE FROM learning_events')}
 read(key:string){return this.db.all<{value:string}>('SELECT value FROM settings WHERE key=?',key)[0]?.value??null}
 write(key:string,value:string|null){if(value===null)this.db.run('DELETE FROM settings WHERE key=?',key);else this.db.run('INSERT INTO settings (key,value) VALUES (?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value',key,value)}
}

