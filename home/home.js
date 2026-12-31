import {root, pages, theater, icon, originURL} from './nav.js';
let historyDates = {};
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
    if(typeof x.poster==="string" && x.poster) img.src=artwork(x); else img.onerror();
  }
}
const settings=el('connections');
function openPanel(){
  if(location.hash==='#connections' && !settings.open){
    refresh();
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
function status(label,detail){
  el('notice').textContent=label+' · '+detail;
  for(const key of ['booth','importer']){
    const link=document.querySelector('[data-app="'+key+'"]');
    const target=label==='Offline'||!theater?'#connections':new URL(key==='booth'?'apps/booth/':'mobile-importer/',theater);
    link.href=target;
    document.querySelector('[data-jft='+key+']').href=target;
  }
}
async function refresh(){
  if(pages || !theater || new URL(theater).origin!==location.origin){
    status('Remote','Open Home on the local theater server for live status.');return;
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
    if(playing) status('In session','Presentation playback is running.');
    else if(mode==='game')status('Gaming','The booth is set to game mode.');
    else if(mode==='movie')status('Movie ready','A movie is selected in the booth.');
    else status('Online','The theater server is ready.');
  }catch{status('Offline','Check your Wi-Fi and the JFT server.');}
  finally{clearTimeout(timeout);}
}
window.addEventListener('hashchange',()=>{
  if(location.hash!=='#connections')settings.close();
  openPanel();
});
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload();});
openPanel();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./jft-worker.js').catch(console.warn);

// Keep application navigation independent of optional catalog modules.
const datesReady=import('./history.js').then(m=>{historyDates=m.default||{};}).catch(()=>{});
datesReady.then(()=>shelf('films',films,'movies')).catch(()=>{el('films').textContent='Movie library unavailable.';});
Promise.all([datesReady,import('../library/games/game-library.js')])
  .then(([,m])=>shelf('consoles',m.default.filter(Boolean),'games'))
  .catch(()=>{el('consoles').textContent='Game library unavailable.';});
