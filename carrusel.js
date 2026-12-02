/* Mi Salón · carrusel de fotos sin librerías
   CARR.html(fotos, { alt, cls, controles, attrs }) devuelve el HTML; los carruseles se activan solos al entrar al DOM.
   - Fundido cruzado (solo opacity/transform): la foto nueva aparece encima de la anterior, que sigue visible debajo
     hasta que la nueva termina de entrar, así nunca se ve el fondo. Cada foto se decodifica antes de mostrarse.
   - Avanza solo cada 4,5 s; se pausa con el mouse encima, con el foco, al tocar, fuera de pantalla y con la pestaña
     oculta. Si la persona navega (flechas, puntos, teclado, deslizar), deja de avanzar solo.
   - Con "reducir movimiento" no avanza solo. Proporción fija y object-fit: cover (sin deformar). */
const CARR = (() => {
  'use strict';
  const QUIETO = matchMedia('(prefers-reduced-motion: reduce)');
  const PASO = 4500;
  const vivos = new Set(), est = new WeakMap();
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const flecha = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

  function html(fotos, { alt = '', cls = '', controles = true, attrs = '' } = {}) {
    const fs = (fotos || []).filter(x => typeof x === 'string' && x), n = fs.length;
    const slides = fs.map((src, i) => `<figure class="carr-slide${i ? '' : ' is-on'}"${i ? ' aria-hidden="true"' : ''}><img ${i ? 'data-src' : 'src'}="${esc(src)}" alt="${alt ? esc(`${alt}, foto ${i + 1} de ${n}`) : ''}" decoding="async"${i ? '' : ' loading="lazy"'}></figure>`).join(''); // the rest load on demand (data-src)
    if (!controles || n < 2) return `<div class="carr carr-mudo ${cls}" data-carr ${attrs} aria-hidden="true"><div class="carr-vp">${slides}</div></div>`;
    return `<div class="carr ${cls}" data-carr ${attrs} role="region" aria-roledescription="carrusel" aria-label="${esc(alt ? 'Fotos de ' + alt : 'Fotos')}" tabindex="0">
      <div class="carr-vp">${slides}</div>
      <button type="button" class="carr-btn carr-prev" data-carr-paso="-1" aria-label="Foto anterior">${flecha('M15 6l-6 6 6 6')}</button>
      <button type="button" class="carr-btn carr-next" data-carr-paso="1" aria-label="Foto siguiente">${flecha('M9 6l6 6-6 6')}</button>
      <div class="carr-dots">${fs.map((_, i) => `<button type="button" data-carr-ir="${i}" aria-label="Foto ${i + 1} de ${n}"${i ? '' : ' aria-current="true"'}><i></i></button>`).join('')}</div>
    </div>`;
  }

  const slides = el => el.querySelectorAll('.carr-slide');
  const cargar = img => { if (img && img.dataset.src) { img.src = img.dataset.src; delete img.dataset.src; } return img; };
  function programar(el) {
    const s = est.get(el); if (!s) return;
    clearTimeout(s.t);
    if (s.n < 2 || s.manual || s.hover || s.foco || s.toque || !s.visto || document.hidden || QUIETO.matches || !el.isConnected) return;
    s.t = setTimeout(() => ir(el, s.i + 1), PASO + s.desfase); s.desfase = 0;
  }
  function ir(el, i, porUsuario) {
    const s = est.get(el); if (!s || s.n < 2) return;
    i = ((i % s.n) + s.n) % s.n;
    if (porUsuario) { s.manual = true; clearTimeout(s.t); }
    if (i === s.i) return;
    const ss = slides(el), img = cargar(ss[i].querySelector('img')), token = ++s.token;
    cargar(ss[(i + 1) % s.n].querySelector('img')); // la siguiente ya queda cargando
    const listo = img.complete && img.naturalWidth ? Promise.resolve() : img.decode ? img.decode() : new Promise(ok => { img.onload = img.onerror = ok; });
    listo.catch(() => { }).then(() => {
      if (token !== s.token || !el.isConnected) return;
      const viejo = ss[s.i];
      ss.forEach(x => x !== viejo && x.classList.remove('is-prev'));
      viejo.classList.remove('is-on'); viejo.classList.add('is-prev'); viejo.setAttribute('aria-hidden', 'true');
      ss[i].classList.add('is-on'); ss[i].removeAttribute('aria-hidden');
      clearTimeout(s.limpia); s.limpia = setTimeout(() => viejo.classList.remove('is-prev'), 760);
      s.i = i;
      el.querySelectorAll('[data-carr-ir]').forEach((b, k) => k === i ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'));
      programar(el);
    });
  }

  const vista = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => {
    const s = est.get(e.target); if (!s) return;
    s.visto = e.isIntersecting;
    if (s.visto) { cargar(slides(e.target)[(s.i + 1) % s.n]?.querySelector('img')); programar(e.target); } else clearTimeout(s.t);
  }), { threshold: 0.35 }) : null;

  function activar(el) {
    const n = slides(el).length;
    est.set(el, { i: 0, n, t: 0, limpia: 0, token: 0, manual: false, hover: false, foco: false, toque: false, visto: !vista, desfase: Math.round(Math.random() * 1500) });
    el.dataset.carrOn = '1'; vivos.add(el);
    if (n < 2) return;
    if (vista) vista.observe(el); else programar(el);
    const s = est.get(el);
    el.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { s.hover = true; clearTimeout(s.t); } });
    el.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') { s.hover = false; programar(el); } });
    el.addEventListener('focusin', () => { s.foco = true; clearTimeout(s.t); });
    el.addEventListener('focusout', e => { if (!el.contains(e.relatedTarget)) { s.foco = false; programar(el); } });
    if (el.classList.contains('carr-mudo')) return;
    el.addEventListener('keydown', e => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault(); ir(el, s.i + (e.key === 'ArrowRight' ? 1 : -1), true);
    });
    // Deslizar: la foto sigue al dedo un poco y, al soltar, cambia si el gesto fue claro (distancia o velocidad)
    let x0 = 0, y0 = 0, t0 = 0, dx = 0, eje = '';
    el.addEventListener('touchstart', e => { const p = e.touches[0]; x0 = p.clientX; y0 = p.clientY; t0 = performance.now(); dx = 0; eje = ''; s.toque = true; clearTimeout(s.t); }, { passive: true });
    el.addEventListener('touchmove', e => {
      const p = e.touches[0], mx = p.clientX - x0, my = p.clientY - y0;
      if (!eje && Math.hypot(mx, my) > 8) eje = Math.abs(mx) > Math.abs(my) ? 'x' : 'y';
      if (eje !== 'x') return;
      dx = mx; el.classList.add('is-drag');
      slides(el)[s.i].style.transform = `translateX(${Math.round(dx * 0.35)}px)`;
    }, { passive: true });
    const soltar = () => {
      s.toque = false;
      const cur = slides(el)[s.i]; el.classList.remove('is-drag'); if (cur) cur.style.transform = '';
      const v = Math.abs(dx) / Math.max(1, performance.now() - t0);
      if (eje === 'x' && (Math.abs(dx) > 48 || (Math.abs(dx) > 16 && v > 0.35))) ir(el, s.i + (dx < 0 ? 1 : -1), true);
      else programar(el);
      eje = ''; dx = 0;
    };
    el.addEventListener('touchend', soltar, { passive: true });
    el.addEventListener('touchcancel', soltar, { passive: true });
  }
  function montar() {
    vivos.forEach(el => { if (!el.isConnected) { const s = est.get(el); if (s) { clearTimeout(s.t); clearTimeout(s.limpia); } if (vista) vista.unobserve(el); vivos.delete(el); } });
    document.querySelectorAll('[data-carr]:not([data-carr-on])').forEach(activar);
  }

  document.addEventListener('click', e => {
    const b = e.target.closest('[data-carr-paso],[data-carr-ir]'); if (!b) return;
    const el = b.closest('[data-carr]'), s = el && est.get(el); if (!s) return;
    e.preventDefault(); e.stopPropagation(); // la tarjeta que lo contiene no debe abrirse
    ir(el, b.dataset.carrIr != null ? +b.dataset.carrIr : s.i + +b.dataset.carrPaso, true);
  }, true);
  document.addEventListener('visibilitychange', () => vivos.forEach(el => document.hidden ? clearTimeout(est.get(el)?.t) : programar(el)));
  (QUIETO.addEventListener ? QUIETO.addEventListener('change', () => vivos.forEach(programar)) : QUIETO.addListener(() => vivos.forEach(programar)));
  const raiz = document.getElementById('app') || document.body;
  new MutationObserver(montar).observe(raiz, { childList: true, subtree: true });
  if (document.readyState !== 'loading') montar(); else document.addEventListener('DOMContentLoaded', montar);

  return { html, ir, montar };
})();
