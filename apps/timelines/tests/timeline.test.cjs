const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const root=path.join(__dirname,'..');const context=vm.createContext({window:{}});
for(const file of ['franchises/star-wars/data.js','timeline-model.js'])vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),context);
const {JFT_FRANCHISE:F,JFTModel:M}=context.window;
assert.equal(F.entries.length,111);assert.equal(new Set(F.entries.map(x=>x.id)).size,111);
assert.equal(F.entries.filter(x=>x.kind==='game').length,74);
assert.equal(M.ordered(F,'essential').length,20);assert.equal(M.ordered(F,'release').length,111);
assert.equal(M.groups(F,'release',F.entries).reduce((n,g)=>n+g.entries.length,0),111);
assert.equal(M.libraryMatches(F.entries.find(e=>e.id==='g-bf2015'),[{title:'Star Wars Battlefront',release:'2015'},{title:'Star Wars Battlefront',release:'2004'}]).length,1);
for(const entry of F.entries){assert.ok(F.eras.some(era=>era.id===entry.era));assert.ok(fs.existsSync(path.join(root,F.coverPath+entry.id+'.webp')),entry.id);}
console.log('Timeline dataset, artwork, route and matching tests passed.');
