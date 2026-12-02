/* Mi Salón · arranque de la app */
'use strict';
(async () => {
  const nube = window.NUBE && NUBE.activo;
  if (nube) {
    S = NUBE.vacio();
    // si se abre como app instalada y el panel tiene sesión, entra directo al panel
    const instalada = window.matchMedia && matchMedia('(display-mode: standalone)').matches;
    if (!location.hash && instalada && NUBE.adminToken()) location.replace('#inicio');
    const r = location.hash.slice(1) || 'portal';
    $('#app').innerHTML = r.startsWith('portal') ? '<div class="skel-page" aria-busy="true" aria-label="Cargando el salón"><div class="skel-hero"></div><div class="skel" style="height:56px"></div><div class="skel-row"><div class="skel"></div><div class="skel"></div><div class="skel"></div><div class="skel"></div></div></div>' : '<div class="loading-screen"><span class="spinner"></span><p>Cargando el salón…</p></div>';
    MOTION.splash();
    await NUBE.iniciar();
  } else {
    load();
    MOTION.splash();
  }
  render();
  // app instalable y abre aunque la señal esté débil (solo en el dominio propio)
  if (nube && 'serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('/sw.js').catch(() => { });
})();
