const CORE=["index.html", "franchises/registry.js","bootstrap.js","franchises/star-wars/data.js", "timeline-model.js", "jft-adapter.js", "app.js", "galaxy.css", "pwa.js", "manifest.webmanifest"];
const ASSETS=["art/g-outcast.webp", "art/g-clone2002.webp", "art/g-lego2.webp", "art/g-rots.webp", "art/v-wookiee.webp", "art/g-elite.webp", "art/g-pinball.webp", "art/g-newdroid.webp", "art/v-battle.webp", "art/credits.json", "art/g-dark2.webp", "art/hero.webp", "art/bad.webp", "art/ep3.webp", "art/g-duels.webp", "art/g-mysteries.webp", "art/cw.webp", "art/forces.webp", "art/g-rebelstrike.webp", "art/g-republic.webp", "art/g-jpb.webp", "art/g-lego1.webp", "art/g-fo.webp", "art/g-legosky.webp", "art/g-phantom.webp", "art/g-assault2.webp", "art/g-xwingvtie.webp", "art/mando12.webp", "art/g-masters.webp", "art/maul.webp", "art/g-ultra.webp", "art/g-lethal.webp", "art/andor.webp", "art/g-galacticracer.webp", "art/g-obiwanad.webp", "art/g-rogueleader.webp", "art/g-outlaws.webp", "art/ep7.webp", "art/g-renegade.webp", "art/g-droidrepair.webp", "art/v-clone.webp", "art/g-zero.webp", "art/kenobi.webp", "art/young.webp", "art/g-kotor.webp", "art/ep6.webp", "art/g-galaxyedge.webp", "art/g-kinnect.webp", "art/g-racerrevenge.webp", "art/g-shadow.webp", "art/talesu.webp", "art/g-academy.webp", "art/v-droids.webp", "art/v-caravan.webp", "art/g-squadron.webp", "art/g-legobattles.webp", "art/ep8.webp", "art/g-bf2017.webp", "art/g-legocastaways.webp", "art/v-ewoks.webp", "art/g-bombad.webp", "art/g-starfighter.webp", "art/g-galaxies.webp", "art/rogue.webp", "art/g-empirewar.webp", "art/mandofilm.webp", "art/solo.webp", "art/g-commander.webp", "art/ep5.webp", "art/g-swtor.webp", "art/g-angry.webp", "art/g-alliance.webp", "art/game-credits.json", "art/acolyte.webp", "art/talesj.webp", "art/mando3.webp", "art/g-yodastories.webp", "art/g-lego3.webp", "art/g-hunters.webp", "art/g-legocomplete.webp", "art/g-obiwan.webp", "art/talese.webp", "art/g-bf2015.webp", "art/g-bf2classic.webp", "art/g-jedialliance.webp", "art/g-tfu.webp", "art/g-racer.webp", "art/g-tfu2.webp", "art/ahsoka.webp", "art/g-classiccollection.webp", "art/skeleton.webp", "art/g-galaxyheroes.webp", "art/ep9.webp", "art/ep4.webp", "art/g-roguesquad.webp", "art/g-darkforces.webp", "art/cwfilm.webp", "art/g-legoforce.webp", "art/ep1.webp", "art/resist.webp", "art/g-republicheroes.webp", "art/g-uprising.webp", "art/g-immortal.webp", "art/g-demolition.webp", "art/boba.webp", "art/g-newdroid2.webp", "art/g-bfclassic.webp", "art/ep2.webp", "art/g-survivor.webp", "art/g-kotor2.webp", "art/g-naboo.webp", "art/g-battlegrounds.webp", "art/g-jstarfighter.webp", "art/rebels.webp", "icons/icon-512.png", "icons/apple-touch-icon.png", "icons/icon-192.png"];
const CACHE='jft-timelines-v3-'+self.registration.scope;
const url=p=>new URL(p,self.registration.scope).href;
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 await cache.addAll(CORE.map(url));
 for(let i=0;i<ASSETS.length;i+=10) await Promise.allSettled(ASSETS.slice(i,i+10).map(p=>cache.add(url(p))));
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith('star-wars-timeline-pwa-')||key.startsWith('jft-timelines-')&&key.endsWith(self.registration.scope)&&key!==CACHE)await caches.delete(key);
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 const req=event.request;if(req.method!=='GET'||!req.url.startsWith(self.registration.scope))return;
 const p=req.url.slice(self.registration.scope.length).split('?')[0];
 if(req.mode==='navigate'&&(p===''||p==='index.html')){event.respondWith((async()=>{try{return await fetch(req)}catch{return (await caches.open(CACHE)).match(url('index.html'))}})());return;}
 if(!CORE.includes(p)&&!ASSETS.includes(p))return;
 event.respondWith((async()=>{const cache=await caches.open(CACHE);const cached=await cache.match(url(p));if(cached)return cached;const response=await fetch(req);if(response.ok)await cache.put(url(p),response.clone());return response})());
});
