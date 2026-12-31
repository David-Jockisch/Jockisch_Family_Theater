import {root, pages, theater, table, icon, originURL} from './nav.js';
import historyDates from './history.js';
const el = id => document.getElementById(id);
const count = (id,n) => el(id).textContent = n.toLocaleString('en-US');
const artwork = item => new URL(item.poster.replace(/^\/+/,''),root).href;
document.querySelectorAll('[data-icon]').forEach(node => node.innerHTML=icon(node.dataset.icon));
function greet() {
  const now=new Date(), hour=now.getHours();
  el('date').textContent=now.toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'});
  el('greeting').textContent='Good '+(hour<12?'morning':hour<18?'afternoon':'evening')+',';
}
greet();
setInterval(greet,60000);
const films = typeof movieLibrary === 'undefined' ? [] : movieLibrary.filter(x=>x && x.type!=='games-library');
function shelf(target,items,view) {
  const added = x => Date.parse(x.addedAt || historyDates[(x.platform || 'movie')+'/'+x.id]) || 0;
  const shelf=el(target);
  const recent=items.filter(added).sort((a,b)=>added(b)-added(a)).slice(0,14);
  if(!recent.length) shelf.textContent='No recent additions available.';
  for(const x of recent) {
    const a=document.createElement('a'), title=document.createElement('b'), caption=document.createElement('small');
    a.href='./apps/collection/?'+new URLSearchParams({view,id:x.id,platform:x.platform||''});
    title.textContent=x.title;
    caption.textContent=x.platform ? ({seriesx:'Xbox Series X',xboxone:'Xbox One',xbox360:'Xbox 360'}[x.platform] || x.platform.toUpperCase()) : [x.year,x.edition].filter(Boolean).join(' · ');
    const img=new Image();
    img.alt=''; img.loading='lazy';
    img.onerror=()=>{const fallback=document.createElement('span'); fallback.className='missing'; fallback.textContent=x.title; img.replaceWith(fallback);};
    a.append(img,title,caption); shelf.append(a);
    if(x.poster) img.src=artwork(x); else img.onerror();
  }
}
if(films.length){
  count('movies',films.length);
  count('uhd',films.filter(x=>/4k|uhd/i.test([x.format,x.media,x.edition].join(' '))).length);
}
shelf('films',films,'movies');
import('../library/wishlist/wishlist-library.js').then(m=>count('wish',m.default.filter(Boolean).length)).catch(()=>{});
import('../library/games/game-library.js').then(async m=>{
  const games=m.default.filter(Boolean);
  shelf('consoles',games,'games');
  count('gamesTotal',games.length);
  const pc=await import('../apps/collection/pc-library.js');
  count('gamesTotal',games.length+await pc.homePCCount());
}).catch(()=>{if(!el('consoles').childElementCount) el('consoles').textContent='Game library unavailable.';});

const scenes=['dune-part-one','interstellar','the-dark-knight','avatar','top-gun-maverick','dune-part-two']
  .map(id=>films.find(x=>x.id===id)).filter(x=>x?.poster);
let index=0, paused=matchMedia('(prefers-reduced-motion: reduce)').matches;
function advance() {
  if(!scenes.length) return;
  const image=new Image(), item=scenes[index++%scenes.length];
  image.onload=()=>{
    const scene=document.createElement('div');
    scene.className='scene'; scene.style.backgroundImage='url("'+image.src+'")';
    const old=el('art').lastChild;
    el('art').append(scene);
    requestAnimationFrame(()=>requestAnimationFrame(()=>scene.classList.add('live')));
    if(old) setTimeout(()=>old.remove(),1500);
  };
  image.onerror=()=>{scenes.splice(scenes.indexOf(item),1);advance();};
  image.src=artwork(item);
}
function rotation() {
  el('rotate').hidden=scenes.length<2;
  el('rotate').textContent=paused?'▶':'Ⅱ';
  el('rotate').setAttribute('aria-label',paused?'Resume artwork':'Pause artwork');
}
advance();rotation();
el('rotate').onclick=()=>{paused=!paused;rotation();if(!paused)advance();};
setInterval(()=>{if(!document.hidden && !paused)advance();},12000);

