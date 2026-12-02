/* Mi Salón · inventario con códigos de barras: escáner, conteo físico, comparación e historial.
   Los conteos viven en la colección `conteos`: en la versión de prueba se guardan en este navegador y,
   con la nube, viajan por la misma cola de cambios pendientes que el resto (sirven sin conexión).
   El stock oficial solo cambia cuando un administrador autoriza los ajustes de un conteo. */
'use strict';

// Compara el stock registrado con lo contado. Pura: no toca S ni la pantalla.
function compararConteo(productos, items) {
  const r3 = n => Math.round(n * 1000) / 1000;
  const porId = new Map(productos.map(p => [p.id, p]));
  const porCod = new Map(productos.filter(p => p.codigo).map(p => [p.codigo, p]));
  const cont = new Map(), sin = new Map();
  for (const it of items) {
    const p = porId.get(it.prodId) || (it.codigo && porCod.get(it.codigo));
    if (p) cont.set(p.id, (cont.get(p.id) || 0) + (+it.cantidad || 0));
    else { const k = it.codigo || '(sin código)'; sin.set(k, (sin.get(k) || 0) + (+it.cantidad || 0)); }
  }
  const filas = productos.map(p => {
    const registrado = +p.stock || 0, contado = cont.has(p.id) ? r3(cont.get(p.id)) : null, dif = contado == null ? null : r3(contado - registrado);
    return { prodId: p.id, nombre: p.nombre, unidad: p.unidad, registrado, contado, dif, grupo: contado == null ? 'nocontado' : dif < 0 ? 'faltante' : dif > 0 ? 'excedente' : 'ok' };
  });
  return { filas, sinRegistrar: [...sin].map(([codigo, cantidad]) => ({ codigo, cantidad: r3(cantidad) })) };
}

