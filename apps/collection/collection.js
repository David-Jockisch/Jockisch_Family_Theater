import { franchises as gameFranchises, key, year } from "./game-franchises.js";
import { buildShelves, movieForDisplay } from "./movie-shelves.js";
import { setupPC } from "./pc-library.js";
import { createWall } from "./cover-wall.js";
import gameLibrary from "../../library/games/game-library.js";
import playlistLibrary from "../../library/playlists/playlist-library.js";
import accessibleMediaLibrary from "../../library/accessible-media/accessible-media-library.js";
import seriesLibrary from "../../library/series/series-library.js";
import wishlistLibrary from "../../library/wishlist/wishlist-library.js";

const byId = id => document.getElementById(id);
const views = ["homeView", "movieLibraryView", "movieDetailView", "movieGuideView", "gameLibraryView", "gameDetailView", "playlistLibraryView", "playlistDetailView", "wishlistLibraryView", "wishlistDetailView"].map(byId);

const homeView = byId("homeView");
const movieLibraryView = byId("movieLibraryView");
const movieDetailView = byId("movieDetailView");
const movieGuideView = byId("movieGuideView");
const gameLibraryView = byId("gameLibraryView");
const gameDetailView = byId("gameDetailView");
const playlistLibraryView = byId("playlistLibraryView");
const playlistDetailView = byId("playlistDetailView");
const wishlistLibraryView = byId("wishlistLibraryView");
const wishlistDetailView = byId("wishlistDetailView");

const movieGrid = byId("movieGrid");
const movieDetail = byId("movieDetail");
const movieGuide = byId("movieGuide");
const emptyState = byId("emptyState");
const movieSearch = byId("movieSearch");
const movieFormatFilter = byId("movieFormatFilter");
const movieCollectionFilter = byId("movieCollectionFilter");
const movieRatingFilter = byId("movieRatingFilter");

const gameGroups = byId("gameGroups");
const gameDetail = byId("gameDetail");
const gameEmptyState = byId("gameEmptyState");
const gameSearch = byId("gameSearch");
const gamePlatformFilter = byId("gamePlatformFilter");
const gameGenreFilter = byId("gameGenreFilter");
const allGamesViewButton = byId("allGamesViewButton");
const platformGamesViewButton = byId("platformGamesViewButton");

const allMoviesViewButton = byId("allMoviesViewButton");
const movieCollectionsViewButton = byId("movieCollectionsViewButton");
const movieCollectionGrid = byId("movieCollectionGrid");
const collectionEmptyState = byId("collectionEmptyState");
const playlistGrid = byId("playlistGrid");
const playlistDetail = byId("playlistDetail");
const wishlistGrid = byId("wishlistGrid");
const wishlistDetail = byId("wishlistDetail");
const wishlistEmptyState = byId("wishlistEmptyState");
const wishlistSearch = byId("wishlistSearch");
const wishlistFormatFilter = byId("wishlistFormatFilter");
const wishlistPlatformFilter = byId("wishlistPlatformFilter");
const wishlistFormatFilterField = byId("wishlistFormatFilterField");
const wishlistPlatformFilterField = byId("wishlistPlatformFilterField");
const wishlistMoviesTabButton = byId("wishlistMoviesTabButton");
const wishlistGamesTabButton = byId("wishlistGamesTabButton");
const wishlistSearchLabel = byId("wishlistSearchLabel");
const wishlistEmptyMessage = byId("wishlistEmptyMessage");

const movieFiltersToggle = byId("movieFiltersToggle");
const gameFiltersToggle = byId("gameFiltersToggle");
const movieFilterOptions = byId("movieFilterOptions");
const gameFilterOptions = byId("gameFilterOptions");

let movieViewMode = "all";
let gameViewMode = "platform";
let wishlistViewMode = "movies";

const platformOrder = [
  "ps5", "ps4", "ps3", "ps2", "ps1", "psvr", "psvita", "psp",
  "seriesx", "xboxone", "xbox360", "xbox", "switch", "wii", "gamecube",
  "3ds", "ds", "n64", "snes", "nes", "gba", "gbc", "gameboy",
  "genesis", "intellivision"
];

const platformNames = {
  ps5: "PlayStation 5", ps4: "PlayStation 4", ps3: "PlayStation 3",
  ps2: "PlayStation 2", ps1: "PlayStation", psvr: "PlayStation VR",
  psvita: "PlayStation Vita", psp: "PlayStation Portable",
  seriesx: "Xbox Series X|S", xboxone: "Xbox One", xbox360: "Xbox 360",
  xbox: "Original Xbox", switch: "Nintendo Switch", wii: "Nintendo Wii", wiiu: "Wii U",
  gamecube: "Nintendo GameCube", "3ds": "Nintendo 3DS", ds: "Nintendo DS",
  n64: "Nintendo 64", snes: "Super Nintendo", nes: "Nintendo Entertainment System",
  gba: "Game Boy Advance", gbc: "Game Boy Color", gameboy: "Game Boy",
  genesis: "Sega Genesis", intellivision: "Intellivision"
};

function getSiteBasePath() {
  const marker = "/apps/collection/";
  const index = window.location.pathname.indexOf(marker);
  return index === -1 ? "" : window.location.pathname.slice(0, index);
}

const siteBasePath = getSiteBasePath();

function assetPath(path) {
  if (!path) return "";
  if (/^(https?:|data:|blob:)/.test(path)) return path;
  return `${siteBasePath}${path.startsWith("/") ? path : `/${path}`}`;
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;").replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;").replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function normalizeText(value) {
  return String(value ?? "").trim().toLowerCase();
}

function valueList(value) {
  if (Array.isArray(value)) return value.map(String).map(v => v.trim()).filter(Boolean);
  if (!value) return [];
  return String(value).split(/[,/|;]/).map(v => v.trim()).filter(Boolean);
}

function titleValue(item) {
  return String(item.sortTitle || item.title || "");
}

function compareTitles(a, b) {
  return titleValue(a).localeCompare(titleValue(b), undefined, { numeric: true, sensitivity: "base" });
}


function getMovieFormat(movie) {
  const source = normalizeText([movie.format, movie.media, movie.edition].filter(Boolean).join(" "));
  if (source.includes("4k") || source.includes("uhd")) return "4K";
  if (source.includes("blu ray") || source.includes("blu-ray") || source.includes("bluray")) return "Blu-ray";
  if (source.includes("dvd")) return "DVD";
  if (source.includes("digital")) return "Digital";
  return "";
}

function getCollectionMovies() {
  if (typeof movieLibrary === "undefined" || !Array.isArray(movieLibrary)) return [];
  return movieLibrary.filter(movie => movie.type !== "games-library").map(movieForDisplay);
}

let pcGames = [];
function getCollectionGames() {
  return [...(Array.isArray(gameLibrary) ? gameLibrary : []), ...pcGames];
}

function getWishlistItems() {
  return Array.isArray(wishlistLibrary) ? wishlistLibrary.slice() : [];
}

function getWishlistMovies() {
  return getWishlistItems().filter(item => (item.mediaType || "movie") === "movie");
}

function getWishlistGames() {
  return getWishlistItems().filter(item => item.mediaType === "game");
}

function wishlistSearchText(item) {
  return [
    item.title,
    item.year,
    item.release,
    item.desiredFormat,
    item.platform,
    platformNames[item.platform]
  ].filter(Boolean).join(" ").toLowerCase();
}

function getFilteredWishlist() {
  const query = normalizeText(wishlistSearch.value);

  if (wishlistViewMode === "games") {
    const platform = wishlistPlatformFilter.value;
    return getWishlistGames()
      .filter(game =>
        (!query || wishlistSearchText(game).includes(query)) &&
        (!platform || game.platform === platform)
      )
      .sort(compareTitles);
  }

  const desiredFormat = wishlistFormatFilter.value;
  return getWishlistMovies()
    .filter(movie =>
      (!query || wishlistSearchText(movie).includes(query)) &&
      (!desiredFormat || movie.desiredFormat === desiredFormat)
    )
    .sort(compareTitles);
}

function movieSearchText(movie) {
  return [movie.title, movie.sortTitle, movie.year, movie.rating, movie.edition,
    movie.collection, movie.franchise, getMovieFormat(movie)].filter(Boolean).join(" ").toLowerCase();
}

function gameSearchText(game) {
  return [game.title, game.sortTitle, game.platform, platformNames[game.platform], game.release,
    game.publisher, game.developer, game.ownership, ...valueList(game.genre), game.collection]
    .filter(Boolean).join(" ").toLowerCase();
}

function uniqueSorted(values) {
  return [...new Set(values.filter(Boolean))].sort((a, b) => a.localeCompare(b, undefined, { sensitivity: "base", numeric: true }));
}

function fillSelect(select, values, firstLabel, labelFor = value => value) {
  select.innerHTML = `<option value="">${escapeHtml(firstLabel)}</option>`;
  values.forEach(value => {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = labelFor(value);
    select.appendChild(option);
  });
}

function populateFilters() {
  const movies = getCollectionMovies();
  fillSelect(movieFormatFilter, ["4K", "Blu-ray", "DVD", "Digital"].filter(format => movies.some(movie => getMovieFormat(movie) === format)), "All Formats");
  fillSelect(movieCollectionFilter, uniqueSorted(shelves.map(group => group.name)), "All Collections");
  fillSelect(movieRatingFilter, uniqueSorted(movies.map(movie => movie.rating)), "All Ratings");

  const games = getCollectionGames();
  const platforms = sortPlatforms(uniqueSorted(games.map(game => game.platform)));
  fillSelect(gamePlatformFilter, platforms, "All Platforms", platform => platformNames[platform] || platform);
  fillSelect(gameGenreFilter, uniqueSorted(games.flatMap(game => valueList(game.genre))), "All Genres");

  fillSelect(
    wishlistFormatFilter,
    uniqueSorted(getWishlistMovies().map(movie => movie.desiredFormat)),
    "All Formats"
  );

  const wishlistPlatforms = sortPlatforms(
    uniqueSorted(getWishlistGames().map(game => game.platform))
  );
  fillSelect(
    wishlistPlatformFilter,
    wishlistPlatforms,
    "All Platforms",
    platform => platformNames[platform] || platform
  );
}

function getFilteredMovies() {
  const query = normalizeText(movieSearch.value);
  const format = movieFormatFilter.value;
  const collection = shelves.find(group => group.name === movieCollectionFilter.value);
  const rating = movieRatingFilter.value;

  const filtered = getCollectionMovies().filter(movie => {
    return (!query || movieSearchText(movie).includes(query)) &&
      (!format || getMovieFormat(movie) === format) &&
      (!collection || collection.movies.some(item => item.id === movie.id)) &&
      (!rating || movie.rating === rating);
  });

  return filtered.sort(compareTitles);
}

function getFilteredGames(skipQuery = false) {
  const query = skipQuery ? "" : normalizeText(gameSearch.value);
  const platform = gamePlatformFilter.value;
  const genre = gameGenreFilter.value;

  const filtered = getCollectionGames().filter(game => {
    return (!query || gameSearchText(game).includes(query)) &&
      (!platform || game.platform === platform) &&
      (!genre || valueList(game.genre).includes(genre));
  });

  return filtered.sort(compareTitles);
}


function updateFilterCounts() {
  const movieCount = [
    movieFormatFilter.value,
    movieCollectionFilter.value,
    movieRatingFilter.value
  ].filter(Boolean).length;

  const gameCount = [
    gamePlatformFilter.value,
    gameGenreFilter.value
  ].filter(Boolean).length;

  movieFiltersToggle.textContent = movieCount ? `Filters (${movieCount})` : "Filters";
  gameFiltersToggle.textContent = gameCount ? `Filters (${gameCount})` : "Filters";
}

function toggleFilterPanel(button, panel) {
  const isOpen = panel.classList.toggle("open");
  button.setAttribute("aria-expanded", String(isOpen));
}

function setPageViewMode(targetView) {
  const isHomeView = targetView === homeView;
  const isDetailView =
    targetView === movieDetailView ||
    targetView === movieGuideView ||
    targetView === gameDetailView ||
    targetView === playlistDetailView ||
    targetView === wishlistDetailView;

  document.body.classList.toggle("home-view-active", isHomeView);
  document.body.classList.toggle("detail-view-active", isDetailView);
}


function setActiveLibraryTab(activeLibrary) {
  byId("movieTabButton").classList.toggle("active", activeLibrary === "movies");
  byId("gameTabButton").classList.toggle("active", activeLibrary === "games");
  byId("playlistTabButton").classList.toggle("active", activeLibrary === "playlists");
  byId("wishlistTabButton").classList.toggle("active", activeLibrary === "wishlist");
}

