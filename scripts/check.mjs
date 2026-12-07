import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Script, createContext, runInContext } from 'node:vm';
import assert from 'node:assert/strict';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const publicDir=resolve(root,'public'),html=readFileSync(resolve(publicDir,'index.html'),'utf8');
for(const name of readdirSync(publicDir).filter(n=>n.endsWith('.js')))new Script(readFileSync(resolve(publicDir,name),'utf8'),{filename:name});
const dataContext=createContext({});runInContext(readFileSync(resolve(publicDir,'content.js'),'utf8'),dataContext);
runInContext(readFileSync(resolve(publicDir,'identity.js'),'utf8'),dataContext);
const data=runInContext('({COPY,PROFILE,PROJECTS})',dataContext);
assert.match(html,/<html lang="en"/);
assert.doesNotMatch(html,/id="language"/,'The English portfolio must not offer a language switch.');
assert.ok(!data.COPY.id&&!data.COPY.en,'Copy must use one English source.');
for(const key of [...html.matchAll(/data-i18n(?:-html)?="([^"]+)"/g)].map(m=>m[1]))assert.equal(typeof data.COPY[key],'string',`Missing English copy: ${key}`);
for(const match of html.matchAll(/(?:src|href)="([^"#]+)"/g)){const url=match[1];if(!/^(https?:|mailto:|data:)/.test(url))assert.ok(existsSync(resolve(publicDir,url)),`Missing asset: ${url}`);}
const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(ids).size,ids.length,'Duplicate HTML IDs');
assert.equal(data.PROFILE.github,'https://github.com/mfalviankp');assert.equal(data.PROFILE.linkedin,'https://www.linkedin.com/in/falvian-pasha-729633322');
assert.equal(data.PROFILE.email,'mfalviankp@gmail.com');
assert.equal(new Set(data.PROJECTS.map(p=>p.id)).size,data.PROJECTS.length);
assert.ok(data.PROJECTS.some(p=>p.id==='netradar'&&p.repository==='https://github.com/mfalviankp/NETRADAR'));
const identity=readFileSync(resolve(publicDir,'identity.js'),'utf8');
for(const marker of ['neztanez@gmail.com','neztafari'])assert.ok(!identity.includes(marker),'Unexpected reference-owner content');
for(const p of data.PROJECTS){
 assert.ok(!p.idText&&!p.enText,'Projects must use one English content object.');
 for(const field of ['title','desc','status','context','work','validation','learning','note','results'])assert.ok(p.content[field],`Missing ${p.id}/content/${field}`);
}
const allContent=runInContext('({PROFILE,COPY,PROJECTS,SKILLS,JOURNEY,EXPERIENCES,ORGANIZATIONS})',dataContext);
assert.doesNotMatch(JSON.stringify(allContent),/\b(proyek|jaringan|pengalaman|keahlian|peminatan|mahasiswa|sekarang|kepanitiaan|menyusun|memimpin|berhasil)\b/i,'Untranslated portfolio content.');
const app=readFileSync(resolve(publicDir,'app.js'),'utf8');
assert.doesNotMatch(app,/portfolio-language|applyLanguage|idText|enText/,'A stored Indonesian preference must not change the English interface.');
const config=JSON.parse(readFileSync(resolve(root,'vercel.json'),'utf8'));assert.equal(config.outputDirectory,'dist');assert.equal(config.buildCommand,'npm run build');
assert.ok(!existsSync(resolve(root,'.openai/hosting.json')),'Vercel project must be independent from earlier hosting.');
console.log(`Checks passed: ${data.PROJECTS.length} English projects, ${Object.keys(data.COPY).length} copy entries, complete assets, Vercel configuration.`);
