const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const root=fs.existsSync(path.join(__dirname,'../dist'))?path.join(__dirname,'../dist'):path.join(__dirname,'..');
const context=vm.createContext({window:{}});
for(const file of ['franchises/star-wars/data.js','timeline-model.js'])vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),context);
const {JFT_FRANCHISE:F,JFTModel:M}=context.window;
assert.equal(F.entries.length,111);assert.equal(new Set(F.entries.map(x=>x.id)).size,111);
assert.equal(F.entries.filter(x=>x.kind==='game').length,74);
assert.equal(M.ordered(F,'essential').length,20);
for(const mode of ['chronology','continuity','release'])assert.equal(M.groups(F,mode,M.ordered(F,mode)).reduce((n,g)=>n+g.entries.length,0),111);
assert.equal(M.libraryMatches(F.entries.find(e=>e.id==='g-bf2015'),[{title:'Star Wars Battlefront',release:'2015'},{title:'Star Wars Battlefront',release:'2004'}]).length,1);
assert.equal(M.libraryMatches(F.entries.find(e=>e.id==='ep4'),[{title:'Star Wars: Episode IV - A New Hope',year:'1977'}]).length,1);
for(const e of F.entries){assert.ok(F.eras.some(era=>era.id===e.era));assert.ok(F.continuities.some(c=>c.id===M.continuity(e)));assert.ok(fs.existsSync(path.join(root,F.coverPath+e.id+'.webp')),e.id);}
const pairs=new Set();for(const r of F.relationships){assert.ok(r.from!==r.to);assert.ok(F.entries.some(e=>e.id===r.from)&&F.entries.some(e=>e.id===r.to));const key=[r.from,r.to,r.type].join(':');assert.ok(!pairs.has(key));pairs.add(key);assert.ok(M.connections(F,r.from).some(x=>x.entry.id===r.to));assert.ok(M.connections(F,r.to).some(x=>x.entry.id===r.from));}
assert.ok(M.connections(F,'g-fo').some(r=>r.entry.id==='g-survivor'&&r.type==='sequel'));
assert.ok(M.connections(F,'ep1').some(r=>r.entry.id==='g-phantom'&&r.type==='adaptation'));
assert.ok(!/localStorage|sessionStorage|importProgress|exportProgress|indexedDB/.test(fs.readFileSync(path.join(root,'archive-ui.js'),'utf8')));
console.log('All 111 title IDs, art, continuity groups, routes and '+F.relationships.length+' relationships passed; ownership matching and read-only checks passed.');
