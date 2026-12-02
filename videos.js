/* Mi Salón · videos de TikTok
   - Ajustes: el salón pega enlaces de sus videos (y su usuario de TikTok en Datos)
   - Portal: carrusel con un solo video vivo a la vez (los demás son tarjetas sin iframe) + modo presentación a pantalla completa
   Usa el reproductor oficial de TikTok (tiktok.com/player/v1), sin scripts de terceros. */
const TK = (() => {
  const ORIGEN = 'https://www.tiktok.com';
  const idDe = u => { const m = String(u || '').match(/(?:video|player\/v1|embed\/v2|embed)\/(\d{8,25})/) || String(u || '').trim().match(/^(\d{8,25})$/); return m ? m[1] : ''; };
  const perfil = v => { v = String(v || '').trim(); if (!v) return ''; if (/^https?:\/\//.test(v)) return v; return 'https://www.tiktok.com/@' + v.replace(/^@/, ''); };
  const usuario = v => { v = String(v || '').trim(); const m = v.match(/tiktok\.com\/@([\w.]+)/); return m ? '@' + m[1] : v ? '@' + v.replace(/^@/, '') : ''; };
  const src = (id, o = {}) => `${ORIGEN}/player/v1/${id}?autoplay=${o.auto === false ? 0 : 1}&muted=1&loop=${o.loop ? 1 : 0}&rel=0&music_info=0&description=0&controls=1&progress_bar=1&play_button=1&volume_control=1&fullscreen_button=0&timestamp=0&closed_caption=0&native_context_menu=0`;
  const frame = (v, o = {}) => `<iframe src="${src(v.id, o)}" title="${h(v.titulo || 'Video de TikTok del salón')}" allow="autoplay; fullscreen; encrypted-media; picture-in-picture" loading="lazy" referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
  const lista = () => SALON.videos.slice(0, 3);
  const enviar = (ifr, type, value) => { try { ifr && ifr.contentWindow && ifr.contentWindow.postMessage({ 'x-tiktok-player': true, type, ...(value !== undefined ? { value } : {}) }, ORIGEN); } catch (e) { } };

  /* ---------- Portal: carrusel de hasta 3 videos ----------
     Solo el video del centro tiene su iframe de TikTok; los de los lados son tarjetas livianas (sin iframe), así se carga
     un reproductor a la vez. Pasa solo al siguiente cuando termina el video, hasta que la persona interactúa (navega,
     pausa o toca el reproductor). Con "reducir movimiento" no avanza solo ni arranca el video. */
  const MAX = 3, SEGUNDOS_BASE = 20;
  const QUIETO = matchMedia('(prefers-reduced-motion: reduce)');
  let activo = 0, obsSeccion = null, visible = false, reloj = null;
  let rotacionPausada = QUIETO.matches, movimientoOptIn = false;
  const auto = () => !rotacionPausada && lista().length > 1;
  const videoAuto = () => !QUIETO.matches || movimientoOptIn;
  function actualizarControl() {
    const b = $('.tk-rotation');
    if (b) {
      const texto = rotacionPausada ? 'Reanudar rotación' : 'Pausar rotación';
      b.textContent = texto; b.setAttribute('aria-label', texto); b.setAttribute('aria-pressed', String(rotacionPausada));
    }
    const p = $('.tk-description');
    if (p) p.textContent = rotacionPausada ? 'La rotación está pausada. Reanúdala cuando quieras; el audio se activa desde el reproductor de TikTok.' : 'Los videos avanzan automáticamente. El audio se activa desde el reproductor de TikTok; usa las flechas o desliza para elegir.';
    const panel = $('.tk-panel');
    if (panel) panel.classList.toggle('motion-enabled', movimientoOptIn);
  }
  const posDe = (i, n) => { const d = ((i - activo) % n + n) % n; return d === 0 ? 'c' : d === 1 ? 'r' : 'l'; };
  function seccion() {
    const vs = lista(); if (!vs.length) return '';
    if (activo >= vs.length) activo = 0;
    const d = SALON.datos, pf = perfil(d.tiktok), n = vs.length;
    return `<section class="section rv tk-band" aria-labelledby="t-tk">
      <div class="tk-head"><div><span class="tk-kicker">${ic('tiktok', 'ico-sm')}En TikTok</span><h2 id="t-tk" class="p-title">Mira nuestro trabajo</h2><p class="tk-description">${rotacionPausada ? 'La rotación está pausada. Reanúdala cuando quieras; el audio se activa desde el reproductor de TikTok.' : n > 1 ? 'Los videos avanzan automáticamente. El audio se activa desde el reproductor de TikTok; usa las flechas o desliza para elegir.' : 'El audio se activa desde el reproductor de TikTok.'}</p></div>
        <div class="tk-acts">${n > 1 ? `<button type="button" class="btn btn-ghost-light tk-rotation" data-act="tk-rotacion" aria-pressed="${rotacionPausada}" aria-label="${rotacionPausada ? 'Reanudar' : 'Pausar'} rotación">${rotacionPausada ? 'Reanudar rotación' : 'Pausar rotación'}</button>` : ''}<button type="button" class="btn btn-light" data-act="tk-presentar" data-i="${activo}">${ic('expand', 'ico-sm')}Pantalla completa</button>${pf ? `<a class="btn btn-ghost-light" href="${h(pf)}" target="_blank" rel="noopener">${ic('tiktok', 'ico-sm')}${h(usuario(d.tiktok))}</a>` : ''}</div></div>
      <div class="tk-panel" data-n="${n}" role="region" aria-roledescription="carrusel" aria-label="Videos de TikTok del salón"${n > 1 ? ' tabindex="0"' : ''}>${vs.map((v, i) => `<figure class="tk-pv" data-i="${i}" data-pos="${posDe(i, n)}" aria-label="Video ${i + 1} de ${n}${v.titulo ? ': ' + h(v.titulo) : ''}">
        <div class="tk-pv-in"><span class="tk-glow" aria-hidden="true"></span><span class="tk-play" aria-hidden="true">${ic('play')}</span><span class="tk-pv-ph" aria-hidden="true"><b>${h(v.titulo || 'Video ' + (i + 1))}</b><span>Toca para verlo</span></span><div class="tk-slot"></div><button type="button" class="tk-pv-tap" data-act="tk-ir" data-i="${i}" aria-label="Ver video ${i + 1}${v.titulo ? ': ' + h(v.titulo) : ''}"></button></div>
        ${v.titulo ? `<figcaption>${h(v.titulo)}</figcaption>` : ''}</figure>`).join('')}
        ${n > 1 ? `<button type="button" class="tk-navb prev" data-act="tk-paso" data-v="-1" aria-label="Video anterior">${ic('left')}</button><button type="button" class="tk-navb next" data-act="tk-paso" data-v="1" aria-label="Video siguiente">${ic('right')}</button>` : ''}</div>
      ${n > 1 ? `<div class="tk-dots" role="group" aria-label="Elegir video">${vs.map((_, i) => `<button type="button" class="${i === activo ? 'on' : ''}" data-act="tk-ir" data-i="${i}" aria-label="Video ${i + 1}" aria-pressed="${i === activo}"></button>`).join('')}</div>` : ''}
    </section>`;
  }
  // Solo el del centro tiene iframe; los demás quedan como tarjeta. Al terminar el video pasa al siguiente (si nadie tocó).
  function ponerEn(i) {
    const panel = $('.tk-panel'); if (!panel) return;
    const vs = lista(), n = vs.length; activo = ((i % n) + n) % n;
    $$('.tk-pv', panel).forEach(f => {
      const k = +f.dataset.i, pos = posDe(k, n), slot = $('.tk-slot', f); f.dataset.pos = pos;
      if (!visible || pos !== 'c') { if (slot.firstChild) slot.innerHTML = ''; return; }
      const quiere = src(vs[k].id, { auto: videoAuto() }), ifr = slot.firstChild;
      if (!ifr) slot.innerHTML = frame(vs[k], { auto: videoAuto() });
      else if (ifr.getAttribute('src') !== quiere) ifr.setAttribute('src', quiere);
    });
    $$('.tk-dots button').forEach((d, k) => { d.classList.toggle('on', k === activo); d.setAttribute('aria-pressed', String(k === activo)); });
    const bp = $('.tk-band [data-act="tk-presentar"]'); if (bp) bp.dataset.i = activo;
    programar(SEGUNDOS_BASE);
  }
  // Elegir una tarjeta cambia el video y reinicia el intervalo sin desactivar el avance automático.
  function elegir(i) { clearTimeout(reloj); ponerEn(i); } // (ir() is the presentation mode)
  const paso = d => elegir(activo + d);
  function programar(seg = SEGUNDOS_BASE) { clearTimeout(reloj); if (!visible || !auto()) return; reloj = setTimeout(() => ponerEn(activo + 1), Math.max(4, seg) * 1000); }
  function cambiarRotacion() {
    rotacionPausada = !rotacionPausada;
    if (!rotacionPausada && QUIETO.matches) movimientoOptIn = true;
    actualizarControl();
    if (rotacionPausada) clearTimeout(reloj);
    else if (visible) ponerEn(activo);
  }
  function mensajePanel(e) {
    if (e.origin !== ORIGEN || !visible) return;
    let m = e.data; if (typeof m === 'string') { try { m = JSON.parse(m); } catch (x) { return; } }
    if (!m || !m['x-tiktok-player']) return;
    const c = $('.tk-pv[data-pos="c"] iframe'); if (!c || e.source !== c.contentWindow) return;
    if (m.type === 'onStateChange') {
      if (m.value === 0) { if (auto()) ponerEn(activo + 1); }
      else if (m.value === 2) { rotacionPausada = true; clearTimeout(reloj); actualizarControl(); }
    }
    else if (m.type === 'onCurrentTime' && m.value && m.value.duration && auto()) programar(m.value.duration - m.value.currentTime + 3);
    else if (m.type === 'onPlayerError' && auto()) programar(3);
  }
  window.addEventListener('message', mensajePanel);
  function montar() {
    if (obsSeccion) { obsSeccion.disconnect(); obsSeccion = null; }
    clearTimeout(reloj); visible = false;
    const sec = $('.tk-band'); if (!sec) return;
    if (!('IntersectionObserver' in window)) { visible = true; ponerEn(activo); return; }
    obsSeccion = new IntersectionObserver(es => { const v = es[0].isIntersecting; if (v !== visible) { visible = v; if (v) ponerEn(activo); else { clearTimeout(reloj); $$('.tk-panel .tk-slot').forEach(s => { s.innerHTML = ''; }); } } }, { threshold: 0.02 });
    obsSeccion.observe(sec);
    const panel = $('.tk-panel'); let x0 = null;
    panel.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
    panel.addEventListener('touchend', e => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(dx) > 50) paso(dx < 0 ? 1 : -1); }, { passive: true });
    panel.addEventListener('keydown', e => { if (e.target !== panel || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return; e.preventDefault(); paso(e.key === 'ArrowRight' ? 1 : -1); });
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) clearTimeout(reloj); else if (visible) programar(SEGUNDOS_BASE); });

  /* ---------- Modo presentación (pantalla completa, avanza solo) ---------- */
  let show = null;
  function presentar(i = 0, vs = lista()) {
    if (!vs.length) return;
    cerrar(true);
    const el = document.createElement('div');
    el.className = 'tk-show'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Videos de TikTok en modo presentación');
    document.body.appendChild(el); document.documentElement.classList.add('tk-abierto');
    show = { el, vs, i: 0, sonido: false, t: null, idle: null, volver: document.activeElement, ultimo: Date.now() };
    pintar(); ir(i);
    el.addEventListener('click', clic); el.addEventListener('pointermove', despertar); el.addEventListener('touchstart', toque, { passive: true }); el.addEventListener('touchend', soltar, { passive: true });
    document.addEventListener('keydown', teclas); window.addEventListener('message', mensaje);
    despertar(); setTimeout(() => $('.tk-x', el)?.focus(), 50);
    clearTimeout(reloj); $$('.tk-panel .tk-slot').forEach(x => { x.innerHTML = ''; }); // pausa el panel mientras dura la presentación
  }
  function pintar() {
    const { el, vs } = show;
    el.innerHTML = `<div class="tk-show-bg" aria-hidden="true"></div>
      <header class="tk-show-top"><span class="logo">Mi&nbsp;<span class="amp">Salón</span></span><span class="tk-count num" aria-live="polite"></span>
        <span class="tk-show-btns"><button type="button" class="tk-ctl" data-tk="sonido" aria-label="Activar sonido">${ic('muted')}</button><button type="button" class="tk-ctl" data-tk="pantalla" aria-label="Pantalla completa">${ic('expand')}</button><button type="button" class="tk-ctl tk-x" data-tk="cerrar" aria-label="Cerrar presentación">${ic('x')}</button></span></header>
      <div class="tk-stage"><button type="button" class="tk-nav prev" data-tk="prev" aria-label="Video anterior">${ic('left')}</button><div class="tk-frame"></div><button type="button" class="tk-nav next" data-tk="next" aria-label="Video siguiente">${ic('right')}</button></div>
      <footer class="tk-show-foot"><div class="tk-bars" aria-hidden="true">${vs.map(() => '<i><b></b></i>').join('')}</div><p class="tk-title"></p>
        <a class="btn btn-primary btn-lg" href="#portal-reservar" data-tk="reservar">${ic('calendar')}Reservar cita</a></footer>`;
  }
  function ir(i) {
    if (!show) return;
    const { el, vs } = show, n = vs.length;
    show.i = ((i % n) + n) % n; show.ultimo = Date.now(); show.listo = false;
    const v = vs[show.i];
    $('.tk-frame', el).innerHTML = frame(v);
    $('.tk-count', el).textContent = `${show.i + 1} / ${n}`;
    $('.tk-title', el).textContent = v.titulo || '';
    $$('.tk-bars i', el).forEach((b, k) => { b.classList.toggle('done', k < show.i); b.classList.toggle('on', k === show.i); $('b', b).style.width = k < show.i ? '100%' : '0%'; });
    clearTimeout(show.t); show.t = setTimeout(vigilar, 45000); // si el reproductor no avisa que terminó, igual avanza
  }
  function vigilar() { if (!show) return; if (Date.now() - show.ultimo >= 44000) ir(show.i + 1); else show.t = setTimeout(vigilar, 45000 - (Date.now() - show.ultimo)); }
  function mensaje(e) {
    if (!show || e.origin !== ORIGEN) return;
    let m = e.data; if (typeof m === 'string') { try { m = JSON.parse(m); } catch (x) { return; } }
    if (!m || !m['x-tiktok-player']) return;
    const ifr = $('.tk-frame iframe', show.el); if (!ifr || e.source !== ifr.contentWindow) return;
    show.ultimo = Date.now();
    if (m.type === 'onPlayerReady') { show.listo = true; if (show.sonido) enviar(ifr, 'unMute'); }
    else if (m.type === 'onStateChange' && m.value === 0) ir(show.i + 1);
    else if (m.type === 'onCurrentTime' && m.value && m.value.duration) { const b = $$('.tk-bars i', show.el)[show.i]; if (b) $('b', b).style.width = Math.min(100, m.value.currentTime / m.value.duration * 100) + '%'; }
    else if (m.type === 'onPlayerError') setTimeout(() => ir(show.i + 1), 2500);
  }
  function sonido() {
    show.sonido = !show.sonido;
    enviar($('.tk-frame iframe', show.el), show.sonido ? 'unMute' : 'mute');
    const b = $('[data-tk="sonido"]', show.el); b.innerHTML = ic(show.sonido ? 'sound' : 'muted'); b.setAttribute('aria-label', show.sonido ? 'Quitar sonido' : 'Activar sonido');
  }
  function pantalla() { const d = document; if (d.fullscreenElement) d.exitFullscreen?.(); else show.el.requestFullscreen?.().catch(() => { }); }
  function clic(e) {
    const b = e.target.closest('[data-tk]'); if (!b) return;
    const k = b.dataset.tk;
    if (k === 'next') ir(show.i + 1); else if (k === 'prev') ir(show.i - 1); else if (k === 'cerrar') cerrar(); else if (k === 'sonido') sonido(); else if (k === 'pantalla') pantalla();
    else if (k === 'reservar') { e.preventDefault(); cerrar(); if (window.PACT) PACT['p-reservar-nuevo'](); else location.hash = 'portal-reservar'; }
    despertar();
  }
  function teclas(e) {
    if (!show) return;
    if (e.key === 'Escape') cerrar(); else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') ir(show.i + 1); else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') ir(show.i - 1); else if (e.key === 'm' || e.key === 'M') sonido(); else return;
    e.preventDefault(); despertar();
  }
  let tx = 0, ty = 0;
  function toque(e) { const t = e.touches[0]; tx = t.clientX; ty = t.clientY; despertar(); }
  function soltar(e) { const t = e.changedTouches[0], dx = t.clientX - tx, dy = t.clientY - ty; if (Math.max(Math.abs(dx), Math.abs(dy)) < 50) return; if (Math.abs(dx) > Math.abs(dy)) ir(show.i + (dx < 0 ? 1 : -1)); else ir(show.i + (dy < 0 ? 1 : -1)); }
  // En una pantalla del salón los controles se esconden solos; al mover el mouse o tocar, vuelven
  function despertar() { if (!show) return; show.el.classList.remove('idle'); clearTimeout(show.idle); show.idle = setTimeout(() => show && show.el.classList.add('idle'), 3500); }
  function cerrar(silencio) {
    if (!show) return;
    const s = show; show = null;
    clearTimeout(s.t); clearTimeout(s.idle);
    document.removeEventListener('keydown', teclas); window.removeEventListener('message', mensaje);
    if (document.fullscreenElement) document.exitFullscreen?.().catch(() => { });
    s.el.remove(); document.documentElement.classList.remove('tk-abierto');
    if (!silencio) { if (s.volver && s.volver.focus) s.volver.focus(); ponerEn(activo); }
  }

  /* ---------- Ajustes: videos del salón ---------- */
  function ajustes() {
    const vs = S.ajustes.videos || [], on = S.ajustes.mostrarVideos !== false, d = SALON.datos;
    return `<section class="panel aj-sec aj-wide" id="aj-s-videos" aria-labelledby="t-aj-vid"><div class="panel-head"><div><h2 id="t-aj-vid">Videos de TikTok</h2><p>Hasta ${MAX} videos. En el portal se ven en un panel que va rotando: el del centro se reproduce y al terminar pasa al siguiente. “Pantalla completa” sirve para dejarlos pasando en una pantalla del salón.</p></div>${vs.length ? `<button type="button" class="btn btn-sm" data-act="tk-presentar" data-i="0">${ic('play', 'ico-sm')}Ver presentación</button>` : ''}</div>
      <label class="switch" style="align-items:flex-start;margin-bottom:14px"><input type="checkbox" ${on ? 'checked' : ''} data-ch="vid-on"><span class="track"></span><span><b style="font-weight:600">Mostrar los videos en el portal</b><span class="small muted" style="display:block">${d.tiktok ? `Junto al botón para seguirte en TikTok (${h(usuario(d.tiktok))}).` : 'Agrega tu usuario de TikTok en “Datos y contacto” para que puedan seguirte.'}</span></span></label>
      ${vs.length < MAX ? `<form data-form="aj-vid" class="tk-add" novalidate>
        <div class="field"><label for="aj-vid">Enlace del video</label><input class="input" id="aj-vid" name="aj-vid" type="url" inputmode="url" placeholder="https://www.tiktok.com/@tusalon/video/…" autocomplete="off"><span class="hint">En TikTok abre el video → Compartir → Copiar enlace, y pégalo aquí. Sirven también los enlaces cortos (vm.tiktok.com).</span></div>
        <div class="field"><label for="aj-vid-t">Título <span class="muted" style="font-weight:500">(opcional)</span></label><input class="input" id="aj-vid-t" name="aj-vid-t" maxlength="80" placeholder="Ej. Balayage miel"></div>
        <div class="tk-add-btn"><button type="submit" class="btn btn-primary">${ic('plus')}Agregar video</button></div>
      </form>` : `<p class="note note-soft" style="margin-bottom:14px">${ic('check')}<span>Ya tienes los ${MAX} videos del panel. Para poner otro, quita uno de la lista.</span></p>`}
      ${vs.length ? `<ul class="tk-admin">${vs.map((v, i) => `<li><span class="tk-mini${i >= MAX ? ' off' : ''}" aria-hidden="true">${ic('tiktok')}<b class="num">${i + 1}</b></span><span class="t"><b>${h(v.titulo || 'Video ' + (i + 1))}</b><span class="num">${i >= MAX ? 'No se muestra (solo los 3 primeros) · ' : ''}${v.autor ? '@' + h(v.autor.replace(/^@/, '')) + ' · ' : ''}${h(v.id)}</span></span>
        <span class="row tk-admin-acts"><button type="button" class="btn btn-sm btn-icon" data-act="vid-mover" data-i="${i}" data-v="-1" aria-label="Subir" ${i ? '' : 'disabled'}>↑</button><button type="button" class="btn btn-sm btn-icon" data-act="vid-mover" data-i="${i}" data-v="1" aria-label="Bajar" ${i < vs.length - 1 ? '' : 'disabled'}>↓</button><button type="button" class="btn btn-sm" data-act="tk-presentar" data-i="${i}">${ic('play', 'ico-sm')}Ver</button><button type="button" class="btn btn-sm btn-ghost btn-danger-text del-btn" data-act="vid-borrar" data-i="${i}" aria-label="Quitar video ${i + 1}">${ic('trash', 'ico-sm')}<span>Quitar</span></button></span></li>`).join('')}</ul>`
        : `<div class="empty" style="padding:18px 0 4px"><b>Aún no agregas videos</b>Pega el enlace de tus mejores trabajos: cortes, color, uñas, maquillaje.</div>`}
    </section>`;
  }
  async function agregar(f) {
    clearErrs(f);
    const url = val(f, 'aj-vid'), titulo = val(f, 'aj-vid-t');
    if (!url) { err(f, 'aj-vid', 'Pega el enlace del video.'); focusFirstErr(f); return; }
    const vs = S.ajustes.videos || (S.ajustes.videos = []);
    if (vs.length >= MAX) { err(f, 'aj-vid', `Puedes tener hasta ${MAX} videos. Quita uno para agregar otro.`); focusFirstErr(f); return; }
    let v = { id: idDe(url), titulo: '', autor: '' };
    const nube = window.NUBE && NUBE.activo;
    if (nube) {
      const b = $('button[type=submit]', f); b.disabled = true; const t0 = b.innerHTML; b.innerHTML = '<span class="spinner sm"></span>Buscando…';
      try { v = await NUBE.tiktok(url); } catch (e) { b.disabled = false; b.innerHTML = t0; err(f, 'aj-vid', e.message); focusFirstErr(f); return; }
      b.disabled = false; b.innerHTML = t0;
    } else if (!v.id) { err(f, 'aj-vid', 'Pega el enlace completo del video (https://www.tiktok.com/@usuario/video/…). Los enlaces cortos funcionan con la versión publicada.'); focusFirstErr(f); return; }
    if (vs.some(x => x.id === v.id)) { err(f, 'aj-vid', 'Ese video ya está en la lista.'); focusFirstErr(f); return; }
    vs.push({ id: v.id, titulo: titulo || v.titulo || '', autor: v.autor || '', agregado: U.today() });
    registrar('Agregó un video de TikTok', titulo || v.titulo || v.id);
    commit('Video agregado');
  }
  return { idDe, perfil, usuario, seccion, montar, presentar, cerrar, ajustes, agregar, ponerEn, elegir, paso, cambiarRotacion };
})();

/* ---------- acciones ---------- */
Object.assign(ACT, {
  'tk-presentar': el => TK.presentar(+el.dataset.i || 0, location.hash.slice(1).startsWith('portal') || !location.hash ? SALON.videos.slice(0, 3) : (S.ajustes.videos || []).slice(0, 3)),
  'vid-borrar': el => { const vs = S.ajustes.videos || [], v = vs[+el.dataset.i]; if (!v) return; if (!pedirConfirmacion(el, 'Toca otra vez para quitar')) return; vs.splice(+el.dataset.i, 1); registrar('Quitó un video de TikTok', v.titulo || v.id); commit('Video quitado'); },
  'vid-mover': el => { const vs = S.ajustes.videos || [], i = +el.dataset.i, j = i + (+el.dataset.v); if (j < 0 || j >= vs.length) return; [vs[i], vs[j]] = [vs[j], vs[i]]; save(); render(); setTimeout(() => $(`[data-act="vid-mover"][data-i="${j}"][data-v="${el.dataset.v}"]`)?.focus(), 30); },
});
Object.assign(CH, { 'vid-on': el => { S.ajustes.mostrarVideos = el.checked; registrar(el.checked ? 'Mostró los videos en el portal' : 'Ocultó los videos del portal', ''); commit(el.checked ? 'Los videos se ven en el portal' : 'Videos ocultos del portal'); } });
Object.assign(FORMS, { 'aj-vid': f => TK.agregar(f) });
Object.assign(window.PACT || {}, { 'tk-ir': el => TK.elegir(+el.dataset.i), 'tk-paso': el => TK.paso(+el.dataset.v), 'tk-rotacion': () => TK.cambiarRotacion() });