if (typeof module === 'object' && module.exports) module.exports = { compararConteo };
else (() => {
  Object.assign(ICONS, {
    barcode: '<path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2"/><path d="M7 8v8M10 8v8M13 8v8M17 8v8"/>',
    list: '<path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01"/>',
    minus: '<path d="M5 12h14"/>',
    pause: '<path d="M9 5v14M15 5v14"/>',
    bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
  });
  const ABIERTOS = ['En curso', 'Pausado', 'Finalizado'];
  const PILL = { 'En curso': 'brand', Pausado: 'warn', Finalizado: 'warn', Aplicado: 'ok', Descartado: '' };
  const GRUPOS = [['faltante', 'Faltantes', 'bad'], ['excedente', 'Excedentes', 'ok'], ['nocontado', 'No contabilizados', 'warn'], ['ok', 'Coinciden', 'brand']];
  const lista = () => (S.conteos = S.conteos || []);
  const activo = () => lista().find(c => ABIERTOS.includes(c.estado)) || null;
  const porId = id => lista().find(c => c.id === id);
  const limpiar = s => String(s || '').replace(/\s+/g, '');
  const porCodigo = code => (code && S.productos.find(p => p.codigo === code)) || null;
  const prodDe = it => (it.prodId && S.productos.find(p => p.id === it.prodId)) || porCodigo(it.codigo);
  const ahora = () => ({ fecha: U.today(), hora: U.nowHM() });
  const resultado = c => c.resultado || compararConteo(S.productos, c.items); // cerrado: foto del momento; abierto: en vivo
  const difs = r => r.filas.filter(f => f.dif);

  // Suma n al producto (o al código sin registrar) dentro del conteo; un mismo código nunca crea dos filas
  function sumar(c, code, p, n) {
    let it = c.items.find(i => p ? (i.prodId === p.id || (!i.prodId && i.codigo && i.codigo === p.codigo)) : (!i.prodId && i.codigo === code));
    if (!it) { it = { prodId: null, codigo: (p && p.codigo) || code || '', cantidad: 0 }; c.items.unshift(it); }
    if (p) it.prodId = p.id;
    it.cantidad = Math.max(0, +((+it.cantidad || 0) + n).toFixed(3));
    return it;
  }

  /* ---------- Escáner (cámara + entrada manual) ---------- */
  const FORMATOS = ['ean_13', 'ean_8', 'upc_a', 'upc_e', 'code_128'];
  let sc = null, actx = null;
  function msg(t, off) { const m = sc && sc.root.querySelector('.scan-msg'); if (m) { m.textContent = t; sc.root.classList.toggle('sin-camara', !!off); } }
  // o: { titulo, onCode(code) → { ok, html }, vacio }
  async function abrir(o) {
    cerrar();
    const root = document.createElement('div');
    root.className = 'scan'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-label', o.titulo);
    root.innerHTML = `<div class="scan-top"><b>${h(o.titulo)}</b><button type="button" class="btn btn-icon scan-btn" data-act="scan-cerrar" aria-label="Cerrar escáner">${ic('x')}</button></div>
      <div class="scan-view"><video playsinline muted aria-hidden="true"></video><div class="scan-frame" aria-hidden="true"></div>
        <button type="button" class="btn btn-sm scan-btn scan-flash" data-act="scan-flash" aria-pressed="false" hidden>${ic('bolt', 'ico-sm')}Flash</button>
        <p class="scan-msg">Abriendo la cámara…</p></div>
      <div class="scan-panel"><div class="scan-res" aria-live="polite">${o.vacio || ''}</div>
        <form class="scan-manual" data-form="scan-manual" novalidate><label class="sr" for="scan-cod">Código de barras</label><input class="input num" id="scan-cod" name="scan-cod" placeholder="Escribe el código" autocomplete="off" spellcheck="false" enterkeyhint="search"><button type="submit" class="btn btn-primary">${ic('check')}Buscar</button></form></div>`;
    document.body.appendChild(root); document.body.style.overflow = 'hidden';
    const ses = sc = { o, root, stream: null, timer: 0, visto: {}, torch: false, opener: document.activeElement };
    try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); actx.resume(); } catch (e) { } // se crea con el toque del usuario
    if (!('BarcodeDetector' in window) || !(navigator.mediaDevices && navigator.mediaDevices.getUserMedia)) {
      msg('Este navegador no lee códigos con la cámara (por ejemplo, Safari en iPhone o una computadora). Escribe el código abajo.', true);
      root.querySelector('#scan-cod').focus(); return;
    }
    try {
      const fmts = (await BarcodeDetector.getSupportedFormats()).filter(f => FORMATOS.includes(f));
      if (!fmts.length) throw new Error('formatos');
      const det = new BarcodeDetector({ formats: fmts });
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false });
      if (sc !== ses) { stream.getTracks().forEach(t => t.stop()); return; } // se cerró mientras pedía permiso
      ses.stream = stream;
      const track = stream.getVideoTracks()[0], cap = track && track.getCapabilities ? track.getCapabilities() : {};
      if (cap.torch) root.querySelector('.scan-flash').hidden = false;
      const v = root.querySelector('video'); v.srcObject = stream; await v.play();
      msg('Apunta al código de barras. Puedes escanear un producto tras otro.');
      const ciclo = async () => {
        if (sc !== ses) return;
        try { const r = await det.detect(v); if (r[0]) leer(r[0].rawValue); } catch (e) { }
        if (sc === ses) ses.timer = setTimeout(ciclo, 150);
      };
      ciclo();
    } catch (e) {
      msg(e && e.name === 'NotAllowedError' ? 'No hay permiso para usar la cámara. Actívalo en el navegador o escribe el código abajo.' : 'No se pudo abrir la cámara. Escribe el código abajo.', true);
    }
  }
  function cerrar() {
    if (!sc) return;
    const s = sc; sc = null; clearTimeout(s.timer);
    if (s.stream) s.stream.getTracks().forEach(t => t.stop()); // apaga la cámara (y la luz del flash)
    s.root.remove();
    if (!$('#sheet-root').innerHTML) document.body.style.overflow = '';
    if (s.opener && document.contains(s.opener)) s.opener.focus({ preventScroll: true });
  }
  function leer(raw, manual) {
    const code = limpiar(raw); if (!code || !sc) return;
    const now = Date.now(), antes = sc.visto[code]; sc.visto[code] = now;
    // la cámara ve el mismo código varias veces por segundo: solo cuenta de nuevo si salió de la vista un momento
    if (!manual && antes && now - antes < 900) return;
    const r = sc.o.onCode(code);
    sc.root.querySelector('.scan-res').innerHTML = r.html;
    aviso(r.ok);
  }
  function aviso(ok) {
    const r = sc.root; r.classList.remove('is-ok', 'is-warn'); void r.offsetWidth; r.classList.add(ok ? 'is-ok' : 'is-warn');
    clearTimeout(sc.tAviso); sc.tAviso = setTimeout(() => r.classList.remove('is-ok', 'is-warn'), 900);
    try {
      const t = actx.currentTime, d = ok ? 0.12 : 0.3, osc = actx.createOscillator(), g = actx.createGain();
      osc.frequency.value = ok ? 1400 : 320; g.gain.setValueAtTime(0.15, t); g.gain.exponentialRampToValueAtTime(0.001, t + d);
      osc.connect(g).connect(actx.destination); osc.start(t); osc.stop(t + d);
    } catch (e) { }
    try { navigator.vibrate && navigator.vibrate(ok ? 50 : [70, 60, 70]); } catch (e) { }
  }
  async function flash(el) {
    const t = sc && sc.stream && sc.stream.getVideoTracks()[0]; if (!t) return;
    const on = !sc.torch;
    try { await t.applyConstraints({ advanced: [{ torch: on }] }); sc.torch = on; el.setAttribute('aria-pressed', String(on)); }
    catch (e) { toast('No se pudo encender el flash'); }
  }
  document.addEventListener('keydown', e => { if (sc && e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); cerrar(); } }, true);
  window.addEventListener('hashchange', cerrar);
  // Puente para la app nativa (Capacitor): un plugin de cámara puede abrir el flujo o pasarle códigos leídos
  window.SCAN = { open: abrir, close: cerrar, feed: code => leer(code) };

  /* ---------- Resultado de una lectura ---------- */
  function ficha(p, extra = '') {
    return `<div class="scan-card">${prodImg(p)}<div class="scan-info"><b>${h(p.nombre)}</b><span class="num muted">${h(p.codigo || 'Sin código')}${p.categoria ? ' · ' + h(p.categoria) : ''}</span>
      <span>Stock registrado: <b class="num">${qty(p.stock, p.unidad)}</b>${p.stock < p.minimo ? ' <span class="pill bad">Reponer</span>' : ''}</span>${p.precio ? `<span>Precio: <b class="num">${U.money(p.precio)}</b></span>` : ''}${extra}</div></div>`;
  }
  function fichaNueva(code, extra = '') {
    return `<div class="scan-card is-new">${prodImg(null)}<div class="scan-info"><b>Este producto no está registrado</b><span class="num muted">${h(code)}</span>${extra}
      <button type="button" class="btn btn-sm btn-primary" data-act="cnt-crear-prod" data-codigo="${h(code)}">${ic('plus', 'ico-sm')}Crear producto</button></div></div>`;
  }
  const consultar = code => { const p = porCodigo(code); return p ? { ok: true, html: ficha(p) } : { ok: false, html: fichaNueva(code) }; };
  function contar(code) {
    const c = activo();
    if (!c || c.estado !== 'En curso') return { ok: false, html: '<p class="small">El conteo no está en curso. Continúalo para seguir contando.</p>' };
    const p = porCodigo(code), it = sumar(c, code, p, 1);
    save(); render(); // el avance queda guardado en cada lectura
    return p ? { ok: true, html: ficha(p, `<span class="scan-n">Contados: <b class="num">${qty(it.cantidad, p.unidad)}</b></span>`) }
      : { ok: false, html: fichaNueva(code, `<span class="scan-n">Quedó en el conteo como “sin registrar” (${it.cantidad}).</span>`) };
  }

  /* ---------- Pantallas ---------- */
  function vista() {
    const c = ui.inv.conteo && porId(ui.inv.conteo);
    if (!c) return historial();
    return c.estado === 'En curso' || c.estado === 'Pausado' ? pantallaConteo(c) : reporte(c);
  }
  const volver = `<button type="button" class="btn btn-sm btn-ghost" data-act="cnt-volver">${ic('left', 'ico-sm')}Todos los conteos</button>`;
  const meta = c => `<span class="pill ${PILL[c.estado]}">${c.estado === 'Finalizado' ? 'Por autorizar' : c.estado}</span><span class="muted small">${U.fdate(c.fecha)} · ${h(c.hora)} · ${h(c.responsable)}</span>`;

  function pantallaConteo(c) {
    const on = c.estado === 'En curso', dis = on ? '' : 'disabled';
    const conProd = c.items.filter(prodDe).length, total = U.sum(c.items, i => +i.cantidad || 0);
    const libres = S.productos.filter(p => !c.items.some(i => i.prodId === p.id));
    const filas = c.items.map((it, i) => {
      const p = prodDe(it);
      return `<li class="cnt-row">${prodImg(p)}<div class="cnt-info"><b>${p ? h(p.nombre) : 'Sin registrar'}</b><span class="sub num">${h(it.codigo || 'Sin código')}${p ? ` · registrado ${qty(p.stock, p.unidad)}` : ''}</span>
        ${p ? '' : `<button type="button" class="btn btn-sm btn-ghost" data-act="cnt-crear-prod" data-codigo="${h(it.codigo)}">${ic('plus', 'ico-sm')}Crear producto</button>`}</div>
        <div class="cnt-step"><button type="button" class="btn btn-icon btn-sm" data-act="cnt-menos" data-i="${i}" aria-label="Restar uno" ${dis}>${ic('minus', 'ico-sm')}</button><input class="input num" type="number" min="0" step="any" inputmode="decimal" value="${it.cantidad}" data-ch="cnt-cant" data-i="${i}" aria-label="Cantidad contada de ${p ? h(p.nombre) : h(it.codigo)}" ${dis}><button type="button" class="btn btn-icon btn-sm" data-act="cnt-mas" data-i="${i}" aria-label="Sumar uno" ${dis}>${ic('plus', 'ico-sm')}</button></div>
        <button type="button" class="btn btn-ghost btn-icon btn-sm" data-act="cnt-borrar" data-i="${i}" aria-label="Eliminar registro" ${dis}>${ic('trash', 'ico-sm')}</button></li>`;
    }).join('');
    return `<div class="cnt">
      <div class="row cnt-top">${volver}<span class="row">${meta(c)}</span></div>
      <section class="kpis" aria-label="Avance del conteo">${kpi('package', 'Productos contados', conProd, `de ${S.productos.length}`, 'brand')}${kpi('list', 'Unidades contadas', qty(total, '').trim(), '', 'teal')}${kpi('alert', 'Sin registrar', c.items.length - conProd, 'códigos desconocidos', c.items.length - conProd ? 'rose' : 'gold')}</section>
      <div class="panel stack">
        ${on ? '' : `<div class="note warn">${ic('pause')}<span>Conteo pausado: el avance está guardado. Continúalo para seguir contando.</span></div>`}
        <div class="row cnt-actions">${on ? `<button type="button" class="btn btn-primary" data-act="cnt-escanear">${ic('barcode')}Escanear</button><button type="button" class="btn" data-act="cnt-pausar">${ic('pause')}Pausar</button>` : `<button type="button" class="btn btn-primary" data-act="cnt-continuar">${ic('play')}Continuar</button>`}<button type="button" class="btn" data-act="cnt-finalizar" ${c.items.length ? '' : 'disabled'}>${ic('check')}Finalizar conteo</button></div>
        ${on ? `<form class="cnt-add" data-form="cnt-codigo" novalidate><label class="sr" for="cnt-cod">Código de barras</label><input class="input num" id="cnt-cod" name="cnt-cod" placeholder="Escribe un código y presiona Agregar" autocomplete="off" spellcheck="false"><button type="submit" class="btn">${ic('plus', 'ico-sm')}Agregar</button></form>
        <div class="field"><label for="cnt-prod">Producto sin código</label>${selectHTML('cnt-prod', [{ v: '', l: 'Elige un producto para contarlo' }, ...libres.map(p => ({ v: p.id, l: `${p.nombre} · registrado ${qty(p.stock, p.unidad)}` }))], '', 'data-ch="cnt-prod"')}</div>` : ''}
      </div>
      ${c.items.length ? `<ul class="cnt-list" aria-label="Productos contados">${filas}</ul>` : `<div class="panel empty"><b>Aún no hay productos contados</b>Escanea un código, escríbelo o elige un producto de la lista.</div>`}
      <div class="row cnt-foot"><button type="button" class="btn btn-ghost btn-danger-text" data-act="cnt-descartar">${ic('trash', 'ico-sm')}Descartar conteo</button></div>
    </div>`;
  }

  function tablaGrupo(fs, conDif) {
    return `<div class="table-wrap"><table class="data stack-sm"><thead><tr><th>Producto</th><th class="r">Registrado</th><th class="r">Contado</th>${conDif ? '<th class="r">Diferencia</th>' : ''}</tr></thead><tbody>
      ${fs.map(f => `<tr>${td('Producto', `<span class="strong">${h(f.nombre)}</span>`, 'main-cell')}${td('Registrado', qty(f.registrado, f.unidad), 'r num m-lab')}${td('Contado', f.contado == null ? '<span class="muted">—</span>' : qty(f.contado, f.unidad), 'r num m-lab')}${conDif ? td('Diferencia', `<b class="num ${f.dif < 0 ? 'cnt-neg' : 'cnt-pos'}">${f.dif > 0 ? '+' : '−'}${qty(Math.abs(f.dif), f.unidad)}</b>`, 'r m-lab') : ''}</tr>`).join('')}
    </tbody></table></div>`;
  }
  function reporte(c) {
    const r = resultado(c), abierto = c.estado === 'Finalizado';
    const n = Object.fromEntries(GRUPOS.map(([g]) => [g, r.filas.filter(f => f.grupo === g)]));
    const tot = r.filas.length || 1;
    const barra = `<div class="cnt-bar" role="img" aria-label="${GRUPOS.map(([g, l]) => `${l}: ${n[g].length}`).join(', ')}">${GRUPOS.map(([g, , t]) => n[g].length ? `<i class="t-${t}" style="width:${n[g].length / tot * 100}%"></i>` : '').join('')}</div>
      <ul class="cnt-legend">${GRUPOS.map(([g, l, t]) => `<li><i class="t-${t}"></i>${l} <b class="num">${n[g].length}</b></li>`).join('')}</ul>`;
    const secc = (titulo, cuerpo, abiertoPorDefecto) => `<details class="panel cnt-group" ${abiertoPorDefecto ? 'open' : ''}><summary><h2>${titulo}</h2>${ic('right', 'ico-sm')}</summary>${cuerpo}</details>`;
    const sinReg = r.sinRegistrar.length ? `<div class="table-wrap"><table class="data stack-sm"><thead><tr><th>Código</th><th class="r">Contado</th><th class="r"><span class="sr">Acción</span></th></tr></thead><tbody>
      ${r.sinRegistrar.map(x => `<tr>${td('Código', `<span class="strong num">${h(x.codigo)}</span>`, 'main-cell')}${td('Contado', x.cantidad, 'r num m-lab')}${td('Acción', abierto && x.codigo !== '(sin código)' && !porCodigo(x.codigo) ? `<button type="button" class="btn btn-sm" data-act="cnt-crear-prod" data-codigo="${h(x.codigo)}">${ic('plus', 'ico-sm')}Crear producto</button>` : '', 'r m-act')}</tr>`).join('')}
    </tbody></table></div>` : '';
    let pie = '';
    if (abierto) pie = `<div class="note warn">${ic('lock')}<span><b>El stock oficial todavía no cambió.</b> Revisa las diferencias y pide la autorización de un administrador para aplicar los ajustes. Los productos no contabilizados no se ajustan.</span></div>
      <div class="row cnt-actions"><button type="button" class="btn btn-primary" data-act="cnt-aplicar">${ic('lock')}Aplicar ajustes…</button><button type="button" class="btn" data-act="cnt-reabrir">${ic('list')}Seguir contando</button><button type="button" class="btn btn-ghost btn-danger-text" data-act="cnt-descartar">${ic('trash', 'ico-sm')}Descartar</button></div>`;
    else if (c.estado === 'Aplicado') pie = `<div class="note">${ic('check')}<span><b>${c.ajustes && c.ajustes.length ? pl(c.ajustes.length, 'ajuste aplicado', 'ajustes aplicados') : 'Sin ajustes: el stock coincidía'}</b> el ${U.fdate(c.aplicado)} ${h(c.aplicadoHora || '')}${c.autorizadoPor ? ` · autorizó ${h(c.autorizadoPor)}` : ''}.</span></div>
      ${c.ajustes && c.ajustes.length ? `<div class="table-wrap"><table class="data stack-sm"><thead><tr><th>Producto</th><th class="r">Antes</th><th class="r">Después</th><th class="r">Ajuste</th></tr></thead><tbody>${c.ajustes.map(a => `<tr>${td('Producto', `<span class="strong">${h(a.nombre)}</span>`, 'main-cell')}${td('Antes', qty(a.antes, a.unidad), 'r num m-lab')}${td('Después', qty(a.despues, a.unidad), 'r num m-lab')}${td('Ajuste', `<b class="num ${a.dif < 0 ? 'cnt-neg' : 'cnt-pos'}">${a.dif > 0 ? '+' : '−'}${qty(Math.abs(a.dif), a.unidad)}</b>`, 'r m-lab')}</tr>`).join('')}</tbody></table></div>` : ''}`;
    else pie = `<div class="note">${ic('x')}<span>Conteo descartado: no se cambió el stock.</span></div>`;
    return `<div class="cnt">
      <div class="row cnt-top">${volver}<span class="row">${meta(c)}</span></div>
      <section class="kpis k4" aria-label="Resumen del conteo">${kpi('alert', 'Faltantes', n.faltante.length, 'contado menos de lo registrado', n.faltante.length ? 'rose' : 'gold')}${kpi('plus', 'Excedentes', n.excedente.length, 'contado más de lo registrado', 'teal')}${kpi('clock', 'No contabilizados', n.nocontado.length, 'sin contar en este conteo', 'gold')}${kpi('barcode', 'Sin registrar', r.sinRegistrar.length, 'códigos desconocidos', r.sinRegistrar.length ? 'rose' : 'brand')}</section>
      <div class="panel stack"><div class="panel-head" style="margin:0"><div><h2>Registrado vs. contado</h2><p>${pl(n.ok.length, 'producto coincide', 'productos coinciden')} con el stock${abierto ? ' actual' : ' del momento'}.</p></div></div>${barra}</div>
      ${pie}
      ${n.faltante.length ? secc(`Faltantes · ${n.faltante.length}`, tablaGrupo(n.faltante, true), true) : ''}
      ${n.excedente.length ? secc(`Excedentes · ${n.excedente.length}`, tablaGrupo(n.excedente, true), true) : ''}
      ${sinReg ? secc(`Sin registrar · ${r.sinRegistrar.length}`, sinReg, true) : ''}
      ${n.nocontado.length ? secc(`No contabilizados · ${n.nocontado.length}`, tablaGrupo(n.nocontado, false), false) : ''}
      ${n.ok.length ? secc(`Coinciden · ${n.ok.length}`, tablaGrupo(n.ok, false), false) : ''}
    </div>`;
  }

  function historial() {
    const l = [...lista()].sort((a, b) => (b.fecha + b.hora).localeCompare(a.fecha + a.hora)), act = activo();
    const cab = `<div class="panel cnt-cta"><div><h2>${act ? 'Tienes un conteo abierto' : 'Conteo físico'}</h2><p class="muted small">${act ? `Iniciado el ${U.fdate(act.fecha)} por ${h(act.responsable)}. El stock no cambia hasta que se autoricen los ajustes.` : 'Escanea o elige cada producto, compara con lo registrado y aplica los ajustes solo con autorización.'}</p></div>
      <button type="button" class="btn btn-primary" data-act="cnt-iniciar">${ic('list')}${act ? 'Abrir conteo' : 'Iniciar conteo'}</button></div>`;
    if (!l.length) return cab + `<div class="panel empty" style="margin-top:16px"><b>Aún no hay conteos</b>Cuando hagas uno, aquí verás la fecha, quién lo hizo, las diferencias y los ajustes.</div>`;
    return cab + `<div class="table-wrap" style="margin-top:16px"><table class="data stack-sm"><thead><tr><th>Fecha</th><th>Responsable</th><th>Estado</th><th class="r">Contados</th><th class="r">Diferencias</th><th>Ajustes</th></tr></thead><tbody>
      ${l.map(c => { const r = resultado(c), d = difs(r).length; return `<tr class="link" data-act="cnt-abrir" data-id="${h(c.id)}" tabindex="0">${td('Fecha', `<span class="strong">${U.fdate(c.fecha)}</span><span class="sub">${h(c.hora)}</span>`, 'main-cell')}${td('Responsable', h(c.responsable), 'm-lab')}${td('Estado', `<span class="pill ${PILL[c.estado]}">${c.estado === 'Finalizado' ? 'Por autorizar' : c.estado}</span>`, 'm-end')}${td('Contados', r.filas.filter(f => f.contado != null).length + r.sinRegistrar.length, 'r num m-lab')}${td('Diferencias', d ? `<span class="pill warn">${d}</span>` : '<span class="muted">0</span>', 'r m-lab')}${td('Ajustes', c.estado === 'Aplicado' ? `${pl((c.ajustes || []).length, 'ajuste', 'ajustes')}${c.autorizadoPor ? `<span class="sub">Autorizó ${h(c.autorizadoPor)}</span>` : ''}` : '<span class="muted">—</span>', 'm-full')}</tr>`; }).join('')}
    </tbody></table></div>`;
  }

  /* ---------- Acciones ---------- */
  const conteoUI = () => { const c = ui.inv.conteo && porId(ui.inv.conteo); return c && ABIERTOS.includes(c.estado) ? c : null; };
  const cerrarConteo = (c, estado, extra) => Object.assign(c, { estado, fin: U.today(), finHora: U.nowHM(), resultado: compararConteo(S.productos, c.items), ...extra });
  const item = el => { const c = conteoUI(); return c && c.estado === 'En curso' ? [c, c.items[+el.dataset.i]] : []; };
  Object.assign(ACT, {
    'inv-escanear': () => abrir({ titulo: 'Escanear producto', onCode: consultar, vacio: '<p class="small muted">Verás el nombre, la imagen, el código y el stock registrado.</p>' }),
    'cnt-iniciar': () => {
      let c = activo();
      if (!c) {
        const u = usuarioActual() || { nombre: 'Sin usuario' };
        c = { id: U.uid('k'), estado: 'En curso', ...ahora(), responsable: u.nombre, uid: u.id || '', items: [], ajustes: [] };
        lista().unshift(c); registrar('Inició un conteo físico de inventario', '');
      }
      ui.inv.tab = 'conteos'; ui.inv.conteo = c.id; commit(c.items.length ? 'Conteo abierto' : 'Conteo iniciado');
    },
    'cnt-abrir': el => { ui.inv.conteo = el.dataset.id; render(); },
    'cnt-volver': () => { ui.inv.conteo = null; render(); },
    'cnt-escanear': () => abrir({ titulo: 'Conteo físico', onCode: contar, vacio: '<p class="small muted">Cada lectura suma uno. Corrige las cantidades en la lista.</p>' }),
    'cnt-mas': el => { const [c, it] = item(el); if (!it) return; it.cantidad = +((+it.cantidad || 0) + 1).toFixed(3); commit(); },
    'cnt-menos': el => { const [c, it] = item(el); if (!it) return; it.cantidad = Math.max(0, +((+it.cantidad || 0) - 1).toFixed(3)); commit(); },
    'cnt-borrar': el => { const [c, it] = item(el); if (!it) return; c.items.splice(+el.dataset.i, 1); commit('Registro eliminado'); },
    'cnt-pausar': () => { const c = conteoUI(); if (!c) return; c.estado = 'Pausado'; commit('Conteo pausado: el avance quedó guardado'); },
    'cnt-continuar': () => { const c = conteoUI(); if (!c) return; c.estado = 'En curso'; commit('Conteo reanudado'); },
    'cnt-reabrir': () => { const c = conteoUI(); if (!c) return; c.estado = 'En curso'; commit('Puedes seguir contando'); },
    'cnt-finalizar': () => {
      const c = conteoUI(); if (!c || !c.items.length) return;
      Object.assign(c, { estado: 'Finalizado', fin: U.today(), finHora: U.nowHM() });
      registrar('Finalizó un conteo físico', `${pl(c.items.length, 'registro', 'registros')} · ${pl(difs(compararConteo(S.productos, c.items)).length, 'diferencia', 'diferencias')}`);
      commit('Conteo finalizado: revisa el reporte');
    },
    'cnt-descartar': el => {
      const c = conteoUI(); if (!c || !pedirConfirmacion(el, '¿Descartar el conteo?')) return;
      cerrarConteo(c, 'Descartado'); registrar('Descartó un conteo físico', `Iniciado el ${U.fdate(c.fecha)} por ${c.responsable}`); commit('Conteo descartado: el stock no cambió');
    },
    'cnt-aplicar': () => {
      const c = conteoUI(); if (!c || c.estado !== 'Finalizado') return;
      const d = difs(compararConteo(S.productos, c.items));
      openSheet({
        title: 'Aplicar ajustes de stock', form: 'cnt-aplicar', body: `<div class="stack">
        ${d.length ? `<p class="small muted">Se registrará un movimiento de ajuste por cada producto marcado y su stock quedará igual a lo contado. Desmarca lo que no quieras ajustar.</p>
        <ul class="cnt-aj">${d.map(f => `<li><label class="check"><input type="checkbox" name="aj" value="${h(f.prodId)}" checked><span>${h(f.nombre)}<small class="num">${qty(f.registrado, f.unidad)} → ${qty(f.contado, f.unidad)} (${f.dif > 0 ? '+' : '−'}${qty(Math.abs(f.dif), f.unidad)})</small></span></label></li>`).join('')}</ul>` : '<p>No hay diferencias: lo contado coincide con el stock. El conteo se cerrará sin ajustes.</p>'}
        <div class="note warn">${ic('lock')}<span>Un administrador debe autorizar con su PIN. Los productos no contabilizados no cambian.</span></div></div>`,
        foot: `<button type="button" class="btn" data-act="sheet-close">Cancelar</button><button type="submit" class="btn btn-primary">${ic('lock')}${d.length ? 'Autorizar y aplicar' : 'Cerrar conteo'}</button>`,
      });
    },
    'cnt-crear-prod': el => { cerrar(); prodSheet(null, { codigo: el.dataset.codigo }); },
    'scan-cerrar': () => cerrar(),
    'scan-flash': el => flash(el),
  });
  ['inv-escanear', 'cnt-iniciar', 'cnt-abrir', 'cnt-escanear', 'cnt-mas', 'cnt-menos', 'cnt-borrar', 'cnt-pausar', 'cnt-continuar', 'cnt-reabrir', 'cnt-finalizar', 'cnt-descartar', 'cnt-aplicar', 'cnt-crear-prod'].forEach(k => { ACT_PERM[k] = 'inventario'; });

  Object.assign(CH, {
    'cnt-cant': el => { const [c, it] = item(el); if (!it) return; const n = +el.value; if (el.value === '' || !(n >= 0)) { el.value = it.cantidad; toast('La cantidad debe ser 0 o más'); return; } it.cantidad = +n.toFixed(3); commit('Cantidad corregida'); },
    'cnt-prod': el => { const c = conteoUI(), p = el.value && S.productos.find(x => x.id === el.value); if (!c || c.estado !== 'En curso' || !p) return; sumar(c, '', p, 1); commit(`${p.nombre}: 1 contado. Corrige la cantidad en la lista.`); },
  });
  Object.assign(FORMS, {
    'scan-manual': f => { const v = val(f, 'scan-cod'); if (!v) { f.elements['scan-cod'].focus(); return; } leer(v, true); f.reset(); f.elements['scan-cod'].focus(); },
    'cnt-codigo': f => {
      const code = limpiar(val(f, 'cnt-cod')); if (!code) { f.elements['cnt-cod'].focus(); return; }
      const c = conteoUI(); if (!c || c.estado !== 'En curso') return;
      const p = porCodigo(code), it = sumar(c, code, p, 1);
      commit(p ? `${p.nombre}: ${qty(it.cantidad, p.unidad)} contados` : 'Este producto no está registrado: quedó como “sin registrar”');
    },
    'cnt-aplicar': async f => {
      const c = conteoUI(); if (!c || c.estado !== 'Finalizado') return;
      const ids = $$('input[name=aj]:checked', f).map(x => x.value);
      let a = null;
      if (ids.length) { a = await pedirAutorizacion(`Aplicar ${pl(ids.length, 'ajuste', 'ajustes')} de stock del conteo físico del ${U.fdate(c.fecha)}`); if (!a) return; }
      const r = compararConteo(S.productos, c.items), ajustes = []; // se recalcula con el stock de este momento
      for (const x of r.filas) {
        const p = x.dif && ids.includes(x.prodId) && S.productos.find(q => q.id === x.prodId); if (!p) continue;
        const antes = p.stock, m = aplicarMov(p, x.dif > 0 ? 'Entrada' : 'Salida', Math.abs(x.dif), 'Ajuste por conteo físico');
        ajustes.push({ prodId: p.id, nombre: p.nombre, unidad: p.unidad, antes, despues: p.stock, dif: x.dif, movId: m.id });
      }
      Object.assign(c, { estado: 'Aplicado', resultado: r, ajustes, aplicado: U.today(), aplicadoHora: U.nowHM(), autorizadoPor: a ? a.nombre : '' });
      registrar('Aplicó los ajustes de un conteo físico', ajustes.map(x => `${x.nombre} ${x.dif > 0 ? '+' : ''}${x.dif}`).join(' · ') || 'Sin diferencias', a ? { autorizadoPor: a.nombre } : {});
      closeSheet(true); commit(ajustes.length ? 'Ajustes aplicados: stock actualizado' : 'Conteo cerrado sin ajustes');
    },
  });

  window.INV = { vista, activo, compararConteo };
})();

