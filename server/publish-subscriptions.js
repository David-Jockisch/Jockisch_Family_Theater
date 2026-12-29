// Run from the repository root. Each feed can succeed independently.
const fs = require('node:fs');
const {xbox,sony} = require('./subscriptions');
async function publish(key, load) {
  const file = 'apps/collection/catalogs/'+key+'.json';
  const old = JSON.parse(fs.readFileSync(file, 'utf8'));
  try {
    const data = await load(old.items);
    if (data.items.length < old.items.length*.75) throw Error('Unexpected catalog drop');
    fs.writeFileSync(file, JSON.stringify({...data,updated:Date.now()}));
    console.log(key,data.items.length);
  } catch (e) {
    console.error(key,e.message);
    process.exitCode = 1;
  }
}
Promise.all([publish('gamepass',xbox),publish('psplus',sony)]);
