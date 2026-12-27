export function usableAudio(raw) { if (!raw || typeof raw !== 'object' || !Array.isArray(raw.assets))
    return []; return raw.assets.filter(a => a && typeof a.text === 'string' && a.text.trim() && typeof a.id === 'string' && a.path === `audio/${a.id}.wav` && /^[\w.-]+$/.test(a.id) && a.reviewStatus === 'reviewed' && a.rights === 'confirmed' && ['human', 'synthetic'].includes(a.kind) && typeof a.speaker === 'string'); }
export function audioFor(assets, text) { return assets.find(a => a.text.normalize('NFC') === text.normalize('NFC')); }
