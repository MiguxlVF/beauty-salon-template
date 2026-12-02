/* Mi Salón · conexión con la base de datos del salón (Cloudflare)
   Si config.js define window.SALON_API, todo se guarda en la nube y se comparte entre celulares.
   Sin config.js (por ejemplo en la vista previa) la app funciona como versión de prueba en este navegador. */
'use strict';

const NUBE = (() => {
  const API = typeof window.SALON_API === 'string' ? window.SALON_API.replace(/\/+$/, '') : null;
  const COLS = ['categorias', 'servicios', 'empleados', 'clientes', 'ventas', 'citas', 'gastos', 'productos', 'movimientos', 'promociones', 'mensajes', 'turnos', 'asistencias', 'pagos', 'cierres', 'bitacora', 'conteos'];
  const SEP = '\u001f', TK_PANEL = 'salon-sesion-panel', TK_CLI = 'salon-sesion-cliente', K_PEND = 'salon-pendientes', K_USR = 'salon-usuario-panel';
  let autToken = null, autHasta = 0;
  const ls = {
    get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { } },
  };
  const N = { activo: API !== null, listo: false, configurado: undefined, caido: false, errorPanel: '' };
  let panelS = null, portalS = null, tPortal = 0;
  let snap = new Map(), pend = new Map(), cursor = 0, enviando = null, avisado = false, reintento = null, sondeo = null, trayendo = false, cargando = null, tGuardar = null;

  /* ---------- utilidades ---------- */
  function vacio() {
    const o = { version: 3, sesion: null, ajustes: { recordatorio24: true, recordatorio2: false, rmv: 1230, rmvDesde: '2026-10-01' } };
    COLS.forEach(c => { o[c] = []; });
    return o;
  }
  function hash(str) { // cyrb53
    let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
    for (let i = 0; i < str.length; i++) { const c = str.charCodeAt(i); h1 = Math.imul(h1 ^ c, 2654435761); h2 = Math.imul(h2 ^ c, 1597334677); }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
  }
  const clave = x => (x && x.id != null && x.id !== '') ? String(x.id) : 'h' + hash(JSON.stringify(x));
  function ordenar(s) { // las listas que la app llena "al principio" se guardan al final: se reordenan por fecha
    s.mensajes.sort((a, b) => (b.fecha + b.hora).localeCompare(a.fecha + a.hora));
    s.movimientos.sort((a, b) => b.fecha.localeCompare(a.fecha));
    s.promociones.sort((a, b) => (b.desde || '').localeCompare(a.desde || ''));
  }
  async function api(ruta, { metodo = 'GET', datos, token, extra } = {}) {
    const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 25000);
    let r;
    try {
      r = await fetch(API + '/api/' + ruta, { method: metodo, cache: 'no-store', signal: ctl.signal, headers: { 'content-type': 'application/json', 'x-salon-cols': COLS.join(','), ...(token ? { authorization: 'Bearer ' + token } : {}), ...(extra || {}) }, body: datos ? JSON.stringify(datos) : undefined });
    } catch (e) { const er = new Error('No hay conexión con el salón. Revisa tu internet e inténtalo de nuevo.'); er.red = true; throw er; }
    finally { clearTimeout(t); }
    let d = null; try { d = await r.json(); } catch (e) { }
    if (!r.ok) { const er = new Error((d && d.error) || 'Algo falló (' + r.status + '). Intenta de nuevo.'); er.status = r.status; er.campo = d && d.campo; throw er; }
    return d;
  }

  /* ---------- arranque y portal ---------- */
  N.iniciar = async () => {
    if (!N.activo) return;
    try {
      const e = await api('estado');
      N.configurado = !!e.configurado;
      await cargarPortal();
      N.caido = false;
    } catch (e) { N.caido = true; N.motivo = e.message; }
  };
  N.estado = async () => { const e = await api('estado'); N.configurado = !!e.configurado; return e; };
  async function cargarPortal() {
    const p = await api('publico');
    const s = vacio();
    ['categorias', 'servicios', 'empleados', 'turnos', 'promociones'].forEach(k => { s[k] = p[k] || []; });
    s.citas = p.ocupadas || [];
    s.popular = p.popular || [];
    if (p.salon) s.ajustes = { ...s.ajustes, salon: p.salon.datos || {}, horario: p.salon.horario, plantillas: p.salon.plantillas || {}, videos: p.salon.videos || [] };
    const tk = ls.get(TK_CLI);
    if (tk) {
      try { aplicarYo(s, await api('cliente/yo', { token: tk })); }
      catch (e) { if (e.status === 401) ls.set(TK_CLI, null); else throw e; }
    }
    portalS = s; tPortal = Date.now();
    if (typeof S === 'undefined' || !panelS || S !== panelS) S = portalS;
  }
  function aplicarYo(s, yo) {
    s.clientes = [yo.cliente]; s.sesion = yo.cliente.id; s.ventas = yo.ventas || [];
    const mias = new Map((yo.citas || []).map(c => [c.id, c]));
    s.citas = s.citas.filter(c => !mias.has(c.id)).concat([...mias.values()]);
  }
  // Cambia el estado según la pantalla: el portal ve solo lo público y lo suyo; el panel ve todo
  N.usar = route => {
    if (!N.activo) return;
    if (route.startsWith('portal') || route === 'acceso') {
      if (portalS) S = portalS;
      if (route.startsWith('portal') && Date.now() - tPortal > (route === 'portal-reservar' ? 15000 : 45000)) { // refresca horarios libres sin molestar
        tPortal = Date.now();
        cargarPortal().then(() => { const r = location.hash.slice(1) || 'portal'; const f = document.activeElement; if (r.startsWith('portal') && !(f && /INPUT|TEXTAREA|SELECT/.test(f.tagName))) render(); }).catch(() => { });
      }
    } else if (panelS) S = panelS;
  };

  /* ---------- panel: sesión ---------- */
  N.adminToken = () => ls.get(TK_PANEL);
  N.usuario = () => { try { return JSON.parse(ls.get(K_USR) || 'null'); } catch (e) { return null; } };
  const ponerSesion = r => { ls.set(TK_PANEL, r.token); if (r.usuario) ls.set(K_USR, JSON.stringify(r.usuario)); };
  N.usuariosAcceso = async () => (await api('admin/usuarios-acceso', { token: N.adminToken() })).usuarios;
  N.listaUsuarios = async () => (await api('admin/usuarios', { token: N.adminToken() })).usuarios;
  N.guardarUsuario = async datos => (await api('admin/usuarios/guardar', { metodo: 'POST', token: N.adminToken(), datos })).usuarios;
  N.borrarUsuario = async id => (await api('admin/usuarios/borrar', { metodo: 'POST', token: N.adminToken(), datos: { id } })).usuarios;
  N.autorizar = async (uid, pin) => { const r = await api('admin/autorizar', { metodo: 'POST', token: N.adminToken(), datos: { uid, pin } }); autToken = r.token; autHasta = Date.now() + 9 * 60e3; return r; };
  const fotosCache = new Map();
  N.foto = async id => { if (!fotosCache.has(id)) fotosCache.set(id, api('admin/foto?id=' + encodeURIComponent(id), { token: N.adminToken() }).then(r => r.data).catch(e => { fotosCache.delete(id); throw e; })); return fotosCache.get(id); };
  N.tiktok = async url => api('admin/tiktok', { metodo: 'POST', token: N.adminToken(), datos: { url } });
  const conAut = () => (autToken && Date.now() < autHasta ? { 'x-autorizacion': autToken } : undefined);
  N.vaciarHistorial = async () => api('admin/historial/vaciar', { metodo: 'POST', token: N.adminToken(), extra: conAut(), datos: {} });
  N.vaciarPapelera = async items => api('admin/papelera/vaciar', { metodo: 'POST', token: N.adminToken(), extra: conAut(), datos: items ? { items } : {} });
  N.papelera = async () => (await api('admin/papelera', { token: N.adminToken() })).filas;
  N.configurar = async (pin, semilla, nombre) => {
    const r = await api('admin/configurar', { metodo: 'POST', datos: { pin, nombre } });
    ponerSesion(r); N.configurado = true;
    const base = seed();
    let s;
    if (semilla === 'ejemplo') s = base;
    else { s = vacio(); s.categorias = base.categorias; s.servicios = base.servicios; s.promociones = base.promociones.map(p => ({ ...p, activa: false })); s.ajustes = { ...base.ajustes, salon: { ...DATOS_BASE }, plantillas: {} }; }
    delete s.ajustes.pin; s.sesion = null;
    panelS = s; S = panelS; snap = new Map(); pend = new Map();
    diferencias(); await vaciar();
    if (pend.size) throw new Error('No se pudieron subir los datos iniciales. Revisa tu internet y vuelve a entrar.');
    N.listo = true; cursor = Date.now() - 60000; iniciarSondeo();
    cargarPortal().catch(() => { });
  };
  N.entrarAdmin = async (pin, uid) => {
    const r = await api('admin/entrar', { metodo: 'POST', datos: { pin, uid } });
    ponerSesion(r); N.listo = false; N.errorPanel = '';
  };
  N.salirAdmin = () => {
    if (pend.size) vaciar();
    ls.set(TK_PANEL, null); ls.set(K_USR, null); panelS = null; N.listo = false; clearInterval(sondeo);
    if (portalS) S = portalS;
  };
  N.cambiarPin = async (actual, nuevo) => {
    const r = await api('admin/pin', { metodo: 'POST', token: N.adminToken(), datos: { actual, nuevo } });
    ponerSesion(r);
  };
  function sesionVencida() {
    ls.set(TK_PANEL, null); ls.set(K_USR, null); panelS = null; N.listo = false; clearInterval(sondeo);
    if (portalS) S = portalS;
    toast('Tu sesión del panel terminó. Ingresa tu PIN.');
    const r = location.hash.slice(1); if (!r.startsWith('portal')) { ui.trasAcceso = r && r !== 'acceso' ? r : 'inicio'; location.replace('#acceso'); render(); }
  }
  N.cargarAdmin = () => {
    if (cargando) return cargando;
    cargando = (async () => {
      try {
        const r = await api('admin/todo', { token: N.adminToken() });
        const s = vacio(); snap = new Map();
        for (const [c, i, d] of r.filas) {
          snap.set(c + SEP + i, JSON.stringify(d));
          if (c === 'ajustes') s.ajustes = { ...s.ajustes, ...d };
          else if (s[c]) s[c].push(d);
        }
        // cambios hechos sin internet que quedaron pendientes en este celular
        let guardados = []; try { guardados = JSON.parse(ls.get(K_PEND) || '[]'); } catch (e) { }
        pend = new Map();
        for (const [k, op] of guardados) { pend.set(k, op); aplicarFila(s, op.c, op.i, op.borrar ? null : JSON.parse(op.d)); if (op.borrar) snap.delete(k); else snap.set(k, op.d); }
        ordenar(s);
        panelS = s; S = panelS; cursor = r.ahora; N.listo = true; N.errorPanel = '';
        iniciarSondeo(); if (pend.size) vaciar();
      } catch (e) {
        if (e.status === 401) sesionVencida(); else N.errorPanel = e.message;
      } finally { cargando = null; }
    })();
    return cargando;
  };
  function aplicarFila(s, c, i, d) {
    if (c === 'ajustes') { if (d) s.ajustes = { ...s.ajustes, ...d }; return; }
    const arr = s[c]; if (!arr) return;
    const idx = arr.findIndex(x => clave(x) === i);
    if (d == null) { if (idx >= 0) arr.splice(idx, 1); }
    else if (idx >= 0) arr[idx] = d; else arr.push(d);
  }

  /* ---------- panel: guardar cambios ---------- */
  function diferencias() {
    if (!panelS) return;
    const vistos = new Set();
    const revisar = (c, i, d) => { const k = c + SEP + i; vistos.add(k); const j = JSON.stringify(d); if (snap.get(k) !== j) { snap.set(k, j); pend.set(k, { c, i, d: j }); } };
    COLS.forEach(c => (panelS[c] || []).forEach(x => revisar(c, clave(x), x)));
    const aj = { ...panelS.ajustes }; delete aj.pin; revisar('ajustes', 'main', aj);
    for (const k of [...snap.keys()]) if (!vistos.has(k)) { snap.delete(k); const [c, i] = k.split(SEP); pend.set(k, { c, i, borrar: true }); }
  }
  function recordarPendientes() { try { ls.set(K_PEND, pend.size ? JSON.stringify([...pend]) : null); } catch (e) { } }
  async function vaciar() {
    if (enviando) { await enviando; if (pend.size && !reintento) return vaciar(); return; }
    if (!pend.size) { recordarPendientes(); return; }
    enviando = (async () => {
      while (pend.size) {
        const lote = []; let peso = 0;
        for (const [k, op] of pend) { const p = op.d ? op.d.length : 60; if (lote.length && (peso + p > 800000 || lote.length >= 300)) break; lote.push([k, op]); peso += p; }
        lote.forEach(([k]) => pend.delete(k));
        try {
          await api('admin/sync', { metodo: 'POST', token: N.adminToken(), extra: autToken && Date.now() < autHasta ? { 'x-autorizacion': autToken } : undefined, datos: { up: lote.filter(([, o]) => !o.borrar).map(([, o]) => ({ c: o.c, i: o.i, d: o.d })), del: lote.filter(([, o]) => o.borrar).map(([, o]) => ({ c: o.c, i: o.i })) } });
          if (avisado) { avisado = false; toast('Conexión recuperada: cambios guardados'); }
          if (!pend.size) estadoGuardado('ok');
        } catch (e) {
          if (e.status === 403 || e.status === 400) { // el servidor no acepta ese cambio: se descarta y se vuelve a cargar lo real
            recordarPendientes(); toast(e.message); N.listo = false; N.cargarAdmin().then(() => render()); break;
          }
          lote.forEach(([k, op]) => { if (!pend.has(k)) pend.set(k, op); });
          recordarPendientes();
          if (e.status === 401) { sesionVencida(); break; }
          estadoGuardado('offline');
          if (!avisado) { avisado = true; toast(e.red ? 'Sin internet: tus cambios se guardan aquí y se enviarán al volver la conexión' : e.message); }
          clearTimeout(reintento); reintento = setTimeout(() => { reintento = null; vaciar(); }, 10000);
          break;
        }
      }
      recordarPendientes();
    })();
    try { await enviando; } finally { enviando = null; }
  }
  N.guardar = () => {
    if (!panelS || S !== panelS) return true;
    diferencias(); recordarPendientes(); tPortal = 0; // el portal se refresca la próxima vez que se abra
    clearTimeout(tGuardar); tGuardar = setTimeout(vaciar, 200); estadoGuardado();
    return true;
  };
  N.pendientes = () => pend.size;
  // Indicador "Guardando… / Guardado / Sin conexión" del panel
  function estadoGuardado(forzar) {
    const st = forzar || (avisado ? 'offline' : (pend.size || enviando) ? 'guardando' : 'ok');
    document.querySelectorAll('.sync-ind').forEach(el => {
      if (el.dataset.st === st && st !== 'offline') return;
      el.dataset.st = st;
      el.innerHTML = st === 'offline' ? `<i></i><span>Sin conexión · ${pend.size} por enviar</span>` : st === 'guardando' ? '<i></i><span>Guardando…</span>' : '<i></i><span>Guardado</span>';
    });
  }
  N.estadoGuardado = estadoGuardado;
  window.addEventListener('online', () => { if (pend.size) vaciar(); });
  window.addEventListener('pagehide', () => { if (pend.size) { recordarPendientes(); vaciar(); } });

  /* ---------- panel: traer lo que cambió en otros celulares ---------- */
  function iniciarSondeo() { clearInterval(sondeo); sondeo = setInterval(() => { if (!document.hidden) traerCambios(); }, 15000); }
  document.addEventListener('visibilitychange', () => { if (!document.hidden && panelS) traerCambios(); });
  async function traerCambios() {
    if (trayendo || !panelS || !N.listo) return;
    trayendo = true;
    try {
      const r = await api('admin/cambios?desde=' + Math.max(0, cursor - 3000), { token: N.adminToken() });
      let hubo = false, nuevas = 0;
      for (const [c, i, d, borrado] of r.filas) {
        const k = c + SEP + i;
        if (pend.has(k)) continue;
        const j = borrado ? undefined : JSON.stringify(d);
        if (snap.get(k) === j) continue;
        if (c === 'citas' && !borrado && !snap.has(k) && d.origen === 'Portal') nuevas++;
        hubo = true;
        aplicarFila(panelS, c, i, borrado ? null : d);
        if (borrado) snap.delete(k); else snap.set(k, j);
      }
      cursor = r.ahora;
      if (hubo) {
        ordenar(panelS);
        if (nuevas) toast(nuevas === 1 ? 'Nueva reserva desde el portal' : nuevas + ' reservas nuevas desde el portal');
        const f = document.activeElement, ocupado = document.querySelector('.sheet-wrap, .sheet, .pal-wrap') || (f && /INPUT|TEXTAREA|SELECT/.test(f.tagName));
        if (!ocupado && S === panelS) { const y = window.scrollY; render(); window.scrollTo(0, y); }
      }
    } catch (e) { if (e.status === 401) sesionVencida(); }
    finally { trayendo = false; }
  }

  /* ---------- portal: cuenta y reservas del cliente ---------- */
  async function trasCliente(r) {
    if (r && r.token) ls.set(TK_CLI, r.token);
    await cargarPortal();
    S = portalS;
  }
  async function conCliente(ruta, datos) {
    try { return await api(ruta, { metodo: 'POST', token: ls.get(TK_CLI), datos }); }
    catch (e) {
      if (e.status === 401) { ls.set(TK_CLI, null); await cargarPortal().catch(() => { }); S = portalS; ui.despuesDeEntrar = 'portal-citas'; location.hash = 'portal-entrar'; }
      throw e;
    }
  }
  N.refrescarPortal = async () => { await cargarPortal(); if (!panelS || S !== panelS) S = portalS; };
  N.cEntrar = async (usuario, pass) => trasCliente(await api('cliente/entrar', { metodo: 'POST', datos: { usuario, pass } }));
  N.cRegistro = async datos => trasCliente(await api('cliente/registro', { metodo: 'POST', datos }));
  N.cSalir = async () => { ls.set(TK_CLI, null); await cargarPortal().catch(() => { }); S = portalS; };
  N.cReservar = async datos => { const r = await conCliente('cliente/reservar', datos); await trasCliente(); return r.cita; };
  N.cCancelar = async (id, aviso) => { await conCliente('cliente/cancelar', { id, aviso }); await trasCliente(); };
  N.cPerfil = async datos => { await conCliente('cliente/perfil', datos); await trasCliente(); };
  N.cClave = async datos => { const r = await conCliente('cliente/clave', datos); if (r && r.token) ls.set(TK_CLI, r.token); return r; }; // el cambio cierra las demás sesiones: esta sigue con el token nuevo
  N.buscarCodigo = async c => api('admin/codigo?c=' + encodeURIComponent(c), { token: N.adminToken() });
  N.claveTemporal = async clienteId => (await api('admin/clave-cliente', { metodo: 'POST', token: N.adminToken(), datos: { clienteId } })).temporal;
  // Cuentas del portal creadas con el celular de una clienta del salón: el equipo las aprueba o las rechaza
  N.cuentasPendientes = async () => (await api('admin/cuentas-pendientes', { token: N.adminToken() })).pendientes || [];
  N.resolverPendiente = async (clienteId, aprobar) => api('admin/cuenta-pendiente', { metodo: 'POST', token: N.adminToken(), datos: { clienteId, aprobar } });

  N.vacio = vacio;
  return N;
})();
window.NUBE = NUBE;