/* ---------- Nombre e imagen de referencia por código de barras ----------
   Consulta bases públicas (Open Beauty Facts y otras) a través del servidor del salón; en la versión de prueba
   (sin servidor) consulta directo. Solo sugiere: la persona decide si usa el nombre y la imagen. */
(() => {
  if (typeof ACT === 'undefined') return; // cargado en Node por las pruebas: sin interfaz
  const cache = new Map();
  const BASES = [['https://world.openbeautyfacts.org', 'Open Beauty Facts'], ['https://world.openproductsfacts.org', 'Open Products Facts'], ['https://world.openfoodfacts.org', 'Open Food Facts']];
  async function aDataUrl(src) { // achica la imagen a 600 px para no llenar el almacenamiento
    try {
      const blob = await (await fetch(src, src.startsWith('data:') ? {} : { mode: 'cors' })).blob();
      const bmp = await createImageBitmap(blob), k = Math.min(1, 600 / Math.max(bmp.width, bmp.height));
      const cv = document.createElement('canvas'); cv.width = Math.round(bmp.width * k); cv.height = Math.round(bmp.height * k);
      const g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height); g.drawImage(bmp, 0, 0, cv.width, cv.height);
      return cv.toDataURL('image/jpeg', 0.82);
    } catch (e) { return ''; }
  }
  async function directo(c) {
    for (const [base, fuente] of BASES) {
      try {
        const r = await fetch(`${base}/api/v2/product/${c}.json?fields=product_name,product_name_es,product_name_en,generic_name,brands,image_front_url`);
        const d = r.ok ? await r.json() : null, p = d && d.status === 1 && d.product;
        if (p && (p.product_name_es || p.product_name || p.generic_name || p.product_name_en || p.image_front_url)) return { encontrado: true, nombre: p.product_name_es || p.product_name || p.generic_name || p.product_name_en || '', marca: (p.brands || '').split(',')[0].trim(), imagen: p.image_front_url || '', fuente };
      } catch (e) { /* sin conexión o bloqueado: probar la siguiente */ }
    }
    return { encontrado: false };
  }
  async function buscar(code) {
    const c = String(code || '').replace(/\D/g, '');
    if (c.length < 6 || c.length > 14) return { encontrado: false, invalido: true };
    if (cache.has(c)) return cache.get(c);
    const pr = (async () => {
      const r = window.NUBE && NUBE.activo ? await NUBE.buscarCodigo(c) : await directo(c);
      if (r.encontrado && r.imagen) r.imagen = await aDataUrl(r.imagen);
      return r;
    })().catch(() => ({ encontrado: false, error: true }));
    cache.set(c, pr); pr.then(r => { if (r.error) cache.delete(c); });
    return pr;
  }
  const nombreDe = r => [r.marca && !String(r.nombre).toLowerCase().includes(r.marca.toLowerCase()) ? r.marca : '', r.nombre].filter(Boolean).join(' ').slice(0, 120);
  const tarjeta = (r, extra, id) => `<div class="scan-card ext-card"${id ? ` id="${id}"` : ''}>${r.imagen ? `<span class="simg"><img src="${h(r.imagen)}" alt="Imagen de referencia de ${h(nombreDe(r) || 'producto')}" loading="lazy"></span>` : prodImg(null)}<div class="scan-info"><b>${h(nombreDe(r) || 'Producto identificado · completa el nombre')}</b><span class="small muted">Referencia de ${h(r.fuente || 'catálogo')}. Confirma que coincida con el producto escaneado.</span>${extra}</div></div>`;
  const noHallado = (c, extra, id, error = false) => `<div class="scan-card is-new"${id ? ` id="${id}"` : ''}>${prodImg(null)}<div class="scan-info"><b>${error ? 'No se pudo consultar el catálogo' : 'Código sin ficha pública'}</b><span class="num muted">${h(c)}</span><span class="small muted">${error ? 'La búsqueda no respondió. Puedes registrar el producto y añadir su nombre e imagen manualmente.' : 'No hay datos para este código en las bases públicas. Completa el nombre y añade una foto si la tienes.'}</span>${extra || ''}</div></div>`;

  /* Ficha "Nuevo producto": sugerencia por código */
  async function sugerirEnFicha() {
    const caja = $('#pd-sug'), inp = $('#pd-codigo'); if (!caja || !inp) return;
    const c = inp.value.trim(); if (!c) { caja.innerHTML = '<p class="hint">Escribe o escanea el código primero.</p>'; return; }
    caja.innerHTML = '<p class="hint"><span class="spinner sm"></span> Buscando el producto…</p>';
    const r = await buscar(c);
    if (!document.contains(caja) || $('#pd-codigo').value.trim() !== c) return;
    caja.innerHTML = r.invalido ? '<p class="hint">Ese código no parece válido (6 a 14 números).</p>'
      : r.encontrado ? tarjeta(r, `<button type="button" class="btn btn-sm btn-primary" data-act="pd-usar-sug" data-c="${h(c)}">${ic('check', 'ico-sm')}Usar nombre e imagen</button>`)
      : noHallado(c, '', undefined, r.error);
  }
  /* Modo "Registrar con escáner": cada código nuevo muestra nombre e imagen y se agrega con un toque */
  const pend = new Map(), idDe = c => 'reg-' + c.replace(/\W/g, '');
  function registrarCodigo(code) {
    const ya = S.productos.find(p => p.codigo === code);
    if (ya) return { ok: true, html: `<div class="scan-card">${prodImg(ya)}<div class="scan-info"><b>${h(ya.nombre)}</b><span class="small muted">Ya está en tu inventario · stock ${qty(ya.stock, ya.unidad)}</span></div></div>` };
    const id = idDe(code);
    buscar(code).then(r => {
      pend.set(code, r);
      const el = document.getElementById(id); if (!el) return;
      const campo = `<label class="sr" for="${id}-n">Nombre del producto</label><input class="input" id="${id}-n" value="${h(r.encontrado ? nombreDe(r) : '')}" placeholder="Nombre del producto" autocomplete="off">`;
      const btn = `<button type="button" class="btn btn-sm btn-primary" data-act="inv-reg-agregar" data-c="${h(code)}">${ic('plus', 'ico-sm')}Agregar al inventario</button>`;
      el.outerHTML = r.encontrado ? tarjeta(r, campo + btn, id) : noHallado(code, campo + btn, id, r.error);
    });
    return { ok: true, html: `<div class="scan-card" id="${id}">${prodImg(null)}<div class="scan-info"><b>Buscando el producto…</b><span class="num muted">${h(code)}</span></div></div>` };
  }
  Object.assign(ACT, {
    'pd-buscar-codigo': () => sugerirEnFicha(),
    'pd-usar-sug': async el => {
      const r = await buscar(el.dataset.c); if (!r.encontrado) return;
      const n = $('#pd-nombre'); if (n && (!n.value.trim() || confirm('¿Reemplazar el nombre que escribiste?'))) n.value = nombreDe(r);
      if (r.imagen) { ui.pdFoto = r.imagen; const pv = $('#pd-prev'); if (pv) pv.innerHTML = `<span class="simg"><img src="${r.imagen}" alt=""></span>`; }
      toast('Datos aplicados: revisa y guarda');
    },
    'inv-registrar': () => SCAN.open({ titulo: 'Registrar productos', onCode: registrarCodigo, vacio: '<p class="small muted">Escanea productos nuevos: verás su nombre y una imagen de referencia, y los agregas con un toque. Luego completas stock y costo.</p>' }),
    'inv-reg-agregar': el => {
      const c = el.dataset.c, r = pend.get(c) || {}, inp = document.getElementById(idDe(c) + '-n');
      const nombre = (inp ? inp.value : '').trim();
      if (!nombre) { if (inp) inp.focus(); toast('Escribe el nombre del producto'); return; }
      if (S.productos.some(p => p.codigo === c)) { toast('Ese código ya está en el inventario'); return; }
      if (S.productos.some(p => p.nombre.trim().toLowerCase() === nombre.toLowerCase())) { toast('Ya existe un producto con ese nombre: cámbialo'); return; }
      S.productos.push({ id: U.uid('p'), nombre, codigo: c, foto: r.imagen || '', stock: 0, minimo: 0, costo: 0, unidad: 'unidades', categoria: '', precio: 0, proveedor: '', provTel: '' });
      registrar('Registró un producto con el escáner', nombre);
      const ok = save();
      el.closest('.scan-info').innerHTML = `<b>${h(nombre)}</b><span class="small" style="color:var(--ok)">Agregado al inventario. Completa stock y costo después.</span>`;
      toast(ok ? 'Producto agregado' : 'Guardado, pero la imagen no cabe en este navegador');
    },
  });
  ['pd-buscar-codigo', 'pd-usar-sug', 'inv-registrar', 'inv-reg-agregar'].forEach(k => { ACT_PERM[k] = 'inventario'; });
  // al abrir "Crear producto" desde un código escaneado, busca la sugerencia sola
  const crear = ACT['cnt-crear-prod'];
  ACT['cnt-crear-prod'] = el => { crear(el); setTimeout(sugerirEnFicha, 60); };
  window.INV = Object.assign(window.INV || {}, { buscarCodigo: buscar });
})();
