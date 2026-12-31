import {root, pages, theater, icon, originURL} from './nav.js';
import historyDates from './history.js';
const el = id => document.getElementById(id);
const artwork = item => new URL(item.poster.replace(/^\/+/,''),root).href;
document.querySelectorAll('[data-icon]').forEach(node => node.innerHTML=icon(node.dataset.icon));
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
shelf('films',films,'movies');
function covers(games=[]) {
  const container=el('covers');
  const posters=items=>items.filter(x=>x.poster).slice(-12).reverse();
  const movies=posters(films), consoles=posters(games);
  const pool=movies.flatMap((x,i)=>[x,consoles[i]]).filter(Boolean);
  if(!pool.length) pool.push(...consoles);
  container.replaceChildren();
  if(!pool.length)return;
  for(let i=0;i<10;i++){
    const picture=new Image();
    picture.alt='';
    picture.onerror=()=>picture.remove();
    picture.src=artwork(pool[i%pool.length]);
    container.append(picture);
  }
}
covers();
import('../library/games/game-library.js').then(m=>{
  const games=m.default.filter(Boolean);
  shelf('consoles',games,'games');
  covers(games);
}).catch(()=>{if(!el('consoles').childElementCount) el('consoles').textContent='Game library unavailable.';});

const settings=el('connections');
function openPanel(){
  if(location.hash==='#connections' && !settings.open){
    el('notice').textContent=el('status').innerText+' · '+el('status').title;
    el('theaterURL').value=theater || '';
    el('localHome').hidden=!theater || new URL(theater).origin===location.origin;
    if(theater)el('localHome').href=theater;
    settings.showModal();
  }
}
settings.querySelector('[data-close]').onclick=()=>settings.close();
settings.onclose=()=>{if(location.hash==='#connections')history.replaceState(null,'',location.pathname+location.search);};
el('status').onclick=()=>location.hash='connections';
el('setup').onsubmit=e=>{
  e.preventDefault();
  try {
    const host=originURL(el('theaterURL').value.trim());
    localStorage.setItem('jft.theater',host);
    location.replace(new URL('index.html',root).href);
  } catch(error){ el('notice').textContent=error.message; }
};
const display=document.querySelector('[data-local]');
if(theater){display.href=new URL(display.dataset.local,theater);display.hidden=false;}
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
  if(location.hash!=='#connections')settings.close();
  openPanel();
});
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload();});
openPanel(); refresh();
setInterval(()=>{if(!document.hidden)refresh();},15000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh();});
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./jft-worker.js').catch(console.warn);
