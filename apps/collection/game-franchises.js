// Match title prefixes before legacy collection labels. PC entries often have no label.
export function key(value) {
  return String(value || "").normalize("NFKD").toLowerCase()
    .replace(/[’'™®\.]/g,"").replace(/[^a-z0-9]+/g," ").trim();
}

const names = `ATV Offroad Fury|Ace Combat|Army of Two|Assassin’s Creed|Assetto Corsa|Barbie|Batman|Battlefield|Ben 10|BioShock|Blazing Angels|Boogeyman|Borderlands|Brain Age|Brothers in Arms|Burnout|Cabela’s|Call of Duty|Car Mechanic Simulator|Conflict|Cooking Mama|Crash Bandicoot|Dead Island|Dead Rising|Dead Space|Deep Rock Galactic|Delta Force|Destiny|Destroy All Humans!|Deus Ex|Devil May Cry|DiRT|Dishonored|Disney Infinity|DOOM|Dragon’s Dogma|Driver|Dying Light|F.E.A.R.|FIFA|Fable|Fallout|Far Cry|Farming Simulator|FlatOut|Forza|GRID|Gears of War|Goat Simulator|God Eater|God of War|Goosebumps|Gran Turismo|Grand Theft Auto|Guitar Hero|Half-Life|Halo|Hitman|Homefront|Jurassic Park|Just Cause|Kane & Lynch|Killing Floor|Killzone|Kung Fu Panda|LEGO Batman|Left 4 Dead|LittleBigPlanet|Lost Planet|Luigi’s Mansion|MX vs. ATV|Madden NFL|Mafia|Marvel|Mass Effect|Max Payne|Medal of Honor|Mercenaries|Metal Gear|Metro|Metroid|Midnight Club|Minecraft|Monster Hunter|Mortal Kombat|MudRunner|My Fitness Coach|NASCAR|NBA Live|Namco Museum|Need for Speed|Pirates of the Caribbean|Plants vs. Zombies|Portal|Prince of Persia|Project CARS|Project Gotham Racing|Rabbids|Rage|Ratchet & Clank|Red Dead|Red Faction|Resident Evil|Resistance|S.T.A.L.K.E.R.|SOCOM|Saints Row|Serious Sam|Shrek|Sniper Elite|Sniper Ghost Warrior|Sonic the Hedgehog|South Park|Spider-Man|SpongeBob SquarePants|Star Wars|Street Outlaws|Styx|Subnautica|Super Mario|Super Smash Bros.|The Elder Scrolls|The Forest|The Getaway|The House of the Dead|The Last of Us|The Legend of Zelda|The Lord of the Rings|The Simpsons|The Walking Dead|Thrillville|Titanfall|Tom Clancy’s Ghost Recon|Tom Clancy’s Rainbow Six|Tom Clancy’s Splinter Cell|Tom Clancy’s The Division|Tomb Raider|Tony Hawk|Total War|Trine|Ultimate Epic Battle Simulator|Uncharted|WWE|Warhammer 40,000|Watch Dogs|We Were Here|Wolfenstein|Zombie Army|inFAMOUS|uDraw`.split("|");
const aliases = {
  "Astro Bot":["Astro Bot","Astro’s Playroom"],
  "Call of the Wild":["theHunter Call of the Wild","Call of the Wild The Angler"],
  "Dungeons & Dragons":["Dungeons and Dragons","Dungeons & Dragons","Baldur’s Gate","Idle Champions of the Forgotten Realms"],
  Ghostbusters:["Ghostbusters"],
  "Harry Potter":["Harry Potter","LEGO Harry Potter","Hogwarts Legacy","Harry Potter Quidditch Champions"],
  "History Channel Civil War":["Civil War A Nation Divided","The History Channel Civil War","History Channel Civil War"],
  "IKEA VR":["IKEA VR"],
  "The Grinch":["The Grinch","Dr Seuss The Grinch"],
  WRC:["WRC","EA Sports WRC","World Rally Championship"],
  Portal:["Aperture Hand Lab","Aperture Desk Job","The Lab"],
  "LittleBigPlanet":["Sackboy"],
  "Ratchet & Clank":["Ratchet and Clank"],
  "The Elder Scrolls":["Elder Scrolls"],
  "The Incredibles":["LEGO The Incredibles","The Incredibles"],
  "Madden NFL":["John Madden Football","Madden"],
  "The Witcher":["The Witcher","Thronebreaker The Witcher Tales"],
  "Life Is Strange":["Life Is Strange","The Awesome Adventures of Captain Spirit"],
  "PowerWash Simulator":["PowerWash Simulator"],
  "Kingdom Come":["Kingdom Come Deliverance"],
  "Helldivers":["Helldivers"],
  "Moss":["Moss"],
  "RoboCop":["RoboCop"],
  "Indiana Jones":["Indiana Jones","LEGO Indiana Jones"],
  "EA Sports UFC":["EA Sports UFC"],
  "Skate":["Skate"],
  "Ace Combat":["Air Combat"], "Alien":["Alien Isolation","Aliens Dark Descent"],
  "ARK":["ARK Survival"], Batman:["Telltale Batman","Gotham Knights"],
  Borderlands:["Tiny Tina’s Wonderlands","New Tales from the Borderlands","Tales from the Borderlands"], "Crash Bandicoot":["Crash Team Racing"],
  "Devil May Cry":["DMC Devil May Cry"], "Gears of War":["Gears 5","Gears Tactics"],
  "Jurassic Park":["Jurassic World","LEGO Jurassic World"], Marvel:["Marvel’s","Iron Man","Guardians of the Galaxy"],
  MudRunner:["SnowRunner","Expeditions A MudRunner Game"], "Need for Speed":["Shift 2 Unleashed"],
  "Sonic the Hedgehog":["Sonic"], "Spider-Man":["Marvel’s Spider-Man","The Amazing Spider-Man"],
  "Star Wars":["Trials on Tatooine","LEGO Star Wars"], "Super Mario":["Mario Kart","Mario vs Donkey Kong","New Super Mario","Wario Land Super Mario"],
  "The Forest":["Sons of the Forest"], "The Legend of Zelda":["Zelda"],
  "The Lord of the Rings":["Middle Earth"], "The Simpsons":["Simpsons"],
  "Tom Clancy’s Ghost Recon":["Ghost Recon"], "Tom Clancy’s Rainbow Six":["Rainbow Six"],
  "Tom Clancy’s Splinter Cell":["Splinter Cell"], "Tom Clancy’s The Division":["The Division"],
  "Tomb Raider":["Lara Croft Tomb Raider","Rise of the Tomb Raider","Shadow of the Tomb Raider"],
  "Tony Hawk":["Tony Hawk’s"], WWE:["WWF"], "Warhammer 40,000":["Warhammer 40K","Necromunda"]
};
const prefixes = new Map(names.map(name=>[key(name),name]));
for (const [name,variants] of Object.entries(aliases)) {
  for (const variant of variants) prefixes.set(key(variant),name);
}
function match(value) {
  let part = key(value);
  while (part) {
    if (prefixes.has(part)) return prefixes.get(part);
    const end = part.lastIndexOf(" ");
    if (end < 0) break;
    part = part.slice(0,end);
  }
}

export function year(game) {
  return Number(String(game.release || "").match(/\b(?:19|20)\d{2}\b/)?.[0]) || 0;
}

// A crossover can be found from both shelves without copying its library entry.
const crossovers = [
  ["LEGO", /^lego /],
  ["Kung Fu Panda", /^udraw kung fu panda\b/],
  ["Tom Clancy’s", /^tom clancys /],
];

export function franchises(games) {
  const groups = new Map();
  for (const game of games) {
    const label = game.franchise || match(game.title) || match(game.collection) || game.collection;
    if (!label || /^(none|other|standalone|n a|unknown)$/i.test(key(label))) continue;
    const labels = new Map([[key(label),label]]);
    const title = key(game.title);
    for (const [name,pattern] of crossovers) {
      if (pattern.test(title)) labels.set(key(name),name);
    }
    for (const [id,name] of labels) {
      if (!groups.has(id)) groups.set(id,{name,games:[]});
      groups.get(id).games.push(game);
    }
  }
  return [...groups.values()].filter(group => {
    // Two copies of a single title do not establish a series.
    const titles = new Set(group.games.map(g=>key(g.title)));
    return titles.size > 1;
  }).sort((a,b)=>a.name.localeCompare(b.name));
}
