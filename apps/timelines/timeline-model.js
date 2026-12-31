/* Shared, read-only franchise archive model. */
(function(root){
 const normalize=v=>String(v??'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
 const releaseYear=e=>Number(String(e.release).match(/\d{4}/)?.[0]||0);
 const continuity=e=>e.continuity||'Canon';
 const ordered=(f,mode)=>mode==='release'?[...f.entries].sort((a,b)=>(releaseYear(a)||9999)-(releaseYear(b)||9999)):mode==='essential'?(f.essentialIds||[]).map(id=>f.entries.find(e=>e.id===id)).filter(Boolean):[...f.entries];
 const groups=(f,mode,entries)=>{
  if(mode==='essential')return [{id:'essentials',title:'Essential story route',desc:f.essentialNote,entries}];
  if(mode==='continuity')return f.continuities.map(c=>({...c,desc:c.description,entries:entries.filter(e=>continuity(e)===c.id)}));
  if(mode==='release'){const m=new Map();for(const e of entries){let y=releaseYear(e),d=y?Math.floor(y/10)*10:0;if(!m.has(d))m.set(d,[]);m.get(d).push(e)}return [...m].map(([d,entries])=>({id:'release-'+d,title:d?d+'s':'Unknown release',entries}));}
  return f.eras.map(era=>({...era,entries:entries.filter(e=>e.era===era.id)}));
 };
 const labels={sequel:['Continuation','Earlier story'],adaptation:['Adaptation','Source material'],'spin-off':['Spin-off','Related original series'],'tie-in':['Story connection','Story connection'],overlap:['Overlapping story','Overlapping story'],alternate:['Alternate continuity','Alternate continuity'],related:['Related media','Related media'],collection:['Included in collection','Contains'],expansion:['Expansion','Base game']};
 const connections=(f,id)=>(f.relationships||[]).filter(r=>r.from===id||r.to===id).map(r=>{const forward=r.from===id;return {...r,entry:f.entries.find(e=>e.id===(forward?r.to:r.from)),label:(labels[r.type]||['Related media','Related media'])[forward?0:1]};}).filter(r=>r.entry);
 const libraryMatches=(entry,items)=>{const names=[entry.title,...(entry.libraryAliases||[])].map(normalize),year=releaseYear(entry);return items.filter(item=>item&&names.includes(normalize(item.title))&&(!year||Number(item.year||item.release)===year));};
 root.JFTModel={normalize,releaseYear,continuity,ordered,groups,connections,libraryMatches};
})(typeof window==='undefined'?globalThis:window);
