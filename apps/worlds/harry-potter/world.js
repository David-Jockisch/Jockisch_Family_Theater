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
let tab=location.hash==='#deep-dive'?'dive':'films',sequence=[];
function draw(){
 const chapters=$('order').value==='release'?groups:groups.slice().reverse();
 sequence=chapters.flatMap(group=>group[2]);
 $('options').hidden=tab!=='films';
 document.querySelectorAll('[data-tab]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tab===tab));
 if(tab==='dive')return renderDive();
 $('shelves').innerHTML=(tab==='films'?chapters:[choices[tab]]).map(([title,desc,list])=>`
 <section class="shelf"><div class="heading"><h2>${title}</h2><span>${list.length} ${tab==='films'?'films':'titles'}</span></div>
 <p>${desc}</p><div class="${tab==='films'?'cards':'extras'}">${list.map(i=>{
 const m=items[i];
 return m.art?`<button class="card" data-id="${i}" aria-label="${escapeText(m.title)}">
 <span class="cover"><img src="${escapeText(m.art)}" alt=""><i>${String(sequence.indexOf(i)+1).padStart(2,'0')}</i></span>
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
 <section class="inside"><small>Deep Dive · External links</small>${resources.filter(r=>r.for.includes(i)).map(r=>resourceLink(r)).join('')}</section>
 <div><small>Connected stories</small>${related}</div>
 ${m.art?`<div class="controls"><button data-id="${sequence[pos-1]}" ${pos===0?'disabled':''}>← Previous</button><span>${pos+1} / 11</span><button data-id="${sequence[pos+1]}" ${pos===10?'disabled':''}>Next film →</button></div>`:''}`;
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
$('order').onchange=draw;
$('start').onclick=()=>{
 tab='dive';draw();
 $('shelves').focus({preventScroll:true});
 document.querySelector('nav').scrollIntoView();
};

// Each destination is tied to one or more catalog entries, including games and TV.
const lex='Harry Potter Lexicon · Fan guide',studio='Warner Bros. Studio Tour · Official',wiki='Wikipedia · Community',official='HarryPotter.com · Official';
const resources=[];
function source(url,category,by,title,desc,targets,art){
 resources.push({url,category,by,title,desc,for:targets,art});
}
source("https://www.hp-lexicon.org/place/atlas-wizarding-world/atlas-of-hogwarts/",'Maps & lore',lex,'Atlas of Hogwarts','Explore fan-drawn maps of the grounds and compare the castle floor by floor.',[3,5,11,12,15],3);
source("https://www.wbstudiotour.co.uk/the-experience/explore-the-tour/sets/the-great-hall/",'Behind the scenes',studio,'Inside the Great Hall','See how the filmmakers handled floating candles and built a floor that lasted for years.',[3,6,10,16],6);
source("https://www.hp-lexicon.org/character/lupin-family/remus-lupin/",'Characters',lex,'The life of Remus Lupin','Follow the professor from his school days with the Marauders to his return as a teacher.',[5,7,10],5);
source("https://www.hp-lexicon.org/thing/marauders-map/",'Maps & lore',lex,'The Marauder’s Map','Trace the map’s makers and its path into Harry’s hands.',[5,6,12]);
source("https://www.wbstudiotour.co.uk/the-experience/explore-the-tour/art-department/",'Behind the scenes',studio,'Designing Hogwarts','Explore concept art, architectural drawings and the castle model used in filming.',[3,4,5,16]);
source("https://www.wbstudiotour.co.uk/the-experience/explore-the-tour/creature-effects/",'Behind the scenes',studio,'Creature workshop','See how artists turned designs into creatures for the screen.',[4,5,6,16]);
source("https://www.harrypotter.com/features/everything-you-need-to-know-about-the-room-of-requirement",'Maps & lore',official,'The Room of Requirement','Revisit the room’s many uses, including details from the books.',[7,8,10,11,13]);
source("https://www.harrypotter.com/features/look-after-magical-creatures-in-the-hogwarts-legacy-vivarium",'Games',official,'Inside the Vivarium','Discover the space for magical beasts tucked inside the Room of Requirement in Hogwarts Legacy.',[0,11]);
source("https://www.hogwartslegacy.com/en-us/faq",'Games','Hogwarts Legacy · Official','Hogwarts Legacy FAQ','Find out how the game fits into the Wizarding World and what you can do as a student.',[11]);
source("https://store.steampowered.com/app/2950340/LEGO_Harry_Potter_Collection/",'Games','Steam · Game listing','LEGO Harry Potter Collection','Browse screenshots, trailers and player reviews for both halves of the LEGO story.',[12,13]);
source("https://www.hp-lexicon.org/character/scamander-family/newt-scamander/",'Characters',lex,'Newt Scamander','Follow the magizoologist’s travels and the origins of his famous textbook.',[0,1,2]);
source("https://www.hp-lexicon.org/character/dumbledore-family/albus-dumbledore/",'Characters',lex,'Albus Dumbledore','Trace his family, friendships and career across generations.',[1,2,3,8]);
source("https://www.hp-lexicon.org/character/snape-family/severus-snape/",'Characters',lex,'Severus Snape','Explore the Potions master’s history and loyalties. Reveals the ending.',[4,8,10]);
source("https://www.hp-lexicon.org/character/potter-family/harry-potter/",'Characters',lex,'Harry Potter','Explore Harry’s family tree and life beyond his first year. Contains full-series spoilers.',[3,9,15]);
source("https://www.hp-lexicon.org/creature/reptiles-and-amphibians/snake/basilisk/",'Maps & lore',lex,'The Basilisk','Look up the creature’s abilities and its connection to the Chamber of Secrets.',[4]);
source("https://www.hp-lexicon.org/thing/quidditch/",'Maps & lore',lex,'A guide to Quidditch','Learn the positions and history of the sport in the books. Game rules can differ.',[3,6,14]);
source("https://www.hp-lexicon.org/thing/horcrux/",'Maps & lore',lex,'Horcruxes','Explore the magical objects at the center of the final films. Major spoilers.',[8,9,10,13]);
source("https://www.hp-lexicon.org/thing/deathly-hallows/",'Maps & lore',lex,'The Deathly Hallows','Follow the three objects from a wizarding tale into Harry’s story. Major spoilers.',[9,10]);
source("https://en.wikipedia.org/wiki/Harry_Potter_(film_series)",'Wiki',wiki,'The eight-film series','Browse the production history, cast and references for the original films.',[3,10,16]);
source("https://en.wikipedia.org/wiki/Harry_Potter_and_the_Prisoner_of_Azkaban_(film)",'Wiki',wiki,'Making Prisoner of Azkaban','Read about the change of director, locations and visual effects.',[5]);
source("https://en.wikipedia.org/wiki/Harry_Potter_20th_Anniversary:_Return_to_Hogwarts",'Wiki',wiki,'Return to Hogwarts','Explore the reunion special’s participants and production credits.',[16]);
source("https://www.pluggedin.com/movie-reviews/harrypotterandtheprisonerofazkaban/",'Reviews','Plugged In · Family review','Prisoner of Azkaban: family review','Read a Christian perspective on the story and its content before family movie night.',[5]);
const reviewUrls=[
  "https://www.rottentomatoes.com/m/fantastic_beasts_and_where_to_find_them",
  "https://www.rottentomatoes.com/m/fantastic_beasts_the_crimes_of_grindelwald",
  "https://www.rottentomatoes.com/m/fantastic_beasts_the_secrets_of_dumbledore",
  "https://www.rottentomatoes.com/m/harry_potter_and_the_sorcerers_stone",
  "https://www.rottentomatoes.com/m/harry_potter_and_the_chamber_of_secrets",
  "https://www.rottentomatoes.com/m/harry_potter_and_the_prisoner_of_azkaban",
  "https://www.rottentomatoes.com/m/harry_potter_and_the_goblet_of_fire",
  "https://www.rottentomatoes.com/m/harry_potter_and_the_order_of_the_phoenix",
  "https://www.rottentomatoes.com/m/harry_potter_and_the_half_blood_prince",
  "https://www.rottentomatoes.com/m/harry_potter_and_the_deathly_hallows_part_1",
  "https://www.rottentomatoes.com/m/harry_potter_and_the_deathly_hallows_part_2"
];
reviewUrls.forEach((url,i)=>source(url,'Reviews','Rotten Tomatoes · Film reviews',films[i].title,'Compare critics’ reviews and audience reactions to the '+films[i].year+' film.',[i]));

function resourceLink(r,full=false){
 const image=full&&r.art!=null?'<img alt="" src="'+escapeText(r.art===3?'lake.webp':films[r.art].art)+'">':'';
 return `<a class="resource" target="_blank" rel="noopener noreferrer" href="${escapeText(r.url)}">${image}
 <span class="copy">${full?'<small>'+escapeText(r.category)+'</small>':''}<b>${escapeText(r.title)}</b>
 <span class="desc">${escapeText(r.desc)}</span><span class="by">${escapeText(r.by)}</span></span></a>`;
}
let category='All topics',query='';
function renderDive(){
 const topics=['All topics',...new Set(resources.map(r=>r.category))];
 $('shelves').innerHTML=`<section class="shelf"><h2>Deep Dive</h2>
 <p>Explore official features, fan guides and reviews. Links open in a new tab and may contain spoilers.</p>
 <div class="dive-tools"><input type="search" id="find" placeholder="Search by title, topic or site" aria-label="Search Deep Dive">
 <select id="topic" aria-label="Filter resources by topic">${topics.map(t=>'<option>'+escapeText(t)+'</option>').join('')}</select></div>
 <div id="found" role="status"></div><div id="results" class="sources"></div></section>`;
 $('find').value=query;
 $('topic').value=category;
 $('find').oninput=()=>{query=$('find').value;filterSources()};
 $('topic').onchange=()=>{category=$('topic').value;filterSources()};
 filterSources();
}
function filterSources(){
 const clean=s=>s.toLowerCase().replace(/[’']/g,'');
 const words=clean(query).trim().split(/\s+/);
 const list=resources.filter(r=>{
  const data=clean([r.title,r.desc,r.by,r.category,...r.for.map(i=>items[i].title)].join(' '));
  return (category==='All topics'||category===r.category)&&words.every(w=>data.includes(w));
 });
 $('found').textContent=list.length?list.length+(list.length===1?' resource':' resources'):'No matches. Try a different topic or a shorter search.';
 $('results').innerHTML=list.map(r=>resourceLink(r,true)).join('');
}
draw();
if(tab==='dive')document.querySelector('nav').scrollIntoView();
