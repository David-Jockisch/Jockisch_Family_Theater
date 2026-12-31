/* Shared franchise-independent timeline logic. */
(function(root){
  const normalize = value => String(value ?? '').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
  const releaseYear = entry => Number(String(entry.release).match(/\d{4}/)?.[0] || 0);
  const ordered = (franchise, mode) => {
    if(mode === 'release') return [...franchise.entries].sort((a,b)=>(releaseYear(a)||9999)-(releaseYear(b)||9999));
    if(mode === 'essential') return franchise.essentialIds.map(id=>franchise.entries.find(e=>e.id===id)).filter(Boolean);
    return franchise.entries;
  };
  const groups = (franchise, mode, entries) => {
    if(mode==='essential') return [{id:'essentials',title:'Essential story route',range:'Curated order',desc:franchise.essentialNote,entries}];
    if(mode==='release') {
      const blocks=new Map();
      for(const e of entries){const y=releaseYear(e), decade=y?Math.floor(y/10)*10:0;if(!blocks.has(decade))blocks.set(decade,[]);blocks.get(decade).push(e);}
      return [...blocks].map(([d,entries])=>({id:'release-'+d,title:d?d+'s':'Unknown release',range:'Release order',desc:'',entries}));
    }
    return franchise.eras.map(era=>({...era,entries:entries.filter(e=>e.era===era.id)}));
  };
  const libraryMatches = (entry,items) => {
    const names = [entry.title,...(entry.libraryAliases||[])].map(normalize);
    const year = releaseYear(entry);
    return items.filter(item => item && names.includes(normalize(item.title)) && (!year || Number(item.year||item.release)===year));
  };
  root.JFTModel={normalize,releaseYear,ordered,groups,libraryMatches};
})(typeof window==='undefined'?globalThis:window);
