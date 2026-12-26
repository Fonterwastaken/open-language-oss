export const catalog=[{key:'mandarin',label:'Mandarin',tag:'中文'}, {key:'preview-ar',label:'Arabic',tag:'العربية'}, {key:'preview-ja',label:'Japanese',tag:'日本語'}, {key:'preview-es',label:'Spanish',tag:'Español'}, {key:'preview-ko',label:'Korean',tag:'한국어'}, {key:'preview-pl',label:'Polish',tag:'Polski'}] as const;
export function selectLanguage(key:string|null){return catalog.find(x=>x.key===key)??catalog[0]}
export function storageNamespace(base:string,key:string){const selected=selectLanguage(key);return selected.key==='mandarin'?base:base+':'+selected.key}

