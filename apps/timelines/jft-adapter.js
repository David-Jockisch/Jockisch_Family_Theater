/* Read-only bridge. Active only under the JFT repository's apps/timelines URL. */
window.JFTLibrary = {available:false, movies:[], games:[]};
function loadClassicMovieLibrary(){
  return new Promise(resolve=>{
    // The current JFT movie library is a classic script with a top-level const
    // and a conditional CommonJS export. Loading it as ESM cannot return default.
    if(typeof movieLibrary!=='undefined' && Array.isArray(movieLibrary)){resolve(movieLibrary);return;}
    const script=document.createElement('script');
    script.src=new URL('../../library/movies/movie-library.js',location.href).href;
    script.onload=()=>resolve(typeof movieLibrary!=='undefined'&&Array.isArray(movieLibrary)?movieLibrary:null);
    script.onerror=()=>resolve(null);
    document.head.append(script);
  });
}
window.loadJFTLibrary = async function(){
  if(!/\/apps\/timelines(?:\/|$)/.test(location.pathname))return;
  const results=await Promise.allSettled([
    loadClassicMovieLibrary(),
    import('../../library/games/game-library.js')
  ]);
  const movies=results[0].status==='fulfilled'?results[0].value:undefined;
  const games=results[1].status==='fulfilled'?results[1].value.default:undefined;
  window.JFTLibrary={moviesAvailable:Array.isArray(movies),gamesAvailable:Array.isArray(games),available:Array.isArray(movies)||Array.isArray(games),movies:Array.isArray(movies)?movies:[],games:Array.isArray(games)?games:[]};
};
