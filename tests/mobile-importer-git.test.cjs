const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { execFileSync } = require("node:child_process");
const { registerGitRoutes, isCatalogPath } = require("../server/git-api");

const git = (cwd, ...args) => execFileSync("git", args, { cwd, encoding:"utf8", stdio:["ignore","pipe","pipe"] }).trim();
const movie = "library/movies/movie-library.js", game = "library/games/ps5.js";
const wishlist = "library/wishlist/wishlist-library.js", poster = "assets/posters/games/ps5/A [title].jpg";
const runtime = "server/data/playback-history.json", backup = "backups/movie-imports/old.js";
function put(dir, name, value) { const f=path.join(dir,name); fs.mkdirSync(path.dirname(f),{recursive:true}); fs.writeFileSync(f,value); }
function config(dir) { git(dir,"config","user.email","tester@example.invalid"); git(dir,"config","user.name","Tester"); }
function fixture(t) {
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),"jft-publish-test-"));
  t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
  const repo=path.join(dir,"work"), remote=path.join(dir,"remote.git"), other=path.join(dir,"other");
  git(dir,"init","--bare","--initial-branch=mobile_importer",remote);
  git(dir,"clone",remote,repo); config(repo);
  for(const [f,v] of [[movie,"movie base"],[game,"game base"],[wishlist,"wish base"],[runtime,"runtime base"],[backup,"backup base"],["server/server.js","original"],[".gitignore",".env\n"]]) put(repo,f,v);
  git(repo,"add","."); git(repo,"commit","-m","initial"); git(repo,"push","-u","origin","mobile_importer");
  put(repo,".gitignore",".env\n/backups/\n/server/data/playback-history.json\n");
  git(repo,"add",".gitignore");git(repo,"commit","-m","ignore generated");git(repo,"push");
  git(dir,"clone",remote,other); config(other);
  const handlers={};
  registerGitRoutes({get:(route,fn)=>handlers[route]=fn,post:(route,fn)=>handlers[route]=fn},{projectRoot:repo});
  async function api(endpoint, body={}) {
    let code=200, result;
    const res={status(n){code=n;return this;},json(o){result=o;return o;}};
    await handlers["/api/git/"+endpoint]({body},res);
    return {code,...result};
  }
  async function commit() {
    const stage=await api("stage");assert.equal(stage.success,true,JSON.stringify(stage));
    const committed=await api("commit",{reviewTree:stage.reviewTree,message:"catalog update"});
    assert.equal(committed.success,true,JSON.stringify(committed));return stage;
  }
  return {repo,remote,other,api,commit};
}
test("exact allowlist",()=>{
  for(const p of [movie,game,wishlist,poster,"assets/posters/movies/Folder/movie.jpg"]) assert.equal(isCatalogPath(p),true,p);
  for(const p of [runtime,backup,".env","server/git-api.js","library/movies/secret.txt","assets/posters/games/ps5/.env","library/games/private.js"]) assert.equal(isCatalogPath(p),false,p);
});
test("stage, review, commit and push catalog only while tracked local data remains dirty",async t=>{
  const {repo,remote,api}=fixture(t);
  put(repo,movie,"new movie");put(repo,game,"new game");put(repo,wishlist,"new wishlist");put(repo,poster,"art");
  put(repo,runtime,"PRIVATE new playback");put(repo,backup,"PRIVATE backup");put(repo,"backups/game-imports/new.js","PRIVATE new");put(repo,".env","PRIVATE secret");put(repo,"server/server.js","local code");
  const status=await api("status");assert.equal(status.changeCount,4);assert.equal(status.excludedCount,3);
  const stage=await api("stage");assert.equal(stage.success,true,JSON.stringify(stage));assert.equal(stage.staged.length,4);
  assert.equal((await api("commit",{message:"missing review"})).code,409);
  put(repo,movie,"different after review");git(repo,"add",movie);
  assert.equal((await api("commit",{reviewTree:stage.reviewTree})).code,409);
  const newStage=await api("stage");assert.equal((await api("commit",{reviewTree:newStage.reviewTree})).success,true);
  const pending=await api("status");assert.equal(pending.clean,true);assert.equal(pending.ahead,1);
  const pushed=await api("push");assert.equal(pushed.success,true,JSON.stringify(pushed));
  assert.equal(git(remote,"show","HEAD:"+movie),"different after review");
  assert.equal(git(remote,"show","HEAD:"+runtime),"runtime base");
  assert.equal(git(remote,"show","HEAD:"+backup),"backup base");
  assert.equal(git(remote,"show","HEAD:server/server.js"),"original");
  assert.equal(fs.readFileSync(path.join(repo,runtime),"utf8"),"PRIVATE new playback");
  assert.equal(fs.readFileSync(path.join(repo,backup),"utf8"),"PRIVATE backup");
  assert.throws(()=>git(remote,"show","HEAD:.env"));
  assert.throws(()=>git(remote,"show","HEAD:backups/game-imports/new.js"));
});
test("already staged unrelated data is refused, never unstaged or published",async t=>{
  const {repo,api}=fixture(t);put(repo,movie,"new");put(repo,runtime,"private changed");git(repo,"add",runtime);
  assert.equal((await api("status")).blockedStaged,1);
  for (const endpoint of ["stage","commit","push"]) assert.equal((await api(endpoint)).code,409);
  assert.equal(git(repo,"diff","--cached","--name-only"),runtime);
});
test("outgoing historical private commit is blocked even if a later commit reverses it",async t=>{
  const {repo,remote,api,commit}=fixture(t);
  const before=git(remote,"rev-parse","HEAD");
  put(repo,runtime,"private change");git(repo,"add",runtime);git(repo,"commit","-m","manual private");
  put(repo,runtime,"runtime base");git(repo,"add",runtime);git(repo,"commit","-m","revert private");
  put(repo,movie,"new catalog");await commit();
  assert.equal((await api("push")).code,409);assert.equal(git(remote,"rev-parse","HEAD"),before);
});
test("clean divergent catalog changes rebase and preserve both sides",async t=>{
  const {repo,remote,other,api,commit}=fixture(t);
  put(other,game,"other update");git(other,"add",game);git(other,"commit","-m","remote catalog");git(other,"push");
  put(repo,movie,"local update");await commit();const result=await api("push");
  assert.equal(result.success,true,JSON.stringify(result));assert.equal(git(remote,"show","HEAD:"+game),"other update");assert.equal(git(remote,"show","HEAD:"+movie),"local update");
});
test("dirty tracked theater data blocks divergent rebase without touching data or commit",async t=>{
  const {repo,remote,other,api,commit}=fixture(t);
  put(other,game,"other update");git(other,"add",game);git(other,"commit","-m","remote catalog");git(other,"push");
  put(repo,movie,"local update");await commit();const head=git(repo,"rev-parse","HEAD"),origin=git(remote,"rev-parse","HEAD");put(repo,runtime,"private new state");
  assert.equal((await api("push")).code,409);
  assert.equal(git(repo,"rev-parse","HEAD"),head);assert.equal(git(remote,"rev-parse","HEAD"),origin);assert.equal(fs.readFileSync(path.join(repo,runtime),"utf8"),"private new state");
});