const wall = createWall();
const catalogs = new Map();
const loadingCatalogs = new Set();
const services = ["gamepass","psplus"];
let combined = [];
let wallSnapshot;
byId("consoleCount").textContent = gameLibrary.length+" covers";
byId("pcManage").onclick = () => {
  const options = byId("pcOptions");
  options.hidden = !options.hidden;
  byId("pcManage").setAttribute("aria-expanded",String(!options.hidden));
};
function rebuildWall() {
  const grouped = new Map();
  // Match titles conservatively. Keep every version selectable, including remakes.
  for (const game of [...getCollectionGames(), ...services.flatMap(k=>catalogs.get(k)||[])]) {
    const key = game.title.normalize("NFC").replace(/[®™©]/g,"").replace(/[’‘]/g,"'").replace(/\s+/g," ").trim().toLowerCase();
    if (!grouped.has(key)) grouped.set(key,{...game,versions:[]});
    grouped.get(key).versions.push(game);
  }
  combined = [...grouped.values()];
  const missing = services.filter(k=>!catalogs.has(k));
  const waiting = missing.some(k=>loadingCatalogs.has(k));
  byId("allWall").disabled = waiting;
  byId("allWallCount").textContent = waiting ? "Loading libraries…" :
    combined.length.toLocaleString("en-US")+" titles · "+(missing.length ? "Partial catalog" : "Hold to exit");
}
byId("allWall").onclick = () => openWall("all");
async function loadCatalog(kind) {
  if (loadingCatalogs.has(kind)) return;
  loadingCatalogs.add(kind);
  const status = byId(kind+"Status");
  const button = byId(kind+"Wall");
  if (!catalogs.has(kind)) {
    status.textContent = "Syncing catalog…";
    button.disabled = true;
  }
  try {
    const read = async url => {
      const response = await fetch(url, {cache:"no-store", signal:AbortSignal.timeout?.(12000)});
      if (response.status !== 200) throw Error("Catalog HTTP "+response.status);
      const result = await response.json();
      if (!result.items?.length || !result.updated) throw Error("Incomplete catalog");
      return result;
    };
    const pages = location.hostname.endsWith(".github.io");
    const local = "./catalogs/"+kind+".json";
    let data;
    if (pages) {
      // Scheduled commits may precede the next Pages build.
      const latest = "https://raw.githubusercontent.com/David-Jockisch/Jockisch_Family_Theater/mobile_importer/apps/collection/catalogs/"+kind+".json";
      const results = await Promise.allSettled([read(local),read(latest)]);
      data = results.filter(r => r.status === "fulfilled").map(r => r.value)
        .sort((a,b) => b.updated-a.updated)[0];
      if (!data) throw Error("No published catalog");
    } else {
      try {
        data = await read(siteBasePath+"/api/subscriptions/"+kind);
      } catch {
        data = await read(local);
        data.failed = true;
      }
    }
    catalogs.set(kind,data.items);
    const stale = data.failed || Date.now()-data.updated > 26*3600000;
    const date = new Date(data.updated).toLocaleDateString(undefined,{month:"short",day:"numeric"});
    status.textContent = data.items.length+" covers · "+(stale ? "Saved " : "Updated ")+date+
      (data.missing ? " · "+data.missing+" pending" : "");
    button.disabled = false;
  } catch {
    status.textContent = catalogs.has(kind) ? "Saved catalog · Offline" : "Unavailable · Tap to retry";
    button.disabled = false;
  } finally { loadingCatalogs.delete(kind); rebuildWall(); }
}
for (const key of ["gamepass","psplus"]) {
  byId(key+"Wall").onclick = () => catalogs.has(key) ? openWall(key) : loadCatalog(key);
}
function refreshCatalogs() {
  for (const key of services) loadCatalog(key);
  rebuildWall();
}
document.addEventListener("visibilitychange", () => {
  if (!document.hidden && gameLibraryView.classList.contains("active")) refreshCatalogs();
});
let returnWall = null;
function openWall(kind, resume = false) {
  if (kind === "all" && !resume) wallSnapshot = combined.slice();
  const movies = kind === "movies";
  const items = (kind === "all" ? wallSnapshot : kind === "pc" ? pcGames.slice() : catalogs.get(kind)?.slice() || (movies ? getCollectionMovies() : gameLibrary.slice()))
    .sort(compareTitles)
    .map(item => ({ item, src: assetPath(item.poster || item.cover || item.background) }))
    .filter(entry => entry.src);
  wall.open(kind, items, item => {
    returnWall = kind;
    if (movies) showMovieDetail(item);
    else showGameDetail(item);
  });
}
byId("movieWall").onclick = () => openWall("movies");
byId("pcWall").onclick = () => openWall("pc");
byId("gameWall").onclick = () => openWall("games");

const floatingBack = document.createElement("button");
floatingBack.id = "floatingBack";
floatingBack.type = "button";
floatingBack.hidden = true;
floatingBack.innerHTML = `<svg width="21" height="21" viewBox="0 0 24 24" fill="none"
  stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"
  aria-hidden="true"><path d="M20 12H4m7-7-7 7 7 7"/></svg>Back`;
document.body.append(floatingBack);

const libraries = new Map([
  [movieLibraryView,"movies"], [gameLibraryView,"games"],
  [playlistLibraryView,"playlists"], [wishlistLibraryView,"wishlist"]
]);
let libraryPlace, guidePlace, guideRequest = 0;

function rememberPlace(view) {
  return {view, scroll:window.scrollY, focus:document.activeElement};
}

function restorePlace(place) {
  if (place.view === playlistLibraryView) {
    const playlistId = place.focus?.dataset.playlistId;
    renderPlaylists();
    place.focus = [...playlistGrid.children].find(card => card.dataset.playlistId === playlistId) || playlistLibraryView.querySelector("[aria-pressed=true]");
  }
  showView(place.view, libraries.get(place.view) || "movies");
  if (place.focus?.isConnected) place.focus.focus({preventScroll:true});
  window.scrollTo(0,place.scroll);
}

function updateBack() {
  const view = views.find(node => node.classList.contains("active"));
  let action, destination;
  if (view === movieLibraryView && shelfPath.length) {
    action = leaveShelf;
    destination = shelfPath.at(-2)?.group.name || "Collections";
  } else if (view === gameLibraryView && openFranchise) {
    action = leaveFranchise;
    destination = "Franchises";
  } else if (view === movieGuideView) {
    action = () => restorePlace(guidePlace);
    destination = "Movie";
  } else if (libraryPlace && [movieDetailView,gameDetailView,playlistDetailView,wishlistDetailView].includes(view)) {
    const wallKind = returnWall;
    destination = wallKind ? "Cover Wall" : ({
      movies:shelfPath.at(-1)?.group.name || "Movies",
      games:openFranchise?.name || "Games", playlists:"Playlists", wishlist:"Wishlist"
    })[libraries.get(libraryPlace.view)];
    action = () => {
      restorePlace(libraryPlace);
      if (wallKind) openWall(wallKind,true);
    };
  }
  floatingBack.hidden = !action;
  floatingBack.onclick = action || null;
  floatingBack.title = action ? "Back to "+destination : "";
  floatingBack.setAttribute("aria-label",floatingBack.title);
  document.body.classList.toggle("has-floating-back",!!action);
}

function showView(targetView, activeLibrary = "") {
  const from = views.find(view => view.classList.contains("active"));
  if (libraries.has(from) && !libraries.has(targetView) && targetView !== homeView) {
    libraryPlace = rememberPlace(from);
  }
  if (from === movieDetailView && targetView === movieGuideView) guidePlace = rememberPlace(from);
  if (from === movieGuideView && targetView !== from) guideRequest++;
  if (![movieDetailView, movieGuideView, gameDetailView].includes(targetView)) returnWall = null;
  setPageViewMode(targetView);
  views.forEach(view => view.classList.remove("active"));
  targetView.classList.add("active");
  byId("pageTitle").textContent = ({movies:"Movies",games:"Games",playlists:"Playlists",wishlist:"Wishlist"})[activeLibrary] || "Collection";
  setActiveLibraryTab(activeLibrary);
  updateBack();
  window.scrollTo({ top: 0, behavior: "instant" });
}

function showHome() { showView(homeView); }
function showMovieLibrary() { renderMovies(); showView(movieLibraryView, "movies"); }
function showGameLibrary() { refreshCatalogs(); renderGames(); showView(gameLibraryView, "games"); }
function showPlaylistLibrary() { renderPlaylists(); showView(playlistLibraryView, "playlists"); }
function showWishlistLibrary() { renderWishlist(); showView(wishlistLibraryView, "wishlist"); }

function createMovieCard(movie) {
  const card = document.createElement("button");
  const format = getMovieFormat(movie);
  const title = escapeHtml(movie.title || "Untitled");
  const poster = escapeHtml(assetPath(movie.poster));
  card.className = "movie-card";
  card.type = "button";
  card.innerHTML = `
    <div class="movie-poster-shell">
      <img src="${poster}" alt="${title}" loading="lazy">
      ${format ? `<span class="format-badge">${escapeHtml(format)}</span>` : ""}
    </div>
    <div class="movie-card-copy">
      <h2 class="movie-card-title">${title}</h2>
      <p class="movie-card-meta">${escapeHtml(movie.year || "Year unknown")}</p>
    </div>`;
  card.addEventListener("click", () => showMovieDetail(movie));
  return card;
}

const {curated, franchises} = buildShelves(getCollectionMovies());
const shelves = [...curated, ...franchises];
const shelfPath = [];
let libraryQuery = "";
const shelfHeader = document.createElement("div");
shelfHeader.className = "shelf-header";
shelfHeader.hidden = true;
movieLibraryView.querySelector(".filter-panel").before(shelfHeader);

function enterShelf(group) {
  shelfPath.push({ group, query: movieSearch.value, scroll: window.scrollY });
  movieSearch.value = "";
  renderMovies();
  shelfHeader.querySelector("h2").focus({preventScroll:true});
  window.scrollTo(0,0);
}

function leaveShelf() {
  const previous = shelfPath.pop();
  movieSearch.value = previous.query;
  renderMovies();
  const cards = [...movieCollectionGrid.querySelectorAll("button")];
  cards.find(card => card.dataset.shelf === previous.group.name)?.focus({preventScroll:true});
  window.scrollTo(0,previous.scroll);
}

function appendShelves(title, groups) {
  if (!groups.length) return;
  const section = document.createElement("section");
  section.className = "shelf-section";
  section.innerHTML = `<h2>${escapeHtml(title)} <small>${groups.length}</small></h2><div class="shelf-cards"></div>`;
  for (const group of groups) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "feature shelf-card";
    button.dataset.shelf = group.name;
    const count = group.movies.length;
    const children = group.children?.length;
    button.innerHTML = `
      <span class="wall-art" aria-hidden="true"></span>
      <span class="wall-copy">
        <strong>${escapeHtml(group.name)} <span aria-hidden="true">→</span></strong>
        <small>${count} ${count === 1 ? "title" : "titles"}${children ? " · "+children+" series" : ""}</small>
      </span>`;
    fillArt(button.querySelector(".wall-art"),group.art || group.movies);
    button.onclick = () => enterShelf(group);
    section.lastElementChild.append(button);
  }
  movieCollectionGrid.append(section);
}

function renderShelves() {
  const active = shelfPath.at(-1)?.group;
  const query = normalizeText(movieSearch.value);
  const matches = movie => movieSearchText(movie).includes(query);
  const visible = group => !query || normalizeText(group.name).includes(query) ||
    group.children?.some(child => normalizeText(child.name).includes(query)) || group.movies.some(matches);
  movieCollectionGrid.replaceChildren();
  byId("movieResults").hidden = true;
  movieSearch.placeholder = active ? "Search this collection" : "Search collections or titles";
  if (!active) {
    appendShelves("Curated collections",curated.filter(visible));
    appendShelves("Franchises",franchises.filter(visible));
    collectionEmptyState.hidden = !!movieCollectionGrid.childElementCount;
    return;
  }
  shelfHeader.innerHTML = `<h2 tabindex="-1">${escapeHtml(active.name)}</h2>`;
  if (!query && active.children?.length) appendShelves("Browse by series",active.children);
  const movies = active.movies.filter(matches).sort((a,b) => (parseInt(a.year)||9999)-(parseInt(b.year)||9999) || compareTitles(a,b));
  const label = document.createElement("div");
  label.className = "shelf-label";
  label.textContent = (query ? "Results" : "All titles")+" · "+movies.length;
  movieCollectionGrid.append(label);
  movieGrid.hidden = false;
  movieGrid.replaceChildren(...movies.map(createMovieCard));
  emptyState.hidden = !!movies.length;
}

function renderMovies() {
  updateFilterCounts();
  updateBack();

  const showingCollections = movieViewMode === "collections";
  movieLibraryView.classList.toggle("collection-mode", showingCollections);
  movieGrid.hidden = showingCollections;
  movieCollectionGrid.hidden = !showingCollections;
  emptyState.hidden = true;
  collectionEmptyState.hidden = true;

  shelfHeader.hidden = !showingCollections || !shelfPath.length;
  byId("movieResults").hidden = showingCollections;
  if (showingCollections) return renderShelves();

  const movies = getFilteredMovies();
  byId("movieResults").textContent = movies.length+" movies";
  movieGrid.innerHTML = "";
  movies.forEach(movie => movieGrid.appendChild(createMovieCard(movie)));
  emptyState.hidden = movies.length !== 0;
}

function setMovieViewMode(mode) {
  if (movieViewMode !== mode) {
    const previousQuery = shelfPath[0]?.query ?? movieSearch.value;
    movieSearch.value = libraryQuery;
    libraryQuery = previousQuery;
  } else if (shelfPath.length) {
    movieSearch.value = shelfPath[0].query;
  }
  shelfPath.length = 0;
  movieViewMode = mode;
  const allActive = mode === "all";

  allMoviesViewButton.classList.toggle("active", allActive);
  movieCollectionsViewButton.classList.toggle("active", !allActive);
  allMoviesViewButton.setAttribute("aria-current", allActive ? "page" : "false");
  movieCollectionsViewButton.setAttribute(
    "aria-current",
    allActive ? "false" : "page"
  );

  movieSearch.placeholder = allActive
    ? "Search my movies"
    : "Search collections...";

  renderMovies();
}

