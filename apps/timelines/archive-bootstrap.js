(async function(){
 const registry=window.JFT_FRANCHISE_REGISTRY;
 const current=registry.find(f=>f.id===new URLSearchParams(location.search).get('franchise'))||registry[0];
 try{await import(current.file);await import('./archive-ui.js');}
 catch(error){console.error(error);document.getElementById('archive').textContent='Archive could not load. Refresh to retry.';}
})();