const settings=el('connections'), menu=el('gameMenu');
function openPanel(){
  if(location.hash==='#games' && !menu.open) menu.showModal();
  if(location.hash==='#connections' && !settings.open){
    el('notice').textContent=el('status').innerText+' · '+el('status').title;
    el('theaterURL').value=theater || '';
    try { el('tableURL').value=localStorage.getItem('jft.table') || ''; } catch {}
    el('localHome').hidden=!theater || new URL(theater).origin===location.origin;
    if(theater)el('localHome').href=theater;
    settings.showModal();
  }
}
for(const dialog of [settings,menu]){
  dialog.querySelector('[data-close]').onclick=()=>dialog.close();
  dialog.onclose=()=>{if(!document.querySelector('dialog[open]'))history.replaceState(null,'',location.pathname+location.search);};
}
el('settings').onclick=el('status').onclick=()=>location.hash='connections';
el('gameSettings').onclick=()=>{menu.close();history.replaceState(null,'','#connections');openPanel();};
el('table').href=table || '#connections';
if(!table)el('table').onclick=e=>{e.preventDefault();el('gameSettings').click();};
el('setup').onsubmit=e=>{
  e.preventDefault();
  try {
    const host=originURL(el('theaterURL').value.trim()),games=originURL(el('tableURL').value.trim());
    localStorage.setItem('jft.theater',host);
    localStorage.setItem('jft.table',games);
    location.replace(new URL('index.html',root).href);
  } catch(error){ el('notice').textContent=error.message; }
};
const display=document.querySelector('[data-local]');
display.href=theater ? new URL(display.dataset.local,theater) : '#connections';
const catalogLinks=[...document.querySelectorAll('a[href]')].filter(link=>
  link.href.startsWith(new URL('apps/collection/',root).href)
).map(link=>[link,link.href]);
function status(label,detail,color){
  const remoteCatalog='https://david-jockisch.github.io/Jockisch_Family_Theater/apps/collection/';
  for(const [link,href] of catalogLinks){
    link.href=label==='Offline' ? remoteCatalog+new URL(href).search : href;
  }
  el('status').querySelector('span').textContent=label;
  el('status').title=detail;
  el('status').style.setProperty('--light',color);
  for(const key of ['booth','importer']){
    const link=document.querySelector('[data-app="'+key+'"]');
    const caption=link.querySelector('small');
    caption.dataset.normal ||= caption.textContent;
    caption.textContent=label==='Offline'?'Server offline':label==='Remote'?(theater?'Home Wi-Fi required':'Set server address'):caption.dataset.normal;
    const target=label==='Offline'||!theater?'#connections':new URL(key==='booth'?'apps/booth/':'mobile-importer/',theater);
    link.href=target;
    document.querySelector('[data-jft='+key+']').href=target;
  }
}
async function refresh(){
  if(pages || !theater || new URL(theater).origin!==location.origin){
    status('Remote','Open Home on the local theater server for live status.','#deb278');return;
  }
  const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),4000);
  const get=async path=>{
    const response=await fetch(new URL('api/'+path,theater),{cache:'no-store',signal:controller.signal});
    if(!response.ok) throw Error();
    return response.json();
  };
  try{
    const [s,p]=await Promise.allSettled([get('state'),get('playback/status')]);
    const mode=s.value?.mode, playing=p.value?.running;
    if(!mode && typeof playing!=='boolean')throw Error();
    if(playing) status('In session','Presentation playback is running.','#ffd479');
    else if(mode==='game')status('Gaming','The booth is set to game mode.','#9ecfff');
    else if(mode==='movie')status('Movie ready','A movie is selected in the booth.','#eab775');
    else status('Online','The theater server is ready.','#65de9b');
  }catch{status('Offline','Check your Wi-Fi and the JFT server.','#fc9586');}
  finally{clearTimeout(timeout);}
}
window.addEventListener('hashchange',()=>{
  if(location.hash!=='#games')menu.close();
  if(location.hash!=='#connections')settings.close();
  openPanel();
});
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload();});
openPanel(); refresh();
setInterval(()=>{if(!document.hidden)refresh();},15000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh();});
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./jft-worker.js').catch(console.warn);
