const dialog=document.querySelector('#detail'),guide=document.querySelector('#guide'),type={movie:'Film',series:'Series',game:'Game'};
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const title=e=>e.title;
const art=id=>'./art/'+id+(['forever','jgame','rise','shadow'].includes(id)?'.png':'.jpg');
const main=document.querySelector('main'), cards=document.querySelector('#cards');
const themes=['film66 ef954e','returns 8971aa','mask c75247','knight 397baa','arknight 528378','bvs 856656','reeves c72724','brave 437aba','enemy 437573','legofilm dc942e','gotham 6889a5'];
let active=0;
const members=a=>entries.filter(t=>t.column>=a.start&&t.column<a.end);
eras.forEach((a,i)=>{
 const [id,color]=themes[i].split(' ');
 const card=document.createElement('button');
 card.style.setProperty('--art','url('+art(id)+')');
 card.style.setProperty('--tone','#'+color);
 card.innerHTML='<small>'+members(a).length+' titles</small><strong>'+esc(a.name)+'</strong><span>'+esc(a.range)+'</span>';
 card.onclick=()=>visit(i);
 cards.append(card);
});

const byId=new Map(entries.map(t=>[t.id,t]));
const gallery=document.querySelector('#gallery');
let saved=0;
function overview(){
 main.classList.add('browsing');
 gallery.scrollTop=saved;
 cards.children[active].focus({preventScroll:true});
}
function poster(id){
 const t=byId.get(id);
 return '<button data-id="'+id+'"><img alt="" src="'+art(id)+'"><small>'+type[t.kind]+' · '+t.release+'</small><b>'+esc(t.title)+'</b></button>';
}
function visit(i){
 active=i;saved=gallery.scrollTop;
 const [intro,lore,...groups]=guides[i];
 guide.style.cssText=cards.children[i].style.cssText;
 guide.innerHTML='<header><h1>'+esc(eras[i].name)+'</h1><p>'+esc(intro)+'</p></header>'+
 groups.map(([heading,copy,ids])=>'<section><h2>'+esc(heading)+'</h2><p>'+esc(copy)+'</p><div class="shelf">'+ids.split(' ').map(poster).join('')+'</div></section>').join('')+
 '<details><summary>Characters &amp; lore · Possible spoilers</summary><p>'+esc(lore)+'</p></details>';
 main.classList.remove('browsing');guide.scrollTop=0;guide.focus({preventScroll:true});
}
guide.onclick=e=>{const b=e.target.closest('[data-id]');if(b)openTitle(b.dataset.id)};
document.querySelector('#back').onclick=overview;
window.addEventListener('keydown',e=>{if(e.key==='Escape'&&!dialog.open&&!main.classList.contains('browsing'))overview()});
function openTitle(id){const item=entries.find(i=>i.id===id);if(!item)return;document.querySelector('#detail-content').innerHTML='<div class="detail-top"><img src="' +art(item.id)+'" alt=""><div><div class="detail-type">'+type[item.kind]+' · '+esc(item.continuity||'Canon')+'</div><h1>'+esc(item.title)+'</h1><p>Released · '+esc(item.release)+'</p></div></div><p class="lore">'+esc(item.lore)+'</p>';const related=relationships.filter(r=>r.from===id||r.to===id);
 if(related.length)document.querySelector('#detail-content').insertAdjacentHTML('beforeend','<details class="links"><summary>Connected stories ('+related.length+')</summary>'+related.map(r=>{
 const other=entries.find(e=>e.id===(r.from===id?r.to:r.from));
 return '<button data-related="'+other.id+'">'+esc(other.title)+'</button><p>'+esc(r.note)+'</p>'
 }).join('')+'</details>');
 if(!dialog.open)dialog.showModal();
 dialog.scrollTop=0;
}
dialog.addEventListener('click',e=>{const b=e.target.closest('[data-related]');if(b)openTitle(b.dataset.related)});
document.querySelector('#close').onclick=()=>dialog.close();
dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});