function createWishlistCard(item) {
  const card = document.createElement("button");
  const title = escapeHtml(item.title || "Untitled");
  const poster = escapeHtml(assetPath(item.poster));
  const isGame = item.mediaType === "game";
  const badge = isGame
    ? escapeHtml(platformNames[item.platform] || item.platform || "Game")
    : escapeHtml(item.desiredFormat || "Wanted");

  card.className = isGame
    ? "game-card wishlist-card wishlist-game-card"
    : "movie-card wishlist-card";
  card.type = "button";

  if (isGame) {
    card.innerHTML = `
      <div class="game-poster-shell">
        <img src="${poster}" alt="${title}" loading="lazy">
        <span class="platform-badge wishlist-badge">${badge}</span>
      </div>
      <div class="game-card-copy">
        <h3 class="game-card-title">${title}</h3>
        <p class="game-card-meta">${escapeHtml(item.year || item.release || "Year unknown")}</p>
      </div>`;
  } else {
    card.innerHTML = `
      <div class="movie-poster-shell">
        <img src="${poster}" alt="${title}" loading="lazy">
        <span class="format-badge wishlist-badge">${badge}</span>
      </div>
      <div class="movie-card-copy">
        <h2 class="movie-card-title">${title}</h2>
        <p class="movie-card-meta">${escapeHtml(item.year || "Year unknown")}</p>
      </div>`;
  }

  card.addEventListener("click", () => showWishlistDetail(item));
  return card;
}

function updateWishlistViewControls() {
  const showingGames = wishlistViewMode === "games";

  wishlistMoviesTabButton.classList.toggle("active", !showingGames);
  wishlistGamesTabButton.classList.toggle("active", showingGames);
  wishlistMoviesTabButton.setAttribute("aria-selected", String(!showingGames));
  wishlistGamesTabButton.setAttribute("aria-selected", String(showingGames));

  wishlistFormatFilterField.hidden = showingGames;
  wishlistPlatformFilterField.hidden = !showingGames;
  wishlistSearchLabel.textContent = showingGames ? "Search Games" : "Search Movies";
  wishlistSearch.placeholder = showingGames
    ? "Search game wishlist..."
    : "Search movie wishlist...";

  wishlistGrid.classList.toggle("game-grid", showingGames);
  wishlistGrid.classList.toggle("movie-grid", !showingGames);
  wishlistEmptyMessage.textContent = showingGames
    ? "Add a game with the Wishlist Importer in Developer Tools."
    : "Add a movie with the Wishlist Importer in Developer Tools.";
}

function setWishlistViewMode(mode) {
  wishlistViewMode = mode === "games" ? "games" : "movies";
  wishlistSearch.value = "";
  updateWishlistViewControls();
  renderWishlist();
}

function renderWishlist() {
  updateWishlistViewControls();
  const items = getFilteredWishlist();
  wishlistGrid.innerHTML = "";
  items.forEach(item => wishlistGrid.appendChild(createWishlistCard(item)));
  wishlistEmptyState.hidden = items.length !== 0;
}

function showWishlistDetail(item) {
  const title = escapeHtml(item.title || "Untitled");
  const poster = escapeHtml(assetPath(item.poster));
  const isGame = item.mediaType === "game";
  const platformName = platformNames[item.platform] || item.platform || "Game";

  wishlistDetail.innerHTML = `
    <article class="detail-card" style="--detail-bg: url('${poster}')">
      <div class="detail-backdrop"></div>
      <div class="detail-content">
        <img class="detail-poster" src="${poster}" alt="${title}">
        <div class="detail-copy">
          <p class="eyebrow">${isGame ? "Game Wishlist" : "Movie Wishlist"}</p>
          <h2>${title}</h2>
          <div class="detail-meta">
            ${(item.year || item.release) ? `<span>${escapeHtml(item.year || item.release)}</span>` : ""}
            ${isGame && item.platform ? `<span>${escapeHtml(platformName)}</span>` : ""}
            ${!isGame && item.desiredFormat ? `<span>${escapeHtml(item.desiredFormat)}</span>` : ""}
          </div>
          <section class="detail-section">
            <h3>Status</h3>
            <p>Wanted for the JFT ${isGame ? "game" : "movie"} collection.</p>
          </section>
        </div>
      </div>
    </article>`;

  showView(wishlistDetailView, "wishlist");
}

function createGameCard(game, showPlatform = true) {
  const card = document.createElement("button");
  const platformName = platformNames[game.platform] || game.platform || "Other";
  const title = escapeHtml(game.title || "Untitled");
  const poster = escapeHtml(assetPath(game.poster || game.background || game.cover));
  card.className = "game-card";
  card.type = "button";
  card.innerHTML = `
    <div class="game-poster-shell">
      <img src="${poster}" alt="${title}" loading="lazy">
      ${showPlatform ? `<span class="platform-badge">${escapeHtml(platformName)}</span>` : ""}
    </div>
    <div class="game-card-copy">
      <h3 class="game-card-title">${title}</h3>
      <p class="game-card-meta">${escapeHtml(game.platform === "PC" ? game.ownership : game.release || "Year unknown")}</p>
    </div>`;
  card.addEventListener("click", () => showGameDetail(game));
  return card;
}

function sortPlatforms(platforms) {
  return platforms.slice().sort((a, b) => {
    const ai = platformOrder.indexOf(a), bi = platformOrder.indexOf(b);
    if (ai === -1 && bi === -1) return (platformNames[a] || a).localeCompare(platformNames[b] || b);
    if (ai === -1) return 1;
    if (bi === -1) return -1;
    return ai - bi;
  });
}

function platformLabel(platform, count) {
  const name = escapeHtml(platformNames[platform] || platform);
  const total = count.toLocaleString("en-US") + (count === 1 ? " Game" : " Games");
  return { name, total, bar: `<strong>${name}</strong><small>${total}</small>` };
}

function renderAllGames(games) {
  const grid = document.createElement("div");
  grid.className = "game-grid all-games-grid";
  if (gamePlatformFilter.value) {
    grid.classList.add("filtered-platform");
    brandPlatform(grid, gamePlatformFilter.value);
    if (games.length) {
      const bar = document.createElement("div");
      bar.className = "platform-bar";
      bar.innerHTML = platformLabel(gamePlatformFilter.value, games.length).bar;
      grid.appendChild(bar);
    }
  }
  games.forEach(game => grid.appendChild(createGameCard(game, !gamePlatformFilter.value)));
  gameGroups.appendChild(grid);
}

// Each row follows one 3×3 hardware sheet, left to right.
const hardwareSheets = [
  ["ps5","ps4","ps3","ps2","ps1","psvr","psvita","psp","PC"],
  ["seriesx","xboxone","xbox360","xbox","switch","wii","gamecube","3ds","ds"],
  ["n64","snes","nes","gba","gbc","gameboy","genesis","intellivision","wiiu"]
];
const hardwareColors = {
  switch:"#f3263b", wii:"#48bbeb", wiiu:"#0eaeca", gamecube:"#8365ef",
  n64:"#eeb622", snes:"#9471eb", nes:"#e74436", gba:"#755def",
  gbc:"#18bfa9", gameboy:"#a5be58", genesis:"#2675eb", intellivision:"#cb8744",
  "3ds":"#ed3547", ds:"#8ea5b5", PC:"#94a9c5"
};
const marks = {
  sony: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M8.985 2.596v17.548l3.915 1.261V6.688c0-.69.304-1.151.794-.991.636.181.76.813.76 1.505v5.877c2.441 1.193 4.362-.002 4.362-3.153 0-3.237-1.126-4.674-4.438-5.81-1.307-.448-3.731-1.186-5.393-1.52ZM7.81 12.8l-5.46 1.96c-2.9 1.05-3.2 2.52-.85 3.28 1.88.61 4.05.79 6.31.41v-1.7l-2.04.72c-1.33.47-2.36-.08-1.04-.56l3.08-1.1Zm6.21 2.25c3.15-1.1 6.04-.98 8.37-.19 2.51.84 1.89 2.09-.76 3.08l-7.61 2.73v-1.99l5.68-2.02c1.35-.49.28-1.04-1.07-.56l-4.61 1.63Z"/></svg>',
  xbox: '<svg viewBox="0 0 100 100" fill="currentColor"><path d="M21 14A46 46 0 0 1 79 14Q70 9 50 21Q30 9 21 14M16 19Q20 15 40 31Q10 64 16 81A46 46 0 0 1 16 19M84 19Q80 15 60 31Q90 64 84 81A46 46 0 0 0 84 19M20 85Q13 76 50 42Q87 76 80 85A46 46 0 0 1 20 85"/></svg>',
  switch: '<svg viewBox="0 0 100 100" fill="currentColor"><path fill-rule="evenodd" d="M46 4H33A29 29 0 0 0 4 33V67A29 29 0 0 0 33 96H46ZM38 12H33A21 21 0 0 0 12 33V67A21 21 0 0 0 33 88H38ZM54 4H67A29 29 0 0 1 96 33V67A29 29 0 0 1 67 96H54ZM66 57a9 9 0 1 0 18 0a9 9 0 1 0-18 0"/><circle cx="25" cy="31" r="8"/></svg>'
};
function brandPlatform(element, key) {
  const sheet = hardwareSheets.findIndex(keys => keys.includes(key));
  const slot = sheet < 0 ? -1 : hardwareSheets[sheet].indexOf(key);
  const sony = sheet === 0 && slot < 8;
  const xbox = sheet === 1 && slot < 4;
  const color = sony ? (slot >= 6 ? "#2350c7" : "#1265ed") : xbox ? "#159537" : hardwareColors[key] || "#8195ad";
  element.style.setProperty("--brand", color);
  if (sheet < 0) return "";
  element.style.setProperty("--hardware", "url('./hardware-" + sheet + ".webp')");
  element.style.setProperty("--position", (slot % 3 * 50) + "% " + (Math.floor(slot / 3) * 50) + "%");
  return sony ? marks.sony : xbox ? marks.xbox : key === "switch" ? marks.switch :
    ({PC:"PC", genesis:"SEGA", intellivision:"INTV", wii:"Wii", wiiu:"Wii U", n64:"N64", gamecube:"GC"})[key] || "Nintendo";
}
const expandedPlatforms = new Set();

function renderPlatformGames(games) {
  const grouped = games.reduce((map, game) => {
    const platform = game.platform || "other";
    (map[platform] ||= []).push(game);
    return map;
  }, {});

  sortPlatforms(Object.keys(grouped)).forEach(platform => {
    const platformGames = grouped[platform].slice().sort(compareTitles);
    const section = document.createElement("section");
    section.className = "game-platform-section";
    const mark = brandPlatform(section, platform);
    const label = platformLabel(platform, platformGames.length);
    section.innerHTML = `
      <button class="game-platform-heading" type="button">
        <span class="platform-mark" aria-hidden="true">${mark}</span>
        <span class="platform-copy">
          <strong>${label.name}</strong>
          <small>${label.total} <i aria-hidden="true"></i></small>
        </span>
      </button>
      <div class="platform-bar" aria-hidden="true">${label.bar}</div>
      <div class="game-grid platform-game-grid" hidden></div>`;

    const heading = section.querySelector(".game-platform-heading");
    const grid = section.querySelector(".platform-game-grid");
    function setExpanded(open) {
      if (open && !grid.childElementCount) {
        platformGames.forEach(game => grid.appendChild(createGameCard(game, false)));
      }
      heading.setAttribute("aria-expanded", String(open));
      grid.hidden = !open;
    }
    setExpanded(expandedPlatforms.has(platform) || !!gamePlatformFilter.value || !!gameSearch.value.trim());
    heading.addEventListener("click", () => {
      if (grid.hidden) expandedPlatforms.add(platform);
      else expandedPlatforms.delete(platform);
      setExpanded(grid.hidden);
    });
    gameGroups.appendChild(section);
  });
}

const franchiseHeader = document.createElement("div");
franchiseHeader.id = "gameFranchiseHeader";
franchiseHeader.className = "shelf-header";
franchiseHeader.hidden = true;
gameLibraryView.querySelector(".filter-panel").before(franchiseHeader);
const gameTabs = {all:allGamesViewButton, platform:platformGamesViewButton, franchises:byId("gameFranchises")};
let openFranchise = null;

function franchiseStats(games) {
  const platforms = sortPlatforms([...new Set(games.map(g=>g.platform))]);
  const years = games.map(year).filter(Boolean).sort((a,b)=>a-b);
  const range = years.length === games.length ? [...new Set([years[0],years.at(-1)])].join("–") :
    years.length ? "Earliest dated entry " + years[0] : "";
  const summary = games.length+" entries · "+platforms.length+(platforms.length===1?" platform":" platforms");
  return {range, summary, platforms};
}

function leaveFranchise() {
  const {name,query,scroll,platform,genre} = openFranchise;
  openFranchise = null;
  gameSearch.value = query;
  gamePlatformFilter.value = platform;
  gameGenreFilter.value = genre;
  renderGames();
  [...gameGroups.querySelectorAll(".shelf-card")].find(b=>b.dataset.name===name)?.focus({preventScroll:true});
  window.scrollTo(0,scroll);
}

