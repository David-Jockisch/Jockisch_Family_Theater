// These lists reference library IDs. A film can appear in several themes.
const themes = [
  ["Faith & Christianity", "i-can-only-imagine the-passion-of-the-christ gods-not-dead the-king-of-kings son-of-god gods-not-dead-2 hacksaw-ridge"],
  ["Christmas Classics", "a-christmas-story national-lampoons-christmas-vacation how-the-grinch-stole-christmas the-grinch"],
  ["Biblical Epics", "the-king-of-kings son-of-god the-passion-of-the-christ"],
  ["Family Movie Night", "toy-story shrek the-super-mario-bros-movie scoob pokemon-detective-pikachu the-lorax space-jam space-jam-a-new-legacy the-grinch how-the-grinch-stole-christmas shrek-2 shrek-the-third shrek-forever-after toy-story-2 toy-story-3 toy-story-4 toy-story-5 the-super-mario-galaxy-movie"],
  ["World War II", "saving-private-ryan dunkirk band-of-brothers hacksaw-ridge the-pacific"],
  ["Video Game Adaptations", "pokemon-detective-pikachu the-super-mario-bros-movie the-super-mario-galaxy-movie"]
];

// Keep display corrections separate from importer data and playlist references.
const corrections = new Map([
  ["black-widow", ["Black Widow", "Marvel Cinematic Universe"]],
  ["iron-man", ["Iron Man", "Marvel Cinematic Universe"]],
  ["thor-ragnarok", ["Thor", "Marvel Cinematic Universe"]],
  ["spider-man-across-the-spider-verse", ["Spider-Verse", "Spider-Man"]],
  ["gods-not-dead", ["God's Not Dead", "God's Not Dead"]],
  ["gods-not-dead-2", ["God's Not Dead", "God's Not Dead"]],
  ["the-passion-of-the-christ", ["The Passion of the Christ", ""]],
  ["the-king-of-kings", ["The King of Kings", ""]],
  ["jurassic-park", ["Jurassic Park", "Jurassic Park"]],
  ["the-lost-world-jurassic-park", ["Jurassic Park", "Jurassic Park"]],
  ["jurassic-park-iii", ["Jurassic Park", "Jurassic Park"]]
]);
export function movieForDisplay(movie) {
  const fixed = corrections.get(movie.id);
  return fixed ? {...movie, collection: fixed[0], franchise: fixed[1]} : movie;
}

const marvel = new Set(["Marvel","Marvel Cinematic Universe","Agent Carter","Ant-Man","Black Panther","Black Widow","Blade","Captain America","Captain Marvel","Daredevil","Deadpool","Doctor Strange","Fantastic Four","Ghost Rider","Guardians of the Galaxy","Iron Man","Spider-Man","Spider-Verse","The Amazing Spider-Man","The Avengers","The Incredible Hulk","The Punisher","Thor","Venom","X-Men"]);
const mcu = "Marvel Cinematic Universe";
function parentName(movie) {
  const c = movie.collection?.trim();
  if (marvel.has(c) || marvel.has(movie.franchise)) return "Marvel";
  if (["Fantastic Beasts","Harry Potter","Wizarding World"].includes(c)) return "Wizarding World";
  if (["Jurassic World","Jurassic Park"].includes(c)) return "Jurassic Park";
  if (["The Hobbit","Lord of the Rings","The Lord of the Rings"].includes(c)) return "Middle-earth";
  return c || movie.franchise || movie.title;
}
function childNames(parent, movie) {
  const c = movie.collection;
  if (parent === "Marvel") {
    const names = [];
    if (movie.franchise === mcu || ["the-incredible-hulk","the-fantastic-4-first-steps","deadpool-and-wolverine"].includes(movie.id)) names.push(mcu);
    if (["Spider-Man","The Amazing Spider-Man","Spider-Verse"].includes(c)) names.push("Spider-Man");
    else if (["X-Men","Deadpool","Blade","Venom","Daredevil","Fantastic Four"].includes(c)) names.push(c);
    return names.length ? names : ["Other Marvel"];
  }
  if (parent === "Batman") {
    if (["batman","batman-returns","batman-forever","batman-and-robin"].includes(movie.id)) return ["Burton & Schumacher"];
    if (["batman-begins","the-dark-knight","the-dark-knight-rises"].includes(movie.id)) return ["The Dark Knight Trilogy"];
    return [movie.title];
  }
  if (parent === "Star Wars") {
    if (["star-wars","the-empire-strikes-back","return-of-the-jedi"].includes(movie.id)) return ["Original Trilogy"];
    return [c];
  }
  return [c || parent];
}
function groupBy(items, keys) {
  const map = new Map();
  for (const movie of items) for (const key of keys(movie)) {
    if (!map.has(key)) map.set(key, []);
    map.get(key).push(movie);
  }
  return [...map].map(([name,movies]) => ({name,movies}))
    .sort((a,b) => a.name.localeCompare(b.name));
}
export function buildShelves(movies) {
  const byId = new Map(movies.map(movie => [movie.id,movie]));
  const curated = themes.map(([name,ids]) => ({
    name, movies: ids.split(" ").map(id => byId.get(id)).filter(Boolean)
  })).filter(group => group.movies.length > 1);
  const franchises = groupBy(movies, movie => [parentName(movie)])
    .filter(group => group.movies.length > 1);
  for (const group of franchises) {
    const children = groupBy(group.movies, movie => childNames(group.name,movie));
    if (group.name === "Marvel") {
      const order = [mcu,"Spider-Man","X-Men","Deadpool","Fantastic Four","Venom","Blade","Daredevil","Other Marvel"];
      children.sort((a,b) => order.indexOf(a.name)-order.indexOf(b.name));
    }
    group.children = children.length > 1 ? children : [];
    // Mix series on the parent card without changing the actual title order.
    const highlights = group.name === "Marvel" ? ["the-avengers","spider-man","x-men"] : [];
    group.art = [...highlights.map(id => group.movies.find(m => m.id === id)).filter(Boolean),
      ...children.map(child => child.movies[0]), ...group.movies];
  }
  return {curated,franchises};
}
