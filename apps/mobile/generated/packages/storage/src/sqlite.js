export class SqliteJournal {
    db;
    constructor(db) {
        this.db = db;
        db.exec('CREATE TABLE IF NOT EXISTS learning_events (id TEXT PRIMARY KEY NOT NULL, payload TEXT NOT NULL); CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY NOT NULL, value TEXT NOT NULL);');
    }
    async list() { return this.db.all('SELECT payload FROM learning_events').map(r => JSON.parse(r.payload)); }
    async append(e) { this.db.run('INSERT OR IGNORE INTO learning_events (id,payload) VALUES (?,?)', e.id, JSON.stringify(e)); }
    async clear() { this.db.run('DELETE FROM learning_events'); }
    read(key) { return this.db.all('SELECT value FROM settings WHERE key=?', key)[0]?.value ?? null; }
    write(key, value) { if (value === null)
        this.db.run('DELETE FROM settings WHERE key=?', key);
    else
        this.db.run('INSERT INTO settings (key,value) VALUES (?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value', key, value); }
}