function renderFranchises(filtered) {
  const query = key(gameSearch.value);
  const allowed = new Set(filtered);
  const groups = gameFranchises(getCollectionGames());
  const results = byId("gameResults");
  if (openFranchise) {
    const group = groups.find(g=>g.name===openFranchise.name);
    const games = (group?.games || []).filter(g=>allowed.has(g))
      .sort((a,b)=>(year(a)||Infinity)-(year(b)||Infinity)||compareTitles(a,b));
    franchiseHeader.hidden = false;
    franchiseHeader.innerHTML = '<h2 tabindex="-1"></h2><p></p>';
    franchiseHeader.querySelector("h2").textContent = openFranchise.name;
    const {summary,range,platforms} = franchiseStats(games);
    franchiseHeader.querySelector("p").textContent = platforms.map(p=>platformNames[p]||p).join(" · ");
    results.textContent = [range,summary].filter(Boolean).join(" · ");
    renderAllGames(games);
    gameEmptyState.hidden = !!games.length;
    return;
  }
  const section = document.createElement("section");
  section.className = "shelf-section";
  section.innerHTML = '<h2>Franchises</h2><div class="shelf-cards"></div>';
  const cards = section.lastElementChild;
  for (const {name,games} of groups) {
    const visible = games.filter(g=>allowed.has(g));
    if (!visible.length || (query && !key(name).includes(query) &&
        !visible.some(g=>key(gameSearchText(g)).includes(query)))) continue;
    const card = document.createElement("button");
    card.type = "button";
    card.dataset.name = name;
    card.className = "feature shelf-card";
    const {summary,range} = franchiseStats(visible);
    card.innerHTML = `<span class="wall-art" aria-hidden="true"></span>
      <span class="wall-copy"><strong>${escapeHtml(name)} <span aria-hidden="true">→</span></strong>
      <small>${summary}${range ? "<br>"+range : ""}</small></span>`;
    const dated = visible.filter(year).sort((a,b)=>year(a)-year(b));
    const sample = dated.length ? dated : visible;
    fillArt(card.firstElementChild,[sample[0],sample[Math.floor((sample.length-1)/2)],sample.at(-1),...visible]);
    card.onclick = () => {
      openFranchise = {name,scroll:window.scrollY,query:gameSearch.value,
        platform:gamePlatformFilter.value,genre:gameGenreFilter.value};
      gameSearch.value = "";
      renderGames();
      franchiseHeader.querySelector("h2").focus({preventScroll:true});
      window.scrollTo(0,0);
    };
    cards.append(card);
  }
  const n = cards.childElementCount;
  results.textContent = n+(n===1?" franchise":" franchises");
  gameEmptyState.hidden = !!n;
  if (n) gameGroups.append(section);
}

function renderGames() {
  updateBack();
  updateFilterCounts();
  const browsing = gameViewMode==="franchises";
  gameSearch.placeholder = browsing && !openFranchise ? "Search franchises or games" : "Search my games";
  gameSearch.setAttribute("aria-label",gameSearch.placeholder);
  const games = getFilteredGames(browsing && !openFranchise);
  gameGroups.replaceChildren();
  franchiseHeader.hidden = true;
  if (browsing) return renderFranchises(games);
  byId("gameResults").textContent = games.length.toLocaleString("en-US")+" games";
  if (gameViewMode === "platform") renderPlatformGames(games);
  else renderAllGames(games);
  gameEmptyState.hidden = games.length !== 0;
}

function setGameViewMode(mode) {
  if (mode==="franchises" && openFranchise) return leaveFranchise();
  openFranchise = null;
  gameViewMode = mode;
  for (const [id,button] of Object.entries(gameTabs)) {
    button.classList.toggle("active",id===mode);
    button.setAttribute("aria-selected",String(id===mode));
  }
  renderGames();
}

function ratingFilePath(movieId) {
  return `${siteBasePath}/library/ratings/movies/${encodeURIComponent(movieId)}.js`;
}

async function loadMovieGuide(movie) {
  const url = ratingFilePath(movie.id);
  const cacheBustedUrl = `${url}?v=${Date.now()}`;

  try {
    // Future-proof path: supports ES module rating files.
    const module = await import(cacheBustedUrl);
    return module.default || module.movieGuide || module;
  } catch (moduleError) {
    // Current generated files use CommonJS (`module.exports = {...}`).
    // GitHub Pages cannot import CommonJS directly, so load and evaluate
    // the trusted, same-origin guide file as a fallback.
    const response = await fetch(cacheBustedUrl, { cache: "no-store" });

    if (!response.ok) {
      if (response.status === 404) return null;
      throw new Error(`Movie guide request failed with ${response.status}`);
    }

    const source = await response.text();
    const module = { exports: {} };
    const exports = module.exports;

    try {
      new Function("module", "exports", `"use strict";\n${source}`)(
        module,
        exports
      );
    } catch (error) {
      console.error("Could not read JFT Movie Guide file:", error);
      throw new Error("The movie guide file could not be read.");
    }

    return module.exports && Object.keys(module.exports).length
      ? module.exports
      : null;
  }
}

function guideValue(guide, ...keys) {
  for (const key of keys) {
    const value = guide?.[key];
    if (value !== undefined && value !== null && value !== "") return value;
  }
  return "";
}

function nestedGuideValue(guide, path, ...fallbackKeys) {
  const value = path.split(".").reduce((current, key) => current?.[key], guide);
  if (value !== undefined && value !== null && value !== "") return value;
  return guideValue(guide, ...fallbackKeys);
}

function paragraphSection(title, value, className = "") {
  if (!value) return "";
  return `
    <section class="guide-panel ${className}">
      <h3>${escapeHtml(title)}</h3>
      <p>${escapeHtml(value)}</p>
    </section>`;
}

function renderWhyItems(items) {
  if (!Array.isArray(items) || !items.length) return "";

  const rows = items.map(item => {
    const entry = typeof item === "object" ? item : { type: "positive", text: item };
    const type = entry.type === "warning" ? "warning" : "positive";
    const icon = type === "warning" ? "⚠" : "✓";
    return `
      <li class="guide-why-item ${type}">
        <span aria-hidden="true">${icon}</span>
        <span>${escapeHtml(entry.text)}</span>
      </li>`;
  }).join("");

  return `
    <section class="guide-panel guide-why">
      <h3>Why It Earned Its Score</h3>
      <ul>${rows}</ul>
    </section>`;
}

function renderTheaterSection(theater) {
  if (!theater || typeof theater !== "object") return "";

  const cards = [
    [theater.dialogue ? "Picture Quality" : "Picture", theater.picture],
    [theater.dialogue ? "HDR & Contrast" : "HDR", theater.hdr],
    [theater.dialogue ? "Surround & Height" : "Dolby Atmos", theater.audio],
    ["Dialogue Clarity", theater.dialogue],
    ["Dynamic Range", theater.dynamicRange],
    ["Bass", theater.bass],
    ["Replay Value", theater.replayValue],
    ["Demo Value", theater.demoValue]
  ].filter(([, value]) => value);

  if (!theater.overview && !cards.length) return "";

  return `
    <section class="guide-major-section">
      <div class="guide-section-heading">
        <span>Theater Experience</span>
        <h3>Built for the big screen</h3>
      </div>
      ${theater.overview ? `<p class="guide-section-intro">${escapeHtml(theater.overview)}</p>` : ""}
      <div class="guide-experience-grid">
        ${cards.map(([title, value]) => `
          <article class="guide-experience-card">
            <h4>${escapeHtml(title)}</h4>
            <p>${escapeHtml(value)}</p>
          </article>`).join("")}
      </div>
    </section>`;
}

function renderDiscernmentSection(section) {
  if (!section || typeof section !== "object") return "";

  const details = [
    ["Violence", section.violence],
    ["Language", section.language],
    ["Sexual Content", section.sexualContent],
    ["Nudity", section.nudity],
    ["Substances", section.substances],
    ["LGBT Influence", section.lgbtInfluence],
    ["Spiritual Themes", section.spiritualThemes],
    ["Biblical Virtues", section.biblicalVirtues],
    ["Family Suitability", section.familySuitability]
  ].filter(([, value]) => value);

  if (!section.overview && !details.length) return "";

  return `
    <section class="guide-major-section guide-discernment">
      <div class="guide-section-heading">
        <span>Biblical Discernment</span>
        <h3>Family awareness</h3>
      </div>
      ${(section.note || section.disclaimer) ? `<p class="guide-discernment-note">${escapeHtml(section.note || section.disclaimer)}</p>` : ""}
      ${section.overview ? `<div class="guide-discernment-overview"><h4>Overview</h4><p>${escapeHtml(section.overview)}</p></div>` : ""}
      <div class="guide-accordion-list">
        ${details.map(([title, value]) => `
          <details class="guide-accordion">
            <summary>${escapeHtml(title)}${section.severity?.[title] ? `<small style="margin-left:auto;padding:0 .65em;color:#e2af79">${escapeHtml(section.severity[title])}</small>` : ""}<span aria-hidden="true">+</span></summary>
            <p>${escapeHtml(value)}</p>
          </details>`).join("")}
      </div>
    </section>`;
}

function renderOwnershipSection(ownership) {
  if (!ownership) return "";
  if (typeof ownership === "string") {
    return paragraphSection("Best Edition", ownership, "guide-ownership");
  }

  // The first two fields are the simplified format used by new guides.
  // The remaining fields preserve compatibility with guides already created.
  const rows = [
    ["Recommended Edition", ownership.bestEdition],
    ["Why", ownership.why],
    ["Master & Framing", ownership.master],
    ["Video & Audio", ownership.formats],
    ["Preferred Format", ownership.preferredFormat],
    ["Streaming Comparison", ownership.streamingComparison],
    ["Upgrade Value", ownership.upgradeValue],
    ["Collection Role", ownership.collectionRole]
  ].filter(([, value]) => value);

  if (!ownership.recommendation && !rows.length) return "";

  return `
    <section class="guide-major-section guide-ownership">
      <div class="guide-section-heading">
        <span>Best Edition</span>
        <h3>${escapeHtml(ownership.recommendation || "Home Theater Recommendation")}</h3>
      </div>
      <div class="guide-ownership-grid">
        ${rows.map(([title, value]) => `
          <article class="guide-ownership-card">
            <h4>${escapeHtml(title)}</h4>
            <p>${escapeHtml(value)}</p>
          </article>`).join("")}
      </div>
    </section>`;
}

function renderDemoScenes(demo) {
  const scenes = Array.isArray(demo) ? demo : demo?.scenes;
  if (!Array.isArray(scenes) || !scenes.length) return "";

  return `
    <section class="guide-major-section guide-demo-scenes">
      <div class="guide-section-heading">
        <span>Best Demo Scenes</span>
        <h3>Show the theater off</h3>
      </div>
      <div class="guide-demo-grid">
        ${scenes.map((scene, index) => {
          const item = scene && typeof scene === "object" ? scene : { title: scene, description: "" };
          const timing = item.timestamp ? (item.approximate === false ? "" : "≈ ") + item.timestamp + (item.end ? " – " + item.end : "") : "";
          const cues = [item.chapter && "Ch. " + item.chapter, timing, item.duration].filter(Boolean).join(" · ");
          const tags = Array.isArray(item.category) ? item.category : [];
          return `
            <article class="guide-demo-card">
              <span class="guide-demo-number">${String(index + 1).padStart(2, "0")}</span>
              <div>
                ${item.title ? `<h4>${escapeHtml(item.title)}</h4>` : ""}
                ${cues ? `<small style="color:#e2af79">${escapeHtml(cues)}</small>` : ""}
                ${tags.length ? `<div style="display:flex;flex-wrap:wrap;gap:.35em;margin:.5em 0">${tags.map(tag => `<small style="padding:.15em .55em;border:1px solid #845d38;border-radius:1em;color:#edbe90">${escapeHtml(tag)}</small>`).join("")}</div>` : ""}
                ${item.description ? `<p>${escapeHtml(item.description)}</p>` : ""}
              </div>
            </article>`;
        }).join("")}
      </div>
    </section>`;
}

function hasCompletedGuideFields(guide) {
  if (!guide || typeof guide !== "object") return false;
  if (guide.rating || guide.theater || guide.biblicalDiscernment || guide.ownership || guide.demo || guide.finalThoughts) return true;

  const metadataKeys = new Set([
    "id", "title", "collection", "franchise", "boothGroup",
    "edition", "year", "rating", "runtime"
  ]);

  return Object.entries(guide).some(([key, value]) => {
    if (metadataKeys.has(key)) return false;
    if (value === undefined || value === null || value === "") return false;
    if (Array.isArray(value)) return value.length > 0;
    if (typeof value === "object") return Object.keys(value).length > 0;
    return true;
  });
}

function renderLegacyGuideSections(guide) {
  const section = (title, value) => paragraphSection(title, value);
  return `
    ${section("JFT Verdict", guideValue(guide, "verdict", "summary", "overview"))}
    ${section("Picture", guideValue(guide, "picture", "pictureQuality", "video"))}
    ${section("HDR", guideValue(guide, "hdr", "hdrQuality"))}
    ${section("Dolby Atmos", guideValue(guide, "audio", "audioQuality", "sound"))}
    ${section("Bass", guideValue(guide, "bass", "bassQuality"))}
    ${section("Demo Value", guideValue(guide, "demoValue"))}
    ${section("Replay Value", guideValue(guide, "rewatchability", "rewatch"))}
    ${renderOwnershipSection(guideValue(guide, "ownership", "ownershipValue", "recommendation"))}
    ${section("Final Thoughts", guideValue(guide, "notes", "review", "finalThoughts"))}`;
}

