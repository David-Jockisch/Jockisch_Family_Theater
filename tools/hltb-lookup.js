'use strict';

/*
 * JFT HowLongToBeat lookup POC — Node.js 18+, read-only, no dependencies.
 *
 * Data: B4n4n4 P0wer's Video Games Playtime Duration Dataset (HLTB-derived).
 * https://www.kaggle.com/datasets/b4n4n4p0wer/how-long-to-beat-video-game-playtime-dataset
 * Tested with version 5 (2026-03-29; individual scrape dates in CSV).
 * The uploader labels the dataset MIT but describes its use as research/
 * education only; use for this POC, not production redistribution without
 * resolving permissions. It is a snapshot, not a live HLTB API.
 *
 * Windows PowerShell (from JFT repo root):
 *   curl.exe -L --fail "https://www.kaggle.com/api/v1/datasets/download/b4n4n4p0wer/how-long-to-beat-video-game-playtime-dataset/hltb_dataset.csv" -o "$env:TEMP/hltb_dataset.csv"
 *   node tools/hltb-lookup.js "$env:TEMP/hltb_dataset.csv" "God of War" 2018
 *   node tools/hltb-lookup.js "$env:TEMP/hltb_dataset.csv" --test
 *
 * Keep the CSV outside the repository. Nothing in JFT is read or written.
 */

const fs = require('node:fs');
const assert = require('node:assert/strict');

const normalize = value => String(value).normalize('NFKD')
  .replace(/\p{M}/gu, '').toLowerCase()
  .replace(/[’']/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

function* csvRows(text) {
  let row = [], field = '', quoted = false, closed = false;
  for (let i = text.charCodeAt(0) === 0xfeff ? 1 : 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') { quoted = false; closed = true; }
      else field += c;
    } else if (c === ',' || c === '\r' || c === '\n') {
      row.push(field); field = ''; closed = false;
      if (c !== ',') {
        if (c === '\r' && text[i + 1] === '\n') i++;
        if (row.length !== 1 || row[0] !== '') yield row;
        row = [];
      }
    } else if (c === '"' && field === '' && !closed) quoted = true;
    else {
      if (closed || c === '"') throw new Error('Malformed CSV field');
      field += c;
    }
  }
  if (quoted) throw new Error('Unterminated CSV quote');
  if (row.length || field || closed) yield [...row, field];
}

function positive(value) {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? n : null;
}

function loadDataset(file) {
  const rows = csvRows(fs.readFileSync(file, 'utf8'));
  const header = rows.next().value;
  const required = [
    'id', 'name', 'type', 'platform', 'release_year', 'main_story',
    'main_plus_sides', 'completionist', 'main_story_polled',
    'main_plus_sides_polled', 'completionist_polled', 'crawled_at'
  ];
  if (!header || required.some(key => !header.includes(key))) {
    throw new Error('Unexpected HLTB CSV format; check the downloaded file.');
  }
  const columns = Object.fromEntries(required.map(key => [key, header.indexOf(key)]));
  const games = [];
  for (const row of rows) {
    if (row.length !== header.length) throw new Error('Malformed CSV row');
    const get = key => row[columns[key]];
    const id = positive(get('id'));
    const title = get('name');
    if (!Number.isSafeInteger(id) || !title) continue;
    const year = positive(get('release_year'));
    games.push({
      key: normalize(title),
      id, title, year, type: get('type'), platforms: get('platform'),
      mainStory: positive(get('main_story')),
      mainPlusExtras: positive(get('main_plus_sides')),
      completionist: positive(get('completionist')),
      sampleCounts: {
        mainStory: positive(get('main_story_polled')),
        mainPlusExtras: positive(get('main_plus_sides_polled')),
        completionist: positive(get('completionist_polled'))
      },
      source: 'HowLongToBeat (dataset snapshot)',
      sourceUrl: 'https://howlongtobeat.com/game/' + id,
      snapshotDate: get('crawled_at') || null
    });
  }
  if (!games.length) throw new Error('No HLTB records in CSV.');
  return games;
}

function lookup(games, title, year = null) {
  const key = normalize(title);
  if (!key) throw new Error('A game title is required.');
  if (year !== null && (!Number.isInteger(year) || year < 1900 || year > 2100)) {
    throw new Error('Release year must be a four-digit year.');
  }
  const exact = games.filter(game => game.key === key);
  const matching = exact.filter(game => year === null || game.year === year);
  // No fuzzy or first-result auto-selection. Year conflicts require review.
  const status = matching.length === 1 ? 'exact-match'
    : matching.length > 1 ? 'ambiguous'
    : exact.length ? 'year-mismatch'
    : 'no-exact-match';
  const candidates = matching.length ? matching : exact.length ? exact
    : games.filter(game => (' ' + game.key + ' ').includes(' ' + key + ' '));
  const limit = 12;
  return {
    query: { title, year },
    status,
    candidateCount: candidates.length,
    candidates: candidates.slice(0, limit).map(({ key, ...game }) => game)
  };
}

function test(games) {
  const cases = [
    ['God of War', null, 'ambiguous', [3974, 38050]],
    ['God of War', 2005, 'exact-match', [3974]],
    ['God of War', 2018, 'exact-match', [38050]],
    ['God of War', 2022, 'year-mismatch', [3974, 38050]],
    ['The Last of Us Part I', 2022, 'exact-match', [109104]],
    ['The Last of Us Remastered', 2014, 'exact-match', [20221]],
    ['The Elder Scrolls IV: Oblivion', 2006, 'exact-match', [9854]],
    ['The Elder Scrolls IV: Oblivion Remastered', 2025, 'exact-match', [166969]],
    ['Star Wars Jedi: Fallen Order', 2019, 'exact-match', [60145]],
    ['JFT Nonexistent Test Game 123456789', null, 'no-exact-match', []]
  ];
  for (const [title, year, status, ids] of cases) {
    const result = lookup(games, title, year);
    assert.equal(result.status, status, title);
    if (status === 'exact-match') assert.deepEqual(result.candidates.map(g => g.id), ids);
    else for (const id of ids) assert.ok(result.candidates.some(g => g.id === id), title);
    if (!ids.length) assert.equal(result.candidateCount, 0);
    console.log(JSON.stringify(result));
  }
  assert.deepEqual([...csvRows('\ufeff"a","b"\r\n"x, y","a""b"\r\n')], [['a','b'], ['x, y','a"b']]);
  assert.equal(positive(''), null);
  assert.equal(positive('0'), null);
  console.log('PASS: ' + cases.length + ' matching cases, CSV and missing-time checks; ' + games.length + ' records loaded.');
}

if (require.main === module) {
  try {
    const [file, title, year] = process.argv.slice(2);
    if (!file || !title) throw new Error('Usage: node tools/hltb-lookup.js <dataset.csv> "<title>" [year] | <dataset.csv> --test');
    const games = loadDataset(file);
    if (title === '--test') test(games);
    else console.log(JSON.stringify(lookup(games, title, year === undefined ? null : Number(year)), null, 2));
  } catch (error) {
    console.error('HLTB lookup failed: ' + error.message);
    process.exitCode = 1;
  }
}

module.exports = { loadDataset, lookup };
