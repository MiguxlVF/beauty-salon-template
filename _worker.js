/* Mi Salón · API del salón (Cloudflare Workers + base de datos D1)
   - /api/*  → esta API
   - lo demás → los archivos de la carpeta public (la app)
   La base de datos se prepara sola la primera vez que se usa. */

const COLS = new Set(['categorias', 'servicios', 'empleados', 'clientes', 'ventas', 'citas', 'gastos', 'productos', 'movimientos', 'promociones', 'mensajes', 'turnos', 'asistencias', 'pagos', 'cierres', 'ajustes', 'bitacora', 'conteos']);
// Borrar estos registros exige el código (PIN) de la dueña/dueño o de un administrador(a)
const PROTEGIDAS = new Set(['gastos', 'movimientos', 'ventas', 'pagos', 'cierres']);
const PAPELERA = ['clientes', 'empleados', 'servicios', 'productos', 'ventas', 'gastos', 'movimientos', 'citas', 'promociones', 'mensajes', 'categorias', 'conteos'];
// Colecciones agregadas después de la v7. Un panel abierto con código viejo no las conoce y mandaría a borrarlas:
// esos borrados se ignoran salvo que el cliente declare la colección en la cabecera x-salon-cols.
const NUEVAS = new Set(['conteos']);
const ROLES = new Set(['dueno', 'admin', 'empleado']);
const SALON = { zona: -5 }; // hora de Lima · el horario y los datos del salón se editan en el panel (Ajustes)
const HORARIO_BASE = () => [0, 1, 2, 3, 4, 5, 6].map(d => ({ abierto: d !== 1, abre: '09:00', cierra: '20:00' }));
const hm = v => typeof v === 'string' && /^\d{2}:\d{2}$/.test(v);
function horarioDe(aj) {
  const h = aj && Array.isArray(aj.horario) && aj.horario.length === 7 ? aj.horario : HORARIO_BASE();
  return h.map((d, i) => ({ abierto: !!(d && d.abierto), abre: d && hm(d.abre) ? d.abre : '09:00', cierra: d && hm(d.cierra) ? d.cierra : '20:00' }));
}
const PUBLICO_SALON = ['nombre', 'telefono', 'direccion', 'referencia', 'maps', 'instagram', 'facebook', 'tiktok', 'bienvenida'];
// Videos de TikTok que el salón muestra en el portal (solo el número del video y su título)
const videosPublicos = aj => (Array.isArray(aj && aj.videos) ? aj.videos : []).filter(v => v && /^\d{8,25}$/.test(String(v.id))).slice(0, 3).map(v => ({ id: String(v.id), titulo: texto(v.titulo, 150), autor: texto(v.autor, 60) }));
const idTikTok = u => { const m = String(u || '').match(/(?:video|player\/v1|embed\/v2|embed)\/(\d{8,25})/) || String(u || '').trim().match(/^(\d{8,25})$/); return m ? m[1] : ''; };
const PUBLICO_PLANTILLAS = ['reserva', 'cambio', 'cancelacion'];
const MAX_SERVICIOS = 3; // servicios por reserva (igual que en el portal)
const DIAS_SESION_PANEL = 30, DIAS_SESION_CLIENTE = 120;

const ESQUEMA = [
  `CREATE TABLE IF NOT EXISTS registros (col TEXT NOT NULL, id TEXT NOT NULL, data TEXT NOT NULL, actualizado INTEGER NOT NULL, borrado INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (col, id))`,
  `CREATE INDEX IF NOT EXISTS registros_actualizado ON registros (actualizado)`,
  `CREATE TABLE IF NOT EXISTS cuentas (telefono TEXT PRIMARY KEY, clienteId TEXT NOT NULL, hash TEXT NOT NULL, creado INTEGER NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS cuentas_cliente ON cuentas (clienteId)`,
  `CREATE TABLE IF NOT EXISTS config (clave TEXT PRIMARY KEY, valor TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS fotos (id TEXT PRIMARY KEY, clienteId TEXT NOT NULL, data TEXT NOT NULL, creado INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS usuarios (id TEXT PRIMARY KEY, nombre TEXT NOT NULL, rol TEXT NOT NULL, empId TEXT, hash TEXT NOT NULL, v INTEGER NOT NULL DEFAULT 1, activo INTEGER NOT NULL DEFAULT 1, creado INTEGER NOT NULL)`,
];
const UPSERT = `INSERT INTO registros (col, id, data, actualizado, borrado) VALUES (?, ?, ?, ?, 0)
  ON CONFLICT (col, id) DO UPDATE SET data = excluded.data, actualizado = excluded.actualizado, borrado = 0`;
const INSERTAR_NUEVO = `INSERT INTO registros (col, id, data, actualizado, borrado) VALUES (?, ?, ?, ?, 0) ON CONFLICT (col, id) DO NOTHING`;
const MIN =h => `(CAST(substr(json_extract(${h}, '$.hora'), 1, 2) AS INTEGER) * 60 + CAST(substr(json_extract(${h}, '$.hora'), 4, 2) AS INTEGER))`;
// Inserta o mueve una cita solo si la profesional sigue libre. Si choca, el dato queda en NULL y la columna
// (NOT NULL) rechaza la instrucción: dentro de un batch eso deshace TODA la reserva (ambos servicios o ninguno).
const RESERVA = `INSERT INTO registros (col, id, data, actualizado, borrado)
  SELECT 'citas', ?1, CASE WHEN EXISTS (
    SELECT 1 FROM registros r WHERE r.col = 'citas' AND r.borrado = 0 AND r.id NOT IN (SELECT value FROM json_each(?8))
      AND json_extract(r.data, '$.empId') = ?4 AND json_extract(r.data, '$.fecha') = ?5
      AND json_extract(r.data, '$.estado') != 'Cancelada'
      AND ?6 < ${MIN('r.data')} + json_extract(r.data, '$.dur') AND ${MIN('r.data')} < ?7) THEN NULL ELSE ?2 END, ?3, 0
  ON CONFLICT (col, id) DO UPDATE SET data = excluded.data, actualizado = excluded.actualizado, borrado = 0`;
// Evaluación previa del cabello: minutos extra (igual que en la app)
const EVAL = { largo: { largo: 15, 'muy-largo': 30 }, tipo: { rizado: 15, afro: 15 }, previo: 15 };
const evaluable = s => !!s && (s.evaluar === true || (s.evaluar !== false && s.catId === 'c1'));
function extraEval(s, ev) { if (!evaluable(s) || !ev) return 0; return Math.min(60, (EVAL.largo[ev.largo] || 0) + (EVAL.tipo[ev.tipo] || 0) + (ev.previo ? EVAL.previo : 0)); }
// Servicios marcados en su ficha; si no se marcó nada, puede atender cualquiera (se decide en el salón)
const puedeHacer = (e, s) => Array.isArray(e.servs) && e.servs.length ? e.servs.includes(s.id) : Array.isArray(e.cats) && e.cats.length ? e.cats.includes(s.catId) : true;

/* ---------- utilidades ---------- */
// El código de autorización (x-autorizacion) debe ser de la dueña o el dueño
async function exigirDueno(env, req) {
  const aut = await leerSesion(env, { headers: { get: () => 'Bearer ' + (req.headers.get('x-autorizacion') || '') } });
  if (!aut || aut.r !== 'aut') throw new Fallo(403, 'Se necesita el código de la dueña o el dueño.');
  const u = await env.DB.prepare('SELECT nombre, rol FROM usuarios WHERE id = ? AND activo = 1').bind(aut.uid).first();
  if (!u || u.rol !== 'dueno') throw new Fallo(403, 'Solo la dueña o el dueño puede autorizar esto.');
  return u;
}
class Fallo extends Error { constructor(status, msg, campo) { super(msg); this.status = status; this.campo = campo; } }
const enc = new TextEncoder(), dec = new TextDecoder();
const b64u = buf => { let s = ''; const b = new Uint8Array(buf); for (let i = 0; i < b.length; i++) s += String.fromCharCode(b[i]); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const ub64u = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4)), c => c.charCodeAt(0));
const igual = (a, b) => { if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false; let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i); return r === 0; };
const lima = (ms = Date.now()) => new Date(ms + SALON.zona * 3600e3).toISOString();
const hoy = () => lima().slice(0, 10);
const ahoraHM = () => lima().slice(11, 16);
const sumarDias = (f, n) => new Date(Date.parse(f + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10);
const diaSemana = f => new Date(f + 'T12:00:00Z').getUTCDay();
const toMin = hm => +hm.slice(0, 2) * 60 + +hm.slice(3, 5);
const nuevoId = p => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const texto = (v, max = 200) => (typeof v === 'string' ? v : '').trim().slice(0, max);
const telOk = t => /^9\d{8}$/.test(t);
const emailOk = e => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e);
const CORS = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'content-type, authorization, x-autorizacion, x-salon-cols', 'access-control-allow-methods': 'GET, POST, OPTIONS', 'access-control-max-age': '86400' };
const CABECERAS_API = { 'x-content-type-options': 'nosniff', 'referrer-policy': 'strict-origin-when-cross-origin' };
const resp = (cuerpo, status = 200) => new Response(typeof cuerpo === 'string' ? cuerpo : JSON.stringify(cuerpo), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...CABECERAS_API, ...CORS } });

