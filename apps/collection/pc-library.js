import published from "./pc-catalog.js";
// Public base catalog plus optional device-only additions and selections.
const covers=new Map(published.filter(g=>g.cover).map(g=>[g.title,new URL(g.cover,import.meta.url).href]));
const byId = id => document.getElementById(id);
function storage(data) {
  return new Promise((resolve,reject) => {
    const req = indexedDB.open('jft-pc-library',1);
    req.onupgradeneeded = () => req.result.createObjectStore('catalog');
    req.onerror = () => reject(req.error);
    req.onsuccess = () => {
      const db = req.result;
      const tx = db.transaction('catalog',data ? 'readwrite' : 'readonly');
      const store = tx.objectStore('catalog');
      const op = data ? store.put(data,'pc') : store.get('pc');
      tx.oncomplete = () => { db.close(); resolve(op.result); };
      tx.onabort = () => { db.close(); reject(tx.error); };
    };
  });
}
function parse(data) {
  if (data?.format !== 'jft-pc-1' || !Array.isArray(data.games) || !data.games.length) throw Error('Choose a JFT PC library JSON file.');
  const seen = new Set();
  return data.games.map(g => {
    if (!g.title?.trim() || seen.has(g.title) || !Array.isArray(g.stores) ||
        (g.image && !/^data:image\/jpeg;base64,[a-z0-9+/]+=*$/i.test(g.image))) throw Error('Invalid PC record');
    seen.add(g.title);
    return {id:'pc-'+encodeURIComponent(g.title),title:g.title,sortTitle:g.sortTitle || g.title,
      platform:'PC', ownership:g.stores.join(' · '),publisher:g.publisher,developer:g.developer,
      genre:g.genre,poster:g.image || '',review:!!g.review};
  });
}
function makePoster(title) {
  const canvas = document.createElement('canvas');
  canvas.width=360; canvas.height=540;
  const ctx=canvas.getContext('2d');
  const bg=ctx.createLinearGradient(0,0,360,540);
  bg.addColorStop(0,'#432f20');bg.addColorStop(1,'#111519');
  ctx.fillStyle=bg;ctx.fillRect(0,0,360,540);
  ctx.fillStyle='#d49a62';ctx.fillRect(32,100,62,5);
  ctx.font='bold 30px system-ui';ctx.fillStyle='#fff2dc';
  let line='', y=165;
  for (const word of title.split(' ')) {
    if (line && ctx.measureText(line+' '+word).width>300) {
      ctx.fillText(line,32,y,300);y+=38;line='';
    }
    line=(line+' '+word).trim();
  }
  ctx.fillText(line,32,y,300);
  return canvas.toDataURL('image/jpeg');
}
export function setupPC(update) {
  const file=byId('pcFile'), status=byId('pcStatus'), review=byId('pcReview');
  let current, urls=[];
  function apply(data) {
    const local=parse(data);
    const byTitle=new Map(local.map(g=>[g.title,g]));
    for (const game of parse({format:"jft-pc-1",games:published})) {
      const override=byTitle.get(game.title);
      if (override) {
        game.review=override.review;
        game.poster=override.poster;
      }
      byTitle.set(game.title,game);
    }
    const games=[...byTitle.values()];
    current=data;
    const chosen=games.filter(g=>!g.review);
    for (const url of urls) URL.revokeObjectURL(url);
    urls=[];
    for (const g of chosen) {
      if (!g.poster) {g.poster=covers.get(g.title) || makePoster(g.title); continue;}
      const bytes=Uint8Array.from(atob(g.poster.split(',')[1]),c=>c.charCodeAt(0));
      g.poster=URL.createObjectURL(new Blob([bytes],{type:'image/jpeg'}));
      urls.push(g.poster);
    }
    update(chosen);
    byId('pcWall').disabled=!chosen.length;
    byId('pcWall').innerHTML='PC <small>'+chosen.length+' covers</small>';
    status.textContent=published.length+' published · '+(games.length-chosen.length)+' set aside on this device';
    byId('pcEdit').hidden=false;
  }
  function preview(data) {
    const localTitles=new Set(data.games.map(g=>g.title));
    data={format:data.format,games:[...data.games,...published.filter(g=>!localTitles.has(g.title))]};
    const games=parse(data);
    const list=byId('pcRows'), count=byId('pcCount');
    list.replaceChildren();
    const boxes=games.map(g=>{
      const label=document.createElement('label'), box=document.createElement('input');
      box.type='checkbox';box.checked=!g.review;
      label.append(box,document.createTextNode(g.title+' · '+g.ownership));
      label.dataset.review=g.review?'yes':'no';
      list.append(label);
      return box;
    });
    const search=byId('pcSearch'), only=byId('pcOnly');
    search.value='';only.checked=true;
    function filter(){
      count.textContent=boxes.filter(b=>b.checked).length+' selected of '+games.length;
      boxes.forEach((box,i)=>box.parentNode.hidden=(only.checked && !games[i].review) ||
        !box.parentNode.textContent.toLowerCase().includes(search.value.toLowerCase()));
    }
    search.oninput=only.onchange=list.onchange=filter;
    filter();
    byId('pcSave').onclick=async()=>{
      const next={format:data.format,games:data.games.map((g,i)=>({...g,review:!boxes[i].checked}))};
      try {
        await storage(next);
        apply(next);
        review.close();
      } catch {count.textContent='Could not save. Check browser storage.';}
    };
    review.showModal();
  }
  byId('pcEdit').onclick=()=>preview(current);
  byId('pcChoose').onclick=()=>file.click();
  file.onchange=async()=>{
    if (!file.files.length) return;
    try { preview(JSON.parse(await file.files[0].text())); }
    catch {status.textContent='Choose a valid JFT PC library JSON file.';}
    file.value='';
  };
  const base={format:'jft-pc-1',games:published};
  apply(base);
  storage().then(data=>{if(data && current===base && !review.open) apply(data);})
    .catch(()=>status.textContent='Published PC library · Local storage unavailable');
}

// Home shares the device's selections without decoding the PC artwork.
export async function homePCCount() {
  const chosen = new Map(published.map(g => [g.title,!g.review]));
  try {
    const local = await storage();
    for (const g of local?.games || []) chosen.set(g.title,!g.review);
  } catch { /* The published catalog remains available. */ }
  return [...chosen.values()].filter(Boolean).length;
}
