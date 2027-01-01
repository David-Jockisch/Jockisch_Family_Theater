'use strict';
// Official IGDB time-to-beat source. Runs on the JFT PC, using its existing
// TWITCH_CLIENT_ID/TWITCH_CLIENT_SECRET from .env. No credentials are published.
// node tools/igdb-playtimes.js --sample 12  (read-only smoke test)
// node tools/igdb-playtimes.js             (write catalog after successful scan)
// Then review and commit only apps/collection/playtimes-data.mjs.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const {loadLibrary} = require('./hltb-library-audit.js');
const root = path.resolve(__dirname,'..');
const output = path.join(root,'apps','collection','playtimes-data.mjs');
const norm = s => String(s??'').normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase()
  .replace(/[’']/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const platform = {pc:['PC (Microsoft Windows)','PC'],ps1:['PlayStation'],ps2:['PlayStation 2'],ps3:['PlayStation 3'],
  ps4:['PlayStation 4'],ps5:['PlayStation 5'],psvr:['PlayStation VR'],psp:['PlayStation Portable'],psvita:['PlayStation Vita'],
  seriesx:['Xbox Series X|S','Xbox Series X/S'],xbox:['Xbox'],xbox360:['Xbox 360'],xboxone:['Xbox One'],
  switch:['Nintendo Switch'],wii:['Wii'],wiiu:['Wii U'],gamecube:['Nintendo GameCube'],ds:['Nintendo DS'], '3ds':['Nintendo 3DS'],
  n64:['Nintendo 64'],snes:['Super Nintendo Entertainment System','Super Nintendo'],nes:['Nintendo Entertainment System','NES'],
  gameboy:['Game Boy'],gba:['Game Boy Advance'],gbc:['Game Boy Color'],genesis:['Sega Mega Drive/Genesis'],intellivision:['Intellivision']};
const quote = s=>JSON.stringify(String(s).replace(/[\r\n]/g,' '));
const yearOf = n=>Number.isFinite(n)&&n>0 ? new Date(n*1000).getUTCFullYear():null;
function sameDeveloper(game,row){
  const names=String(game.developer||'').split(/[,;]/).map(norm).filter(n=>n&&n!=='unknown');
  return (row.involved_companies||[]).some(c=>c.developer&&names.includes(norm(c.company?.name)));
}
function select(game, rows){
  const allowed=platform[game.platform]||[];
  const candidates=rows.filter(r=>norm(r.name)===norm(game.title)
    && Number.isSafeInteger(r.id) && r.platforms?.some(p=>allowed.includes(p.name)));
  const gameYear=/^\d{4}$/.test(String(game.release))?Number(game.release):null;
  const exact=candidates.filter(r=>gameYear!==null
    ? yearOf(r.first_release_date)===gameYear || (r.release_dates||[]).some(d=>allowed.includes(d.platform?.name)&&d.y===gameYear)
    : sameDeveloper(game,r));
  // An explicit existing IGDB ID is only used if title and platform agree.
  if(Number.isSafeInteger(game.igdbId)){
    const id=candidates.find(r=>r.id===game.igdbId);
    if(id)return id;
  }
  return exact.length===1 ? exact[0] : null;
}
const hours=s=>Number.isFinite(s)&&s>0?Math.round(s/3600*100)/100:null;
function estimate(game,row,time){
  if(!time)return null;
  const mainStory=hours(time.hastily),mainPlusExtras=hours(time.normally),completionist=hours(time.completely);
  if(![mainStory,mainPlusExtras,completionist].some(n=>n>0))return null;
  return {title:game.title,release:game.release??null,igdbId:row.id,slug:row.slug||null,
    mainStory,mainPlusExtras,completionist,submissions:Number.isInteger(time.count)?time.count:null};
}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function client(){
  const envPath=path.join(root,'.env');
  if(fs.existsSync(envPath)) require('dotenv').config({path:envPath,quiet:true});
  const id=process.env.TWITCH_CLIENT_ID,secret=process.env.TWITCH_CLIENT_SECRET;
  if(!id||!secret)throw Error('Missing JFT Twitch credentials. Run on the PC with your existing .env file.');
  const auth=await fetch('https://id.twitch.tv/oauth2/token',{method:'POST',
    body:new URLSearchParams({client_id:id,client_secret:secret,grant_type:'client_credentials'}),signal:AbortSignal.timeout(15000)});
  if(!auth.ok)throw Error('Twitch authentication failed (HTTP '+auth.status+'). Check the local .env.');
  const token=(await auth.json()).access_token;
  if(!token)throw Error('Twitch did not return a token.');
  let last=0;
  return async(endpoint,body)=>{
    for(let tries=0;tries<3;tries++){
      await wait(Math.max(0,350-(Date.now()-last)));last=Date.now();
      const response=await fetch('https://api.igdb.com/v4/'+endpoint,{method:'POST',
        headers:{'Client-ID':id,Authorization:'Bearer '+token,Accept:'application/json'},
        body,signal:AbortSignal.timeout(20000)});
      if(response.ok){const rows=await response.json();if(!Array.isArray(rows))throw Error('Unexpected IGDB response');return rows;}
      if((response.status===429||response.status>=500)&&tries<2){await wait(2000*(tries+1));continue;}
      throw Error('IGDB '+endpoint+' failed (HTTP '+response.status+'). No catalog was written.');
    }
  };
}
const fields='id,name,slug,first_release_date,platforms.name,release_dates.y,release_dates.platform.name,involved_companies.developer,involved_companies.company.name';
async function scan(games,request,progress=()=>{}){
  const entries=Object.create(null),matched=[],lookups=new Map();
  for(let i=0;i<games.length;i++){
    const game=games[i],q=game.title.replace(/[\r\n]/g,' ');
    if(!lookups.has(q))lookups.set(q,await request('games','search '+quote(q)+'; fields '+fields+'; limit 100;'));
    let rows=lookups.get(q);
    if(Number.isSafeInteger(game.igdbId)&&!rows.some(r=>r.id===game.igdbId)){
      rows=[...rows,...await request('games','fields '+fields+'; where id = '+game.igdbId+'; limit 1;')];
    }
    const candidate=select(game,rows);
    if(candidate)matched.push({game,row:candidate});
    if((i+1)%50===0||i===games.length-1)progress(i+1,games.length,matched.length);
  }
  const ids=[...new Set(matched.map(({row})=>row.id))],times=new Map();
  for(let i=0;i<ids.length;i+=100){
    const chunk=ids.slice(i,i+100);
    const rows=await request('game_time_to_beats','fields game_id,hastily,normally,completely,count; where game_id = ('+chunk.join(',')+'); limit 500;');
    for(const time of rows)if(Number.isSafeInteger(time.game_id)&&chunk.includes(time.game_id))times.set(time.game_id,time);
  }
  for(const {game,row} of matched){
    const value=estimate(game,row,times.get(row.id));
    if(value)entries[game.platform.toLowerCase()+':'+game.id]=value;
  }
  return {source:'IGDB',generatedAt:new Date().toISOString(),scanned:games.length,matched:matched.length,entries};
}
async function selfTest(){
  const rows=[{id:1,name:'God of War',slug:'god-of-war',first_release_date:1104537600,platforms:[{name:'PlayStation 2'}]},
    {id:2,name:'God of War',first_release_date:1514764800,platforms:[{name:'PlayStation 4'}]},
    {id:3,name:'Example',platforms:[{name:'PC (Microsoft Windows)'}],involved_companies:[{developer:true,company:{name:'Example Studio'}}]}];
  const games=[{id:'gow',title:'God of War',release:'2005',platform:'ps2'},{id:'pc-example',title:'Example',platform:'pc',developer:'Example Studio'}];
  assert.equal(select({...games[0],release:'2018'},rows),null);
  assert.equal(select({...games[1],developer:'Other'},rows),null);
  const result=await scan(games,async endpoint=>endpoint==='games'?rows:[{game_id:1,hastily:7200,normally:10800,completely:0,count:2},{game_id:3,hastily:3600,count:1}]);
  assert.equal(result.entries['ps2:gow'].mainStory,2);
  assert.equal(result.entries['ps2:gow'].completionist,null);
  assert.equal(result.entries['pc:pc-example'].mainStory,1);
  console.log('IGDB matching and time conversion tests passed (mocked network).');
}
async function main(){
  if(process.argv.includes('--self-test'))return selfTest();
  const args=process.argv.slice(2),sample=args[0]==='--sample'?Number(args[1]):null;
  if(args.length && (!Number.isInteger(sample)||sample<1||args.length!==2))throw Error('Usage: node tools/igdb-playtimes.js [--sample 12|--self-test]');
  const library=loadLibrary(path.join(root,'library','games'));
  const games=sample?library.games.slice(0,sample):library.games;
  const result=await scan(games,await client(),(n,total,matched)=>console.log(n+'/'+total+' checked · '+matched+' matched'));
  const n=Object.keys(result.entries).length;
  console.log('IGDB: '+n+' entries with playtime data; '+result.matched+' identifiable games of '+games.length+'.');
  if(sample){console.log('Sample only; nothing saved.');return;}
  if(!n)throw Error('IGDB returned no usable estimates; existing catalog not changed.');
  const temp=output+'.tmp';
  fs.writeFileSync(temp,'export default '+JSON.stringify(result,null,2)+';\n');
  fs.renameSync(temp,output);
  console.log('Wrote '+output+' — review and commit this file only.');
}
if(require.main===module)main().catch(e=>{console.error(e.message);process.exitCode=1;});
module.exports={select,estimate,scan};
