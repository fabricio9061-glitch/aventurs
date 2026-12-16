// Ilustraciones de las acciones del mundo. El texto y la disponibilidad los decide World.
(function(A){
  'use strict';
  const drawings={
    explore:`
      <path fill="#965530" d="M18 10V4h4V2h5v2h4v6h-4V6h-5v4z"/>
      <circle cx="24" cy="26" r="19" fill="#813f26"/>
      <circle cx="24" cy="25" r="18" fill="#ffcd61"/>
      <circle cx="24" cy="25" r="15" fill="#183853"/>
      <circle cx="24" cy="25" r="12" fill="#285b74"/>
      <path stroke="#80dacc" stroke-width="2" d="M24 11v28M10 25h28M15 16l18 18M15 34l18-18"/>
      <path fill="#271b39" d="M11 39l8-19 19-9-9 19z"/>
      <path fill="#ffeac1" d="M13 37l7-16 8 8z"/>
      <path fill="#9daac7" d="M13 37l11-12 4 4z"/>
      <path fill="#ff6434" d="M20 21l16-8-8 16z"/>
      <path fill="#b12334" d="M24 25l12-12-8 16z"/>
      <circle cx="24" cy="25" r="3" fill="#ffdc83"/><path fill="#fffccf" d="M11 8h2v4h4v2h-4v4h-2v-4H7v-2h4z"/>`,
    rest:`
      <path fill="#295941" d="M9 5l7 12h-3l6 10h-4l6 9H1l5-9H2l6-10H4z"/>
      <path fill="#98c360" d="M9 5L4 17h4L2 27h4l-5 9h6l4-12H8l3-10H8z"/>
      <path fill="#73492c" d="M1 39l12-6 30 3 4 6-37 2z"/>
      <path fill="#da7130" d="M5 38l14-27 15 3 12 25-19 2z"/>
      <path fill="#ffcf6d" d="M6 38l13-27 11 30z"/>
      <path fill="#482437" d="M12 38l7-19 7 21z"/>
      <path fill="#a44b27" d="M31 36l-4-18 10 19z"/>
      <path stroke="#ffe3a1" stroke-width="2" d="M15 6l16 35M22 6L6 38M19 11l16 3 11 24"/>
      <path fill="#ff7239" d="M30 42l-2-6 4 2 2-12 4 7 2-3 1 10-5 4z"/>
      <path fill="#fff39d" d="M31 41l3-8 3 4-1 5z"/>`,
    sleep:`
      <path fill="#9e6bcb" d="M31 4C9 0 0 24 12 38s33 7 34-11C28 39 15 17 31 4"/>
      <path fill="#ffe190" d="M30 3C9 0 0 24 12 36s30 7 34-10C29 37 15 17 30 3"/>
      <path fill="#fff6c5" d="M30 3C12 1 4 16 8 28 8 15 15 9 26 8z"/>
      <path fill="#c28b47" d="M13 29h4v4h-4zm4 6h3v3h-3zm-3-18h3v3h-3z"/>
      <path fill="#a6faff" d="M34 6l2 7 7 2-7 2-2 7-2-7-7-2 7-2z"/>
      <path fill="#fff7d0" d="M5 3h2v3h3v2H7v3H5V8H2V6h3zm34 18h3v3h-3z"/>`,
    travel:`
      <path fill="#a86936" d="M2 12l14-6 15 6 13-5 3 31-16 6-15-6-14 6z"/>
      <path fill="#ffdf96" d="M3 12l13-6v29L3 41zm27-1l13-5 2 29-15 6z"/>
      <path fill="#deb366" d="M16 6l14 5v30l-14-6z"/>
      <path fill="#5ba6b6" d="M4 25l8-4 10 4 7-1 14-9v5l-13 9-9 1-9-5-8 4z"/>
      <path fill="#437957" d="M5 20l5-10 5 10zm13-1l5-8 6 11z"/>
      <path fill="none" stroke="#982430" stroke-width="2" stroke-dasharray="3 2" d="M9 33l9-4 9 6 10-9"/>
      <path stroke="#b22a2b" stroke-width="3" d="M6 31l7 6m-7 0l7-7"/>
      <path fill="#a8223a" d="M36 27C33 22 21 10 30 4s17 1 14 10z"/>
      <circle cx="36" cy="10" r="7" fill="#fa583b"/><circle cx="36" cy="10" r="4" fill="#fff2b5"/>`,
    boss:`
      <path fill="#833024" d="M4 10l12 10 8-16 8 16 12-10-4 30H8z"/>
      <path fill="#ef9c35" d="M4 9l11 12 9-17 9 17L44 9l-5 24H9z"/>
      <path fill="#ffeb86" d="M4 9l10 14 9 5 1-24-9 17zm22 18l9-4 9-14-11 12zM8 32h32v4H8z"/>
      <path fill="#a51750" stroke="#653059" stroke-width="2" d="M24 13l7 10-7 9-7-9z"/>
      <path fill="#ff949c" d="M24 14v9h-6z"/><path fill="#ffd85b" d="M7 37h34v4H7z"/>
      <path fill="#fff6bd" d="M22 2h4v5h-4zM2 7h5v5H2zm39 0h5v5h-5z"/>`
  };
  function symbol(key){
    return `<svg viewBox="0 0 48 48" width="48" height="48" aria-hidden="true" shape-rendering="crispEdges">${drawings[key]}</svg>`;
  }
  function panorama(region,world){
    const picture=A.Atlas?.scene(region.id,world.phase);
    if(!picture)return A.Scenes?.html(region)||'';
    const phase=A.Utils.escapeHtml(A.Time?.phaseLabel()||'');
    return `<div class="exp-landscape">
      <img src="${picture.wide}" width="288" height="96" alt="">
      <span class="exp-hour">${A.Time?.icon(17)||''} Día ${Number(world.day)||1} · ${phase}</span>
    </div>`;
  }
  A.Expedition={symbol,panorama};
})(window.Aventurs);