function renderMovieGuide(movie, guide) {
  const info = guide?.info || guide || {};
  const rating = guide?.rating || {};
  const title = escapeHtml(movie.title || info.title || "Untitled");
  const poster = escapeHtml(assetPath(movie.poster));
  const completed = hasCompletedGuideFields(guide);
  const score = rating.score ?? guideValue(guide, "jftScore", "score");
  const classification = rating.classification || guideValue(guide, "classification", "jftClassification", "tier");
  const tagline = rating.tagline || "";
  const edition = movie.edition || info.edition || "";
  const isGroupedGuide = Boolean(guide?.rating || guide?.theater || guide?.biblicalDiscernment || guide?.demo);

  const sources = guide?.editorial?.sources;
  const credits = Array.isArray(sources) && sources.length ? `<details class="guide-accordion"><summary>Research sources · JFT ${escapeHtml(guide.editorial.version)}<span aria-hidden="true">+</span></summary><p>Research-based review. The JFT Score is an editorial assessment. Times marked ≈ are approximate.</p><ul>${sources.filter(source => /^https:\/\//i.test(source.url)).map(source => `<li><a style="color:#edbe90" target="_blank" rel="noopener noreferrer" href="${escapeHtml(source.url)}">${escapeHtml(source.label)}</a></li>`).join("")}</ul></details>` : "";

  movieGuide.innerHTML = `
    <article class="guide-card" style="--detail-bg: url('${poster}')">
      <div class="detail-backdrop"></div>

      <div class="guide-content">
        <header class="guide-hero">
          <img class="guide-poster" src="${poster}" alt="${title}">

          <div class="guide-heading">
            <p class="eyebrow">JFT Movie Guide</p>
            <h2>${title}</h2>
            ${edition ? `<p class="detail-edition">${escapeHtml(edition)}</p>` : ""}

            ${score !== "" || classification ? `
              <div class="guide-rating-lockup">
                ${classification ? `<div class="guide-classification-badge"><span>★</span>${escapeHtml(classification)}</div>` : ""}
                ${score !== "" ? `<div class="guide-score-line"><strong>${escapeHtml(score)}</strong><span>/ 10</span></div>` : ""}
              </div>
            ` : completed ? `
              <div class="guide-type-badge">Collection Guide</div>
            ` : ""}

            ${tagline ? `<p class="guide-tagline">${escapeHtml(tagline)}</p>` : ""}
          </div>
        </header>

        ${completed ? `
          <div class="guide-body">
            ${isGroupedGuide ? `
              ${renderWhyItems(rating.why)}
              ${paragraphSection("JFT Verdict", rating.verdict, "guide-verdict")}
              ${renderTheaterSection(guide.theater)}
              ${renderDiscernmentSection(guide.biblicalDiscernment)}
              ${renderOwnershipSection(guide.ownership)}
              ${renderDemoScenes(guide.demo)}
              ${paragraphSection("Final Thoughts", guide.finalThoughts, "guide-final-thoughts")}
            ` : renderLegacyGuideSections(guide)}
          </div>` : `
          <div class="guide-coming-soon">
            <span aria-hidden="true">🎬</span>
            <h3>Guide coming soon</h3>
            <p>This movie has a JFT Movie Guide file, but the theater review has not been completed yet.</p>
          </div>`}

        ${credits}
      </div>
    </article>`;

}

async function showMovieGuide(movie) {
  const request = ++guideRequest;
  movieGuide.innerHTML = `
    <div class="guide-loading" role="status">
      <span class="guide-loading-mark" aria-hidden="true">JFT</span>
      <p>Loading Movie Guide…</p>
    </div>`;

  showView(movieGuideView, "movies");

  try {
    const guide = await loadMovieGuide(movie);
    if (request !== guideRequest) return;

    if (!guide) {
      movieGuide.innerHTML = `
        <div class="guide-coming-soon guide-missing">
          <span aria-hidden="true">🎬</span>
          <h2>Guide not created yet</h2>
          <p>
            Run the JFT Movie Guide generator from Developer Tools to create
            this movie's starter file.
          </p>
        </div>`;

      return;
    }

    renderMovieGuide(movie, guide);
  } catch (error) {
    if (request !== guideRequest) return;
    console.error("JFT Movie Guide failed to load:", error);

    movieGuide.innerHTML = `
      <div class="guide-coming-soon guide-error">
        <span aria-hidden="true">!</span>
        <h2>Guide unavailable</h2>
        <p>${escapeHtml(error.message || "The movie guide could not be loaded.")}</p>
      </div>`;

  }
}

function showMovieDetail(movie) {
  const format = getMovieFormat(movie), title = escapeHtml(movie.title || "Untitled");
  const poster = escapeHtml(assetPath(movie.poster));
  movieDetail.innerHTML = `
    <article class="detail-card" style="--detail-bg: url('${poster}')"><div class="detail-backdrop"></div>
      <div class="detail-content"><img class="detail-poster" src="${poster}" alt="${title}">
        <div class="detail-copy"><h2>${title}</h2>${movie.edition ? `<p class="detail-edition">${escapeHtml(movie.edition)}</p>` : ""}
          <div class="detail-meta">${movie.year ? `<span>${escapeHtml(movie.year)}</span>` : ""}${movie.rating ? `<span>${escapeHtml(movie.rating)}</span>` : ""}${movie.runtime ? `<span>${escapeHtml(movie.runtime)}</span>` : ""}${format ? `<span>${escapeHtml(format)}</span>` : ""}</div>
          ${movie.collection ? `<section class="detail-section"><h3>Collection</h3><p>${escapeHtml(movie.collection)}</p></section>` : ""}
          ${movie.franchise ? `<section class="detail-section"><h3>Franchise</h3><p>${escapeHtml(movie.franchise)}</p></section>` : ""}
        </div><div class="detail-actions detail-actions-stack">
          <button id="movieGuideButton" class="movie-guide-button" type="button">JFT Movie Guide</button>
        </div>
      </div></article>`;
  byId("movieGuideButton").addEventListener("click", () => showMovieGuide(movie));
  showView(movieDetailView, "movies");
}

function detailRow(label, value) {
  return value ? `<dt>${escapeHtml(label)}</dt><dd>${escapeHtml(value)}</dd>` : "";
}

function showGameDetail(game, versions = game.versions, selected = 0) {
  const title = escapeHtml(game.title || "Untitled");
  const poster = escapeHtml(assetPath(game.poster || game.background || game.cover));
  const platformName = platformNames[game.platform] || game.platform || "Other";
  const ownership = Array.isArray(game.ownership) ? game.ownership.join(", ") : game.ownership;
  brandPlatform(gameDetail, game.platform);
  gameDetail.innerHTML = `
    <article class="detail-card" style="--detail-bg: url('${poster}')"><div class="detail-backdrop"></div>
      <div class="detail-content"><img class="detail-poster" src="${poster}" alt="${title}">
        <div class="detail-copy"><h2>${title}</h2><p class="detail-edition">${escapeHtml(platformName)}</p>
          <div class="detail-meta">${game.release ? `<span>${escapeHtml(game.release)}</span>` : ""}${game.rating ? `<span>${escapeHtml(game.rating)}</span>` : ""}${game.players ? `<span>${escapeHtml(game.players)} Players</span>` : ""}</div>
          <dl class="game-detail-list">${detailRow("Platform", platformName)}${detailRow("Genre", valueList(game.genre).join(", "))}${detailRow("Developer", game.developer)}${detailRow("Publisher", game.publisher)}${detailRow("Collection", game.collection)}${detailRow("Ownership", ownership)}${detailRow("Included with", game.access)}</dl>
        </div><div class="detail-actions">${game.store && game.access ? `<a class="back-button" href="${escapeHtml(game.store)}" target="_blank" rel="noopener noreferrer">Open store</a>` : ""}</div>
      </div></article>`;
  if (versions?.length > 1) {
    const label = document.createElement("label");
    label.className = "filter-field game-versions";
    label.textContent = "Ways to play";
    const select = document.createElement("select");
    versions.forEach((version,index) => {
      const source = version.access || valueList(version.ownership).join(", ");
      const platform = platformNames[version.platform] || version.platform;
      select.add(new Option([platform,source,version.release].filter(Boolean).join(" · "),String(index)));
    });
    select.selectedIndex = selected;
    select.onchange = () => {
      showGameDetail(versions[select.selectedIndex],versions,select.selectedIndex);
      gameDetail.querySelector("select").focus({preventScroll:true});
    };
    label.append(select);
    gameDetail.querySelector(".game-detail-list").before(label);
  }
  showView(gameDetailView, "games");
}


const MEDIA_PROGRESS_KEY = "jft-media-progress";
const LEGACY_PLAYLIST_PROGRESS_PREFIX = "jft-playlist-progress:";

// Playlist planner settings.
// JavaScript day numbers: 0 = Sunday, 1 = Monday, ... 6 = Saturday.
const PLAYLIST_SETTINGS = {
  weekStartsOn: 1
};

function loadMediaProgress() {
  try {
    const saved = JSON.parse(
      localStorage.getItem(MEDIA_PROGRESS_KEY) || "{}"
    );

    return saved && typeof saved === "object" && !Array.isArray(saved)
      ? saved
      : {};
  } catch (error) {
    console.warn("Could not read JFT media progress:", error);
    return {};
  }
}

function saveMediaProgress(progress) {
  localStorage.setItem(
    MEDIA_PROGRESS_KEY,
    JSON.stringify(progress)
  );
}

function getMediaProgressId(item) {
  if (item.displayType === "episode") {
    return `episode:${item.ref}:s${item.season}:e${item.episode}`;
  }

  if (item.displayType === "special") {
    return `special:${item.id || item.progressId || item.ref}`;
  }

  return `movie:${item.ref}`;
}

function isPlaylistItemWatched(item, progress = loadMediaProgress()) {
  const entry = progress[getMediaProgressId(item)];

  if (entry === true) return true;

  return Boolean(
    entry &&
    typeof entry === "object" &&
    entry.watched === true
  );
}

function setPlaylistItemWatched(item, watched) {
  const progress = loadMediaProgress();
  const progressId = getMediaProgressId(item);

  if (watched) {
    progress[progressId] = {
      watched: true,
      watchedAt: new Date().toISOString()
    };
  } else {
    delete progress[progressId];
  }

  saveMediaProgress(progress);
}

function getPlaylistProgressState(items) {
  const progress = loadMediaProgress();
  const watchedStates = items.map(item =>
    isPlaylistItemWatched(item, progress)
  );

  const watchedCount = watchedStates.filter(Boolean).length;
  const currentIndex = watchedStates.findIndex(watched => !watched);

  return {
    watchedStates,
    watchedCount,
    remainingCount: Math.max(items.length - watchedCount, 0),
    currentIndex: currentIndex === -1 ? items.length : currentIndex,
    currentItem: currentIndex === -1 ? null : items[currentIndex],
    isComplete: items.length > 0 && watchedCount === items.length
  };
}

function getPreviousWatchedItem(items, currentIndex) {
  const progress = loadMediaProgress();

  for (
    let index = Math.min(currentIndex - 1, items.length - 1);
    index >= 0;
    index -= 1
  ) {
    if (isPlaylistItemWatched(items[index], progress)) {
      return items[index];
    }
  }

  for (let index = items.length - 1; index >= 0; index -= 1) {
    if (isPlaylistItemWatched(items[index], progress)) {
      return items[index];
    }
  }

  return null;
}

function resetPlaylistMediaProgress(items) {
  const progress = loadMediaProgress();

  items.forEach(item => {
    delete progress[getMediaProgressId(item)];
  });

  saveMediaProgress(progress);
}

function resolvePlaylistMedia(ref) {
  const owned = getCollectionMovies().find(movie => movie.id === ref);
  if (owned) {
    return {
      ...owned,
      mediaType: owned.mediaType || "movie",
      availabilityLabel: getMovieFormat(owned) || "Owned",
      availabilityType: "owned"
    };
  }

  const accessible = accessibleMediaLibrary.find(item => item.id === ref);
  if (accessible) {
    return {
      ...accessible,
      availabilityLabel: accessible.provider || "Available",
      availabilityType: "accessible"
    };
  }

  return {
    id: ref,
    title: ref,
    mediaType: "unknown",
    availabilityLabel: "Not in library",
    availabilityType: "missing",
    poster: ""
  };
}


function specialParentCandidates(item) {
  const candidates = [item.parentRef, item.mediaRef].filter(Boolean);
  const ref = String(item.ref || "");

  const stripped = ref
    .replace(/-(all-)?credits?(-scene)?$/i, "")
    .replace(/-(post|mid|end)-credits?(-scene)?$/i, "")
    .replace(/-episode-\d+-(post|mid|end)-credits?(-scene)?$/i, "")
    .replace(/-ep-\d+-(post|mid|end)-credits?(-scene)?$/i, "");

  if (stripped && stripped !== ref) candidates.push(stripped);

  const knownParents = {
    "captain-america-the-first-avenger-credits":
      "captain-america-the-first-avenger",
    "wandavision-episode-9-mid-credit":
      "wandavision",
    "wandavision-ep-9-mid-credit-scene":
      "wandavision"
  };

  if (knownParents[ref]) candidates.push(knownParents[ref]);

  return [...new Set(candidates)];
}

function resolveSpecialParentMedia(item) {
  for (const candidate of specialParentCandidates(item)) {
    const media = resolvePlaylistMedia(candidate);
    if (media.availabilityType !== "missing") return media;
  }

  return null;
}

function getSpecialLabel(item) {
  if (item.specialLabel) return String(item.specialLabel);

  const title = String(item.title || "");
  const parentTitle = String(item.parentTitle || "");

  if (parentTitle && title.startsWith(parentTitle)) {
    const remainder = title
      .slice(parentTitle.length)
      .replace(/^[\s:–—-]+/, "")
      .replace(/^\((.*)\)$/, "$1")
      .trim();

    if (remainder) return remainder;
  }

  const ref = normalizeText(item.ref);

  if (ref.includes("all-credits")) return "All Credits";
  if (ref.includes("mid-credit")) return "Mid-Credit Scene";
  if (ref.includes("post-credit")) return "Post-Credit Scene";
  if (ref.includes("end-credit")) return "End-Credit Scene";
  if (ref.endsWith("-credits")) return "Credits";

  return "Credit Scene";
}

