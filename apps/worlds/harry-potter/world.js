// Keep guide order independent of catalog sorting.
const ids = [
  "fantastic-beasts-and-where-to-find-them",
  "fantastic-beasts-the-crimes-of-grindelwald",
  "fantastic-beasts-the-secrets-of-dumbledore",
  "harry-potter-sorcerers-stone",
  "harry-potter-chamber-secrets",
  "harry-potter-prisoner-azkaban",
  "harry-potter-goblet-fire",
  "harry-potter-order-phoenix",
  "harry-potter-half-blood-prince",
  "harry-potter-deathly-hallows-part-1",
  "harry-potter-deathly-hallows-part-2"
];
const notes = [
 ['1926 · New York','Newt Scamander arrives with a suitcase full of magical creatures. A mix-up at a bank sends him looking for escapees with a very surprised baker.','Start here for story order. Watch how the American magical community treats people without magic.'],
 ['1927 · Paris','Newt follows a lead to Paris as Grindelwald gathers followers. Several people are searching for the same young man, for very different reasons.','Follow the questions about family raised in New York. The visit to Hogwarts looks back at Newt’s school days.'],
 ['1930s · A dangerous election','Dumbledore asks Newt to assemble an unlikely team. Their opponent can glimpse the future, so even the team cannot know the whole plan.','This is the third prequel. The next stop in film chronology jumps forward decades to Harry’s childhood.'],
 ['Year one · 1991–92','Letters keep arriving for the boy who sleeps under the stairs. On his eleventh birthday, Harry finally learns who sent them and why.','The best first stop for a newcomer. Discover Diagon Alley, the Sorting Hat and the rules of Quidditch alongside Harry.'],
 ['Year two · 1992–93','A house-elf tries to keep Harry away from school. When a message appears on a castle wall, Harry starts to wonder what the elf knew.','Watch for the contrast between the school’s founding ideals and the way students treat each other.'],
 ['Year three · 1993–94','An escaped prisoner puts Hogwarts on alert. Harry learns that the guards sent to protect the school can be frightening in their own right.','The map and the village of Hogsmeade open up a different side of the school. Pay attention to the names on the map.'],
 ['Year four · 1994–95','Two visiting schools arrive for a magical tournament. A surprise at the selection ceremony puts Harry in a competition meant for older students.','The World Cup gives a first look at international wizarding competition. The tone turns darker as the tournament unfolds.'],
 ['Year five · 1995–96','The Ministry takes a stronger hand in school life. When a new teacher refuses to let students practice defensive magic, they find a place to learn together.','Watch how the Room of Requirement responds to what the students need.'],
 ['Year six · 1996–97','An annotated textbook gives Harry an unexpected advantage in Potions. Meanwhile, Dumbledore invites him to investigate a series of memories.','This is the last full school year on screen. The memories give context for both halves of the finale.'],
 ['The final year · 1997–98','Harry, Ron and Hermione set out with clues and very little certainty. Away from Hogwarts, even deciding whom to trust becomes difficult.','Watch before Part 2. Listen closely to the story told from Hermione’s book.'],
 ['The final year · 1998','The search leads back to familiar halls. Friends, teachers and students must decide where they stand as the danger reaches Hogwarts.','Finish the eight films here. Save the reunion until afterward because the cast discusses the ending.']
];
const films = ids.map((id,i)=>{
 const m=movieLibrary.find(movie=>movie.id===id);
 const [era,description,context]=notes[i];
 return {title:m.title,short:m.title.replace(/^Harry Potter and the /,'The ').replace(/^Fantastic Beasts: /,''),era,description,context,
  art:'../../..'+m.poster.replace(/^\//,'/'),meta:[m.year,m.rating,m.runtime,m.edition].join(' · '),year:m.year};
});
const items=films.concat([
 {title:'Hogwarts Legacy',era:'Game · 1800s',description:'Join Hogwarts as a fifth-year student long before Harry arrives. Explore the castle, visit Hogsmeade and investigate an unusual ability to perceive ancient magic.',context:'An independent adventure. Try finding the same classrooms and courtyards when you return to the films.'},
 {title:'LEGO Harry Potter: Years 1–4',era:'Game · First four films',description:'Build a path through Harry’s first four school years. A second player can join in to solve puzzles and collect characters.',context:'Play a year after its matching movie. Finish Goblet of Fire before completing the whole game.'},
 {title:'LEGO Harry Potter: Years 5–7',era:'Game · Last four films',description:'Return to Hogwarts for the secret defense lessons, then follow the trio beyond the castle in LEGO form.',context:'The seventh year includes both Deathly Hallows films. Save that part until you have seen the finale.'},
 {title:'Harry Potter: Quidditch Champions',era:'Game · Wizarding sport',description:'Take the pitch as a Chaser, Seeker, Keeper or Beater. The role you choose changes what you watch for during a match.',context:'The first movie teaches the basic rules. The game has its own scoring and match structure.'},
 {title:'Harry Potter and the Philosopher’s Stone',era:'HBO · Television adaptation',description:'A separate telling of Harry’s first year at Hogwarts, beginning with his life at the Dursleys’ home.',context:'Start the television story here. Philosopher’s Stone and Sorcerer’s Stone refer to the same first book.'},
 {title:'Harry Potter 20th Anniversary: Return to Hogwarts',era:'2022 · Reunion special',description:'Cast members and filmmakers revisit the sets and share memories of growing up together across eight movies.',context:'Watch after Deathly Hallows Part 2. This behind-the-scenes special includes major spoilers.'}
]);
const links=[
 [0,1,'Follow Newt from New York to Paris.'],[1,2,'Dumbledore and Newt face the same growing threat.'],
 [2,3,'Meet Dumbledore at two very different stages of his life.'],[0,5,'Compare Newt’s fieldwork with Hagrid’s approach to magical creatures.'],
 [11,5,'Explore Hogsmeade in two different centuries.'],[11,7,'Find out how the Room of Requirement changes for different students.'],
 [14,3,'Learn the positions in Harry’s first match.'],[14,6,'See the sport at the international level.'],
 [15,3,'Compare two screen adaptations of the first book.'],[16,10,'Finish the films before watching the cast look back.'],
 [12,13,'The two games together cover all seven years.'],
 ...[3,4,5,6].map(i=>[i,12,'Play this school year in the first LEGO game.']),
 ...[7,8,9,10].map(i=>[i,13,'The second LEGO game retells this chapter.'])
];
const $=id=>document.getElementById(id);
const escapeText=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const dialog=document.querySelector('dialog');
const groups=[
 ['The Hogwarts years','Follow Harry from his first letter through the two-part finale.',[3,4,5,6,7,8,9,10]],
 ['Fantastic Beasts','Meet Newt Scamander and a younger Dumbledore decades before Harry arrives.',[0,1,2]]
];
const choices={games:['Games','Explore an earlier Hogwarts, replay the films together or take to the pitch.',[11,12,13,14]],more:['TV & extras','The HBO adaptation starts a separate story. Save the reunion for after the eighth movie.',[15,16]]};
let tab='films',sequence=[],watched=new Set(),saved=true;
const key='jft.worlds.potter.v1';
try{
 const data=JSON.parse(localStorage.getItem(key)||'{}');
 watched=new Set(ids.filter(id=>data.watched?.includes(id)));
 if(data.order==='story')$('order').value='story';
}catch{saved=false}
function save(){
 try{localStorage.setItem(key,JSON.stringify({watched:[...watched],order:$('order').value}))}catch{saved=false}
}
function draw(){
 const chapters=$('order').value==='release'?groups:groups.slice().reverse();
 sequence=chapters.flatMap(group=>group[2]);
 const next=sequence.find(i=>!watched.has(ids[i]));
 $('start').textContent=next===undefined?'Revisit the films →':watched.size?'Continue →':'Begin the journey →';
 $('start').onclick=()=>openItem(next??sequence[0]);
 $('invitation').textContent=next===undefined?'All eleven films watched. Choose a favorite to revisit.':
 watched.size?'Up next · '+films[next].title:next===3?'Discover Hogwarts with Harry, then go back in time with Newt Scamander.':'Begin in 1926 New York with Newt Scamander, then follow Harry to Hogwarts.';
 $('options').hidden=tab!=='films';
 $('progress').textContent=watched.size+' / 11 watched'+(saved?'':' · Session only');
 document.querySelectorAll('[data-tab]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tab===tab));
 $('shelves').innerHTML=(tab==='films'?chapters:[choices[tab]]).map(([title,desc,list])=>`
 <section class="shelf"><div class="heading"><h2>${title}</h2><span>${list.length} ${tab==='films'?'films':'titles'}</span></div>
 <p>${desc}</p><div class="${tab==='films'?'cards':'extras'}">${list.map(i=>{
 const m=items[i];
 return m.art?`<button class="card" data-id="${i}" aria-label="${escapeText(m.title)}${watched.has(ids[i])?', watched':''}">
 <span class="cover"><img src="${escapeText(m.art)}" alt=""><i>${String(sequence.indexOf(i)+1).padStart(2,'0')}</i>${watched.has(ids[i])?'<i class="seen">✓</i>':''}</span>
 <b>${escapeText(m.short)}</b><span class="caption">${m.year} · ${m.era.split(' · ')[0]}</span></button>`:
 `<button class="side" data-id="${i}"><small>${m.era}</small><h3>${m.title}</h3><p>${m.description}</p><strong>Connected stories →</strong></button>`;
 }).join('')}</div></section>`).join('');
}
function openItem(i){
 const m=items[i],pos=sequence.indexOf(i);
 const related=links.filter(([a,b])=>a===i||b===i).map(([a,b,note])=>{
 const j=a===i?b:a;
 return `<button class="link" data-id="${j}">${escapeText(items[j].title)} →<span>${note}</span></button>`;
 }).join('');
 $('details').innerHTML=`<div class="top">${m.art?'<img alt="" src="'+escapeText(m.art)+'">':''}
 <div><small>${m.era}</small><h2 id="title">${escapeText(m.title)}</h2><div class="meta">${m.meta||''}</div></div></div>
 <p>${m.description}</p><small>Where it fits</small><p>${m.context}</p>
 ${m.art?'<button id="mark" class="action">'+(watched.has(ids[i])?'✓ Watched · Undo':'Mark watched')+'</button>':''}
 <div><small>Connected stories</small>${related}</div>
 ${m.art?`<div class="controls"><button data-id="${sequence[pos-1]}" ${pos===0?'disabled':''}>← Previous</button><span>${pos+1} / 11</span><button data-id="${sequence[pos+1]}" ${pos===10?'disabled':''}>Next film →</button></div>`:''}`;
 if(m.art)$('mark').onclick=()=>{
 const id=ids[i];
 if(watched.has(id))watched.delete(id);else watched.add(id);
 save();draw();
 $('mark').textContent=watched.has(id)?'✓ Watched · Undo':'Mark watched';
 };
 if(!dialog.open)dialog.showModal();
 dialog.querySelector('form button').focus({preventScroll:true});
 dialog.scrollTop=0;
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');
 if(b?.dataset.tab){tab=b.dataset.tab;draw()}
 if(b?.dataset.id!=null&&!b.disabled)openItem(Number(b.dataset.id));
 if(e.target===dialog&&!e.target.closest('button')){
 const r=dialog.getBoundingClientRect();
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();
 }
});
$('order').onchange=()=>{save();draw()};
draw();
