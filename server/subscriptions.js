const fs = require('node:fs/promises');
const path = require('node:path');
const os = require('node:os');

const DAY = 86400000;
const directory = path.join(process.env.LOCALAPPDATA || os.homedir(), '.jft', 'subscriptions-us');
const xboxList = 'https://catalog.gamepass.com/sigls/v3?id=609d944c-d395-4c0a-9ea4-e9f39b52c1ad&language=en-us&market=US&platformContext=pc&subscriptionContext=cfq7ttc0kgq8';

async function json(url) {
  for (let attempt = 0; ; attempt++) {
    try {
      const response = await fetch(url, {signal: AbortSignal.timeout(30000)});
      if (!response.ok) throw Error('HTTP ' + response.status);
      return await response.json();
    } catch (error) {
      if (attempt >= 2) throw error;
      await new Promise(resolve => setTimeout(resolve, 2000 * (attempt + 1)));
    }
  }
}

async function xbox(previous = []) {
  const [header, ...games] = await json(xboxList);
  const ids = [...new Set(games.map(g => g.id))];
  if (header?.title !== 'All PC Games' || ids.length < 150 || ids.some(id => !/^[A-Z0-9]{12}$/.test(id)))
    throw Error('Incomplete PC catalog');
  const known = new Map(previous.map(item => [item.id,item]));
  const missing = ids.filter(id => !known.has(id));
  async function worker() {
    while (missing.length) {
      const batch = missing.splice(0, 25);
      const data = await json('https://displaycatalog.mp.microsoft.com/v7.0/products?bigIds=' +
        batch.join(',') + '&market=US&languages=en-us&MS-CV=DGU1mcuYo0WMMp+F.1');
      for (const p of data.Products) {
        const info = p.LocalizedProperties?.[0];
        const image = ['Poster','BoxArt','TitledHeroArt'].map(type =>
          info?.Images?.find(i => i.ImagePurpose === type)).find(Boolean);
        if (!info?.ProductTitle || !image?.Uri) continue;
        const url = new URL(image.Uri, 'https://www.xbox.com');
        if (url.protocol !== 'https:') continue;
        url.searchParams.set('w','480');
        known.set(p.ProductId, {id:p.ProductId, title:info.ProductTitle, poster:url.href,
          platform:'PC', access:'PC Game Pass', genre:p.Properties?.Category,
          developer:info.DeveloperName, publisher:info.PublisherName,
          store:'https://www.xbox.com/en-US/games/store/-/'+p.ProductId});
      }
    }
  }
  await Promise.all([worker(),worker()]);
  const items = ids.map(id => known.get(id)).filter(Boolean);
  if (items.length < ids.length * .98) throw Error('Incomplete Microsoft metadata');
  return {items, missing:ids.length-items.length};
}

async function sony() {
  const entries = new Map();
  const counts = [];
  for (const [list,label] of [['plus-games','Game Catalog'],['plus-classics','Classics Catalog']]) {
    const groups = await json('https://www.playstation.com/bin/imagic/gameslist?locale=en-us&categoryList='+list+'-list');
    const games = groups.flatMap(group => group.games);
    if (games.length < (counts.length ? 50 : 150)) throw Error('Incomplete '+label);
    counts.push(games.length);
    for (const g of games) {
      if (!g.conceptId || !g.name || !/^https:\/\//.test(g.imageUrl)) throw Error('Invalid Sony entry');
      const id = g.productId || String(g.conceptId);
      if (entries.has(id)) continue;
      entries.set(id,{id,title:g.name,poster:g.imageUrl,platform:g.device?.join(' / ') || 'PlayStation',
        access:'PlayStation Plus Premium · '+label,genre:[...new Set(g.genre || [])],
        release:g.releaseDate?.slice(0,4),rating:g.ageRating?.description,
        store:'https://store.playstation.com/en-us/'+(g.productId ? "product/" : "concept/")+encodeURIComponent(id)});
    }
  }
  return {items:[...entries.values()],counts};
}

function registerSubscriptions(app) {
  for (const [key,load] of Object.entries({gamepass:xbox,psplus:sony})) {
    const file = path.join(directory,key+'.json');
    let snapshot, failed = false, running = false;
    async function refresh() {
      if (running || (snapshot && Date.now()-snapshot.updated < DAY)) return;
      running = true;
      try {
        const data = await load(snapshot?.items);
        if (snapshot && data.items.length < snapshot.items.length*.75)
          throw Error('Suspicious catalog drop, retaining previous list');
        const next = {...data,updated:Date.now()};
        await fs.mkdir(directory,{recursive:true});
        await fs.writeFile(file+'.tmp',JSON.stringify(next));
        await fs.rename(file+'.tmp',file);
        snapshot = next;
        failed = false;
      } catch (e) {
        failed = true;
        console.warn('JFT '+key+' sync failed:',e.message);
      } finally {running = false;}
    }
    app.get('/api/subscriptions/'+key, (req,res) => {
      res.set('Cache-Control','no-store');
      res.status(snapshot ? 200 : failed ? 503 : 202).json({...snapshot,failed,running});
    });
    fs.readFile(file,'utf8').then(raw => {
      const saved = JSON.parse(raw);
      if (saved.items?.length && saved.updated) snapshot = saved;
    }).catch(() => {}).finally(refresh);
    setInterval(refresh, 3600000).unref();
  }
}
module.exports = {registerSubscriptions, xbox, sony};