function expandPlaylistItems(playlist) {
  const expanded = [];

  (playlist.items || []).forEach(item => {
    const isSpecial = item.type === "special";
    const directMedia = resolvePlaylistMedia(item.ref);
    const parentMedia = isSpecial
      ? resolveSpecialParentMedia(item)
      : null;

    const media = parentMedia || directMedia;
    const displayTitle = isSpecial
      ? parentMedia?.title || item.parentTitle || item.title || directMedia.title
      : item.title || media.title;

    const shared = {
      ...media,
      ...item,
      title: displayTitle,
      parentTitle: parentMedia?.title || item.parentTitle || "",
      poster: item.poster || parentMedia?.poster || media.poster || "",
      specialLabel: isSpecial
        ? getSpecialLabel({
            ...item,
            parentTitle: parentMedia?.title || item.parentTitle || ""
          })
        : ""
    };

    if (item.type === "episode-list") {
      (item.episodes || []).forEach(episode => {
        expanded.push({
          ...shared,
          progressId:
            episode.id ||
            `${item.id || item.ref}-s${episode.season}-e${episode.episode}`,
          displayType: "episode",
          season: episode.season,
          episode: episode.episode,
          episodeTitle: episode.title || ""
        });
      });

      return;
    }

    if (item.type === "season") {
      const series = seriesLibrary.find(
        entry => entry.id === item.ref
      );

      const seasonData = series?.seasons?.find(
        season => Number(season.season) === Number(item.season)
      );

      const libraryEpisodes = seasonData?.episodes || [];

      if (libraryEpisodes.length > 0) {
        libraryEpisodes.forEach(episode => {
          expanded.push({
            ...shared,
            progressId:
              `${item.id || item.ref}-s${item.season}-e${episode.episode}`,
            displayType: "episode",
            season: item.season,
            episode: episode.episode,
            episodeTitle: episode.title || ""
          });
        });

        return;
      }

      // Fallback for older playlist files that still use episodeCount.
      const episodeCount = Number(item.episodeCount || 0);

      for (let episode = 1; episode <= episodeCount; episode += 1) {
        expanded.push({
          ...shared,
          progressId:
            `${item.id || item.ref}-s${item.season}-e${episode}`,
          displayType: "episode",
          season: item.season,
          episode,
          episodeTitle: ""
        });
      }

      return;
    }

    expanded.push({
      ...shared,
      progressId: item.id || item.ref,
      displayType: item.type || media.mediaType || "movie"
    });
  });

  return expanded;
}

function migrateLegacyPlaylistProgress() {
  const mediaProgress = loadMediaProgress();
  let changed = false;

  playlistLibrary.forEach(playlist => {
    const legacyKey =
      `${LEGACY_PLAYLIST_PROGRESS_PREFIX}${playlist.id}`;

    const legacyValue = localStorage.getItem(legacyKey);
    if (legacyValue === null) return;

    const watchedCount = Number.parseInt(legacyValue, 10);
    const items = expandPlaylistItems(playlist);

    if (Number.isInteger(watchedCount) && watchedCount > 0) {
      items
        .slice(0, Math.min(watchedCount, items.length))
        .forEach(item => {
          const progressId = getMediaProgressId(item);

          if (!mediaProgress[progressId]) {
            mediaProgress[progressId] = {
              watched: true,
              watchedAt: new Date().toISOString(),
              migratedFrom: playlist.id
            };

            changed = true;
          }
        });
    }

    localStorage.removeItem(legacyKey);
  });

  if (changed) {
    saveMediaProgress(mediaProgress);
  }
}

function playlistItemLabel(item) {
  if (item.displayType === "episode") {
    const episodeCode = `S${item.season} E${item.episode}`;
    return item.episodeTitle
      ? `${episodeCode} — ${item.episodeTitle}`
      : episodeCode;
  }

  if (item.displayType === "special") {
    return item.note || "Specially placed credit scene";
  }

  const parts = [
    item.year ? String(item.year) : "Movie",
    item.priority
  ].filter(Boolean);

  return parts.join(" · ");
}


const DAY_IN_MILLISECONDS = 24 * 60 * 60 * 1000;

function getStartOfPlaylistWeek(date = new Date()) {
  const start = new Date(date);
  start.setHours(0, 0, 0, 0);

  const currentDay = start.getDay();
  const daysSinceWeekStart =
    (currentDay - PLAYLIST_SETTINGS.weekStartsOn + 7) % 7;

  start.setDate(start.getDate() - daysSinceWeekStart);
  return start;
}

function getEndOfPlaylistWeek(date = new Date()) {
  const end = getStartOfPlaylistWeek(date);
  end.setDate(end.getDate() + 7);
  return end;
}

function getPlaylistWeekProgress(items, weeklyGoal) {
  const progress = loadMediaProgress();
  const now = new Date();
  const weekStart = getStartOfPlaylistWeek(now);
  const weekEnd = getEndOfPlaylistWeek(now);

  const watchedThisWeek = items.reduce((count, item) => {
    const entry = progress[getMediaProgressId(item)];

    if (
      !entry ||
      typeof entry !== "object" ||
      entry.watched !== true ||
      !entry.watchedAt ||
      entry.migratedFrom
    ) {
      return count;
    }

    const watchedAt = new Date(entry.watchedAt);

    if (
      Number.isNaN(watchedAt.getTime()) ||
      watchedAt < weekStart ||
      watchedAt >= weekEnd
    ) {
      return count;
    }

    return count + 1;
  }, 0);

  const remainingThisWeek = Math.max(weeklyGoal - watchedThisWeek, 0);
  const aheadBy = Math.max(watchedThisWeek - weeklyGoal, 0);
  const progressPercent =
    weeklyGoal > 0
      ? Math.min(Math.round((watchedThisWeek / weeklyGoal) * 100), 100)
      : 100;

  const today = new Date(now);
  today.setHours(0, 0, 0, 0);

  const daysUntilReset = Math.max(
    Math.ceil((weekEnd.getTime() - today.getTime()) / DAY_IN_MILLISECONDS),
    0
  );

  let resetLabel = "";
  if (daysUntilReset <= 1) {
    resetLabel = "Resets tomorrow";
  } else {
    resetLabel = `Resets in ${daysUntilReset} days`;
  }

  let paceLabel = "";
  if (weeklyGoal === 0) {
    paceLabel = "Goal complete";
  } else if (aheadBy > 0) {
    paceLabel = `+${aheadBy} ahead`;
  } else if (remainingThisWeek === 0) {
    paceLabel = "Weekly goal complete";
  } else {
    paceLabel = `${remainingThisWeek} remaining this week`;
  }

  return {
    watchedThisWeek,
    weeklyGoal,
    remainingThisWeek,
    aheadBy,
    progressPercent,
    weekStart,
    weekEnd,
    resetLabel,
    paceLabel
  };
}



function parsePlaylistEventDate(dateValue) {
  if (!dateValue) return null;

  const parts = String(dateValue).split("-").map(Number);
  if (parts.length !== 3 || parts.some(part => !Number.isInteger(part))) {
    return null;
  }

  const [year, month, day] = parts;
  const date = new Date(year, month - 1, day);
  return Number.isNaN(date.getTime()) ? null : date;
}

function formatPlaylistEventDate(date) {
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric"
  }).format(date);
}

function getPlaylistEventStatus(weeklyGoal, remainingEntries, daysRemaining) {
  if (remainingEntries === 0) return { label: "Complete", level: "complete" };
  if (daysRemaining < 0) return { label: "Target Passed", level: "behind" };
  if (weeklyGoal <= 2) return { label: "Comfortably On Track", level: "ahead" };
  if (weeklyGoal <= 5) return { label: "On Track", level: "on-track" };
  if (weeklyGoal <= 8) return { label: "Pick Up the Pace", level: "warning" };
  return { label: "Marathon Mode", level: "behind" };
}

function getPlaylistEventUrgency(daysRemaining, remainingEntries) {
  if (remainingEntries === 0) return "complete";
  if (daysRemaining < 0) return "passed";
  if (daysRemaining <= 7) return "urgent";
  if (daysRemaining <= 30) return "near";
  if (daysRemaining <= 90) return "approaching";
  return "normal";
}

function getWeeklyGoalMessage(weeklyGoal, remainingEntries) {
  if (remainingEntries === 0) return "You are ready for the event.";
  if (weeklyGoal <= 2) return "A light week should keep you comfortably on pace.";
  if (weeklyGoal <= 5) return "A few viewing sessions this week should keep you on track.";
  if (weeklyGoal <= 8) return "Plan a couple of longer sessions or a weekend binge.";
  if (weeklyGoal <= 12) return "Several binge sessions will help bring the goal back down.";
  return "A major catch-up week is needed to finish by the target date.";
}

function calculatePlaylistEvent(playlist, itemCount, completedEntries) {
  const eventDate = parsePlaylistEventDate(playlist.event?.date);
  if (!eventDate) return null;

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  eventDate.setHours(0, 0, 0, 0);

  const daysRemaining = Math.ceil(
    (eventDate.getTime() - today.getTime()) / DAY_IN_MILLISECONDS
  );

  const remainingEntries = Math.max(itemCount - completedEntries, 0);
  const weeksRemaining = daysRemaining > 0 ? daysRemaining / 7 : 0;

  const weeklyGoal =
    remainingEntries === 0
      ? 0
      : weeksRemaining > 0
        ? Math.ceil(remainingEntries / weeksRemaining)
        : remainingEntries;

  const percentComplete =
    itemCount > 0
      ? Math.round((completedEntries / itemCount) * 100)
      : 0;

  const status = getPlaylistEventStatus(
    weeklyGoal,
    remainingEntries,
    daysRemaining
  );

  const items = expandPlaylistItems(playlist);
  const weekProgress = getPlaylistWeekProgress(items, weeklyGoal);

  return {
    title: playlist.event.title || playlist.title,
    date: eventDate,
    formattedDate: formatPlaylistEventDate(eventDate),
    daysRemaining,
    remainingEntries,
    completedEntries,
    totalEntries: itemCount,
    weeklyGoal,
    percentComplete,
    status,
    urgency: getPlaylistEventUrgency(daysRemaining, remainingEntries),
    weeklyGoalMessage: getWeeklyGoalMessage(weeklyGoal, remainingEntries),
    weekProgress
  };
}

function playlistCountdownLabel(eventData) {
  if (eventData.remainingEntries === 0) return "Ready";
  if (eventData.daysRemaining < 0) {
    const daysPast = Math.abs(eventData.daysRemaining);
    return `${daysPast} ${daysPast === 1 ? "day" : "days"} past`;
  }
  if (eventData.daysRemaining === 0) return "Today";

  return `${eventData.daysRemaining} ${
    eventData.daysRemaining === 1 ? "day" : "days"
  } remaining`;
}

function renderPlaylistEventCard(eventData) {
  if (!eventData) return "";

  return `
    <section class="playlist-event-card urgency-${escapeHtml(eventData.urgency)}">
      <div class="playlist-event-heading">
        <div>
          <p class="eyebrow">Upcoming Event</p>
          <h2>${escapeHtml(eventData.title)}</h2>
          <p>${escapeHtml(eventData.formattedDate)}</p>
        </div>

        <div class="playlist-event-countdown">
          <strong>${
            eventData.daysRemaining < 0
              ? Math.abs(eventData.daysRemaining)
              : eventData.daysRemaining
          }</strong>
          <span>${
            eventData.daysRemaining < 0
              ? "Days Past"
              : eventData.daysRemaining === 0
                ? "Today"
                : "Days Remaining"
          }</span>
        </div>
      </div>

      <div class="playlist-event-progress">
        <div class="playlist-event-progress-copy">
          <span>Progress</span>
          <strong>${eventData.completedEntries} / ${eventData.totalEntries} Entries</strong>
        </div>

        <div
          class="playlist-event-progress-track"
          role="progressbar"
          aria-label="Playlist progress"
          aria-valuemin="0"
          aria-valuemax="100"
          aria-valuenow="${eventData.percentComplete}"
        >
          <span style="width: ${eventData.percentComplete}%"></span>
        </div>

        <span class="playlist-event-percentage">${eventData.percentComplete}%</span>
      </div>

      <div class="playlist-weekly-tracker">
        <div class="playlist-weekly-heading">
          <div>
            <span>This Week</span>
            <strong>
              ${eventData.weekProgress.watchedThisWeek} / ${eventData.weekProgress.weeklyGoal}
            </strong>
          </div>

          <div class="playlist-weekly-copy">
            <strong>${escapeHtml(eventData.weekProgress.paceLabel)}</strong>
            <small>${escapeHtml(eventData.weekProgress.resetLabel)}</small>
          </div>
        </div>

        <div
          class="playlist-weekly-progress-track"
          role="progressbar"
          aria-label="This week's playlist goal"
          aria-valuemin="0"
          aria-valuemax="${Math.max(eventData.weekProgress.weeklyGoal, 1)}"
          aria-valuenow="${eventData.weekProgress.watchedThisWeek}"
        >
          <span style="width: ${eventData.weekProgress.progressPercent}%"></span>
        </div>
      </div>

      <div class="playlist-event-stats">
        <div class="playlist-event-stat">
          <span>To Finish On Time</span>
          <strong>${eventData.weeklyGoal}</strong>
          <small>${eventData.weeklyGoal === 1 ? "Entry Per Week" : "Entries Per Week"}</small>
        </div>

        <div class="playlist-event-stat">
          <span>Remaining</span>
          <strong>${eventData.remainingEntries}</strong>
          <small>${eventData.remainingEntries === 1 ? "Entry" : "Entries"}</small>
        </div>

        <div class="playlist-event-stat">
          <span>Status</span>
          <strong class="playlist-event-status status-${escapeHtml(eventData.status.level)}">
            ${escapeHtml(eventData.status.label)}
          </strong>
          <small>${escapeHtml(eventData.weeklyGoalMessage)}</small>
        </div>
      </div>
    </section>
  `;
}

