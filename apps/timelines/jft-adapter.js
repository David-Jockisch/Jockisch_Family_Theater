/* Read-only bridge. This is active only under the JFT repository's apps/timelines URL. */
window.JFTLibrary = {available:false, movies:[], games:[]};
window.loadJFTLibrary = async function(){
  if(!/\/apps\/timelines(?:\/|$)/.test(location.pathname))return;
  const results=await Promise.allSettled([
    import('../../library/movies/movie-library.js'),
    import('../../library/games/game-library.js')
  ]);
  const movies=results[0].status==='fulfilled'?results[0].value.default:undefined;
  const games=results[1].status==='fulfilled'?results[1].value.default:undefined;
  window.JFTLibrary={available:Array.isArray(movies)||Array.isArray(games),movies:Array.isArray(movies)?movies:[],games:Array.isArray(games)?games:[]};
};
