const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { execFileSync } = require('node:child_process');

// Keep the optional per-user override outside the repository and web root.
const directory = path.join(process.env.LOCALAPPDATA || os.homedir(), '.jft');
const file = path.join(directory, 'tmdb-token');

function readToken() {
  try {
    const saved = fs.readFileSync(file, 'utf8').trim();
    if (saved) return saved;
  } catch (error) {
    if (error.code !== 'ENOENT') throw new Error('Cannot read the local JFT movie token.');
  }
  return (process.env.TMDB_ACCESS_TOKEN || '').trim();
}

async function works(token) {
  if (!token) return false;
  const result = await fetch('https://api.themoviedb.org/3/search/movie?query=Spider-Man', {
    headers: { Authorization: 'Bearer ' + token },
    redirect: 'error', signal: AbortSignal.timeout(15000)
  });
  if (result.status === 401 || result.status === 403) return false;
  if (!result.ok || !(await result.json()).results?.length) throw new Error('Search unavailable');
  return true;
}

async function repair() {
  if (await works(readToken())) {
    console.log('Spider-Man search passed. Restart JFT with this Windows account to load the updated server.');
    return;
  }
  console.log('Copy the API Read Access Token from https://www.themoviedb.org/settings/api');
  console.log('Paste it below and press Enter. Your input is hidden.');
  const value = execFileSync('powershell.exe', ['-NoProfile', '-Command',
    "$s = Read-Host -AsSecureString; [Console]::Out.Write('JFT_INPUT=' + [System.Net.NetworkCredential]::new('', $s).Password)"
  ], { stdio: ['inherit','pipe','inherit'], encoding: 'utf8' }).split('JFT_INPUT=').pop().trim().replace(/^Bearer\s+/i, '');
  if (!/^[a-zA-Z0-9._~-]+$/.test(value) || !(await works(value))) {
    console.log('Token not accepted. No settings changed. Use the API Read Access Token.');
    process.exitCode = 1;
    return;
  }
  fs.mkdirSync(directory, { recursive: true, mode: 0o700 });
  const temporary = file + '.' + process.pid;
  fs.writeFileSync(temporary, value, { flag: 'wx', mode: 0o600 });
  try { fs.renameSync(temporary, file); }
  finally { fs.rmSync(temporary, { force: true }); }
  console.log('Spider-Man search passed. Saved for this Windows account. Restart the JFT server.');
}

module.exports = { readToken, repair };
if (require.main === module) {
  require('dotenv').config({ path: path.join(__dirname, '..', '.env'), quiet: true });
  repair().catch(() => {
    console.error('Repair failed. Check your internet connection and local file permissions.');
    process.exitCode = 1;
  });
}