function createPlaylistCard(playlist) {
  const card = document.createElement("button");
  const items = expandPlaylistItems(playlist);
  const progressState = getPlaylistProgressState(items);
  const currentItem = progressState.currentItem;
  const eventData = calculatePlaylistEvent(
    playlist,
    items.length,
    progressState.watchedCount
  );
  const watched = progressState.watchedCount;
  const episode = currentItem?.displayType === "episode" ? " · "+playlistItemLabel(currentItem) : "";
  card.className = "watch-card";
  card.dataset.playlistId = playlist.id;
  card.type = "button";
  card.dataset.state = progressState.isComplete ? "done" : watched ? "started" : "new";
  card.innerHTML = `
    <span class="feature">
      <span class="wall-art" aria-hidden="true"></span>
      <span class="wall-copy">
        <span class="wall-kicker">${watched} of ${items.length} watched</span>
        <strong>${escapeHtml(playlist.title)} <span aria-hidden="true">→</span></strong>
      </span>
    </span>
    <progress aria-label="Watched" value="${watched}" max="${items.length || 1}"></progress>
    <span class="watch-next">
      ${currentItem ? `<b>${watched ? "Up next" : "Start with"}</b> ${escapeHtml(currentItem.title+episode)}` : progressState.isComplete ? "Completed ✓" : "No entries"}
      ${eventData ? `<small>${escapeHtml(eventData.title)} · ${escapeHtml(playlistCountdownLabel(eventData))} · Weekly goal ${eventData.weeklyGoal}</small>` : ""}
    </span>`;
  fillArt(card.querySelector(".wall-art"),[playlist,currentItem,...items]);
  card.addEventListener("click", () => showPlaylistDetail(playlist));
  return card;
}

