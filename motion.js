/* Mi Salón · movimiento e interacciones
   Ondas al tocar, indicadores que se deslizan, intro de marca, paleta de comandos (Ctrl/⌘ + K),
   cabecera que se compacta, paralaje suave en la portada. Todo respeta "reducir movimiento". */
'use strict';

const MOTION = (() => {
  const last = {};

  /* ---------- Ondas al tocar ---------- */
  document.addEventListener('pointerdown', e => {
    if (REDUCED) return;
    const el = e.target.closest('.btn, .chip, .choice, .date-chip, .opt-row, .nav-link, .appt-li, .ac, .m-appt, .cat-tile, .pal-item');
    if (!el || el.disabled) return;
    const r = el.getBoundingClientRect(), s = Math.max(r.width, r.height) * 2.2;
    const sp = document.createElement('span');
    sp.className = 'ripple';
    sp.style.cssText = `width:${s}px;height:${s}px;left:${e.clientX - r.left - s / 2}px;top:${e.clientY - r.top - s / 2}px`;
    el.appendChild(sp);
    setTimeout(() => sp.remove(), 700);
  }, { passive: true });

  /* ---------- Indicadores deslizantes ---------- */
  function place(key, pill, x, y, w, hgt) {
    if (!pill) return;
    const prev = last[key];
    const set = (p) => { pill.style.transform = `translate(${p.x}px, ${p.y}px)`; pill.style.width = p.w + 'px'; pill.style.height = p.h + 'px'; };
    const next = { x, y, w, h: hgt };
    if (prev && !REDUCED) { pill.style.transition = 'none'; set(prev); pill.getBoundingClientRect(); pill.style.transition = ''; requestAnimationFrame(() => set(next)); }
    else set(next);
    pill.style.opacity = 1;
    last[key] = next;
  }
  function indicators() {
    const side = $('.hd-track'), sp = side && $('.nav-pill', side);
    if (sp) { const a = $('.nav-link[aria-current="page"]', side); if (a && a.offsetWidth) place('side', sp, a.offsetLeft, a.offsetTop, a.offsetWidth, a.offsetHeight); else sp.style.opacity = 0; }
    [['.bottomnav', 'bn'], ['.p-tabbar', 'pt']].forEach(([sel, key]) => {
      const bar = $(sel), pill = bar && $('.tab-pill', bar);
      if (!pill) return;
      const a = $('[aria-current="page"]:not(.sell)', bar);
      if (a && a.offsetWidth) { const ic = $('.ico', a); const ir = ic.getBoundingClientRect(), br = bar.getBoundingClientRect(); place(key, pill, ir.left - br.left, ir.top - br.top, ir.width, ir.height); } else pill.style.opacity = 0;
    });
    const pn = $('.p-nav'), pp = pn && $('.nav-pill', pn);
    if (pp) { const a = $('a[aria-current="page"]', pn); if (a) place('pn', pp, a.offsetLeft, a.offsetTop, a.offsetWidth, a.offsetHeight); else pp.style.opacity = 0; }
  }
  window.addEventListener('resize', () => { Object.keys(last).forEach(k => delete last[k]); indicators(); });

  /* ---------- Intro de marca (una vez por sesión) ---------- */
  function splash() {
    let seen = false;
    try { seen = sessionStorage.getItem('salon-intro') === '1'; sessionStorage.setItem('salon-intro', '1'); } catch (e) { }
    if (seen || REDUCED) return;
    const d = document.createElement('div');
    d.className = 'splash';
    d.setAttribute('aria-hidden', 'true');
    d.innerHTML = `<div class="splash-in"><span class="sp-yo">Yo</span><span class="sp-amp">&amp;</span><span class="sp-es">Es</span></div><span class="sp-line"></span><span class="sp-sub">Salón de belleza</span>`;
    document.body.appendChild(d);
    setTimeout(() => d.classList.add('out'), 1250);
    setTimeout(() => d.remove(), 1900);
  }

  /* ---------- Cabecera del portal y paralaje ---------- */
  let ticking = false;
  window.addEventListener('scroll', () => {
    if (ticking) return; ticking = true;
    requestAnimationFrame(() => { const hd = $('.p-header'); if (hd) hd.classList.toggle('scrolled', window.scrollY > 10); const tb = $('.topbar'); if (tb) tb.classList.toggle('scrolled', window.scrollY > 10); ticking = false; });
  }, { passive: true });
  document.addEventListener('pointermove', e => {
    if (REDUCED || e.pointerType !== 'mouse') return;
    const hero = e.target.closest && e.target.closest('.p-hero');
    if (!hero) return;
    const r = hero.getBoundingClientRect();
    hero.style.setProperty('--px', ((e.clientX - r.left) / r.width * 2 - 1).toFixed(3));
    hero.style.setProperty('--py', ((e.clientY - r.top) / r.height * 2 - 1).toFixed(3));
  }, { passive: true });

  /* ---------- Paleta de comandos ---------- */
  let pal = null;
  function items(q) {
    const n = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    const qq = n(q.trim());
    const acc = [
      ['Nueva venta', 'plus', 'Acción', () => { ui.venta = null; go('nueva-venta'); }],
      ['Nueva cita', 'calendar', 'Acción', () => nuevaCita({})],
      ['Nuevo cliente', 'users', 'Acción', () => ACT['cli-nuevo']()],
      ['Registrar gasto', 'wallet', 'Acción', () => { go('finanzas'); setTimeout(gastoSheet, 50); }],
      ['Registrar compra de productos', 'truck', 'Acción', () => { go('inventario'); setTimeout(() => movSheet('Entrada'), 50); }],
      ['Marcar asistencia de hoy', 'okc', 'Acción', () => { ui.emp.tab = 'asistencia'; go('empleados'); }],
      ['Cerrar caja', 'cash', 'Acción', () => go('finanzas')],
    ].map(([t, i, k, f]) => ({ t, i, k, f }));
    const pages = (typeof navVisible === 'function' ? navVisible() : NAV).flatMap(([, links]) => links).map(([r, l, i]) => ({ t: 'Ir a ' + l, i, k: 'Página', f: () => go(r) }));
    let res = [...acc, ...pages].filter(x => !qq || n(x.t).includes(qq));
    if (qq.length >= 2) {
      const qt = qq.replace(/\s/g, '');
      res = res.concat(S.clientes.filter(c => n(c.nombre).includes(qq) || c.telefono.includes(qt)).slice(0, 6).map(c => ({ t: c.nombre, s: U.phone(c.telefono), av: c.nombre, k: 'Cliente', f: () => go('cliente-' + c.id) })));
      res = res.concat(S.servicios.filter(s => n(s.nombre).includes(qq)).slice(0, 4).map(s => ({ t: s.nombre, s: s.opciones.length + ' opciones', img: s, k: 'Servicio', f: () => { go('servicios'); setTimeout(() => editarServicio(s.id), 60); } })));
    }
    return res.slice(0, 12);
  }
  function drawList() {
    const list = $('.pal-list', pal.el); const q = $('.pal-input', pal.el).value;
    pal.res = items(q); pal.sel = Math.min(pal.sel, Math.max(0, pal.res.length - 1));
    list.innerHTML = pal.res.length ? pal.res.map((x, i) => `<li><button type="button" class="pal-item" role="option" aria-selected="${i === pal.sel}" data-i="${i}" style="--i:${i}">${x.av ? avatar(x.av) : x.img ? servImg(x.img, '', 'thumb sm') : `<span class="li-ic tone-brand">${ic(x.i, 'ico-sm')}</span>`}<span class="t"><b>${h(x.t)}</b>${x.s ? `<span>${h(x.s)}</span>` : ''}</span><span class="pal-k">${x.k}</span></button></li>`).join('') : `<li class="pal-empty">Sin resultados para “${h(q)}”</li>`;
    const s = $('.pal-item[aria-selected="true"]', list); s && s.scrollIntoView({ block: 'nearest' });
  }
  function open() {
    if (pal) return;
    const el = document.createElement('div');
    el.className = 'pal-wrap';
    el.innerHTML = `<div class="pal-scrim"></div><div class="palette" role="dialog" aria-modal="true" aria-label="Buscar y actuar"><div class="pal-head">${ic('search')}<input class="pal-input" placeholder="Busca un cliente, un servicio o una acción" aria-label="Buscar" autocomplete="off"><kbd>Esc</kbd></div><ul class="pal-list" role="listbox"></ul><div class="pal-foot"><span><kbd>↑</kbd><kbd>↓</kbd> moverse</span><span><kbd>Enter</kbd> abrir</span></div></div>`;
    document.body.appendChild(el);
    pal = { el, sel: 0, res: [], opener: document.activeElement };
    drawList();
    $('.pal-input', el).focus();
    $('.pal-input', el).addEventListener('input', () => { pal.sel = 0; drawList(); });
    el.addEventListener('click', e => { if (e.target.classList.contains('pal-scrim')) close(); const b = e.target.closest('.pal-item'); if (b) run(+b.dataset.i); });
    el.addEventListener('keydown', e => {
      if (e.key === 'Escape') { e.preventDefault(); close(); }
      else if (e.key === 'ArrowDown') { e.preventDefault(); pal.sel = Math.min(pal.res.length - 1, pal.sel + 1); drawList(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); pal.sel = Math.max(0, pal.sel - 1); drawList(); }
      else if (e.key === 'Enter') { e.preventDefault(); run(pal.sel); }
      else if (e.key === 'Tab') e.preventDefault();
    });
  }
  function run(i) { const x = pal && pal.res[i]; close(true); x && x.f(); }
  function close(silent) { if (!pal) return; const { el, opener } = pal; pal = null; el.classList.add('out'); setTimeout(() => el.remove(), 160); if (!silent && opener && document.contains(opener)) opener.focus(); }
  document.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k' && $('.admin')) { e.preventDefault(); pal ? close() : open(); }
  });

  function after() { requestAnimationFrame(indicators); }
  return { after, splash, open, close };
})();
window.MOTION = MOTION;