/* ---------- base de datos ---------- */
let esquemaListo = false;
async function prepararEsquema(env) { if (esquemaListo) return; await env.DB.batch(ESQUEMA.map(s => env.DB.prepare(s))); esquemaListo = true; }
async function cfg(env, k) { const r = await env.DB.prepare('SELECT valor FROM config WHERE clave = ?').bind(k).first(); return r ? r.valor : null; }
const ponerCfg = (env, k, v) => env.DB.prepare('INSERT INTO config (clave, valor) VALUES (?, ?) ON CONFLICT (clave) DO UPDATE SET valor = excluded.valor').bind(k, String(v));
async function lista(env, col, extra = '', ...binds) { const r = await env.DB.prepare(`SELECT data FROM registros WHERE col = ? AND borrado = 0 ${extra} ORDER BY rowid`).bind(col, ...binds).all(); return r.results.map(x => JSON.parse(x.data)); }
async function uno(env, col, id) { if (typeof id !== 'string' || !id) return null; const r = await env.DB.prepare('SELECT data FROM registros WHERE col = ? AND id = ? AND borrado = 0').bind(col, id).first(); return r ? JSON.parse(r.data) : null; }
const guardar = (env, col, obj, ts = Date.now()) => env.DB.prepare(UPSERT).bind(col, String(obj.id), JSON.stringify(obj), ts);

