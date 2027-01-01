'use strict';

/*
 * JFT HowLongToBeat library audit — Node.js 18+, read-only.
 * Uses the separately downloaded HLTB research snapshot documented in
 * hltb-lookup.js. No edits, installs, network calls or library writes.
 *
 * From the JFT repository root:
 *   node tools/hltb-library-audit.js "$env:TEMP/hltb_dataset.csv" > "$env:TEMP/jft-hltb-audit.json"
 *
 * Optional second argument: path to the library/games directory.
 * The report is JSON on stdout; use a destination outside the repository.
 * The snapshot is for the proof of concept, not approved for production use.
 */

const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { loadDataset } = require('./hltb-lookup.js');

const normalize = value => String(value ?? '').normalize('NFKD')
  .replace(/\p{M}/gu, '').toLowerCase()
  .replace(/[’']/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

const PLATFORM_NAMES = {
  '3ds': 'Nintendo 3DS', ds: 'Nintendo DS', gameboy: 'Game Boy',
  gba: 'Game Boy Advance', gbc: 'Game Boy Color', genesis: 'Sega Mega Drive/Genesis',
  intellivision: 'Intellivision', n64: 'Nintendo 64', nes: 'NES',
  ps1: 'PlayStation', ps2: 'PlayStation 2', ps3: 'PlayStation 3',
  ps4: 'PlayStation 4', ps5: 'PlayStation 5', psp: 'PlayStation Portable',
  psvita: 'PlayStation Vita', psvr: 'PlayStation VR', seriesx: 'Xbox Series X/S',
  snes: 'Super Nintendo', switch: 'Nintendo Switch', wii: 'Wii',
  xbox: 'Xbox', xbox360: 'Xbox 360', xboxone: 'Xbox One', pc: 'PC'
};

function loadLibrary(directory) {
  const entry = fs.readFileSync(path.join(directory, 'game-library.js'), 'utf8');
  // The current JFT entry imports one data array per platform.
  // Use the imported filenames rather than globbing backups or unrelated files.
  const files = [...entry.matchAll(/import\s+\w+\s+from\s+["']\.\/([\w-]+\.js)["']\s*;/g)].map(m => m[1]);
  if (!files.length || new Set(files).size !== files.length) throw new Error('Unexpected library entry format');
  const games = [];
  for (const file of files) {
    const source = fs.readFileSync(path.join(directory, file), 'utf8');
    const match = source.match(/export\s+default\s+(\w+)\s*;?\s*$/);
    if (!match) throw new Error('Unexpected platform module format: ' + file);
    // Isolated evaluation of existing JFT data arrays; no require, process,
    // filesystem or network exposed to the module.
    const records = vm.runInNewContext(source.slice(0, match.index) + '\n' + match[1], {},
      { timeout: 1000, contextCodeGeneration: { strings: false, wasm: false } });
    if (!Array.isArray(records)) throw new Error('Expected array: ' + file);
    for (const game of records) {
      if (typeof game.id !== 'string' || typeof game.title !== 'string') throw new Error('Invalid game in ' + file);
      games.push({ id: game.id, title: game.title, release: game.release ?? null,
        platform: path.basename(file, '.js'), libraryPlatform: game.platform ?? null, developer: game.developer ?? null, igdbId: game.igdbId ?? null });
    }
  }
  const pcFile = path.resolve(directory, '..', '..', 'apps', 'collection', 'pc-catalog.js');
  if (fs.existsSync(pcFile)) {
    const source = fs.readFileSync(pcFile, 'utf8');
    const pc = JSON.parse(source.replace(/^export default\s*/, '').replace(/;\s*$/, ''));
    if (!Array.isArray(pc)) throw new Error('Invalid published PC catalog');
    for (const game of pc.filter(g => !g.review)) {
      games.push({id:'pc-'+encodeURIComponent(game.title),title:game.title,release:game.release || game.year || null,
        platform:'pc',libraryPlatform:'PC',developer:game.developer ?? null,igdbId:game.igdbId ?? null});
    }
    files.push('apps/collection/pc-catalog.js');
  }
  return { files, games };
}

function buildIndex(records) {
  const index = new Map();
  for (const record of records) {
    if (!index.has(record.key)) index.set(record.key, []);
    index.get(record.key).push(record);
  }
  return index;
}
function hasTime(record) {
  return [record.mainStory, record.mainPlusExtras, record.completionist].some(n => n !== null && n > 0);
}
function selectGame(index, game) {
  const key = normalize(game.title);
  const exact = index.get(key) || [];
  const year = /^\d{4}$/.test(String(game.release)) ? Number(game.release) : null;
  // The module identifies the console, even if an entry's platform is generic.
  const platform = PLATFORM_NAMES[game.platform];
  const yearMatches = exact.filter(record => year !== null && record.year === year);
  const eligible = yearMatches.filter(record => platform && record.platforms.split(',').map(p => p.trim()).includes(platform)
    && record.type === 'game');
  const candidate = eligible.length === 1 ? eligible[0] : null;
  let status, reason;
  if (candidate && hasTime(candidate)) { status = 'confident'; reason = 'unique-title-year-platform'; }
  else if (!exact.length) { status = 'unmatched'; reason = 'no-exact-title'; }
  else {
    status = 'review';
    reason = eligible.length > 1 ? 'multiple-exact-candidates'
      : candidate ? 'no-single-player-times'
      : !yearMatches.length ? 'release-year-mismatch-or-missing'
      : 'platform-or-game-type-mismatch';
  }
  return {
    ...game, status, reason,
    candidates: (status === 'confident' ? [candidate] : exact).map(r => ({
      id: r.id, title: r.title, year: r.year, platforms: r.platforms, type: r.type,
      hasTime: hasTime(r), sourceUrl: r.sourceUrl
    }))
  };
}

// Secondary matching only proposes candidates. No secondary result is promoted
// to a strict match or written into the library.
const ROMAN = {i:'1', ii:'2', iii:'3', iv:'4', v:'5', vi:'6', vii:'7', viii:'8', ix:'9', x:'10'};
const formatKey = title => normalize(String(title).replace(/&/g, ' and '))
  .split(' ').map(token => ROMAN[token] || token).join('');
const RETAIL_SUFFIX = /\s+(?:standard|gold|limited|collector(?:s)?|deluxe|ultimate|bonus|divine|ejected|mythic|hero|next level|day (?:one|1|zero)) edition$|\s+(?:greatest hits|platinum hits)$/;
const PLATFORM_SUFFIX = {
  ps5: /\s+(?:for )?(?:playstation 5|ps5)$/,
  seriesx: /\s+(?:for )?(?:xbox series x(?: s)?|series x)$/
};
const TITLE_ALIASES = new Map(Object.entries({
  '007 nightfire':'James Bond 007: Nightfire',
  'disney pixar finding nemo':'Finding Nemo',
  'frozen olafs quest':"Disney Frozen: Olaf's Quest",
  'brain age 2':'Brain Age 2: More Training in Minutes a Day!',
  'call of duty 19 black ops cold war':'Call of Duty: Black Ops Cold War',
  'destroy all humans 2 reprobed for':'Destroy All Humans! 2 - Reprobed',
  'anno standard edition playstation 5':'Anno 1800',
  'guardians of the galaxy':"Marvel's Guardians of the Galaxy",
  'iron man vr':"Marvel's Iron Man VR",
  'driver 3':'Driv3r',
  'deus ex 2 invisible war':'Deus Ex: Invisible War',
  'halo':'Halo: Combat Evolved',
  'gears of war judgement':'Gears of War: Judgment',
  'simpsons game':'The Simpsons Game',
  'battlechasers nightwar':'Battle Chasers: Nightwar',
  'wrc 9':'WRC 9: FIA World Rally Championship',
  'wrc 6':'WRC 6: FIA World Rally Championship',
  'socom 4 u s navy seals':'SOCOM 4: U.S. Navy SEALs / Special Forces',
  'f e a r first encounter assault recon':'F.E.A.R.',
  'fifa 2011':'FIFA 11'
}));
const COMPATIBLE_REVIEW = {
  ps5: ['PlayStation 4'], psvr: ['PlayStation 4'],
  seriesx: ['Xbox One','Xbox 360','Xbox'], xboxone: ['Xbox 360','Xbox']
};
const FULL_GAME_TYPES = new Set(['game','sports','compil','multi','endless']);

function additionalIndex(records) {
  const index = new Map();
  for (const row of records) {
    const key = formatKey(row.title);
    if (!key) continue;
    if (!index.has(key)) index.set(key, []);
    index.get(key).push(row);
  }
  return index;
}
function candidateSummary(row, evidence) {
  return {id:row.id,title:row.title,year:row.year,platforms:row.platforms,
    type:row.type,hasTime:hasTime(row),sourceUrl:row.sourceUrl,evidence};
}
function secondPass(strict, game, index, alternate) {
  if (strict.status === 'confident') return {...strict, priorStatus:strict.status};
  const key = normalize(game.title);
  const year = /^\d{4}$/.test(String(game.release)) ? Number(game.release) : null;
  const platform = PLATFORM_NAMES[game.platform];
  const variants = new Map();
  const add = (title, rule) => {
    const k = normalize(title);
    if (k && !variants.has(k)) variants.set(k, {title,rule});
  };
  add(game.title,'title-format');
  const platformSuffix = PLATFORM_SUFFIX[game.platform];
  let base = platformSuffix ? key.replace(platformSuffix,'') : key;
  if (base !== key) add(base,'console-label');
  const stripped = base.replace(RETAIL_SUFFIX,'').trim();
  if (stripped !== base) { add(stripped,'retail-edition-label'); base = stripped; }
  const article = String(game.title).match(/^(.*),\s*(The|A|An)\s*$/i);
  if (article) add(article[2] + ' ' + article[1],'article-order');
  const alias = TITLE_ALIASES.get(key) || TITLE_ALIASES.get(base);
  if (alias) add(alias,'known-title-alias');
  const found = new Map();
  function remember(row, rule) {
    if (!found.has(row.id)) found.set(row.id,{row,rule});
  }
  for (const row of index.get(key) || []) remember(row,'exact-title');
  for (const {title,rule} of variants.values()) {
    for (const row of index.get(normalize(title)) || []) remember(row,rule);
    for (const row of alternate.get(formatKey(title)) || []) remember(row,rule);
  }
  const candidates = [...found.values()].map(({row,rule}) => {
    const platforms = row.platforms.split(',').map(p=>p.trim());
    const platformMatch = !!platform && platforms.includes(platform);
    const yearMatch = year !== null && row.year === year;
    const yearDifference = year !== null && row.year ? Math.abs(year-row.year) : null;
    const relatedPlatform = (COMPATIBLE_REVIEW[game.platform] || []).some(p=>platforms.includes(p));
    const fullGame = FULL_GAME_TYPES.has(row.type);
    return {row,rule,platformMatch,yearMatch,yearDifference,relatedPlatform,fullGame};
  });
  // Strong suggestions require the same year and listed console plus an
  // eligible game type and a time estimate. Distinct qualifying IDs must
  // remain ambiguous even if one has incomplete data.
  const eligible = candidates.filter(c=>c.yearMatch && c.platformMatch && c.fullGame);
  const selected = eligible.length === 1 && hasTime(eligible[0].row) ? eligible[0] : null;
  const rank = c => (c.yearMatch?8:0)+(c.platformMatch?8:0)+(c.fullGame?4:0)
    +(c.rule==='exact-title'?2:0)+(c.relatedPlatform?1:0)+(hasTime(c.row)?1:0)
    +(c.yearDifference===1?2:0);
  candidates.sort((a,b)=>rank(b)-rank(a)||a.row.id-b.row.id);
  // If no new or existing candidate has a plausible match, keep unmatched;
  // any actual candidate is available for manual review, even without times.
  return {...strict,priorStatus:strict.status,
    status:selected?'suggested':candidates.length?'review':'unmatched',
    reason:selected?('suggestion-'+selected.rule):game.platform==='pc' && year===null && candidates.filter(c=>c.platformMatch&&c.fullGame).length===1 && candidates.some(c=>c.platformMatch&&c.fullGame&&hasTime(c.row)) ? 'pc-title-platform-only-missing-year' :candidates.length
      ? (strict.status==='unmatched'?'secondary-title-candidates':strict.reason)
      :'no-exact-or-secondary-title',
    suggestedId:selected?.row.id ?? null,
    candidates:candidates.slice(0,12).map(c=>candidateSummary(c.row,{
      rule:c.rule,yearMatch:c.yearMatch,platformMatch:c.platformMatch,
      yearDifference:c.yearDifference,relatedPlatformOnly:!c.platformMatch&&c.relatedPlatform,
      eligibleGameType:c.fullGame
    })),
    candidateCount:candidates.length
  };
}

function audit(games, records) {
  const index = buildIndex(records);
  const alternate = additionalIndex(records);
  const results = games.map(game => secondPass(selectGame(index, game),game,index,alternate));
  const totals = { confident: 0, suggested: 0, review: 0, unmatched: 0 };
  const baseline = {confident:0,review:0,unmatched:0};
  const byPlatform = {}, reasons = {};
  for (const result of results) {
    baseline[result.priorStatus]++;
    totals[result.status]++;
    const group = byPlatform[result.platform] ??= { total: 0, confident: 0, suggested:0, review: 0, unmatched: 0 };
    group.total++;
    group[result.status]++;
    reasons[result.reason] = (reasons[result.reason] || 0) + 1;
  }
  return { total: games.length, baseline, totals, byPlatform, reasons, results };
}

if (require.main === module) {
  try {
    const [dataset, directory = path.join(__dirname, '..', 'library', 'games')] = process.argv.slice(2);
    if (!dataset) throw new Error('Usage: node tools/hltb-library-audit.js <dataset.csv> [game-library-directory]');
    const records = loadDataset(dataset);
    const library = loadLibrary(directory);
    const result = audit(library.games, records);
    console.log(JSON.stringify({ datasetRecords: records.length, libraryFiles: library.files,
      ...result }, null, 2));
  } catch (error) {
    console.error('HLTB audit failed: ' + error.message);
    process.exitCode = 1;
  }
}

module.exports = { loadLibrary, audit, selectGame, buildIndex, secondPass, additionalIndex };
