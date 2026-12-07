import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const context=vm.createContext({Uint8Array,console});
vm.runInContext(readFileSync(resolve(root,'public/content.js'),'utf8'),context);
vm.runInContext(readFileSync(resolve(root,'public/identity.js'),'utf8'),context);
vm.runInContext(readFileSync(resolve(root,'public/pdf.js'),'utf8'),context);
const data=vm.runInContext('({profile:PROFILE,projects:PROJECTS,skills:SKILLS,copy:COPY,organizations:ORGANIZATIONS})',context);
const api=context.PortfolioPDF;

function verify(result){
 const buffer=Buffer.from(result.bytes),s=buffer.toString('latin1');
 assert.ok(s.startsWith('%PDF-1.4\n'));assert.ok(s.endsWith('%%EOF\n'));
 assert.equal((s.match(/\/Type \/Page /g)||[]).length,result.pages);
 const xref=Number(s.match(/startxref\n(\d+)/)[1]);assert.equal(s.slice(xref,xref+4),'xref');
 const entries=s.slice(xref).split('\n');const count=Number(entries[1].split(' ')[1]);
 for(let i=1;i<count;i++){const offset=Number(entries[i+2].slice(0,10));assert.equal(s.slice(offset,offset+`${i} 0 obj`.length),`${i} 0 obj`);}
 assert.ok(result.contentBounds.every(y=>y<=774));
 for(const match of s.matchAll(/<< \/Length (\d+) >>\nstream\n/g)){
  const end=s.indexOf('\nendstream',match.index+match[0].length);
  assert.equal(end-match.index-match[0].length,Number(match[1]));
 }
 return s;
}
test('both English formats produce valid PDF objects and page bounds',()=>{
 mkdirSync(resolve(root,'qa'),{recursive:true});
 for(const format of ['summary','complete']){
  const r=api.build({...data,format});const s=verify(r);
  assert.match(s,/\/Lang \(en-US\)/);
  assert.equal(r.filename,`Portfolio_Falvian_Kemal_EN_${format}.pdf`);
  assert.match(s,/mfalviankp/);assert.match(s,/falvian-pasha-729633322/);
  assert.equal(r.projectIds.length,6);
  assert.match(s,/mfalviankp@gmail.com/);
  for(const name of ['Informatics Department Student Association','BIOS','TEKRA','INTRIVIA','MAGANG GO'])assert.ok(s.includes(name),`Missing organization: ${name}`);
  assert.match(s,/Apr 2026 - /);
  assert.match(s,/Head of Logistics/);
  assert.doesNotMatch(s,/\b(Peminatan|Jaringan|PROYEK|KEAHLIAN|ORGANISASI|Ketua|Staf|Sekarang)\b/);
  if(format==='complete')assert.match(s,/13\.617 ms/);
  writeFileSync(resolve(root,`qa/${r.filename}`),r.bytes);
  console.log(`English/${format}: ${r.pages} pages, ${r.bytes.length} bytes`);
 }
});
test('complete PDF includes secondary contributions while summary keeps key contributions',()=>{
 const full=verify(api.build({...data,format:'complete'}));
 const summary=verify(api.build({...data,format:'summary'}));
 assert.match(full,/Prepared the division budget/);assert.doesNotMatch(summary,/Prepared the division budget/);
 const original=verify(api.build({...data,organizations:[],format:'summary'}));
 assert.doesNotMatch(original,/MAGANG GO/);
});
test('long organization contributions paginate within safe bounds',()=>{
 const first=data.organizations[0];
 const long={...first,points:['Evidence of contributions and responsibilities. '.repeat(160)+'FINAL MARKER']};
 const result=api.build({...data,organizations:[long],format:'complete'});
 const s=verify(result);assert.match(s,/FINAL MARKER/);assert.ok(result.pages>8);
});
test('selection changes PDF content without exporting excluded projects',()=>{
 const r=api.build({...data,lang:'en',format:'summary',selectedIds:['suricata']});
 const s=verify(r);assert.deepEqual([...r.projectIds],['suricata']);
 assert.match(s,/Detecting traffic/);assert.doesNotMatch(s,/A 5G network, from core/);
});
test('empty selection and unsupported options fail explicitly',()=>{
 assert.throws(()=>api.build({...data,selectedIds:[]}),/Select at least one/);
 assert.throws(()=>api.build({...data,lang:'fr'}),/Unsupported language/);
 assert.throws(()=>api.build({...data,lang:'id'}),/Unsupported language/);
 assert.throws(()=>api.build({...data,format:'unknown'}),/Unsupported PDF format/);
});
test('PDF syntax safely escapes parentheses and backslashes in editable text',()=>{
 const project={...data.projects[0],content:{...data.projects[0].content,title:'Lab (routing) \\ security'}};
 const s=verify(api.build({...data,projects:[project],format:'summary'}));
 assert.ok(s.includes('Lab \\(routing\\) \\\\ security'));
});
