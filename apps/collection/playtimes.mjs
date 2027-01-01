import data from './playtimes-data.mjs';
const entries = data?.source === 'IGDB' && data.entries && typeof data.entries === 'object' ? data.entries : {};
const positive = n => typeof n === 'number' && Number.isFinite(n) && n > 0;
export const hasPlaytimes = Object.keys(entries).length > 0;
export function playtimeFor(game) {
  if (!game || game.access || !game.id) return null;
  const key = String(game.platform).toLowerCase()+':'+game.id;
  const entry = Object.hasOwn(entries,key) ? entries[key] : null;
  if (!entry || entry.title !== game.title || String(entry.release??'') !== String(game.release??'')) return null;
  return ['mainStory','mainPlusExtras','completionist'].some(k=>positive(entry[k])) ? entry : null;
}
export function mainHours(game){const n=playtimeFor(game)?.mainStory;return positive(n)?n:null;}
export function matchesLength(game,filter){
  if(!filter)return true;
  const n=mainHours(game);
  if(filter==='unknown')return n===null;
  if(n===null)return false;
  if(filter==='quick')return n<5;
  if(filter==='weekend')return n>=5&&n<15;
  if(filter==='standard')return n>=15&&n<30;
  if(filter==='long')return n>=30&&n<60;
  if(filter==='epic')return n>=60;
  return true;
}
export function comparePlaytime(a,b,order,tie){
  if(!order)return tie(a,b);
  const x=mainHours(a),y=mainHours(b);
  if(x===null||y===null)return x===y?tie(a,b):x===null?1:-1;
  return (order==='longest'?y-x:x-y)||tie(a,b);
}
export function formatHours(n){return positive(n)?Number(n.toFixed(1))+' h':null;}
