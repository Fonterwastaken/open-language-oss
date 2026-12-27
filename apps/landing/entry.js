// Preserve old deep links without redirecting the public marketing homepage.
// Existing accounts, IndexedDB, localStorage and service worker stay on this origin.
(() => {
 const p=new URLSearchParams(location.search);
 const routes=new Set(['learn','progress','explore','settings','library','situations','dialogue','lab','sync']);
 if ((location.pathname==='/'||location.pathname==='/index.html') && (p.has('language')||p.has('study')||p.has('start')||routes.has(location.hash.slice(1)))) location.replace('/learn'+location.search+location.hash);
})();
