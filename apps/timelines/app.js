const F=window.JFT_FRANCHISE, M=window.JFTModel, registry=window.JFT_FRANCHISE_REGISTRY;
const $=s=>document.querySelector(s), root=$('#archive');
const escape=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safeUrl=v=>{try{const u=new URL(v,location.href);return ['http:','https:'].includes(u.protocol)?escape(u.href):'#'}catch{return '#'}};
const link=(url,label)=>'<a href="'+safeUrl(url)+'" target="_blank" rel="noopener noreferrer">'+escape(label)+'</a>';
const title=e=>e.title, kind=e=>e.format||({movie:'Film',series:'Series',game:'Game'})[e.kind]||e.kind;
const cover=e=>escape(e.artwork||F.coverPath+e.id+'.webp');
const get=id=>F.entries.find(e=>e.id===id);
const era=e=>F.eras.find(x=>x.id===e.era);
const wiki=t=>F.wiki+encodeURIComponent(t);
const state={mode:'chronology',type:'all',continuity:'all',query:'',layout:'grid'};
const counts=()=>['movie','series','game'].map(k=>F.entries.filter(e=>e.kind===k).length);
const ownership=e=>M.libraryMatches(e,e.kind==='game'?window.JFTLibrary.games:window.JFTLibrary.movies);
const ownershipText=e=>[...new Set(ownership(e).map(x=>e.kind==='game'?[x.platform?.toUpperCase(),...(Array.isArray(x.ownership)?x.ownership:[])].filter(Boolean).join(' · '):x.edition||'Owned'))].filter(Boolean);
const ownedBadge=e=>ownership(e).length?'<span class="tag owned" data-owned="'+escape(e.id)+'">In JFT library</span>':'<span data-owned="'+escape(e.id)+'" hidden></span>';
function refreshOwnership(){
 document.querySelectorAll('[data-owned]').forEach(el=>{const e=get(el.dataset.owned);if(!e)return;const owns=ownershipText(e);el.hidden=!owns.length;el.className='tag owned';el.textContent='In JFT library'});
 const panel=$('#ownership-panel');if(panel){const e=get(panel.dataset.entry);if(e)panel.innerHTML=ownershipPanel(e);}
}
const ownershipPanel=e=>{const matches=ownershipText(e),available=e.kind==='game'?window.JFTLibrary.gamesAvailable:window.JFTLibrary.moviesAvailable;return '<h2>JFT Collection</h2>'+ (matches.length?'<div class="ownership-list">'+matches.map(t=>'<span class="tag owned">'+escape(t)+'</span>').join('')+'</div>': '<p class="muted">'+(available?'No matching title and release year in the JFT library.':'Ownership is available when this archive is opened from JFT.')+'</p>');};
function card(e){return '<a class="entry-card" href="#title/'+encodeURIComponent(e.id)+'" aria-label="'+escape(e.title)+'"><div class="poster"><img loading="lazy" src="'+cover(e)+'" alt=""><span class="media-tag">'+escape(kind(e))+'</span></div><div class="card-copy"><div class="meta">'+escape(state.mode==='release'?e.release:e.year)+'</div><h3>'+escape(title(e))+'</h3><div class="tags"><span class="tag continuity">'+escape(M.continuity(e))+'</span>'+ownedBadge(e)+'</div></div></a>'}
function home(){
 root.innerHTML='<section class="archive-intro"><h1>Franchise archives</h1><p>Explore the stories behind your movie and game collection.</p></section><div class="franchise-grid">'+registry.map(f=>'<a class="franchise-tile" href="'+(f.id===F.id?'#franchise':'?franchise='+encodeURIComponent(f.id)+'#franchise')+'"><img src="'+escape(f.hero)+'" alt=""><div><h2>'+escape(f.name)+'</h2><p>'+escape(f.description)+'</p><span class="primary">Explore franchise</span></div></a>').join('')+'</div>';
}
function hero(){const [films,shows,games]=counts();return '<section class="hero"><img class="hero-image" src="'+escape(F.hero)+'" alt=""><div class="hero-copy"><p class="kicker">Franchise companion</p><h1>'+escape(F.name)+'</h1><p>'+escape(F.description)+'</p><div class="hero-meta"><span>'+films+' films &amp; shorts</span><span>'+shows+' series</span><span>'+games+' games</span></div><div class="hero-actions"><button class="primary" data-mode="chronology">Explore story order</button><button class="secondary" data-mode="continuity">Explore continuities</button></div></div></section>'}
function matches(e){const q=M.normalize(state.query);return (state.type==='all'||state.type===e.kind)&&(state.continuity==='all'||state.continuity===M.continuity(e))&&(!q||M.normalize([e.title,e.release,e.year,kind(e),M.continuity(e),...(e.platforms||[]),e.lore,...(e.topics||[])].join(' ')).includes(q))}
function controls(){
 const options=[['chronology','Story chronology'],['release','Release order'],['continuity','Continuities'],['essential','Essential stories']];
 return '<section class="explore" id="explore"><div class="browse-title"><h2>Explore the archive</h2><span id="result" aria-live="polite"></span></div><div class="modes" aria-label="Browse order">'+options.map(([id,label])=>'<button data-mode="'+id+'" aria-pressed="'+(state.mode===id)+'">'+label+'</button>').join('')+'</div><div class="filter-row"><label class="search"><span>Search archive</span><input id="query" type="search" value="'+escape(state.query)+'" placeholder="Search titles, topics or lore…"></label><label><span>Media</span><select id="media"><option value="all">All media</option><option value="movie">Movies &amp; shorts</option><option value="series">Series</option><option value="game">Games</option></select></label><label><span>Continuity</span><select id="continuity"><option value="all">All continuities</option>'+F.continuities.map(c=>'<option value="'+escape(c.id)+'">'+escape(c.title)+'</option>').join('')+'</select></label><label><span>Layout</span><select id="layout"><option value="grid">Poster grid</option><option value="rail">Timeline rail</option></select></label></div><div class="browse-note"><p id="mode-note"></p><button id="clear" type="button">Clear filters</button></div><nav id="jump" class="jump" aria-label="Jump to section"></nav><div id="results"></div></section>';
}
function renderResults(){
 const list=M.ordered(F,state.mode).filter(matches),groups=M.groups(F,state.mode,list).filter(g=>g.entries.length);
 $('#result').textContent=list.length+' titles';
 $('#mode-note').textContent=state.mode==='chronology'?F.timelineNote:state.mode==='release'?'Grouped by first release year. Series use their original premiere year.':state.mode==='continuity'?'Separate story universes from retellings and standalone media.':F.essentialNote;
 $('#jump').innerHTML=groups.map(g=>'<button data-jump="'+escape(g.id)+'">'+escape(g.title)+'</button>').join('');
 $('#results').innerHTML=groups.map(g=>'<section class="era-group" id="group-'+escape(g.id)+'"><div class="group-heading"><div><h2>'+escape(g.title)+'</h2><p>'+escape([g.range,g.desc].filter(Boolean).join(' · '))+'</p></div><span>'+g.entries.length+' titles</span></div><div class="poster-grid '+(state.layout==='rail'?'rail':'')+'">'+g.entries.map(card).join('')+'</div></section>').join('')||'<div class="empty"><h2>No matching titles</h2><p>Try a different title or clear the filters.</p></div>';
 root.querySelectorAll('[data-mode]').forEach(b=>{if(b.closest('.modes'))b.setAttribute('aria-pressed',String(b.dataset.mode===state.mode))});
}
function franchise(){
 root.innerHTML=hero()+controls();
 $('#media').value=state.type;$('#continuity').value=state.continuity;$('#layout').value=state.layout;
 $('#query').addEventListener('input',e=>{state.query=e.target.value;renderResults()});
 for(const [id,key] of [['media','type'],['continuity','continuity'],['layout','layout']])$('#'+id).addEventListener('change',e=>{state[key]=e.target.value;renderResults()});
 $('#clear').onclick=()=>{state.query='';state.type='all';state.continuity='all';$('#query').value='';$('#media').value='all';$('#continuity').value='all';renderResults()};
 renderResults();
}
function seasons(e){return e.seasons?.length?'<section><h2>Series information</h2><p>'+escape(e.seasons.map((n,i)=>(e.seasonNames?.[i]||'Season '+(i+(e.seasonOffset||1)))+': '+n+' '+(e.unit||'episodes')).join(' · '))+'</p></section>':''}
function detail(id){
 const e=get(id);if(!e){root.innerHTML='<div class="empty"><h1>Title not found</h1><a href="#franchise">Return to archive</a></div>';return}
 const connected=M.connections(F,id),related=F.entries.filter(x=>x.id!==id&&x.era===e.era&&M.continuity(x)===M.continuity(e)&&!connected.some(r=>r.entry.id===x.id)).slice(0,8);
 root.innerHTML='<nav class="breadcrumb"><a href="#franchise">'+escape(F.name)+'</a><span> / </span><span>'+escape(era(e)?.title||'Archive')+'</span></nav><article class="detail-hero"><div class="detail-poster"><img src="'+cover(e)+'" alt="'+escape(e.title)+' cover"></div><div class="detail-copy"><div class="tags"><span class="tag">'+escape(kind(e))+'</span><span class="tag continuity">'+escape(M.continuity(e))+'</span>'+ownedBadge(e)+'</div><h1>'+escape(e.title)+'</h1><dl class="facts"><div><dt>Story placement</dt><dd>'+escape(e.year)+'</dd></div><div><dt>Release</dt><dd>'+escape(e.release)+'</dd></div><div><dt>Era</dt><dd>'+escape(era(e)?.title||'Other')+'</dd></div></dl><p>'+escape(e.lore)+'</p></div></article><div class="detail-columns"><section class="content-panel"><h2>Story connections</h2>'+(connected.length?'<div class="connection-list">'+connected.map(r=>'<article class="connection"><a href="#title/'+encodeURIComponent(r.entry.id)+'"><img src="'+cover(r.entry)+'" alt=""></a><div><span class="connection-type">'+escape(r.label)+'</span><h3><a href="#title/'+encodeURIComponent(r.entry.id)+'">'+escape(r.entry.title)+'</a></h3><p>'+escape(r.note)+'</p><span class="muted">'+escape(kind(r.entry))+' · '+escape(M.continuity(r.entry))+' · '+escape(r.entry.year)+'</span>'+(r.source?'<div class="source">'+link(r.source,'Reference')+'</div>':'')+'</div></article>').join('')+'</div>':'<p class="muted">No direct story connection has been cataloged for this title. Its era and continuity are listed above; related titles are not necessarily prerequisites.</p>')+'</section><aside class="side-panels"><section class="content-panel" id="ownership-panel" data-entry="'+escape(e.id)+'">'+ownershipPanel(e)+'</section>'+(e.platforms?.length?'<section class="content-panel"><h2>Platforms</h2><div class="tags">'+e.platforms.map(p=>'<span class="tag">'+escape(p)+'</span>').join('')+'</div></section>':'')+seasons(e)+'<section class="content-panel"><h2>Lore &amp; reference</h2><p class="muted">External lore pages may contain spoilers.</p><div class="lore-links">'+(e.topics||[]).map(t=>link(wiki(t),t)).join('')+(e.official?link(e.official,'Official guide'):'')+(e.stream?link(e.stream,'Streaming title page'):'')+link(wiki(e.title),F.wikiName+' entry')+'</div></section></aside></div>'+(related.length?'<section class="era-group"><div class="group-heading"><div><h2>Explore the same era</h2><p>Shared setting, not necessarily a direct connection.</p></div></div><div class="poster-grid">'+related.map(card).join('')+'</div></section>':'');
}
function route(){const h=location.hash.slice(1);if(h==='archives')home();else if(h.startsWith('title/')){let id;try{id=decodeURIComponent(h.slice(6))}catch{id=''}detail(id)}else franchise();window.scrollTo(0,0)}
root.addEventListener('click',e=>{const mode=e.target.closest('[data-mode]');if(mode){state.mode=mode.dataset.mode;renderResults();$('#explore').scrollIntoView({block:'start',behavior:'smooth'});return}const jump=e.target.closest('[data-jump]');if(jump)document.getElementById('group-'+jump.dataset.jump)?.scrollIntoView({block:'start',behavior:'smooth'})});
$('#archives-home').onclick=()=>location.hash='archives';
$('#footer').innerHTML=F.footerHtml||'';
if(/\/apps\/timelines(?:\/|$)/.test(location.pathname)){$('#jft-home').hidden=false;$('.brand-icon').src='../collection/icons/icon-192.png'}
window.addEventListener('hashchange',route);route();window.loadJFTLibrary().then(refreshOwnership);