let playlistStatus = "all";
const statusButtons = playlistLibraryView.querySelectorAll("[data-status]");
statusButtons.forEach(button => button.onclick = () => {
  playlistStatus = button.dataset.status;
  renderPlaylists();
});
function renderPlaylists() {
  statusButtons.forEach(button => {
    const selected = playlistStatus === button.dataset.status;
    button.classList.toggle("active", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
  const cards = playlistLibrary.map(createPlaylistCard)
    .filter(card => playlistStatus === "all" || card.dataset.state === playlistStatus);
  playlistGrid.replaceChildren(...cards);
  if (!cards.length) playlistGrid.textContent = playlistStatus === "done" ? "No finished playlists yet." : "No playlists in progress.";
}

const PLAYLIST_LONG_PRESS_MS = 650;
let playlistLongPressTimer = null;
let playlistLongPressTriggered = false;
let playlistActionSheet = null;

function closePlaylistActionSheet() {
  playlistActionSheet?.remove();
  playlistActionSheet = null;
}

function openPlaylistActionSheet(item, isWatched, rerender) {
  closePlaylistActionSheet();

  const sheet = document.createElement("div");
  sheet.className = "playlist-action-sheet-backdrop";
  sheet.setAttribute("role", "presentation");

  sheet.innerHTML = `
    <div
      class="playlist-action-sheet"
      role="dialog"
      aria-modal="true"
      aria-labelledby="playlistActionSheetTitle"
    >
      <div class="playlist-action-sheet-handle" aria-hidden="true"></div>

      <div class="playlist-action-sheet-copy">
        <p class="eyebrow">Playlist Item</p>
        <h2 id="playlistActionSheetTitle">
          ${escapeHtml(item.title)}
        </h2>
        ${
          item.displayType === "special"
            ? `<p class="playlist-special-label">🎬 ${escapeHtml(item.specialLabel)}</p>`
            : ""
        }
        <p>${escapeHtml(playlistItemLabel(item))}</p>
      </div>

      <div class="playlist-action-sheet-actions">
        <button
          id="playlistToggleWatchedButton"
          class="${isWatched ? "secondary-button" : "movie-guide-button"}"
          type="button"
        >
          ${isWatched ? "Mark Unwatched" : "Mark Watched"}
        </button>

        <button
          id="playlistActionCancelButton"
          class="secondary-button"
          type="button"
        >
          Cancel
        </button>
      </div>
    </div>
  `;

  document.body.appendChild(sheet);
  playlistActionSheet = sheet;

  const toggleButton = sheet.querySelector(
    "#playlistToggleWatchedButton"
  );

  const cancelButton = sheet.querySelector(
    "#playlistActionCancelButton"
  );

  toggleButton.addEventListener("click", () => {
    setPlaylistItemWatched(item, !isWatched);
    closePlaylistActionSheet();
    rerender();
  });

  cancelButton.addEventListener(
    "click",
    closePlaylistActionSheet
  );

  sheet.addEventListener("click", event => {
    if (event.target === sheet) {
      closePlaylistActionSheet();
    }
  });

  document.addEventListener(
    "keydown",
    function handleEscape(event) {
      if (event.key !== "Escape") return;

      closePlaylistActionSheet();
      document.removeEventListener(
        "keydown",
        handleEscape
      );
    }
  );

  window.setTimeout(() => {
    toggleButton.focus();
  }, 0);
}

function attachPlaylistItemActions(
  container,
  items,
  watchedStates,
  rerender
) {
  container
    .querySelectorAll(".playlist-item[data-playlist-index]")
    .forEach(row => {
      const index = Number.parseInt(
        row.dataset.playlistIndex,
        10
      );

      const item = items[index];
      if (!item) return;

      const isWatched = Boolean(watchedStates[index]);

      const clearLongPress = () => {
        window.clearTimeout(playlistLongPressTimer);
        playlistLongPressTimer = null;
      };

      const startLongPress = event => {
        if (
          event.pointerType === "mouse" &&
          event.button !== 0
        ) {
          return;
        }

        playlistLongPressTriggered = false;
        clearLongPress();

        playlistLongPressTimer = window.setTimeout(() => {
          playlistLongPressTriggered = true;

          if (navigator.vibrate) {
            navigator.vibrate(35);
          }

          openPlaylistActionSheet(
            item,
            isWatched,
            rerender
          );
        }, PLAYLIST_LONG_PRESS_MS);
      };

      row.addEventListener("pointerdown", startLongPress);
      row.addEventListener("pointerup", clearLongPress);
      row.addEventListener("pointercancel", clearLongPress);
      row.addEventListener("pointerleave", clearLongPress);

      row.addEventListener("contextmenu", event => {
        event.preventDefault();
        clearLongPress();

        openPlaylistActionSheet(
          item,
          isWatched,
          rerender
        );
      });

      row.addEventListener("keydown", event => {
        if (event.key !== "Enter" && event.key !== " ") {
          return;
        }

        event.preventDefault();

        openPlaylistActionSheet(
          item,
          isWatched,
          rerender
        );
      });

      row.addEventListener("click", event => {
        if (!playlistLongPressTriggered) return;

        event.preventDefault();
        event.stopPropagation();
        playlistLongPressTriggered = false;
      });
    });
}

function renderPlaylistItemRow(item, index, watchedStates, currentIndex) {
  const isWatched = watchedStates[index];
  const state = isWatched ? "watched" : index === currentIndex ? "current" : "upcoming";
  return `
        <li
          class="playlist-item ${state} ${item.displayType === "special" ? "special" : ""} ${item.poster ? "" : "no-poster"}"
          data-playlist-index="${index}"
          tabindex="0"
          aria-label="${escapeHtml(item.title)}. Press and hold for actions."
        >
          <span class="playlist-item-status" aria-hidden="true">
            ${
              isWatched
                ? "✓"
                : index === currentIndex
                  ? "▶"
                  : index + 1
            }
          </span>

          ${
            item.poster
              ? `
                <img
                  src="${escapeHtml(assetPath(item.poster))}"
                  alt=""
                  loading="lazy"
                >
              `
              : ""
          }

          <div class="playlist-item-copy">
            <strong>${escapeHtml(item.title)}</strong>

            ${
              item.displayType === "special"
                ? `
                  <span class="playlist-special-label">
                    🎬 ${escapeHtml(item.specialLabel)}
                  </span>
                  <span class="playlist-special-note">
                    ${escapeHtml(playlistItemLabel(item))}
                  </span>
                `
                : `
                  <span>${escapeHtml(playlistItemLabel(item))}</span>
                `
            }
          </div>

          ${
            item.displayType !== "special"
              ? `
                <span class="availability-badge ${escapeHtml(item.availabilityType)}">
                  ${escapeHtml(item.availabilityLabel)}
                </span>
              `
              : ""
          }
        </li>
      `;
}

function renderPlaylistEpisodeGroup(items, watchedStates, currentIndex, start, end, openGroups) {
  const first = items[start];
  const key = `series-${start}`;
  const count = end - start;
  const watched = watchedStates.slice(start, end).filter(Boolean).length;
  const nextIndex = watchedStates.findIndex((value, index) => index >= start && index < end && !value);
  const next = nextIndex >= 0 ? items[nextIndex] : null;
  const isCurrent = currentIndex >= start && currentIndex < end;
  const seasons = [];
  for (let i = start; i < end;) {
    const season = items[i].season;
    let j = i + 1;
    while (j < end && items[j].season === season) j++;
    seasons.push({season, start:i, end:j});
    i = j;
  }
  const episodeRows = (from, to) => items.slice(from, to).map((item, offset) =>
    renderPlaylistItemRow(item, from + offset, watchedStates, currentIndex)
  ).join("");
  const countLabel = `${watched}/${count} episodes watched`;
  const nextLabel = next ? `Next: S${next.season} E${next.episode}` : "Complete ✓";
  const subtitle = seasons.length === 1 ? `Season ${first.season} · ${countLabel}` : `${seasons.length} seasons · ${countLabel}`;
  const content = seasons.length === 1
    ? `<ol class="playlist-episode-list">${episodeRows(start, end)}</ol>`
    : seasons.map(season => {
        const seasonKey = `season-${season.start}`;
        const seasonCount = season.end - season.start;
        const watchedCount = watchedStates.slice(season.start, season.end).filter(Boolean).length;
        const isCurrentSeason = currentIndex >= season.start && currentIndex < season.end;
        return `<details class="playlist-season-group${isCurrentSeason ? " current" : ""}" data-playlist-group="${seasonKey}" ${openGroups.has(seasonKey) ? "open" : ""}>
          <summary class="playlist-season-summary">
            <span class="playlist-group-copy"><strong>Season ${escapeHtml(season.season)}</strong><small>${watchedCount}/${seasonCount} watched${isCurrentSeason ? " · Up next" : ""}</small></span>
            <span class="playlist-group-chevron" aria-hidden="true"></span>
          </summary>
          <ol class="playlist-episode-list">${episodeRows(season.start, season.end)}</ol>
        </details>`;
      }).join("");
  return `<li class="playlist-series-group">
    <details class="playlist-series-details${isCurrent ? " current" : ""}" data-playlist-group="${key}" ${openGroups.has(key) ? "open" : ""}>
      <summary class="playlist-series-summary${first.poster ? "" : " no-poster"}">
        ${first.poster ? `<img src="${escapeHtml(assetPath(first.poster))}" alt="" loading="lazy">` : ""}
        <span class="playlist-group-copy">
          <strong>${escapeHtml(first.title)}</strong>
          <small>${escapeHtml(subtitle)}</small>
          <small class="playlist-group-next">${escapeHtml(nextLabel)}${isCurrent ? " · Up next" : ""}</small>
          <span class="availability-badge ${escapeHtml(first.availabilityType)}">${escapeHtml(first.availabilityLabel)}</span>
        </span>
        <span class="playlist-group-chevron" aria-hidden="true"></span>
      </summary>
      <div class="playlist-series-body">${content}</div>
    </details>
  </li>`;
}

function renderPlaylistItemsBySection(items, watchedStates, currentIndex, openGroups = new Set()) {
  const rows = [];
  let previousSection = null;
  for (let i = 0; i < items.length;) {
    const item = items[i];
    const section = item.section || "Playlist";
    if (section !== previousSection) {
      rows.push(`<li class="playlist-section-heading"><span>${escapeHtml(section)}</span></li>`);
      previousSection = section;
    }
    if (item.displayType !== "episode") {
      rows.push(renderPlaylistItemRow(item, i, watchedStates, currentIndex));
      i++;
      continue;
    }
    let end = i + 1;
    while (end < items.length && items[end].displayType === "episode" && items[end].ref === item.ref && (items[end].section || "Playlist") === section) end++;
    rows.push(renderPlaylistEpisodeGroup(items, watchedStates, currentIndex, i, end, openGroups));
    i = end;
  }
  return rows.join("");
}

function showPlaylistDetail(playlist) {
  const items = expandPlaylistItems(playlist);
  let hasRendered = false;

  function renderDetail() {
    const openGroups = hasRendered
      ? new Set(Array.from(playlistDetail.querySelectorAll("details[data-playlist-group][open]"), group => group.dataset.playlistGroup))
      : new Set();
    const progressState = getPlaylistProgressState(items);
    const currentItem = progressState.currentItem;
    const eventData = calculatePlaylistEvent(
      playlist,
      items.length,
      progressState.watchedCount
    );

    const heroPoster = escapeHtml(
      assetPath(currentItem?.poster || playlist.poster)
    );

    playlistDetail.innerHTML = `
      <article class="playlist-detail-card" style="--detail-bg: url('${heroPoster}')">
        <div class="detail-backdrop"></div>
        <div class="playlist-detail-content">
          <header class="playlist-detail-header">
            <div class="playlist-detail-heading-copy">
              <p class="eyebrow">JFT Playlist</p>
              <h1>${escapeHtml(playlist.title)}</h1>
              <p>${escapeHtml(playlist.description || "")}</p>

              <div class="playlist-progress-summary">
                <span>${progressState.watchedCount} watched</span>
                <span>${progressState.remainingCount} remaining</span>
              </div>
            </div>
          </header>

          ${
            currentItem
              ? `
                <section class="up-next-card up-next-hero">
                  <div class="up-next-hero-copy">
                    <p class="eyebrow">Up Next</p>

                    <div class="up-next-main ${currentItem.poster ? "" : "no-poster"}">
                      ${
                        currentItem.poster
                          ? `<img src="${escapeHtml(assetPath(currentItem.poster))}" alt="">`
                          : ""
                      }

                      <div>
                        <h2>${escapeHtml(currentItem.title)}</h2>

                        ${
                          currentItem.displayType === "special"
                            ? `
                              <p class="playlist-special-label">
                                🎬 ${escapeHtml(currentItem.specialLabel)}
                              </p>
                              <p class="playlist-special-note">
                                ${escapeHtml(playlistItemLabel(currentItem))}
                              </p>
                            `
                            : `
                              <p>${escapeHtml(playlistItemLabel(currentItem))}</p>
                              <span class="availability-badge ${escapeHtml(currentItem.availabilityType)}">
                                ${escapeHtml(currentItem.availabilityLabel)}
                              </span>
                            `
                        }
                      </div>
                    </div>
                  </div>

                  <div class="playlist-progress-actions">
                    <button
                      id="playlistWatchedButton"
                      class="movie-guide-button"
                      type="button"
                    >
                      Mark Watched
                    </button>
                  </div>
                </section>
              `
              : items.length
                ? `
                  <section class="up-next-card playlist-complete-card up-next-hero">
                    <p class="eyebrow">Playlist Complete</p>
                    <h2>Ready for ${escapeHtml(
                      playlist.event?.title || playlist.title
                    )}</h2>
                    <p>Every entry in this playlist is marked watched.</p>
                  </section>
                `
                : ""
          }

          ${renderPlaylistEventCard(eventData)}

          <ol class="playlist-item-list">
            ${renderPlaylistItemsBySection(
              items,
              progressState.watchedStates,
              progressState.currentIndex,
              openGroups
            )}
          </ol>

          ${
            items.length
              ? `
                <section class="playlist-reset-zone">
                  <div class="playlist-reset-copy">
                    <strong>Reset Playlist Progress</strong>
                    <span>
                      Clears watched progress for every item in this playlist.
                      Shared items will also become unwatched in overlapping playlists.
                    </span>
                  </div>

                  <button
                    id="playlistResetButton"
                    class="danger-button"
                    type="button"
                  >
                    Reset Playlist
                  </button>
                </section>
              `
              : ""
          }
        </div>
      </article>
    `;

    hasRendered = true;
    attachPlaylistItemActions(
      playlistDetail,
      items,
      progressState.watchedStates,
      renderDetail
    );

    byId("playlistWatchedButton")?.addEventListener("click", () => {
      if (currentItem) {
        setPlaylistItemWatched(currentItem, true);
        renderDetail();
      }
    });

    byId("playlistResetButton")?.addEventListener("click", () => {
      const confirmed = window.confirm(
        "Reset watched progress for every item in this playlist? " +
        "Because progress is shared, matching items will also become " +
        "unwatched in other playlists."
      );

      if (!confirmed) return;

      resetPlaylistMediaProgress(items);
      renderDetail();
    });
  }

  renderDetail();
  showView(playlistDetailView, "playlists");
}

function clearMovieFilters() {
  movieSearch.value = "";
  movieFormatFilter.value = "";
  movieCollectionFilter.value = "";
  movieRatingFilter.value = "";
  movieFilterOptions.classList.remove("open");
  movieFiltersToggle.setAttribute("aria-expanded", "false");
  renderMovies();
}
function clearGameFilters() {
  gameSearch.value = "";
  gamePlatformFilter.value = "";
  gameGenreFilter.value = "";
  gameFilterOptions.classList.remove("open");
  gameFiltersToggle.setAttribute("aria-expanded", "false");
  renderGames();
}

[movieSearch, movieFormatFilter, movieCollectionFilter, movieRatingFilter]
  .forEach(control => {
    control.addEventListener(
      control === movieSearch ? "input" : "change",
      renderMovies
    );
  });

wishlistSearch.addEventListener("input", renderWishlist);
wishlistFormatFilter.addEventListener("change", renderWishlist);
wishlistPlatformFilter.addEventListener("change", renderWishlist);
wishlistMoviesTabButton.addEventListener("click", () => setWishlistViewMode("movies"));
wishlistGamesTabButton.addEventListener("click", () => setWishlistViewMode("games"));

[gameSearch, gamePlatformFilter, gameGenreFilter]
  .forEach(control => {
    control.addEventListener(
      control === gameSearch ? "input" : "change",
      renderGames
    );
  });

movieFiltersToggle.addEventListener("click", () => {
  toggleFilterPanel(movieFiltersToggle, movieFilterOptions);
});

gameFiltersToggle.addEventListener("click", () => {
  toggleFilterPanel(gameFiltersToggle, gameFilterOptions);
});

allMoviesViewButton.addEventListener("click", () => {
  setMovieViewMode("all");
});

movieCollectionsViewButton.addEventListener("click", () => {
  setMovieViewMode("collections");
});

byId("clearMovieFiltersButton").addEventListener("click", clearMovieFilters);
byId("clearGameFiltersButton").addEventListener("click", clearGameFilters);
gameTabs.franchises.addEventListener("click", () => setGameViewMode("franchises"));
allGamesViewButton.addEventListener("click", () => setGameViewMode("all"));
platformGamesViewButton.addEventListener("click", () => setGameViewMode("platform"));

byId("homeButton").addEventListener("click", showHome);
byId("movieTabButton").addEventListener("click", showMovieLibrary);
byId("gameTabButton").addEventListener("click", showGameLibrary);
byId("playlistTabButton").addEventListener("click", showPlaylistLibrary);
byId("wishlistTabButton").addEventListener("click", showWishlistLibrary);
byId("openMoviesButton").addEventListener("click", showMovieLibrary);
byId("openGamesButton").addEventListener("click", showGameLibrary);
byId("openPlaylistsButton").addEventListener("click", showPlaylistLibrary);
byId("openWishlistButton").addEventListener("click", showWishlistLibrary);
const films = getCollectionMovies();
const highlights = ["dune-part-one","star-wars","back-to-the-future","interstellar","jurassic-park","top-gun-maverick"];
const banners = {
  movie: highlights.map(name => films.find(m => m.poster?.endsWith("/"+name+".jpg"))).concat(films),
  wishlist: getWishlistItems(),
  playlist: ["infinity-saga","wizarding-world","jurassic-universe"].map(id => playlistLibrary.find(p => p.id === id)).concat(playlistLibrary)
};
function fillArt(strip, entries) {
  const sources = [...new Set(entries.map(entry => entry?.poster).filter(Boolean))].slice(0, 10);
  function addPoster() {
    const next = sources.shift();
    if (!next) return;
    const img = new Image();
    img.alt = "";
    img.loading = "lazy";
    img.onerror = () => { img.remove(); addPoster(); };
    img.src = assetPath(next);
    strip.append(img);
  }
  for (let i = 0; i < 6; i++) addPoster();
}
document.querySelectorAll("[data-art]").forEach(strip => fillArt(strip,banners[strip.dataset.art]));
byId("movieCount").textContent = films.length;
byId("playlistCount").textContent = playlistLibrary.length;
byId("movieWallCount").textContent = films.length+" titles · Hold to exit";
byId("gameCount").textContent = getCollectionGames().length.toLocaleString("en-US");
byId("wishlistCount").textContent = String(getWishlistItems().length);
populateFilters();
migrateLegacyPlaylistProgress();
renderMovies();
renderGames();
renderPlaylists();
renderWishlist();
function openHomeLink() {
  const params = new URLSearchParams(location.search);
  const view = params.get("view"), id = params.get("id");
  if (view === "movies" || view === "4k") {
    if (view === "4k") {
      movieFormatFilter.value = "4K";
      setMovieViewMode("all");
    }
    showMovieLibrary();
    const movie = getCollectionMovies().find(x => x.id === id);
    if (movie) showMovieDetail(movie);
  } else if (view === "games") {
    showGameLibrary();
    const game = getCollectionGames().find(x => x.id === id && x.platform === params.get("platform"));
    if (game) showGameDetail(game);
  } else if (view === "wishlist") showWishlistLibrary();
  else showHome();
}
openHomeLink();


// PWA update handling.
//
// The installed iPhone app checks for a newer service worker whenever it
// launches or returns to the foreground. The Refresh button also clears the
// app caches and reloads the latest files without removing the Home Screen app.
const refreshAppButton = byId("refreshAppButton");
const appUpdateStatus = byId("appUpdateStatus");

let serviceWorkerRegistration = null;
let updateReloadStarted = false;
let updateStatusTimer = null;

function showUpdateStatus(message, duration = 2400) {
  if (!appUpdateStatus) return;

  window.clearTimeout(updateStatusTimer);
  appUpdateStatus.textContent = message;
  appUpdateStatus.hidden = false;

  if (duration > 0) {
    updateStatusTimer = window.setTimeout(() => {
      appUpdateStatus.hidden = true;
    }, duration);
  }
}

function setRefreshButtonBusy(isBusy) {
  if (!refreshAppButton) return;

  refreshAppButton.disabled = isBusy;
  refreshAppButton.classList.toggle("refreshing", isBusy);
  refreshAppButton.setAttribute("aria-busy", String(isBusy));
}

async function requestLatestServiceWorker() {
  if (!("serviceWorker" in navigator)) return null;

  serviceWorkerRegistration =
    serviceWorkerRegistration ||
    await navigator.serviceWorker.getRegistration("./");

  if (serviceWorkerRegistration) {
    await serviceWorkerRegistration.update();
  }

  return serviceWorkerRegistration;
}

async function refreshInstalledApp() {
  setRefreshButtonBusy(true);
  showUpdateStatus("Checking for collection updates…", 0);

  try {
    const registration = await requestLatestServiceWorker();

    const worker =
      registration?.waiting ||
      registration?.installing ||
      registration?.active ||
      navigator.serviceWorker.controller;

    if (worker) {
      worker.postMessage({ type: "CLEAR_APP_CACHES" });
    }

    // Force the HTML document to be revalidated before reloading.
    await fetch(window.location.href, {
      cache: "reload",
      credentials: "same-origin"
    });

    showUpdateStatus("Collection updated. Reloading…", 0);

    window.setTimeout(() => {
      window.location.reload();
    }, 350);
  } catch (error) {
    console.warn("JFT Collection refresh failed:", error);
    showUpdateStatus("Could not refresh. Check your connection and try again.");
    setRefreshButtonBusy(false);
  }
}

if (refreshAppButton) {
  refreshAppButton.addEventListener("click", refreshInstalledApp);
}

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (updateReloadStarted) return;
    updateReloadStarted = true;
    window.location.reload();
  });

  window.addEventListener("load", async () => {
    try {
      serviceWorkerRegistration = await navigator.serviceWorker.register(
        "./service-worker.js",
        { updateViaCache: "none" }
      );

      await serviceWorkerRegistration.update();

      if (serviceWorkerRegistration.waiting) {
        serviceWorkerRegistration.waiting.postMessage({
          type: "SKIP_WAITING"
        });
      }

      serviceWorkerRegistration.addEventListener("updatefound", () => {
        const installingWorker = serviceWorkerRegistration.installing;
        if (!installingWorker) return;

        installingWorker.addEventListener("statechange", () => {
          if (
            installingWorker.state === "installed" &&
            navigator.serviceWorker.controller
          ) {
            showUpdateStatus("A collection update is ready…", 0);
            installingWorker.postMessage({ type: "SKIP_WAITING" });
          }
        });
      });
    } catch (error) {
      console.warn(
        "JFT Collection service worker registration failed:",
        error
      );
    }
  });

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") {
      requestLatestServiceWorker().catch(error => {
        console.warn("JFT Collection update check failed:", error);
      });
    }
  });

  window.addEventListener("pageshow", () => {
    requestLatestServiceWorker().catch(error => {
      console.warn("JFT Collection update check failed:", error);
    });
  });
}

setupPC(games => {
  pcGames = games;
  rebuildWall();
  byId("gameCount").textContent = getCollectionGames().length.toLocaleString("en-US");
  const filters = [gamePlatformFilter,gameGenreFilter,movieFormatFilter,movieCollectionFilter,movieRatingFilter,wishlistFormatFilter,wishlistPlatformFilter];
  const before = filters.map(select=>select.value);
  populateFilters();
  filters.forEach((select,i)=>{select.value=before[i];});
  renderGames();
});
