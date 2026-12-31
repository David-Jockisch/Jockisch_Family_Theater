// Standalone Batman sample. Each section starts a new viewing or play order.
const entries=[],dates=[],eras=[],relationships=[];
function section(name,range,rows){
 const start=dates.length;
 for(const [label,...cards] of rows){
  const column=dates.push(label)-1;
  for(const [id,kind,release,title,lore,continuity=name] of cards)
   entries.push({id,kind,release,title,lore,continuity,column,year:label});
 }
 eras.push({name,range,start,end:dates.length});
}
const m='movie',s='series',g='game';
section('Batman ’66','Adam West · Live action and animated returns',[
 ['1966',['tv66',s,'1966–68','Batman','Bruce and Dick race from Wayne Manor to the Batcave whenever Commissioner Gordon calls. Start with the first season before the movie.'],['film66',m,1966,'Batman: The Movie','Four villains join forces with a submarine and a dehydrator. The feature fits between the first two TV seasons.']],
 ['2016',['cape',m,2016,'Return of the Caped Crusaders','Adam West, Burt Ward and Julie Newmar return to their television roles in an animated adventure.']],
 ['2017',['twoface',m,2017,'Batman vs. Two-Face','Harvey Dent enters the colorful world of the original television duo in this animated follow-up.']]
]);
section('Burton & Schumacher','Four films and their game adaptations',[
 ['1989',['b89',m,1989,'Batman','A photographer investigating Gotham’s elusive vigilante crosses paths with a gangster remade as the Joker. Michael Keaton begins this film series.'],['nes',g,'1989–90','Batman: The Video Game','Sunsoft’s NES platformer borrows the film’s cathedral showdown and adds villains from the comics.','Film adaptation']],
 ['1992',['returns',m,1992,'Batman Returns','At Christmas, the Penguin emerges from the sewers while Selina Kyle reinvents herself as Catwoman. Keaton and Tim Burton return.']],
 ['1995',['forever',m,1995,'Batman Forever','Val Kilmer takes over as Bruce Wayne. A circus tragedy puts Dick Grayson on the trail of Two-Face.'],['fgame',g,1995,'Batman Forever','Play as Batman or Robin in a fighting game adaptation of the Riddler and Two-Face story.','Film adaptation']],
 ['1997–98',['robin',m,1997,'Batman & Robin','George Clooney joins Chris O’Donnell as the partners face Mr. Freeze and Poison Ivy. Batgirl enters the team.'],['brgame',g,1998,'Batman & Robin','The PlayStation adaptation turns Gotham into a city you can patrol as any of the three heroes.','Film adaptation']]
]);
section('DC Animated Universe','From Bruce Wayne to Terry McGinnis',[
 ['1992',['tas',s,'1992–95','Batman: The Animated Series','Kevin Conroy’s Batman works through a noir Gotham. The early episodes introduce the versions of the villains seen in the companion films.']],
 ['1993–94',['mask',m,1993,'Mask of the Phantasm','A masked killer targets Gotham gangsters while the return of Andrea Beaumont brings Bruce back to the choice that made him Batman.'],['adv',g,1994,'The Adventures of Batman & Robin','The Super Nintendo game reimagines episodes from the animated series as playable cases.','Animated tie-in']],
 ['1997–98',['new',s,'1997–99','The New Batman Adventures','Dick Grayson has become Nightwing. Tim Drake joins Bruce and Barbara as the new Robin.'],['freeze',m,1998,'Batman & Mr. Freeze: SubZero','Victor Fries searches for a way to save Nora. The film uses the earlier character designs and Dick Grayson as Robin.']],
 ['2001',['vengeance',g,2001,'Batman: Vengeance','An apparent kidnapping draws Batman into a trap. The cast and designs come from The New Batman Adventures.','Animated tie-in']],
 ['2003',['mystery',m,2003,'Mystery of the Batwoman','A new vigilante disrupts an arms deal. Batman has several suspects for the woman behind the mask.'],['rise',g,2003,'Rise of Sin Tzu','Batman, Robin, Batgirl and Nightwing face a strategist who has engineered a night of attacks across Gotham.','Animated tie-in']],
 ['Future Gotham',['beyond',s,'1999–2001','Batman Beyond','Decades later, an elderly Bruce mentors teenager Terry McGinnis. Start the series before Return of the Joker.']],
 ['2000',['joker',m,2000,'Return of the Joker','Terry investigates an impossible return. A flashback connects his case to Bruce, Barbara and Tim Drake.'],['jgame',g,2000,'Batman Beyond: Return of the Joker','Terry switches between specialized suits in this game adaptation of the animated film.','Film adaptation']]
]);
section('The Dark Knight Trilogy','Christopher Nolan · Christian Bale',[
 ['2005',['begins',m,2005,'Batman Begins','Bruce returns to Gotham with a plan to turn fear against organized crime. This is a fresh start for the character.'],['bgame',g,2005,'Batman Begins','Use stealth and the environment to frighten enemies in a retelling of the first film.','Film adaptation']],
 ['2008',['knight',m,2008,'The Dark Knight','Batman, Gordon and Harvey Dent try to dismantle the mob as the Joker tests the limits of their alliance.']],
 ['2012',['rises',m,2012,'The Dark Knight Rises','Eight years after the Dent case, Bane draws a retired Bruce Wayne back into Gotham. This closes Nolan’s trilogy.']]
]);
section('Arkham','Story order · Prequels through Arkham Knight',[
 ['Year two',['origins',g,2013,'Batman: Arkham Origins','On Christmas Eve, a bounty brings assassins to Gotham. This younger Batman has yet to earn the trust of the police.']],
 ['Blackgate',['blackgate',g,2013,'Arkham Origins Blackgate','A prison uprising brings Batman and Catwoman together a few months after Origins.']],
 ['Rat King',['shadow',g,2024,'Batman: Arkham Shadow','The Rat King threatens Gotham in this VR prequel set after Origins and before Arkham Asylum.']],
 ['Before Asylum',['assault',m,2014,'Assault on Arkham','The Suicide Squad infiltrates Arkham on a mission involving the Riddler. This animated tie-in takes place before the first game released.','Arkham film tie-in']],
 ['Asylum',['asylum',g,2009,'Batman: Arkham Asylum','A routine transfer of the Joker leaves Batman trapped inside Arkham. This was the series’ original release and works as a starting point.']],
 ['City',['city',g,2011,'Batman: Arkham City','A district of Gotham becomes a prison. Bruce investigates the man running it while a crisis from the asylum resurfaces.']],
 ['VR case',['vr',g,2016,'Batman: Arkham VR','Investigate a disappearance through Bruce’s eyes. This short detective story sits between City and Knight.']],
 ['Knight',['arknight',g,2015,'Batman: Arkham Knight','Scarecrow forces Gotham to evacuate. Batman faces a military force led by someone who knows his methods.']]
]);
section('DC Extended Universe','Ben Affleck · Two versions of Justice League',[
 ['2016',['bvs',m,2016,'Batman v Superman: Dawn of Justice','An experienced Bruce Wayne sees Superman as a threat after the destruction of Metropolis. The events of Man of Steel provide context.']],
 ['2016',['squad',m,2016,'Suicide Squad','Batman appears in flashbacks involving Deadshot and Harley Quinn. The main story follows Amanda Waller’s team.']],
 ['Theatrical',['jl',m,2017,'Justice League','Bruce and Diana recruit a team to defend Earth. This is the theatrical version of the team’s formation.']],
 ['Alternate cut',['zs',m,2021,'Zack Snyder’s Justice League','An alternate telling of the same team-up, with more time for Cyborg and the history of the Mother Boxes. It is not a sequel.']],
 ['2023',['flash',m,2023,'The Flash','Barry Allen changes the past and encounters a different Batman. Ben Affleck and Michael Keaton both appear in this multiverse story.']]
]);
section('The Batman','Matt Reeves · Gotham’s criminal underworld',[
 ['2022',['reeves',m,2022,'The Batman','In his second year, Robert Pattinson’s Batman follows the Riddler’s clues into Gotham’s political and criminal circles.']],
 ['2024',['penguin',s,2024,'The Penguin','In the immediate aftermath of the film, Oz Cobb sees an opening in the Falcone criminal empire. The series follows his bid for power.']]
]);
section('Animated Gothams','Separate series · Each pairing shares a setting',[
 ['2004–08',['bat04',s,'2004–08','The Batman','A younger Bruce encounters familiar enemies for the first time. This cartoon has its own continuity, separate from the 1992 series.','The Batman (2004)']],
 ['2005',['dracula',m,2005,'The Batman vs. Dracula','The Penguin accidentally brings Dracula to Gotham in a feature tied to the 2004 animated series.','The Batman (2004)']],
 ['2008–11',['brave',s,'2008–11','The Brave and the Bold','A different DC hero joins Batman on each mission, from Blue Beetle to Aquaman.','The Brave and the Bold'],['bravegame',g,2010,'The Brave and the Bold: The Videogame','A side-scrolling adventure with team-ups and episode-style stories based on the cartoon.','Cartoon tie-in']],
 ['2024',['caped',s,2024,'Batman: Caped Crusader','A period Gotham, corrupt police and a solitary Batman define a separate animated interpretation.','Independent series']]
]);
section('Telltale','Two seasons · Choices carry forward',[
 ['Season 1',['tell',g,2016,'Batman: The Telltale Series','Play as both Bruce and Batman while a scandal calls the Wayne family legacy into question.']],
 ['Season 2',['enemy',g,'2017–18','Batman: The Enemy Within','Bruce goes undercover and develops an uneasy friendship with John Doe. Decisions from the first season can carry over.']]
]);
section('LEGO Batman','Game trilogy and a separate movie',[
 ['2008',['lego',g,2008,'LEGO Batman: The Videogame','Rebuild Gotham and play both sides of the same escapes from Arkham.','LEGO games']],
 ['2012',['lego2',g,2012,'LEGO Batman 2: DC Super Heroes','Superman joins the fight when the Joker teams up with Lex Luthor.','LEGO games']],
 ['2014',['lego3',g,2014,'LEGO Batman 3: Beyond Gotham','The Justice League heads into space to stop Brainiac from collecting worlds.','LEGO games']],
 ['2017',['legofilm',m,2017,'The LEGO Batman Movie','Will Arnett’s Batman reluctantly learns to share the Batcave. This is a spin-off of The LEGO Movie, separate from the games.','LEGO films']]
]);
section('Other Gothams','Independent stories · No shared timeline',[
 ['2014–19',['gotham',s,'2014–19','Gotham','A young Jim Gordon investigates the Wayne murders as Gotham’s future villains begin to emerge. This is its own origin story.','Gotham TV series']],
 ['2022',['gk',g,2022,'Gotham Knights','Batgirl, Nightwing, Red Hood and Robin inherit responsibility for Gotham. The story is independent of the Arkham games and the television series of the same name.','Standalone game']]
]);
function chain(ids,note){const a=ids.split(' ');a.slice(1).forEach((to,i)=>relationships.push({from:a[i],to,note}))}
chain('tv66 film66','The feature follows season one of the series.');
chain('tv66 cape twoface','The animated films revisit the 1960s cast and setting.');
chain('b89 returns forever robin','Successive chapters of the 1989–97 film series, with changes of cast and director.');
for(const pair of ['b89 nes','forever fgame','robin brgame','begins bgame','joker jgame'])chain(pair,'The game adapts the film and adds playable encounters.');
chain('tas mask','A feature-length case for the animated Batman.');
chain('tas freeze','SubZero continues the animated Mr. Freeze story.');
chain('tas new beyond','A later chapter in the same animated Gotham.');
chain('new mystery','Batwoman appears during the New Batman Adventures era.');
chain('beyond joker','Terry’s investigation revisits the history of the original Bat-family.');
chain('joker new','The film looks back at Tim Drake’s years as Robin.');
for(const pair of ['tas adv','new vengeance','new rise','brave bravegame'])chain(pair,'A game inspired by the series, with its own playable cases.');
chain('begins knight rises','The next chapter in Christopher Nolan’s trilogy follows the consequences of the earlier film.');
chain('origins blackgate shadow','Early-career stories set before Arkham Asylum.');
chain('assault asylum','The animated film is a prequel to the asylum takeover.');
chain('asylum city arknight','The main Rocksteady trilogy follows one Batman across three escalating crises.');
chain('city vr arknight','The VR investigation falls between City and Knight.');
chain('bvs squad','Batman’s encounters with the squad provide background for the team.');
chain('bvs jl flash','Part of the same live-action universe with Ben Affleck as Bruce.');
chain('jl zs','Two versions of the same team-up. Choose either cut.');
chain('bvs zs','Snyder’s cut follows Batman v Superman.');
chain('returns flash','Michael Keaton reprises Batman in a different timeline.');
chain('reeves penguin','The series picks up in Gotham after the film.');
chain('bat04 dracula','The film uses the characters and setting of the 2004 show.');
chain('tell enemy','The second season can import choices from the first.');
chain('lego lego2 lego3','The games expand from Gotham to the wider DC universe.');
