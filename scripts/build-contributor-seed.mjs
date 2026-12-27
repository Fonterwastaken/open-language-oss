import {readFileSync,writeFileSync} from 'node:fs';
const root=new URL('../',import.meta.url);
const read=p=>readFileSync(new URL(p,root),'utf8');
const write=(p,v)=>writeFileSync(new URL(p,root),'export default '+JSON.stringify(v)+';\n');
const rows=[];
for(const file of ['r93-contexts.tsv','r99-contexts.tsv']){
 for(const [index,line] of read('content/mandarin/'+file).split(/\r?\n/).entries()){
  if(!line||line.startsWith('#'))continue;
  const fields=line.split('|');if(fields.length!==2||!fields[0]||!fields[1])throw new Error('Bad TSV row '+file+':'+(index+1));
  rows.push([file,index+1,...fields]);
 }
}
write('deploy/contributor/seed.mjs',rows);
const previews=[];
for(const lang of ['ar','es','ja','ko','pl']){
 const p=JSON.parse(read('language-packs/preview-'+lang+'.json'));
 if(p.targetLanguage!==lang)throw new Error('Unexpected language');
 for(const u of p.units)previews.push([lang,u.id,u.kind,u.form,u.gloss,u.transliteration??'',u.linguisticFeatures??{}]);
}
write('deploy/contributor/preview-seed.mjs',previews);
write('deploy/contributor/schema.mjs',read('migrations/contributor/0001_queue.sql').replace('PRAGMA foreign_keys=ON;',''));
console.log(JSON.stringify({mandarin:rows.length,previews:previews.length,source:'draft review tasks; not public rights clearance'}));
