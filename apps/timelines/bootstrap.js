(async function(){
  const registry=window.JFT_FRANCHISE_REGISTRY;
  const current=registry.find(f=>f.id===new URLSearchParams(location.search).get('franchise'))||registry[0];
  const picker=document.getElementById('franchise-picker');
  if(registry.length>1){
    picker.hidden=false;
    for(const f of registry){const option=new Option(f.name,f.id);picker.add(option);}
    picker.value=current.id;
    picker.onchange=()=>{const u=new URL(location.href);u.searchParams.set('franchise',picker.value);location.href=u.href;};
  }
  try{await import(current.file);await import('./app.js');}
  catch(error){console.error(error);document.getElementById('timeline').textContent='Timeline could not load. Refresh to retry.';}
})();
