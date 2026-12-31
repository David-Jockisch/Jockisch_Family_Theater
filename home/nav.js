export const root = new URL('../', import.meta.url);
export const pages = location.hostname.endsWith('.github.io');
export function originURL(value) {
  if (!value) return '';
  const url = new URL(value);
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || url.pathname !== '/' || url.search || url.hash) throw Error('Use just the server address and port.');
  return url.href;
}
function saved(key) {
  try { return originURL(localStorage.getItem('jft.' + key)); } catch { return ''; }
}
export const theater = saved('theater') || (pages ? '' : root.href);
export const table = saved('table') || (theater ? new URL('http://' + new URL(theater).hostname + ':4173/').href : '');
export const icons = {
 worlds:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M3 12h18M12 3Q4 12 12 21Q20 12 12 3Z',
 home:'M3 10 12 3l9 7v11h-7v-7h-4v7H3Z',
 collection:'M3 4h4v16H3zM10 4h4v16h-4zM16 5l3-1 3 15-3 1zM3 8h4m3 8h4',
 games:'M8 6h8c3 0 4 2 5 6l1 5c.4 3-2 4-4 2l-3-3H9l-3 3c-2 2-4.4 1-4-2l1-5c1-4 2-6 5-6ZM6 11h4m-2-2v4m7-1h.2m2-2h.2',
 booth:'M3 6h4m4 0h10M3 12h10m4 0h4M3 18h3m4 0h11M7 6a2 2 0 1 0 4 0 2 2 0 1 0-4 0M13 12a2 2 0 1 0 4 0 2 2 0 1 0-4 0M6 18a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
 importer:'M12 3v12m-5-5 5 5 5-5M3 14v5q0 2 2 2h14q2 0 2-2v-5',
 gear:'M12 9a3 3 0 1 0 0 6 3 3 0 1 0 0-6M10 2h4l.6 2.5 2.2 1.3 2.5-.6 2 3.5-1.8 2v2.6l1.8 2-2 3.5-2.5-.6-2.2 1.3L14 22h-4l-.6-2.5-2.2-1.3-2.5.6-2-3.5 1.8-2v-2.6l-1.8-2 2-3.5 2.5.6 2.2-1.3z'
};
export const icon = key => `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[key]}"/></svg>`;
const destinations = {
 home:['Home','./'],collection:['Collections','apps/collection/'],worlds:['Worlds','apps/worlds/'],
 booth:['Booth','apps/booth/'],importer:['Importer','mobile-importer/']
};
const active = Object.keys(destinations).find(key => key !== 'home' && location.pathname.startsWith(new URL(destinations[key][1],root).pathname)) || 'home';
const bar = document.createElement('nav');
bar.id='jft-nav';
bar.setAttribute('aria-label','JFT applications');
for (const [key,[name,path]] of Object.entries(destinations)) {
  const local = key === 'booth' || key === 'importer';
  const url = local && !theater ? new URL('#connections',root) : new URL(path,local ? theater : root);
  const link = document.createElement('a');
  link.href = url;
  link.innerHTML = icon(key) + name;
  link.dataset.jft = key;
  if (key === active) link.setAttribute('aria-current','page');
  bar.append(link);
  const tile = document.querySelector('.launch [data-app="'+key+'"]');
  if (tile) tile.href = url;
}
const css = document.createElement('link');
css.rel='stylesheet';
css.href=new URL('home/nav.css',root);
document.head.append(css);
document.body.append(bar);