/* ---------- contraseñas y sesiones ---------- */
async function derivar(pass, sal, vueltas) {
  const key = await crypto.subtle.importKey('raw', enc.encode(pass), 'PBKDF2', false, ['deriveBits']);
  return b64u(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: sal, iterations: vueltas }, key, 256));
}
async function cifrar(pass) { const sal = crypto.getRandomValues(new Uint8Array(16)), v = 100000; return `pbkdf2$${v}$${b64u(sal)}$${await derivar(pass, sal, v)}`; }
async function comprobar(pass, guardado) { const [, v, sal, h] = String(guardado).split('$'); if (!h) return false; return igual(await derivar(pass, ub64u(sal), +v), h); }
let secretoCache = null;
async function secreto(env) {
  if (secretoCache) return secretoCache;
  if (env.SECRETO) return (secretoCache = env.SECRETO); // optional Cloudflare secret, so a database leak alone cannot forge sessions
  let s = await cfg(env, 'secreto');
  if (!s) { await env.DB.prepare('INSERT OR IGNORE INTO config (clave, valor) VALUES (?, ?)').bind('secreto', b64u(crypto.getRandomValues(new Uint8Array(32)))).run(); s = await cfg(env, 'secreto'); }
  return (secretoCache = s);
}
async function hmac(env, datos) { const key = await crypto.subtle.importKey('raw', enc.encode(await secreto(env)), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']); return b64u(await crypto.subtle.sign('HMAC', key, enc.encode(datos))); }
async function firmar(env, carga, dias) { const p = b64u(enc.encode(JSON.stringify({ ...carga, exp: Date.now() + dias * 864e5 }))); return p + '.' + await hmac(env, p); }
async function leerSesion(env, req) {
  const h = req.headers.get('authorization') || '', t = h.startsWith('Bearer ') ? h.slice(7) : '';
  const [p, s] = t.split('.'); if (!p || !s) return null;
  if (!igual(await hmac(env, p), s)) return null;
  try { const d = JSON.parse(dec.decode(ub64u(p))); return d.exp > Date.now() ? d : null; } catch (e) { return null; }
}
// Usuarios del panel. La primera vez se pasa el PIN antiguo del panel a la cuenta de la dueña/dueño.
async function asegurarUsuarios(env) {
  const n = await env.DB.prepare('SELECT COUNT(*) AS n FROM usuarios').first();
  if (n && n.n) return;
  const pin = await cfg(env, 'pin');
  if (pin) await env.DB.prepare('INSERT OR IGNORE INTO usuarios (id, nombre, rol, empId, hash, v, activo, creado) VALUES (?, ?, ?, ?, ?, ?, 1, ?)').bind('u-dueno', 'Dueña', 'dueno', null, pin, +(await cfg(env, 'pin_v')) || 1, Date.now()).run();
}
const usuarioPublico = u => ({ id: u.id, nombre: u.nombre, rol: u.rol, empId: u.empId || '', activo: !!u.activo });
async function exigirPanel(env, req, roles) {
  const t = await leerSesion(env, req);
  if (!t || t.r !== 'panel') throw new Fallo(401, 'Tu sesión del panel terminó. Ingresa tu PIN de nuevo.');
  await asegurarUsuarios(env);
  const u = await env.DB.prepare('SELECT * FROM usuarios WHERE id = ?').bind(t.uid || 'u-dueno').first();
  if (!u || !u.activo || String(u.v) !== String(t.v)) throw new Fallo(401, 'Tu sesión del panel terminó. Ingresa tu PIN de nuevo.');
  if (roles && !roles.includes(u.rol)) throw new Fallo(403, 'Tu usuario no tiene permiso para esto.');
  return u;
}
const tokenPanel = (env, u) => firmar(env, { r: 'panel', uid: u.id, rol: u.rol, v: u.v }, DIAS_SESION_PANEL);
// Permisos del panel, el mismo modelo que app.js (PERMISOS_BASE + Ajustes → Permisos por cargo): la dueña o el dueño todo,
// administración todo salvo lo que se le quite, empleados solo lo que se les dé.
const BASE_EMPLEADO = { clientes_contacto: true, whatsapp: true };
const permiso = (u, aj, k) => { if (u.rol === 'dueno') return true; const p = ((aj && aj.permisos) || {})[u.rol] || {}; return k in p ? !!p[k] : u.rol === 'admin' || !!BASE_EMPLEADO[k]; };
// Permiso que pide crear, cambiar o borrar en cada colección. Varias pantallas escriben en colecciones ajenas (pagar un sueldo
// crea un gasto, quitar un producto cambia el servicio que lo usa), por eso algunas aceptan más de uno. Ventas, citas, clientes,
// productos, movimientos y mensajes quedan abiertas: cualquier venta descuenta stock y crea movimientos.
const PERMISO_COL = { empleados: ['empleados'], turnos: ['empleados'], asistencias: ['empleados'], pagos: ['empleados'], servicios: ['servicios', 'inventario'], categorias: ['servicios'], promociones: ['fidelizacion'], gastos: ['finanzas', 'empleados', 'inventario'], cierres: ['finanzas'], conteos: ['inventario'] };
// Llaves de Ajustes: sin el permiso "Ajustes" se conserva el valor del servidor; estas otras solo las cambia la dueña o el dueño.
const AJ_PERMISO = ['salon', 'horario', 'plantillas', 'fondoCaja', 'videos', 'mostrarVideos'];
const AJ_DUENO = ['permisos', 'inactividad', 'rmv', 'rmvDesde'];
const conservar = (n, prev, llaves) => { const r = { ...n }; for (const k of llaves) { if (k in prev) r[k] = prev[k]; else delete r[k]; } return r; };
const canon = v => Array.isArray(v) ? v.map(canon) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map(k => [k, canon(v[k])])) : v;
const mismo = (a, b) => JSON.stringify(canon(a)) === JSON.stringify(canon(b));
const pagoValido = p => !!p && typeof p === 'object' && typeof p.monto === 'number' && Number.isFinite(p.monto) && p.monto > 0;
// Sin código de autorización, una venta ya registrada solo puede sumar pagos positivos al final y cambiar su estado
// (cobrar el saldo); gastos, movimientos, pagos y cierres registrados no cambian. Reenviar el mismo dato sí se acepta.
function cambioPermitido(c, prev, n) {
  if (mismo(prev, n)) return true;
  if (c !== 'ventas') return false;
  const { pagos: pp, estado: ep, ...restoPrev } = prev, { pagos: pn, estado: en, ...restoN } = n;
  if (!mismo(restoPrev, restoN) || !Array.isArray(pn)) return false;
  // venta antigua sin lista de pagos: si ya estaba pagada no tiene saldo que cobrar; si no, su lista empieza vacía
  const base = Array.isArray(pp) ? pp : ep === 'Pagado' ? null : [];
  return !!base && pn.length > base.length && base.every((x, i) => mismo(x, pn[i])) && pn.slice(base.length).every(pagoValido);
}
// La sesión del cliente lleva una huella de su contraseña: al cambiarla (él o el salón con una temporal)
// todas las sesiones anteriores dejan de valer. Las sesiones emitidas antes de esta regla no traen huella y piden entrar de nuevo.
const huellaClave = async (env, hash) => (await hmac(env, 'clave:' + hash)).slice(0, 22);
const tokenCliente = async (env, cid, hash) => firmar(env, { r: 'cliente', cid, hv: await huellaClave(env, hash) }, DIAS_SESION_CLIENTE);
async function exigirCliente(env, req) {
  const t = await leerSesion(env, req);
  if (!t || t.r !== 'cliente') throw new Fallo(401, 'Tu sesión terminó. Entra de nuevo.');
  const c = await env.DB.prepare('SELECT hash FROM cuentas WHERE clienteId = ?').bind(t.cid).first();
  if (!c) throw new Fallo(401, 'Tu cuenta ya no existe. Crea una nueva.');
  if (!igual(t.hv, await huellaClave(env, c.hash))) throw new Fallo(401, 'Tu sesión terminó. Entra de nuevo.');
  return t;
}
// Frena a quien prueba contraseñas: pocos intentos por IP cada 15 minutos. Cada intento se cuenta en una sola
// sentencia atómica ANTES de revisar la clave, así los pedidos en paralelo no pueden saltarse el límite.
// Un intento correcto borra la cuenta (limpiar); uno fallido queda contado.
async function intentos(env, clave, max) {
  const k = 'intentos:' + clave, ahora = Date.now();
  const r = await env.DB.prepare(`INSERT INTO config (clave, valor) VALUES (?, json_object('n', 1, 'desde', ?))
    ON CONFLICT (clave) DO UPDATE SET valor = CASE WHEN json_extract(config.valor, '$.desde') <= ? THEN json_object('n', 1, 'desde', ?)
      ELSE json_set(config.valor, '$.n', json_extract(config.valor, '$.n') + 1) END
    RETURNING valor`).bind(k, ahora, ahora - 15 * 60e3, ahora).first();
  if (JSON.parse(r.valor).n > max) throw new Fallo(429, 'Demasiados intentos. Espera 15 minutos y vuelve a probar.');
  return { limpiar: () => env.DB.prepare('DELETE FROM config WHERE clave = ?').bind(k).run() };
}

/* ---------- datos que ve el cliente ---------- */
const pendienteDe = async (env, cid) => { const v = await cfg(env, 'pendiente:' + cid); return v ? JSON.parse(v) : null; };
// Una cuenta pendiente (celular de una clienta del salón, aún sin confirmar) no reserva, no cancela ni cambia la ficha
async function exigirAprobada(env, cid) { if (await pendienteDe(env, cid)) throw new Fallo(403, 'Tu cuenta está esperando que el salón confirme que este celular es tuyo. Si es urgente, escríbenos por WhatsApp.'); }
async function paquete(env, cid) {
  const cliente = await uno(env, 'clientes', cid);
  if (!cliente) throw new Fallo(401, 'Tu cuenta ya no existe. Crea una nueva.');
  const pend = await pendienteDe(env, cid);
  if (pend) return { cliente: { id: cid, nombre: pend.nombre, telefono: pend.tel || cliente.telefono, pendiente: true, avisos: true, promos: !!pend.promos }, citas: [], ventas: [] };
  const citas = await lista(env, 'citas', `AND json_extract(data, '$.clienteId') = ?`, cid);
  const ventas = await lista(env, 'ventas', `AND json_extract(data, '$.clienteId') = ?`, cid);
  return { cliente, citas, ventas };
}
async function clientePorTelefono(env, tel) { const r = await env.DB.prepare(`SELECT data FROM registros WHERE col = 'clientes' AND borrado = 0 AND json_extract(data, '$.telefono') = ? LIMIT 1`).bind(tel).first(); return r ? JSON.parse(r.data) : null; }
async function clientePorEmail(env, email) { const r = await env.DB.prepare(`SELECT data FROM registros WHERE col = 'clientes' AND borrado = 0 AND lower(json_extract(data, '$.email')) = ? LIMIT 1`).bind(email.toLowerCase()).first(); return r ? JSON.parse(r.data) : null; }
function aviso(cli, tipo, txt) {
  if (!cli || cli.avisos === false || !txt) return null;
  return { id: nuevoId('w'), fecha: hoy(), hora: ahoraHM(), clienteId: cli.id, tipo, texto: texto(txt, 500), estado: 'Por enviar' };
}

/* ---------- rutas ---------- */
const RUTAS = {
  'GET estado': async ({ env }) => { await asegurarUsuarios(env); const n = await env.DB.prepare('SELECT COUNT(*) AS n FROM usuarios WHERE activo = 1').first(); return { ok: true, configurado: !!(n && n.n), hoy: hoy(), hora: ahoraHM() }; },

  /* ===== Panel del salón: usuarios ===== */
  'GET admin/usuarios-acceso': async ({ env, req }) => {
    await asegurarUsuarios(env);
    const r = await env.DB.prepare('SELECT id, nombre, rol FROM usuarios WHERE activo = 1 ORDER BY CASE rol WHEN \'dueno\' THEN 0 WHEN \'admin\' THEN 1 ELSE 2 END, nombre').all();
    // The sign-in screen needs the names; roles only with a session, so a visitor cannot tell which account is the owner's
    const sesion = await exigirPanel(env, req).catch(() => null);
    return { usuarios: sesion ? r.results : r.results.map(({ id, nombre }) => ({ id, nombre })) };
  },
  'POST admin/configurar': async ({ env, body, ip }) => {
    await intentos(env, 'conf:' + ip, 10);
    await asegurarUsuarios(env);
    if ((await env.DB.prepare('SELECT COUNT(*) AS n FROM usuarios').first()).n) throw new Fallo(409, 'El panel ya está configurado. Ingresa con tu PIN.');
    const pin = texto(body.pin, 20), nombre = texto(body.nombre, 60) || 'Dueña';
    if (!/^\d{6,8}$/.test(pin)) throw new Fallo(400, 'El PIN debe tener de 6 a 8 números.', 'pa-pin');
    const u = { id: 'u-dueno', nombre, rol: 'dueno', empId: null, hash: await cifrar(pin), v: 1, activo: 1 };
    const r = await env.DB.prepare('INSERT OR IGNORE INTO usuarios (id, nombre, rol, empId, hash, v, activo, creado) VALUES (?, ?, ?, ?, ?, ?, 1, ?)').bind(u.id, u.nombre, u.rol, null, u.hash, 1, Date.now()).run();
    if (!r.meta || !r.meta.changes) throw new Fallo(409, 'El panel ya está configurado. Ingresa con tu PIN.');
    await ponerCfg(env, 'pin', u.hash).run();
    return { token: await tokenPanel(env, u), usuario: usuarioPublico(u) };
  },
  'POST admin/entrar': async ({ env, body, ip }) => {
    await intentos(env, 'ip-panel:' + ip, 30); // tope por IP aunque se prueben varios usuarios; no se limpia al entrar
    const lim = await intentos(env, 'panel:' + ip + ':' + (texto(body.uid, 60) || 'u-dueno'), 6); // por usuario: entrar con otra cuenta no reinicia la cuenta
    await asegurarUsuarios(env);
    const u = await env.DB.prepare('SELECT * FROM usuarios WHERE id = ? AND activo = 1').bind(texto(body.uid, 60) || 'u-dueno').first();
    if (!u) throw new Fallo(404, 'Elige tu usuario.');
    if (!(await comprobar(texto(body.pin, 20), u.hash))) throw new Fallo(401, 'PIN incorrecto. Revisa e inténtalo de nuevo.', 'pa-pin');
    await lim.limpiar();
    return { token: await tokenPanel(env, u), usuario: usuarioPublico(u) };
  },
  'POST admin/pin': async ({ env, req, body, ip }) => {
    const u = await exigirPanel(env, req);
    const lim = await intentos(env, 'pin:' + u.id, 6);
    if (!(await comprobar(texto(body.actual, 20), u.hash))) throw new Fallo(401, 'El PIN actual no es correcto.', 'pc-actual');
    await lim.limpiar();
    const nuevo = texto(body.nuevo, 20);
    if (!/^\d{6,8}$/.test(nuevo)) throw new Fallo(400, 'El PIN nuevo debe tener de 6 a 8 números.', 'pc-nuevo');
    const n = { ...u, hash: await cifrar(nuevo), v: u.v + 1 };
    await env.DB.prepare('UPDATE usuarios SET hash = ?, v = ? WHERE id = ?').bind(n.hash, n.v, u.id).run();
    return { token: await tokenPanel(env, n), usuario: usuarioPublico(n) };
  },
  'GET admin/usuarios': async ({ env, req }) => {
    await exigirPanel(env, req, ['dueno', 'admin']);
    const r = await env.DB.prepare('SELECT * FROM usuarios ORDER BY creado').all();
    return { usuarios: r.results.map(usuarioPublico) };
  },
  'POST admin/usuarios/guardar': async ({ env, req, body }) => {
    const yo = await exigirPanel(env, req, ['dueno', 'admin']);
    const id = texto(body.id, 60), nombre = texto(body.nombre, 60), rol = texto(body.rol, 20), pin = texto(body.pin, 20), empId = texto(body.empId, 60) || null;
    if (!nombre) throw new Fallo(400, 'Escribe el nombre.', 'us-nombre');
    if (!ROLES.has(rol) || rol === 'dueno' && id !== yo.id) throw new Fallo(400, 'Elige un cargo válido.', 'us-rol');
    if (yo.rol !== 'dueno' && rol !== 'empleado') throw new Fallo(403, 'Solo la dueña o el dueño puede crear administradores.');
    const prev = id ? await env.DB.prepare('SELECT * FROM usuarios WHERE id = ?').bind(id).first() : null;
    if (prev && prev.rol === 'dueno' && yo.id !== prev.id) throw new Fallo(403, 'Solo la dueña o el dueño puede cambiar su propia cuenta.');
    if (prev && yo.rol !== 'dueno' && prev.rol !== 'empleado') throw new Fallo(403, 'Solo la dueña o el dueño puede cambiar a un administrador.');
    if ((!prev || pin) && !/^\d{6,8}$/.test(pin)) throw new Fallo(400, 'El PIN debe tener de 6 a 8 números.', 'us-pin');
    const activo = body.activo === false ? 0 : 1;
    if (prev && prev.rol === 'dueno' && (!activo || rol !== 'dueno')) throw new Fallo(400, 'La cuenta de la dueña o el dueño no se puede desactivar.');
    if (prev) {
      const hash = pin ? await cifrar(pin) : prev.hash, v = pin || !activo ? prev.v + 1 : prev.v;
      await env.DB.prepare('UPDATE usuarios SET nombre = ?, rol = ?, empId = ?, hash = ?, v = ?, activo = ? WHERE id = ?').bind(nombre, rol, empId, hash, v, activo, id).run();
    } else {
      await env.DB.prepare('INSERT INTO usuarios (id, nombre, rol, empId, hash, v, activo, creado) VALUES (?, ?, ?, ?, ?, 1, ?, ?)').bind(nuevoId('u'), nombre, rol, empId, await cifrar(pin), activo, Date.now()).run();
    }
    const r = await env.DB.prepare('SELECT * FROM usuarios ORDER BY creado').all();
    return { usuarios: r.results.map(usuarioPublico) };
  },
  'POST admin/usuarios/borrar': async ({ env, req, body }) => {
    const yo = await exigirPanel(env, req, ['dueno', 'admin']);
    const u = await env.DB.prepare('SELECT * FROM usuarios WHERE id = ?').bind(texto(body.id, 60)).first();
    if (!u) throw new Fallo(404, 'Ese usuario no existe.');
    if (u.rol === 'dueno') throw new Fallo(400, 'La cuenta de la dueña o el dueño no se puede eliminar.');
    if (yo.rol !== 'dueno' && u.rol !== 'empleado') throw new Fallo(403, 'Solo la dueña o el dueño puede eliminar a un administrador.');
    await env.DB.prepare('DELETE FROM usuarios WHERE id = ?').bind(u.id).run();
    const r = await env.DB.prepare('SELECT * FROM usuarios ORDER BY creado').all();
    return { usuarios: r.results.map(usuarioPublico) };
  },
  // Código de autorización: la dueña/dueño o un administrador escribe su PIN para permitir un borrado
  'POST admin/autorizar': async ({ env, req, body, ip }) => {
    await exigirPanel(env, req);
    await intentos(env, 'ip-panel:' + ip, 30);
    const lim = await intentos(env, 'aut:' + ip + ':' + texto(body.uid, 60), 6);
    const u = await env.DB.prepare('SELECT * FROM usuarios WHERE id = ? AND activo = 1').bind(texto(body.uid, 60)).first();
    if (!u || (u.rol !== 'dueno' && u.rol !== 'admin')) throw new Fallo(403, 'Solo la dueña, el dueño o un administrador puede autorizar.');
    if (!(await comprobar(texto(body.pin, 20), u.hash))) throw new Fallo(401, 'Código incorrecto.', 'au-pin');
    await lim.limpiar();
    return { token: await firmar(env, { r: 'aut', uid: u.id, nombre: u.nombre }, 10 / 1440), nombre: u.nombre, uid: u.id };
  },
  // Pega un enlace de TikTok (también los cortos vm./vt.tiktok.com) y devuelve el número del video y su título
  'POST admin/tiktok': async ({ env, req, body }) => {
    await exigirPanel(env, req);
    let url = texto(body.url, 400);
    if (!/^https:\/\/([a-z0-9-]+\.)*tiktok\.com\//i.test(url) && !/^\d{8,25}$/.test(url)) throw new Fallo(400, 'Pega el enlace de un video de TikTok (empieza con https://www.tiktok.com o https://vm.tiktok.com).', 'aj-vid');
    let id = idTikTok(url);
    if (!id) { // enlace corto: se sigue la redirección hasta el video
      try { const r = await fetch(url, { redirect: 'follow', headers: { 'user-agent': 'Mozilla/5.0' } }); id = idTikTok(r.url); url = r.url || url; } catch (e) { }
    }
    if (!id) throw new Fallo(400, 'No encontramos el video en ese enlace. Ábrelo en TikTok, toca Compartir → Copiar enlace y pégalo aquí.', 'aj-vid');
    let titulo = '', autor = '';
    try {
      const r = await fetch('https://www.tiktok.com/oembed?url=' + encodeURIComponent(/^\d+$/.test(url) ? 'https://www.tiktok.com/video/' + id : url));
      if (r.ok) { const j = await r.json(); titulo = texto(j.title, 150); autor = texto(j.author_unique_id || j.author_name, 60); }
    } catch (e) { }
    return { id, titulo, autor };
  },
  // Nombre e imagen de referencia de un código de barras, desde bases públicas (Open Beauty/Products/Food Facts, UPCitemdb).
  // Solo sugiere: el panel decide si usar los datos. Cada resultado se guarda 30 días para no gastar consultas.
  'GET admin/codigo': async ({ env, req, url }) => {
    await exigirPanel(env, req);
    const c = (url.searchParams.get('c') || '').replace(/\D/g, '');
    if (c.length < 6 || c.length > 14) throw new Fallo(400, 'Ese código no es válido.');
    const k = 'codigo:' + c, guardado = await cfg(env, k);
    if (guardado) { const d = JSON.parse(guardado); if (Date.now() - d.t < (d.r.encontrado ? 30 : 3) * 864e5) return d.r; } // "no encontrado" se reintenta a los 3 días
    const traer = async (u, tipo) => {
      const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 7000);
      try { const r = await fetch(u, { headers: { 'user-agent': 'MiSalon/1.0 (inventario)' }, signal: ctl.signal }); if (!r.ok) return null; return tipo === 'img' ? r : await r.json(); }
      catch (e) { return null; } finally { clearTimeout(t); }
    };
    let res = { encontrado: false };
    const campos = 'fields=product_name,product_name_es,product_name_en,generic_name,brands,image_front_url';
    for (const [base, fuente] of [['https://world.openbeautyfacts.org', 'Open Beauty Facts'], ['https://world.openproductsfacts.org', 'Open Products Facts'], ['https://world.openfoodfacts.org', 'Open Food Facts']]) {
      const d = await traer(`${base}/api/v2/product/${c}.json?${campos}`);
      const p = d && d.status === 1 && d.product;
      if (p && (p.product_name_es || p.product_name || p.generic_name || p.product_name_en || p.image_front_url)) { res = { encontrado: true, nombre: texto(p.product_name_es || p.product_name || p.generic_name || p.product_name_en || '', 120), marca: texto(p.brands || '', 80).split(',')[0].trim(), img: p.image_front_url || '', fuente }; break; }
    }
    if (!res.encontrado) {
      const d = await traer(`https://api.upcitemdb.com/prod/trial/lookup?upc=${c}`);
      const it = d && Array.isArray(d.items) && d.items[0];
      if (it && it.title) res = { encontrado: true, nombre: texto(it.title, 120), marca: texto(it.brand || '', 80), img: (it.images || [])[0] || '', fuente: 'UPCitemdb' };
    }
    if (res.img) { // la imagen se trae aquí y viaja como data URL: la página no necesita permisos para sitios externos
      const r = /^https:\/\//.test(res.img) ? await traer(res.img, 'img') : null;
      const tipo = r && r.headers.get('content-type') || '';
      if (r && /^image\/(jpeg|png|webp)/.test(tipo)) { const buf = await r.arrayBuffer(); if (buf.byteLength <= 700000) { let s = ''; const b = new Uint8Array(buf); for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192)); res.imagen = `data:${tipo.split(';')[0]};base64,${btoa(s)}`; } }
    }
    delete res.img;
    await ponerCfg(env, k, JSON.stringify({ t: Date.now(), r: res })).run();
    return res;
  },
  'GET admin/foto': async ({ env, req, url }) => {
    await exigirPanel(env, req);
    const r = await env.DB.prepare('SELECT data FROM fotos WHERE id = ?').bind(texto(url.searchParams.get('id'), 60)).first();
    if (!r) throw new Fallo(404, 'La foto ya no está disponible.');
    return { data: r.data };
  },
  // Vaciar el historial de acciones: solo con el código de la dueña o el dueño. Queda una sola línea que dice quién lo vació.
  'POST admin/historial/vaciar': async ({ env, req }) => {
    const yo = await exigirPanel(env, req, ['dueno', 'admin']), d = await exigirDueno(env, req), ts = Date.now();
    const n = await env.DB.prepare(`SELECT COUNT(*) AS n FROM registros WHERE col = 'bitacora' AND borrado = 0`).first();
    const entrada = { id: nuevoId('b'), fecha: hoy(), hora: ahoraHM(), usuario: yo.nombre, uid: yo.id, rol: yo.rol, accion: 'Vació el historial de acciones', detalle: `${(n && n.n) || 0} registros eliminados`, autorizadoPor: d.nombre };
    await env.DB.batch([
      env.DB.prepare(`UPDATE registros SET borrado = 1, data = 'null', actualizado = ? WHERE col = 'bitacora' AND borrado = 0`).bind(ts),
      env.DB.prepare(UPSERT).bind('bitacora', entrada.id, JSON.stringify(entrada), ts + 1),
    ]);
    return { ok: true, entrada, eliminados: (n && n.n) || 0 };
  },
  // Vaciar la papelera (todo o lo elegido): lo borrado ya no se puede recuperar. Solo con el código de la dueña o el dueño.
  'POST admin/papelera/vaciar': async ({ env, req, body }) => {
    const yo = await exigirPanel(env, req, ['dueno', 'admin']), d = await exigirDueno(env, req), ts = Date.now();
    const items = Array.isArray(body.items) ? body.items.filter(x => Array.isArray(x) && COLS.has(x[0]) && typeof x[1] === 'string').slice(0, 300) : null;
    let n = 0;
    if (items) { const rs = await env.DB.batch(items.map(([c, i]) => env.DB.prepare(`UPDATE registros SET data = 'null' WHERE borrado = 1 AND col = ? AND id = ?`).bind(c, i))); n = rs.reduce((s, r) => s + ((r.meta && r.meta.changes) || 0), 0); }
    else { const r = await env.DB.prepare(`UPDATE registros SET data = 'null' WHERE borrado = 1 AND data != 'null' AND col != 'bitacora'`).run(); n = (r.meta && r.meta.changes) || 0; }
    const entrada = { id: nuevoId('b'), fecha: hoy(), hora: ahoraHM(), usuario: yo.nombre, uid: yo.id, rol: yo.rol, accion: items ? 'Eliminó definitivamente de la papelera' : 'Vació la papelera', detalle: `${n} ${n === 1 ? 'registro' : 'registros'}`, autorizadoPor: d.nombre };
    await env.DB.prepare(UPSERT).bind('bitacora', entrada.id, JSON.stringify(entrada), ts).run();
    return { ok: true, eliminados: n, entrada };
  },
  'GET admin/papelera': async ({ env, req }) => {
    await exigirPanel(env, req, ['dueno', 'admin']);
    const r = await env.DB.prepare(`SELECT col, id, data, actualizado FROM registros WHERE borrado = 1 AND data != 'null' AND col IN (${PAPELERA.map(() => '?').join(',')}) AND actualizado > ? ORDER BY actualizado DESC LIMIT 300`).bind(...PAPELERA, Date.now() - 60 * 864e5).all();
    return `{"filas":[${r.results.map(x => `[${JSON.stringify(x.col)},${JSON.stringify(x.id)},${x.data},${x.actualizado}]`).join(',')}]}`;
  },
  'GET admin/todo': async ({ env, req }) => {
    await exigirPanel(env, req);
    const ahora = Date.now();
    const r = await env.DB.prepare('SELECT col, id, data FROM registros WHERE borrado = 0 ORDER BY rowid').all();
    return `{"ahora":${ahora},"filas":[${r.results.map(x => `[${JSON.stringify(x.col)},${JSON.stringify(x.id)},${x.data}]`).join(',')}]}`;
  },
  'GET admin/cambios': async ({ env, req, url }) => {
    await exigirPanel(env, req);
    const desde = Math.max(0, +url.searchParams.get('desde') || 0), ahora = Date.now();
    const r = await env.DB.prepare('SELECT col, id, data, borrado FROM registros WHERE actualizado > ? ORDER BY actualizado, rowid LIMIT 5000').bind(desde).all();
    return `{"ahora":${ahora},"filas":[${r.results.map(x => `[${JSON.stringify(x.col)},${JSON.stringify(x.id)},${x.borrado ? 'null' : x.data},${x.borrado ? 1 : 0}]`).join(',')}]}`;
  },
  // El servidor aplica el cargo y los permisos de quien guarda (antes solo los aplicaba el panel). Un rechazo (403) hace que
  // el panel descarte el lote entero, así que solo se rechaza lo que el panel nunca envía para ese usuario; en Ajustes y en el
  // historial se conserva lo del servidor en vez de rechazar.
  'POST admin/sync': async ({ env, req, body }) => {
    const yo = await exigirPanel(env, req);
    const up = Array.isArray(body.up) ? body.up : [], conoce = new Set((req.headers.get('x-salon-cols') || '').split(','));
    // El historial y los ajustes no se borran por aquí: el panel solo recorta su copia del historial (se vacía con su ruta)
    // y nunca borra los ajustes.
    const del = (Array.isArray(body.del) ? body.del : []).filter(o => !(o && NUEVAS.has(o.c) && !conoce.has(o.c)) && !(o && (o.c === 'bitacora' || o.c === 'ajustes')));
    if (up.length + del.length > 600) throw new Fallo(413, 'Demasiados cambios en un solo envío.');
    const valido = o => o && COLS.has(o.c) && typeof o.i === 'string' && o.i && o.i.length <= 120;
    const aj = await uno(env, 'ajustes', 'main') || {}, puede = k => permiso(yo, aj, k);
    let aut; const autorizado = async () => { if (aut === undefined) { const t = await leerSesion(env, { headers: { get: () => 'Bearer ' + (req.headers.get('x-autorizacion') || '') } }); aut = !!t && t.r === 'aut'; } return aut; };
    const exigirCol = c => { const ps = PERMISO_COL[c]; if (ps && !ps.some(puede)) throw new Fallo(403, 'Tu usuario no tiene permiso para cambiar esto.'); };
    // Versión guardada (también la borrada) de lo que se va a revisar, en una sola consulta para no gastar el límite de D1
    const revisar = up.filter(o => valido(o) && (PROTEGIDAS.has(o.c) || o.c === 'productos')).map(o => [o.c, o.i]), previos = new Map();
    if (revisar.length) {
      const r = await env.DB.prepare(`SELECT r.col, r.id, r.data, r.borrado FROM json_each(?) j JOIN registros r ON r.col = json_extract(j.value, '$[0]') AND r.id = json_extract(j.value, '$[1]')`).bind(JSON.stringify(revisar)).all();
      for (const x of r.results) previos.set(x.col + '\u001f' + x.id, { d: JSON.parse(x.data), borrado: !!x.borrado });
    }
    const ts = Date.now(), stmts = [];
    for (const o of up) {
      if (!valido(o) || typeof o.d !== 'string' || o.d.length > 1900000) throw new Fallo(400, 'Hay datos que no se pudieron guardar.');
      let d = o.d; const n = JSON.parse(d);
      if (!n || typeof n !== 'object' || Array.isArray(n)) throw new Fallo(400, 'Hay datos que no se pudieron guardar.'); // un registro vacío rompería la carga del panel
      exigirCol(o.c);
      if (o.c === 'bitacora') { // el historial solo crece y cada entrada lleva a quien la guardó de verdad
        stmts.push(env.DB.prepare(INSERTAR_NUEVO).bind(o.c, o.i, JSON.stringify({ ...n, usuario: yo.nombre, uid: yo.id, rol: yo.rol }), ts)); continue;
      }
      const prev = previos.get(o.c + '\u001f' + o.i), antes = prev && prev.d;
      if (o.c === 'ajustes') {
        if (yo.rol !== 'dueno') d = JSON.stringify(conservar(n, aj, puede('ajustes') ? AJ_DUENO : [...AJ_DUENO, ...AJ_PERMISO]));
      } else if (o.c === 'productos' && !puede('inventario')) { // sin Inventario solo cambia el stock (cada venta descuenta insumos)
        if (prev && prev.borrado) continue; // otro equipo lo quitó del inventario: la venta se guarda y el stock de ese producto ya no importa
        if (!antes || !mismo({ ...antes, stock: 0 }, { ...n, stock: 0 })) throw new Fallo(403, 'Tu usuario no puede cambiar los productos del inventario.');
      } else if (PROTEGIDAS.has(o.c) && antes && !(await autorizado()) && !(prev.borrado ? mismo(antes, n) : cambioPermitido(o.c, antes, n))) { // lo anulado o borrado solo vuelve idéntico (papelera)
        throw new Fallo(403, 'Para cambiar ventas, gastos o movimientos ya registrados se necesita el código de la dueña, el dueño o un administrador.');
      }
      stmts.push(env.DB.prepare(UPSERT).bind(o.c, o.i, d, ts));
    }
    if (del.some(o => o && PROTEGIDAS.has(o.c)) && !(await autorizado())) // ventas, gastos, movimientos, pagos de sueldo y cierres de caja
      throw new Fallo(403, 'Para borrar ventas, gastos o movimientos se necesita el código de la dueña, el dueño o un administrador.');
    for (const o of del) {
      if (!valido(o)) throw new Fallo(400, 'Hay datos que no se pudieron borrar.');
      exigirCol(o.c);
      if (o.c === 'clientes' && !puede('clientes_borrar')) throw new Fallo(403, 'Tu usuario no puede eliminar clientes.');
      if (o.c === 'productos' && !puede('inventario')) throw new Fallo(403, 'Tu usuario no puede cambiar los productos del inventario.');
      stmts.push(env.DB.prepare(`UPDATE registros SET borrado = 1, actualizado = ? WHERE col = ? AND id = ?`).bind(ts, o.c, o.i)); // el dato se conserva para la papelera
      if (o.c === 'clientes') stmts.push(env.DB.prepare('DELETE FROM cuentas WHERE clienteId = ?').bind(o.i));
    }
    if (stmts.length) await env.DB.batch(stmts);
    return { ok: true, ahora: ts };
  },

  /* ===== Portal público ===== */
  'GET publico': async ({ env }) => {
    const T = hoy();
    const servicios = (await lista(env, 'servicios')).filter(s => s.activo !== false).map(s => ({ ...s, opciones: (s.opciones || []).map(({ usa, ...o }) => o) }));
    const empleados = (await lista(env, 'empleados')).filter(e => e.activo !== false && e.atiende !== false).map(e => ({ id: e.id, nombre: e.nombre, rol: e.rol, cats: e.cats || [], servs: Array.isArray(e.servs) ? e.servs : [], dias: e.dias || [], inicio: e.inicio, fin: e.fin }));
    const turnos = await lista(env, 'turnos', `AND json_extract(data, '$.fecha') >= ?`, T);
    const promociones = (await lista(env, 'promociones')).filter(p => p.activa && p.hasta >= T && p.desde <= T);
    const ocupadas = (await lista(env, 'citas', `AND json_extract(data, '$.fecha') >= ? AND json_extract(data, '$.estado') != 'Cancelada'`, T))
      .map(c => ({ id: c.id, empId: c.empId, fecha: c.fecha, hora: c.hora, dur: c.dur, estado: c.estado }));
    // lo más pedido: se recalcula como máximo una vez por hora
    let pop = null; try { pop = JSON.parse(await cfg(env, 'popular')); } catch (e) { }
    if (!pop || !pop.ids.length || Date.now() - pop.ts > 3600e3) {
      const cuenta = {};
      for (const v of await lista(env, 'ventas', `AND json_extract(data, '$.fecha') >= ?`, sumarDias(T, -60))) for (const it of v.items || []) cuenta[it.servId] = (cuenta[it.servId] || 0) + 1;
      pop = { ts: Date.now(), ids: Object.entries(cuenta).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([id]) => id) };
      await ponerCfg(env, 'popular', JSON.stringify(pop)).run();
    }
    const aj = (await uno(env, 'ajustes', 'main')) || {}, datos = {}, plantillas = {};
    PUBLICO_SALON.forEach(k => { if (aj.salon && typeof aj.salon[k] === 'string') datos[k] = aj.salon[k]; });
    PUBLICO_PLANTILLAS.forEach(k => { if (aj.plantillas && typeof aj.plantillas[k] === 'string') plantillas[k] = aj.plantillas[k]; });
    return { hoy: T, categorias: await lista(env, 'categorias'), servicios, empleados, turnos, promociones, ocupadas, popular: pop.ids, salon: { datos, horario: horarioDe(aj), plantillas, videos: aj.mostrarVideos === false ? [] : videosPublicos(aj) } };
  },

  /* ===== Cuenta del cliente ===== */
  'POST cliente/registro': async ({ env, body, ip }) => {
    await intentos(env, 'registro:' + ip, 12); // cada intento de registro cuenta: frena abusos por IP
    const nombre = texto(body.nombre, 80), tel = texto(body.telefono, 20).replace(/\D/g, ''), email = texto(body.email, 120), pass = typeof body.pass === 'string' ? body.pass : '', cum = texto(body.cumple, 10);
    if (nombre.split(' ').filter(Boolean).length < 2) throw new Fallo(400, 'Escribe tu nombre y apellido.', 'pg-nombre');
    if (!telOk(tel)) throw new Fallo(400, 'Tu celular debe tener 9 dígitos y empezar con 9.', 'pg-tel');
    if (email && !emailOk(email)) throw new Fallo(400, 'Revisa tu correo, falta el @ o el dominio.', 'pg-email');
    if (pass.length < 8 || pass.length > 200) throw new Fallo(400, 'Usa al menos 8 caracteres.', 'pg-pass');
    if (await env.DB.prepare('SELECT 1 FROM cuentas WHERE telefono = ?').bind(tel).first()) throw new Fallo(409, 'Este celular ya tiene cuenta. Entra con él.', 'pg-tel');
    const promos = !!body.promos, T = hoy(), cumple = /^\d{4}-\d{2}-\d{2}$/.test(cum) ? cum.slice(5) : '';
    const existe = await clientePorTelefono(env, tel), hash = await cifrar(pass);
    const cuenta = id => env.DB.prepare('INSERT INTO cuentas (telefono, clienteId, hash, creado) VALUES (?, ?, ?, ?)').bind(tel, id, hash, Date.now());
    if (existe) {
      if (await env.DB.prepare('SELECT 1 FROM cuentas WHERE clienteId = ?').bind(existe.id).first()) throw new Fallo(409, 'Ya tienes una cuenta. Entra con tu celular.', 'pg-tel');
      // El celular ya es de una clienta del salón: la cuenta queda pendiente hasta que alguien del salón confirme que es ella.
      // Mientras tanto no ve ni cambia nada de su ficha; lo que escribió se guarda aparte y se suma a la ficha al aprobarla.
      await env.DB.batch([cuenta(existe.id), ponerCfg(env, 'pendiente:' + existe.id, JSON.stringify({ nombre, email, cumple, promos, tel, creado: Date.now() }))]);
      return { token: await tokenCliente(env, existe.id, hash), ...(await paquete(env, existe.id)) };
    }
    const cli = { id: nuevoId('k'), nombre, telefono: tel, email, cumple, alta: T, preferencias: '', avisos: true, promos, promosFecha: promos ? T : '', origen: 'Portal' };
    await env.DB.batch([guardar(env, 'clientes', cli), cuenta(cli.id)]);
    return { token: await tokenCliente(env, cli.id, hash), ...(await paquete(env, cli.id)) };
  },
  'POST cliente/entrar': async ({ env, body, ip }) => {
    await intentos(env, 'ip-cliente:' + ip, 30); // tope por IP aunque se prueben varias cuentas; no se limpia al entrar
    const u = texto(body.usuario, 120).toLowerCase(), pass = typeof body.pass === 'string' ? body.pass : '', tel = u.replace(/\D/g, '');
    const lim = await intentos(env, 'cliente:' + ip + ':' + (telOk(tel) && !u.includes('@') ? tel : u), 8); // por cuenta: entrar a la propia no reinicia la de otra
    let cuenta = null;
    if (telOk(tel) && !u.includes('@')) {
      cuenta = await env.DB.prepare('SELECT * FROM cuentas WHERE telefono = ?').bind(tel).first();
      if (!cuenta) { // el salón pudo cambiarle el número
        const cli = await clientePorTelefono(env, tel);
        if (cli) { cuenta = await env.DB.prepare('SELECT * FROM cuentas WHERE clienteId = ?').bind(cli.id).first(); if (cuenta) { await env.DB.prepare('UPDATE cuentas SET telefono = ? WHERE clienteId = ?').bind(tel, cli.id).run(); } }
      }
    } else if (emailOk(u)) {
      const cli = await clientePorEmail(env, u);
      if (cli) cuenta = await env.DB.prepare('SELECT * FROM cuentas WHERE clienteId = ?').bind(cli.id).first();
    }
    if (!cuenta) throw new Fallo(404, 'No encontramos una cuenta con ese celular o correo. Si ya vienes al salón, crea tu cuenta con el mismo celular.', 'pe-user');
    if (!(await comprobar(pass, cuenta.hash))) throw new Fallo(401, 'La contraseña no coincide.', 'pe-pass');
    if (!(await uno(env, 'clientes', cuenta.clienteId))) { await env.DB.prepare('DELETE FROM cuentas WHERE clienteId = ?').bind(cuenta.clienteId).run(); throw new Fallo(404, 'Tu cuenta ya no existe. Crea una nueva.', 'pe-user'); }
    await lim.limpiar();
    return { token: await tokenCliente(env, cuenta.clienteId, cuenta.hash), ...(await paquete(env, cuenta.clienteId)) };
  },
  'GET cliente/yo': async ({ env, req }) => { const t = await exigirCliente(env, req); return paquete(env, t.cid); },
  // El cliente cambia su contraseña con la actual. Un error responde 400 (no 401) para no cerrar su sesión.
  'POST cliente/clave': async ({ env, req, body, ip }) => {
    const t = await exigirCliente(env, req);
    const actual = typeof body.actual === 'string' ? body.actual : '', nueva = typeof body.nueva === 'string' ? body.nueva : '';
    if (nueva.length < 8 || nueva.length > 200) throw new Fallo(400, 'Usa al menos 8 caracteres.', 'pn-nueva'); // un error de formato no gasta intentos
    const lim = await intentos(env, 'clave:' + t.cid, 8); // por cuenta, desde cualquier IP: quien tenga una sesión robada no puede probar claves rotando IPs
    const c = await env.DB.prepare('SELECT hash FROM cuentas WHERE clienteId = ?').bind(t.cid).first();
    if (!c || !(await comprobar(actual, c.hash))) throw new Fallo(400, 'La contraseña actual no coincide.', 'pn-actual');
    const hash = await cifrar(nueva);
    await env.DB.prepare('UPDATE cuentas SET hash = ? WHERE clienteId = ?').bind(hash, t.cid).run();
    await lim.limpiar();
    return { ok: true, token: await tokenCliente(env, t.cid, hash) }; // las otras sesiones se cierran; esta sigue con el token nuevo
  },
  // Recuperación: la dueña/dueño o un administrador genera una contraseña temporal y se la envía al cliente por WhatsApp
  'POST admin/clave-cliente': async ({ env, req, body }) => {
    await exigirPanel(env, req, ['dueno', 'admin']);
    const cid = texto(body.clienteId, 80);
    const c = await env.DB.prepare('SELECT telefono FROM cuentas WHERE clienteId = ?').bind(cid).first();
    if (!c) throw new Fallo(404, 'Este cliente todavía no tiene cuenta en el portal.');
    const ABC = 'abcdefghjkmnpqrstuvwxyz23456789', r = crypto.getRandomValues(new Uint8Array(10));
    const temporal = [...r].map(b => ABC[b % ABC.length]).join('');
    await env.DB.prepare('UPDATE cuentas SET hash = ? WHERE clienteId = ?').bind(await cifrar(temporal), cid).run();
    return { temporal };
  },
  // Cuentas del portal creadas con el celular de una clienta del salón, esperando que alguien del equipo confirme que es ella
  'GET admin/cuentas-pendientes': async ({ env, req }) => {
    await exigirPanel(env, req);
    const r = await env.DB.prepare(`SELECT clave, valor FROM config WHERE clave LIKE 'pendiente:%' ORDER BY clave`).all(), pendientes = [];
    for (const x of r.results) {
      const cid = x.clave.slice('pendiente:'.length), p = JSON.parse(x.valor), cli = await uno(env, 'clientes', cid);
      const cta = await env.DB.prepare('SELECT 1 FROM cuentas WHERE clienteId = ?').bind(cid).first();
      if (!cli || !cta) { await env.DB.prepare('DELETE FROM config WHERE clave = ?').bind(x.clave).run(); continue; } // la ficha o la cuenta ya no existen
      pendientes.push({ clienteId: cid, nombre: p.nombre, email: p.email || '', nombreSalon: cli.nombre, telefono: cli.telefono, creado: p.creado });
    }
    return { pendientes };
  },
  // Aprobar suma a la ficha el correo, el cumpleaños y el permiso de promociones que escribió (si la ficha no los tenía);
  // rechazar borra la cuenta para que la clienta verdadera pueda registrarse.
  'POST admin/cuenta-pendiente': async ({ env, req, body }) => {
    await exigirPanel(env, req);
    if (typeof body.aprobar !== 'boolean') throw new Fallo(400, 'Indica si apruebas o rechazas la cuenta.'); // un valor ambiguo nunca borra una cuenta
    const cid = texto(body.clienteId, 80), k = 'pendiente:' + cid, v = await cfg(env, k);
    if (!v) throw new Fallo(404, 'Esa cuenta ya fue revisada.');
    const p = JSON.parse(v), stmts = [env.DB.prepare('DELETE FROM config WHERE clave = ?').bind(k)];
    if (body.aprobar === true) {
      const cli = await uno(env, 'clientes', cid);
      if (cli) stmts.push(guardar(env, 'clientes', { ...cli, email: cli.email || p.email || '', cumple: cli.cumple || p.cumple || '', ...(p.promos && !cli.promos ? { promos: true, promosFecha: hoy() } : {}) }));
    } else stmts.push(env.DB.prepare('DELETE FROM cuentas WHERE clienteId = ?').bind(cid));
    await env.DB.batch(stmts);
    return { ok: true };
  },
  'POST cliente/reservar': async ({ env, req, body }) => {
    const t = await exigirCliente(env, req), T = hoy();
    await exigirAprobada(env, t.cid);
    const cli = await uno(env, 'clientes', t.cid);
    const fecha = texto(body.fecha, 10), hora = texto(body.hora, 5);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha) || !/^\d{2}:\d{2}$/.test(hora)) throw new Fallo(400, 'Elige día y hora.');
    if (fecha < T || fecha > sumarDias(T, 120)) throw new Fallo(400, 'Esa fecha no está disponible.');
    if (fecha === T && toMin(hora) <= toMin(ahoraHM()) + 15) throw new Fallo(409, 'Ese horario ya pasó. Elige otro.');
    if (toMin(hora) % 15) throw new Fallo(400, 'Elige uno de los horarios de la lista.');
    const dia = horarioDe(await uno(env, 'ajustes', 'main'))[diaSemana(fecha)];
    if (!dia.abierto) throw new Fallo(409, 'Ese día el salón está cerrado. Elige otro.');
    // ¿Es un cambio de fecha? Se mueve el grupo entero (todos los servicios de la misma reserva)
    let previas = [];
    if (body.reprogId) {
      const p = await uno(env, 'citas', texto(body.reprogId, 120));
      if (!p || p.clienteId !== t.cid) throw new Fallo(404, 'No encontramos esa cita.');
      if (p.estado !== 'Pendiente' && p.estado !== 'Confirmada') throw new Fallo(409, 'Esa cita ya no se puede cambiar.');
      previas = p.grupo ? (await lista(env, 'citas', `AND json_extract(data, '$.grupo') = ? AND json_extract(data, '$.clienteId') = ?`, p.grupo, t.cid)).filter(x => x.estado === 'Pendiente' || x.estado === 'Confirmada') : [p];
      previas.sort((x, y) => toMin(x.hora) - toMin(y.hora) || (+x.dur || 0) - (+y.dur || 0) || (+x.orden || 0) - (+y.orden || 0)); // mismo orden que el portal
    }
    // Servicios pedidos (máximo 3). Acepta el formato antiguo de un solo servicio.
    const pedidos = Array.isArray(body.items) ? body.items.slice(0, MAX_SERVICIOS + 1) : [{ servId: body.servId, opId: body.opId, empId: body.empId }];
    if (!pedidos.length || pedidos.length > MAX_SERVICIOS) throw new Fallo(400, `Puedes reservar hasta ${MAX_SERVICIOS} servicios por cita.`);
    if (previas.length && pedidos.length !== previas.length) throw new Fallo(409, 'Tu reserva cambió. Vuelve a abrir “Mis citas”.');
    const ev = body.eval && typeof body.eval === 'object' ? { largo: texto(body.eval.largo, 20), tipo: texto(body.eval.tipo, 20), previo: !!body.eval.previo } : null;
    const grupo = previas.length ? (previas[0].grupo || '') : (pedidos.length > 1 ? nuevoId('g') : '');
    // Cada servicio empieza a su hora (items[i].hora, p. ej. varias personas a la vez) o, si no la trae, justo después del
    // anterior (formato antiguo). Al cambiar de fecha sin horas propias se conserva la distancia entre los servicios.
    const base = toMin(hora);
    let ini = base;
    const citas = [];
    for (let i = 0; i < pedidos.length; i++) {
      const pd = pedidos[i] || {}, prev = previas[i];
      if (pd.hora != null && pd.hora !== '') {
        const ph = texto(pd.hora, 5);
        if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(ph) || toMin(ph) % 15 || toMin(ph) < base) throw new Fallo(400, 'Elige uno de los horarios de la lista.');
        ini = toMin(ph);
      } else if (prev) ini = base + toMin(prev.hora) - toMin(previas[0].hora);
      const servId = prev ? prev.servId : texto(pd.servId, 60), opId = prev ? prev.opId : texto(pd.opId, 60);
      const s = await uno(env, 'servicios', servId), o = s && (s.opciones || []).find(x => x.id === opId);
      if (!s || !o || s.activo === false) throw new Fallo(409, 'Ese servicio ya no está disponible.');
      const e = await uno(env, 'empleados', texto(pd.empId, 60));
      if (!e || e.activo === false || e.atiende === false || !puedeHacer(e, s)) throw new Fallo(409, 'Ese horario se acaba de ocupar. Elige otro.');
      const turno = (await lista(env, 'turnos', `AND json_extract(data, '$.empId') = ? AND json_extract(data, '$.fecha') = ?`, e.id, fecha))[0];
      const trabaja = turno ? turno.on : (e.dias || []).includes(diaSemana(fecha));
      const extra = prev ? 0 : extraEval(s, ev);
      const dur = prev ? (+prev.dur || +o.duracion || 30) : (+o.duracion || 30) + extra, fin = ini + dur;
      if (!trabaja || ini < Math.max(toMin(hm(e.inicio) ? e.inicio : dia.abre), toMin(dia.abre)) || fin > Math.min(toMin(hm(e.fin) ? e.fin : dia.cierra), toMin(dia.cierra))) throw new Fallo(409, 'Ese horario ya no está disponible. Elige otro.');
      const hhmm = String(Math.floor(ini / 60)).padStart(2, '0') + ':' + String(ini % 60).padStart(2, '0');
      citas.push(prev
        ? { ...prev, fecha, hora: hhmm, empId: e.id, estado: 'Pendiente' }
        : { id: nuevoId('a'), clienteId: t.cid, servId: s.id, opId: o.id, empId: e.id, fecha, hora: hhmm, dur, durBase: +o.duracion || 30, extra, estado: 'Pendiente', origen: 'Portal', nota: i ? '' : texto(body.nota, 300), ...(grupo ? { grupo, orden: i + 1 } : {}), ...(ev && evaluable(s) ? { eval: ev } : {}) });
      ini = fin;
    }
    // Una misma profesional no puede tener dos servicios de esta reserva que se crucen (al cambiar de fecha, el control
    // atómico de abajo ignora las citas del propio grupo, así que se revisa aquí)
    const cruzan = (a, b) => a.empId === b.empId && toMin(a.hora) < toMin(b.hora) + b.dur && toMin(b.hora) < toMin(a.hora) + a.dur;
    if (citas.some((a, i) => citas.some((b, j) => j < i && cruzan(a, b)))) throw new Fallo(409, 'Ese horario ya no está disponible. Elige otro.');
    // Fotos de referencia (opcionales, máx. 2, se guardan aparte para no cargar el panel)
    const stmts = [];
    if (!previas.length && Array.isArray(body.fotos) && body.fotos.length) {
      const ids = [];
      for (const f of body.fotos.slice(0, 2)) {
        if (typeof f !== 'string' || !/^data:image\/(jpeg|png|webp);base64,/.test(f) || f.length > 900000) throw new Fallo(400, 'Una de las fotos no es válida o es muy pesada.');
        const id = nuevoId('f'); ids.push(id);
        stmts.push(env.DB.prepare('INSERT INTO fotos (id, clienteId, data, creado) VALUES (?, ?, ?, ?)').bind(id, t.cid, f, Date.now()));
      }
      citas[0].fotos = ids;
    }
    const ignorar = JSON.stringify(previas.map(x => x.id)), ts = Date.now();
    for (const c of citas) { const a = toMin(c.hora); stmts.push(env.DB.prepare(RESERVA).bind(c.id, JSON.stringify(c), ts, c.empId, fecha, a, a + c.dur, ignorar)); }
    const m = aviso(cli, previas.length ? 'Cambio' : 'Confirmación', body.aviso);
    if (m) stmts.push(guardar(env, 'mensajes', m));
    stmts.push(env.DB.prepare('DELETE FROM fotos WHERE creado < ?').bind(Date.now() - 180 * 864e5)); // las fotos viejas (6 meses) se limpian solas
    try { await env.DB.batch(stmts); }
    catch (e) { if (/NOT NULL/i.test(String(e && e.message))) throw new Fallo(409, 'Ese horario se acaba de ocupar. Elige otro.'); throw e; }
    return { cita: citas[0], grupo: citas.map(c => c.id), ...(await paquete(env, t.cid)) };
  },
  'POST cliente/cancelar': async ({ env, req, body }) => {
    const t = await exigirCliente(env, req);
    await exigirAprobada(env, t.cid);
    const ct = await uno(env, 'citas', texto(body.id, 120));
    if (!ct || ct.clienteId !== t.cid) throw new Fallo(404, 'No encontramos esa cita.');
    if (ct.estado === 'Pendiente' || ct.estado === 'Confirmada') {
      const grupo = ct.grupo ? (await lista(env, 'citas', `AND json_extract(data, '$.grupo') = ? AND json_extract(data, '$.clienteId') = ?`, ct.grupo, t.cid)).filter(x => x.estado === 'Pendiente' || x.estado === 'Confirmada') : [ct];
      const stmts = grupo.map(x => guardar(env, 'citas', { ...x, estado: 'Cancelada' }));
      const m = aviso(await uno(env, 'clientes', t.cid), 'Cancelación', body.aviso); if (m) stmts.push(guardar(env, 'mensajes', m));
      await env.DB.batch(stmts);
    }
    return paquete(env, t.cid);
  },
  'POST cliente/perfil': async ({ env, req, body }) => {
    const t = await exigirCliente(env, req), T = hoy();
    await exigirAprobada(env, t.cid);
    const cli = await uno(env, 'clientes', t.cid);
    const n = { ...cli }, stmts = [];
    if ('nombre' in body) { n.nombre = texto(body.nombre, 80); if (!n.nombre) throw new Fallo(400, 'Escribe tu nombre.', 'pp-nombre'); }
    if ('email' in body) { n.email = texto(body.email, 120); if (n.email && !emailOk(n.email)) throw new Fallo(400, 'Revisa tu correo.', 'pp-email'); }
    if ('cumple' in body) { const c = texto(body.cumple, 10); n.cumple = /^\d{4}-\d{2}-\d{2}$/.test(c) ? c.slice(5) : ''; }
    if ('avisos' in body) n.avisos = !!body.avisos;
    if ('promos' in body && !!body.promos !== !!cli.promos) { n.promos = !!body.promos; n.promosFecha = T; }
    if ('telefono' in body) {
      const tel = texto(body.telefono, 20).replace(/\D/g, '');
      if (!telOk(tel)) throw new Fallo(400, 'Tu celular debe tener 9 dígitos y empezar con 9.', 'pp-tel');
      if (tel !== cli.telefono) {
        const otro = await clientePorTelefono(env, tel), otraCuenta = await env.DB.prepare('SELECT clienteId FROM cuentas WHERE telefono = ?').bind(tel).first();
        if ((otro && otro.id !== cli.id) || (otraCuenta && otraCuenta.clienteId !== cli.id)) throw new Fallo(409, 'Ese celular pertenece a otra cuenta.', 'pp-tel');
        n.telefono = tel; stmts.push(env.DB.prepare('UPDATE cuentas SET telefono = ? WHERE clienteId = ?').bind(tel, cli.id));
      }
    }
    stmts.push(guardar(env, 'clientes', n));
    await env.DB.batch(stmts);
    return paquete(env, t.cid);
  },
};

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (!url.pathname.startsWith('/api/')) return env.ASSETS ? env.ASSETS.fetch(req) : new Response('API del Mi Salón', { status: 404 });
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: { ...CABECERAS_API, ...CORS } });
    try {
      if (!env.DB) throw new Fallo(500, 'Falta conectar la base de datos (binding DB).');
      const ruta = RUTAS[req.method + ' ' + url.pathname.slice(5).replace(/\/+$/, '')];
      if (!ruta) throw new Fallo(404, 'Esta dirección no existe.');
      await prepararEsquema(env);
      let body = {};
      if (req.method === 'POST') { const t = await req.text(); if (t.length > 8e6) throw new Fallo(413, 'El envío es demasiado grande.'); body = t ? JSON.parse(t) : {}; if (!body || typeof body !== 'object') body = {}; }
      return resp(await ruta({ req, env, url, body, ip: req.headers.get('cf-connecting-ip') || 'local' }));
    } catch (e) {
      if (e instanceof Fallo) return resp({ error: e.message, ...(e.campo ? { campo: e.campo } : {}) }, e.status);
      if (e instanceof SyntaxError) return resp({ error: 'La solicitud llegó incompleta. Intenta de nuevo.' }, 400);
      console.error(e && e.stack || e);
      return resp({ error: 'Algo falló en el servidor. Intenta de nuevo en un momento.' }, 500);
    }
  },
};
