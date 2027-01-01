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
        platform: path.basename(file, '.js'), libraryPlatform: game.platform ?? null });
    }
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

function audit(games, records) {
  const index = buildIndex(records);
  const results = games.map(game => selectGame(index, game));
  const totals = { confident: 0, review: 0, unmatched: 0 };
  const byPlatform = {}, reasons = {};
  for (const result of results) {
    totals[result.status]++;
    const group = byPlatform[result.platform] ??= { total: 0, confident: 0, review: 0, unmatched: 0 };
    group.total++;
    group[result.status]++;
    reasons[result.reason] = (reasons[result.reason] || 0) + 1;
  }
  return { total: games.length, totals, byPlatform, reasons, results };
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

module.exports = { loadLibrary, audit, selectGame, buildIndex };
