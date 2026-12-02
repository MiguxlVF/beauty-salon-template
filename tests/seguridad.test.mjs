// Server security rules: attempt limits under parallel requests, client sessions after a password change,
// and role checks on admin/sync. Usage: node --no-warnings tests/seguridad.test.mjs _worker.js (Node >= 22.5)
import { pathToFileURL } from 'node:url';
import { copyFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { client } from './d1.mjs';

const dir = mkdtempSync(join(tmpdir(), 'salon-seg-')), tmpWorker = join(dir, 'worker.mjs');
copyFileSync(process.argv[2], tmpWorker);
let fails = 0;
const check = (name, cond, info = '') => { if (!cond) fails++; console.log(`${cond ? 'PASS' : 'FAIL'} ${name}${cond ? '' : '  ' + JSON.stringify(info)}`); };
const { call, env } = await client(pathToFileURL(tmpWorker).href);
// Counts D1 round trips (each first/all/run and each batch is one), to keep sync inside the Free plan limits
let viajes = 0;
{ const prep = env.DB.prepare.bind(env.DB), batch = env.DB.batch.bind(env.DB);
  const envolver = s => ({ ...s, bind: (...b) => envolver(s.bind(...b)), first: () => (viajes++, s.first()), all: () => (viajes++, s.all()), run: () => (viajes++, s.run()), _run: s._run });
  env.DB.prepare = sql => envolver(prep(sql)); env.DB.batch = list => (viajes++, batch(list)); }
const owner = (await call('POST', 'admin/configurar', { ip: '9.9.9.9', body: { pin: '123456', nombre: 'Dueña' } })).body.token;

/* ---------- Attempt limit (6 wrong PINs per IP every 15 minutes) ---------- */
{
  const rs = await Promise.all(Array.from({ length: 30 }, (_, i) => call('POST', 'admin/entrar', { ip: '5.5.5.5', body: { uid: 'u-dueno', pin: String(200000 + i) } })));
  const n401 = rs.filter(x => x.status === 401).length, n429 = rs.filter(x => x.status === 429).length;
  check('parallel wrong PINs: at most 6 are checked, the rest get 429', n401 <= 6 && n401 + n429 === 30, { n401, n429 });
  const ok = await call('POST', 'admin/entrar', { ip: '5.5.5.5', body: { uid: 'u-dueno', pin: '123456' } });
  check('blocked IP stays blocked even with the right PIN', ok.status === 429, ok);
}
{
  const rs = await Promise.all(Array.from({ length: 20 }, (_, i) => call('POST', 'cliente/entrar', { ip: '6.6.6.6', body: { usuario: '999999999', pass: 'x' + i } })));
  const n429 = rs.filter(x => x.status === 429).length;
  check('parallel client logins: at most 8 are checked, the rest get 429', n429 >= 12, { n429, st: rs.map(x => x.status) });
}
{ // previous behavior: 6 sequential failures block the 7th attempt; other IPs are not affected
  const st = [];
  for (let i = 0; i < 7; i++) st.push((await call('POST', 'admin/entrar', { ip: '7.7.7.7', body: { uid: 'u-dueno', pin: String(300000 + i) } })).status);
  check('sequential: 6 x 401 then 429', st.slice(0, 6).every(s => s === 401) && st[6] === 429, st);
  const other = await call('POST', 'admin/entrar', { ip: '7.7.7.8', body: { uid: 'u-dueno', pin: '123456' } });
  check('another IP still signs in', other.status === 200 && !!other.body.token, other);
}
{ // a successful sign-in clears the failures
  for (let i = 0; i < 5; i++) await call('POST', 'admin/entrar', { ip: '8.8.8.1', body: { uid: 'u-dueno', pin: String(400000 + i) } });
  const ok = await call('POST', 'admin/entrar', { ip: '8.8.8.1', body: { uid: 'u-dueno', pin: '123456' } });
  const after = [];
  for (let i = 0; i < 6; i++) after.push((await call('POST', 'admin/entrar', { ip: '8.8.8.1', body: { uid: 'u-dueno', pin: String(500000 + i) } })).status);
  check('success clears the counter: 6 more wrong PINs are checked', ok.status === 200 && after.every(s => s === 401), { ok: ok.status, after });
}
{ // signing in with one's own account does not reset the counter for another user
  const lista = (await call('POST', 'admin/usuarios/guardar', { token: owner, body: { nombre: 'Atacante Uno', rol: 'empleado', pin: '246802' } })).body.usuarios;
  const propia = lista.find(u => u.nombre === 'Atacante Uno').id, st = [], st2 = [];
  for (let round = 0; round < 3; round++) {
    for (let i = 0; i < 3; i++) st.push((await call('POST', 'admin/entrar', { ip: '8.8.8.9', body: { uid: 'u-dueno', pin: String(700000 + round * 10 + i) } })).status);
    await call('POST', 'admin/entrar', { ip: '8.8.8.9', body: { uid: propia, pin: '246802' } }); // the attacker signs in as itself
  }
  check('own successful panel sign-ins do not reset the owner PIN counter (7th guess -> 429)', st.slice(0, 6).every(s => s === 401) && st.slice(6).every(s => s === 429), st);
  await call('POST', 'cliente/registro', { ip: '8.8.8.10', body: { nombre: 'Victima Dos', telefono: '987654320', pass: 'victima123' } });
  await call('POST', 'cliente/registro', { ip: '8.8.8.10', body: { nombre: 'Atacante Dos', telefono: '987654321', pass: 'propia1234' } });
  for (let round = 0; round < 3; round++) {
    for (let i = 0; i < 4; i++) st2.push((await call('POST', 'cliente/entrar', { ip: '8.8.8.10', body: { usuario: '987654320', pass: 'mala' + round + i } })).status);
    await call('POST', 'cliente/entrar', { ip: '8.8.8.10', body: { usuario: '987654321', pass: 'propia1234' } });
  }
  check('own successful client sign-ins do not reset another client\'s counter (9th guess -> 429)', st2.slice(0, 8).every(s => s === 401) && st2.slice(8).every(s => s === 429), st2);
}
{ // changing the PIN does not leave attempts behind
  const t = (await call('POST', 'admin/entrar', { ip: '8.8.8.2', body: { uid: 'u-dueno', pin: '123456' } })).body.token;
  let tok = t, pin = '123456';
  for (let i = 0; i < 7; i++) { const nuevo = String(600000 + i); const r = await call('POST', 'admin/pin', { ip: '8.8.8.2', token: tok, body: { actual: pin, nuevo } }); if (r.status !== 200) { check('7 PIN changes in a row are not blocked', false, r); break; } tok = r.body.token; pin = nuevo; }
  const back = await call('POST', 'admin/pin', { ip: '8.8.8.2', token: tok, body: { actual: pin, nuevo: '123456' } });
  check('PIN changes keep working and the PIN is restored', back.status === 200, back);
}

/* ---------- Client sessions end when the password changes ---------- */
{
  const reg = await call('POST', 'cliente/registro', { ip: '3.3.3.1', body: { nombre: 'Bea Ruiz', telefono: '922222222', pass: 'secretaB1' } });
  check('registration token works', (await call('GET', 'cliente/yo', { token: reg.body.token })).status === 200);
  const ownerNow = (await call('POST', 'admin/entrar', { ip: '9.9.9.8', body: { uid: 'u-dueno', pin: '123456' } })).body.token; // the PIN block above rotated the owner's sessions
  const tmp = await call('POST', 'admin/clave-cliente', { token: ownerNow, body: { clienteId: reg.body.cliente.id } });
  const old = await call('GET', 'cliente/yo', { token: reg.body.token });
  check('temporary password ends the old client session (401)', tmp.status === 200 && old.status === 401, { tmp: tmp.status, old: old.status });
  const login = await call('POST', 'cliente/entrar', { ip: '3.3.3.2', body: { usuario: '922222222', pass: tmp.body.temporal } });
  check('the temporary password signs in and its token works', login.status === 200 && (await call('GET', 'cliente/yo', { token: login.body.token })).status === 200, login);
  const ch = await call('POST', 'cliente/clave', { ip: '3.3.3.2', token: login.body.token, body: { actual: tmp.body.temporal, nueva: 'nuevaClave9' } });
  check('password change returns a fresh token', ch.status === 200 && typeof ch.body.token === 'string', ch);
  const before = await call('GET', 'cliente/yo', { token: login.body.token });
  const fresh = await call('GET', 'cliente/yo', { token: ch.body.token });
  check('after the change the previous token gets 401 and the fresh one works', before.status === 401 && fresh.status === 200, { before: before.status, fresh: fresh.status });
  const wrong = await call('POST', 'cliente/clave', { ip: '3.3.3.2', token: ch.body.token, body: { actual: 'nope-nope', nueva: 'otraClave9' } });
  const still = await call('GET', 'cliente/yo', { token: ch.body.token });
  check('a wrong current password (400) keeps the session', wrong.status === 400 && still.status === 200, { wrong: wrong.status, still: still.status });
}

/* ---------- admin/sync applies the role of the signed-in user ---------- */
const own = (await call('POST', 'admin/entrar', { ip: '10.0.0.1', body: { uid: 'u-dueno', pin: '123456' } })).body.token;
const usuarios = (await call('POST', 'admin/usuarios/guardar', { token: own, body: { nombre: 'Empleada Uno', rol: 'empleado', pin: '654321' } })).body.usuarios;
const empUid = usuarios.find(u => u.nombre === 'Empleada Uno').id;
const emp = (await call('POST', 'admin/entrar', { ip: '10.0.0.2', body: { uid: empUid, pin: '654321' } })).body.token;
const sync = (token, body, extra) => call('POST', 'admin/sync', { token, body, extra });
const fila = async (c, i) => { const r = await call('GET', 'admin/todo', { token: own }); const f = r.body.filas.find(x => x[0] === c && x[1] === i); return f ? f[2] : null; };
const J = o => JSON.stringify(o);
{
  await sync(own, { up: [{ c: 'bitacora', i: 'b1', d: J({ id: 'b1', accion: 'Anuló una venta' }) }] });
  const r1 = await sync(emp, { up: [{ c: 'bitacora', i: 'b1', d: J({ id: 'b1', accion: 'Nada' }) }, { c: 'bitacora', i: 'b2', d: J({ id: 'b2', accion: 'Registró una venta' }) }] });
  check('history: an existing entry cannot be rewritten (request still accepted)', r1.status === 200 && (await fila('bitacora', 'b1')).accion === 'Anuló una venta', { st: r1.status, b1: await fila('bitacora', 'b1') });
  check('history: new entries are still added', (await fila('bitacora', 'b2'))?.accion === 'Registró una venta');
  const r2 = await sync(own, { up: [{ c: 'bitacora', i: 'b1', d: J({ id: 'b1', accion: 'Otra cosa' }) }], del: [{ c: 'bitacora', i: 'b2' }] });
  check('history: not even the owner rewrites or deletes entries through sync', r2.status === 200 && (await fila('bitacora', 'b1')).accion === 'Anuló una venta' && (await fila('bitacora', 'b2')) !== null, { st: r2.status });
}
{
  const reg = await call('POST', 'cliente/registro', { ip: '10.0.0.3', body: { nombre: 'Ana Pérez', telefono: '911111111', pass: 'secretaA1' } });
  const cid = reg.body.cliente.id;
  const r1 = await sync(emp, { del: [{ c: 'clientes', i: cid }] });
  const yo1 = await call('GET', 'cliente/yo', { token: reg.body.token });
  check('employee without "Eliminar clientes" cannot delete a client (403), client and portal account remain', r1.status === 403 && (await fila('clientes', cid)) !== null && yo1.status === 200, { st: r1.status, yo: yo1.status });
  const nuevo = { id: 'k-emp1', nombre: 'Luz Díaz', telefono: '944444444', alta: '2026-11-30' };
  const r2 = await sync(emp, { up: [{ c: 'clientes', i: nuevo.id, d: J(nuevo) }, { c: 'clientes', i: cid, d: J({ ...reg.body.cliente, preferencias: 'Tinte 6.0' }) }] });
  check('employee can still create and edit clients', r2.status === 200 && (await fila('clientes', 'k-emp1'))?.nombre === 'Luz Díaz' && (await fila('clientes', cid))?.preferencias === 'Tinte 6.0', { st: r2.status });
  const aj = (await fila('ajustes', 'main')) || {};
  await sync(own, { up: [{ c: 'ajustes', i: 'main', d: J({ ...aj, permisos: { empleado: { clientes_borrar: true } } }) }] });
  const r3 = await sync(emp, { del: [{ c: 'clientes', i: 'k-emp1' }] });
  check('employee granted "Eliminar clientes" by the owner can delete', r3.status === 200 && (await fila('clientes', 'k-emp1')) === null, { st: r3.status });
  const r4 = await sync(own, { del: [{ c: 'clientes', i: cid }] });
  check('owner deletes a client and its portal account (previous behavior)', r4.status === 200 && (await call('GET', 'cliente/yo', { token: reg.body.token })).status === 401, { st: r4.status });
}
{ // Money records, per-section permissions and salon settings
  const adm = await (async () => { await call('POST', 'admin/usuarios/guardar', { token: own, body: { nombre: 'Admin Uno', rol: 'admin', pin: '777777' } }); const u = (await call('GET', 'admin/usuarios', { token: own })).body.usuarios.find(x => x.rol === 'admin'); return (await call('POST', 'admin/entrar', { ip: '10.0.0.4', body: { uid: u.id, pin: '777777' } })).body.token; })();
  const aut = (await call('POST', 'admin/autorizar', { ip: '10.0.0.5', token: emp, body: { uid: 'u-dueno', pin: '123456' } })).body.token;
  const v1 = { id: 'v1', fecha: '2026-11-30', clienteId: 'k1', items: [{ servId: 's1', precio: 120 }], total: 120, pagos: [{ metodo: 'Efectivo', monto: 60, fecha: '2026-11-30' }], estado: 'Pendiente' };
  const v0 = { id: 'v0', fecha: '2025-01-10', clienteId: 'k1', items: [{ servId: 's1', precio: 80 }], total: 80, metodo: 'Yape', pagado: 80 };
  const g1 = { id: 'g1', fecha: '2026-11-29', categoria: 'Insumos', monto: 50 };
  const e1 = { id: 'e1', nombre: 'Rosa', sueldo: 1200, comision: 10 };
  const s1 = { id: 's1', nombre: 'Corte', opciones: [{ id: 'o1', nombre: 'Dama', precio: 35, usa: [{ prod: 'p1', cant: 1 }] }] };
  const p1 = { id: 'p1', nombre: 'Shampoo', stock: 10 };
  const aj0 = (await fila('ajustes', 'main')) || {};
  const ajBase = { ...aj0, horario: [{ abierto: true, abre: '09:00', cierra: '20:00' }], recordatorio24: true, salon: { nombre: 'Mi Salón' } };
  await sync(own, { up: [['ventas', v1], ['ventas', v0], ['gastos', g1], ['empleados', e1], ['servicios', s1], ['productos', p1], ['ajustes', { ...ajBase, id: undefined }]].map(([c, o]) => ({ c, i: c === 'ajustes' ? 'main' : o.id, d: J(o) })) });

  // Legitimate employee flows must keep working
  const venta = { id: 'v2', fecha: '2026-11-30', clienteId: 'k-n', items: [{ servId: 's1', precio: 35 }], total: 35, pagos: [{ metodo: 'Yape', monto: 35, fecha: '2026-11-30' }], estado: 'Pagado' };
  const rv = await sync(emp, { up: [{ c: 'ventas', i: 'v2', d: J(venta) }, { c: 'movimientos', i: 'm2', d: J({ id: 'm2', prod: 'p1', cant: -1, ventaId: 'v2' }) }, { c: 'productos', i: 'p1', d: J({ ...p1, stock: 9 }) }, { c: 'clientes', i: 'k-n', d: J({ id: 'k-n', nombre: 'Nueva Clienta', telefono: '955555555' }) }, { c: 'citas', i: 'a1', d: J({ id: 'a1', clienteId: 'k-n', estado: 'Completada', cobrada: true, ventaId: 'v2' }) }, { c: 'mensajes', i: 'w1', d: J({ id: 'w1', clienteId: 'k-n', texto: 'Hola' }) }] });
  check('employee: a new sale with stock, movement, client, appointment and message is saved', rv.status === 200 && (await fila('ventas', 'v2'))?.total === 35 && (await fila('productos', 'p1'))?.stock === 9, { st: rv.status, body: rv.body });
  const abono = { ...v1, pagos: [...v1.pagos, { metodo: 'Plin', monto: 60, fecha: '2026-11-30' }], estado: 'Pagado' };
  const ra = await sync(emp, { up: [{ c: 'ventas', i: 'v1', d: J(abono) }] });
  check('employee: charging the balance appends a payment and changes the state', ra.status === 200 && (await fila('ventas', 'v1'))?.pagos.length === 2 && (await fila('ventas', 'v1'))?.estado === 'Pagado', { st: ra.status, body: ra.body });
  const legacy = { ...v0, pagos: [{ metodo: 'Yape', monto: 80, fecha: '2025-01-10' }], estado: 'Pagado' };
  const rl = await sync(emp, { up: [{ c: 'ventas', i: 'v0', d: J(legacy) }] });
  check('employee: an old sale without a payment list gets one the first time', rl.status === 200 && (await fila('ventas', 'v0'))?.pagos.length === 1, { st: rl.status, body: rl.body });
  const same = await sync(emp, { up: [{ c: 'ventas', i: 'v1', d: J(abono) }] });
  check('employee: re-sending a sale unchanged is accepted', same.status === 200, same);

  // Attacks
  const t1 = await sync(emp, { up: [{ c: 'ventas', i: 'v1', d: J({ ...abono, total: 1, items: [{ servId: 's1', precio: 1 }] }) }] });
  check('employee cannot change the items or total of a registered sale (403)', t1.status === 403 && (await fila('ventas', 'v1'))?.total === 120, { st: t1.status });
  const t2 = await sync(emp, { up: [{ c: 'ventas', i: 'v1', d: J({ ...abono, pagos: [{ metodo: 'Efectivo', monto: 1, fecha: '2026-11-30' }, abono.pagos[1]] }) }] });
  check('employee cannot rewrite a payment already recorded (403)', t2.status === 403 && (await fila('ventas', 'v1'))?.pagos[0].monto === 60, { st: t2.status });
  const t3 = await sync(own, { up: [{ c: 'ventas', i: 'v1', d: J({ ...abono, total: 1 }) }] });
  check('even the owner needs the authorization code to change a sale (403)', t3.status === 403, t3);
  const t4 = await sync(own, { up: [{ c: 'ventas', i: 'v1', d: J({ ...abono, total: 110 }) }] }, { 'x-autorizacion': aut });
  check('with the authorization code the change goes through (backup restore path)', t4.status === 200 && (await fila('ventas', 'v1'))?.total === 110, { st: t4.status, body: t4.body });
  const t5 = await sync(emp, { up: [{ c: 'empleados', i: 'e1', d: J({ ...e1, sueldo: 9000 }) }] });
  check('employee cannot change salaries (403)', t5.status === 403 && (await fila('empleados', 'e1'))?.sueldo === 1200, { st: t5.status });
  const t6 = await sync(emp, { up: [{ c: 'servicios', i: 's1', d: J({ ...s1, opciones: [{ ...s1.opciones[0], precio: 1 }] }) }] });
  check('employee cannot change prices (403)', t6.status === 403 && (await fila('servicios', 's1'))?.opciones[0].precio === 35, { st: t6.status });
  const t7 = await sync(emp, { up: [{ c: 'gastos', i: 'g9', d: J({ id: 'g9', monto: 500 }) }] });
  check('employee cannot record expenses (403)', t7.status === 403 && (await fila('gastos', 'g9')) === null, { st: t7.status });
  const t8 = await sync(adm, { up: [{ c: 'gastos', i: 'g1', d: J({ ...g1, monto: 5 }) }] });
  const t8b = await sync(adm, { up: [{ c: 'gastos', i: 'g1', d: J({ ...g1, monto: 45 }) }] }, { 'x-autorizacion': aut });
  check('admin changes a registered expense only with the code', t8.status === 403 && t8b.status === 200 && (await fila('gastos', 'g1'))?.monto === 45, { t8: t8.status, t8b: t8b.status });
  const t9 = await sync(adm, { up: [{ c: 'gastos', i: 'g2', d: J({ id: 'g2', monto: 30 }) }, { c: 'empleados', i: 'e1', d: J({ ...e1, comision: 12 }) }] });
  check('admin still records new expenses and edits the team', t9.status === 200 && (await fila('empleados', 'e1'))?.comision === 12, { st: t9.status, body: t9.body });

  const t10 = await sync(emp, { up: [{ c: 'productos', i: 'p1', d: J({ ...p1, stock: 9, costo: 1 }) }] });
  const t11 = await sync(emp, { up: [{ c: 'productos', i: 'p7', d: J({ id: 'p7', nombre: 'Falso', stock: 99 }) }] });
  check('employee without Inventario changes only stock: not the cost (403) nor new products (403)', t10.status === 403 && t11.status === 403 && (await fila('productos', 'p1'))?.costo === undefined && (await fila('productos', 'p7')) === null, { t10: t10.status, t11: t11.status });

  // Verifier findings (correction round)
  const neg = await sync(emp, { up: [{ c: 'ventas', i: 'v2', d: J({ ...venta, pagos: [...venta.pagos, { metodo: 'Efectivo', monto: -35, fecha: '2026-11-30' }] }) }] });
  check('a negative or zero payment cannot be appended (403)', neg.status === 403 && (await fila('ventas', 'v2')).pagos.length === 1, { st: neg.status });
  const vL = { id: 'vL', fecha: '2025-02-01', clienteId: 'k1', items: [{ servId: 's1', precio: 50 }], total: 50, metodo: 'Efectivo', estado: 'Pagado' };
  await sync(own, { up: [{ c: 'ventas', i: 'vL', d: J(vL) }] });
  const l1 = await sync(emp, { up: [{ c: 'ventas', i: 'vL', d: J({ ...vL, estado: 'Pendiente' }) }] });
  const l2 = await sync(emp, { up: [{ c: 'ventas', i: 'vL', d: J({ ...vL, pagos: [] }) }] });
  check('an old paid sale cannot be turned unpaid (403 for state change and for empty payments)', l1.status === 403 && l2.status === 403 && (await fila('ventas', 'vL')).estado === 'Pagado' && !('pagos' in (await fila('ventas', 'vL'))), { l1: l1.status, l2: l2.status });
  const dp = await sync(emp, { del: [{ c: 'productos', i: 'p1' }] });
  check('employee without Inventario cannot delete products (403)', dp.status === 403 && (await fila('productos', 'p1')) !== null, { st: dp.status });
  const da = await sync(emp, { del: [{ c: 'ajustes', i: 'main' }] });
  check('deleting the salon settings is ignored', da.status === 200 && (await fila('ajustes', 'main'))?.salon?.nombre === 'Mi Salón', { st: da.status });
  const hp = { empId: 'e1', monto: 1200, fecha: '2026-11-30' }, hc = { fecha: '2026-11-30', efectivo: 300 };
  await sync(own, { up: [{ c: 'pagos', i: 'hpago1', d: J(hp) }, { c: 'cierres', i: 'hcierre1', d: J(hc) }] });
  await sync(own, { up: [{ c: 'ajustes', i: 'main', d: J({ ...(await fila('ajustes', 'main')), permisos: { empleado: { empleados: true, finanzas: true } } }) }] });
  const hd = await sync(emp, { del: [{ c: 'pagos', i: 'hpago1' }] }), hd2 = await sync(emp, { del: [{ c: 'cierres', i: 'hcierre1' }] });
  check('salary payments and cash closings need the code to be deleted (403)', hd.status === 403 && hd2.status === 403 && (await fila('pagos', 'hpago1')) !== null && (await fila('cierres', 'hcierre1')) !== null, { hd: hd.status, hd2: hd2.status });
  await sync(own, { up: [{ c: 'ajustes', i: 'main', d: J({ ...(await fila('ajustes', 'main')), permisos: {} }) }] });
  const p2 = { id: 'p2', nombre: 'Ampolla', stock: 4 };
  await sync(own, { up: [{ c: 'productos', i: 'p2', d: J(p2) }] }); await sync(own, { del: [{ c: 'productos', i: 'p2' }] });
  const v3 = { id: 'v3', fecha: '2026-11-30', clienteId: 'k1', items: [{ servId: 's1', precio: 35 }], total: 35, pagos: [{ metodo: 'Yape', monto: 35, fecha: '2026-11-30' }], estado: 'Pagado' };
  const rs = await sync(emp, { up: [{ c: 'ventas', i: 'v3', d: J(v3) }, { c: 'productos', i: 'p2', d: J({ ...p2, stock: 3 }) }] });
  check('a sale is kept when a product it uses was deleted on another device (stock change skipped)', rs.status === 200 && (await fila('ventas', 'v3')) !== null && (await fila('productos', 'p2')) === null, { st: rs.status, body: rs.body });
  const nul = await sync(emp, { up: [{ c: 'ventas', i: 'vx', d: 'null' }, { c: 'movimientos', i: 'mx', d: '[1]' }] });
  check('records that are not objects are refused (400)', nul.status === 400 && (await fila('ventas', 'vx')) === null, { st: nul.status });
  await sync(own, { del: [{ c: 'ventas', i: 'v3' }] }, { 'x-autorizacion': aut });
  const re = await sync(emp, { up: [{ c: 'ventas', i: 'v3', d: J({ ...v3, total: 999 }) }] });
  const re2 = await sync(emp, { up: [{ c: 'ventas', i: 'v3', d: J(v3) }] });
  check('an annulled sale is not re-created with other content (403), an identical restore works', re.status === 403 && re2.status === 200 && (await fila('ventas', 'v3'))?.total === 35, { re: re.status, re2: re2.status });
  await sync(own, { del: [{ c: 'ventas', i: 'v3' }] }, { 'x-autorizacion': aut });
  const rv2 = await sync(emp, { up: [{ c: 'ventas', i: 'v3', d: J({ ...v3, pagos: [...v3.pagos, { metodo: 'Efectivo', monto: 1, fecha: '2026-11-30' }] }) }] });
  const borradoV3 = env.DB.raw.prepare("SELECT borrado FROM registros WHERE col = 'ventas' AND id = 'v3'").get().borrado;
  check('an annulled sale cannot be revived by appending a payment (403, stays deleted)', rv2.status === 403 && borradoV3 === 1, { st: rv2.status, borradoV3 });
  await sync(emp, { up: [{ c: 'bitacora', i: 'b-fake', d: J({ id: 'b-fake', usuario: 'Dueña', uid: 'u-dueno', rol: 'dueno', accion: 'Autorizó' }) }] });
  const bf = await fila('bitacora', 'b-fake');
  check('a history entry is signed with the session user, not the one written by the device', bf && bf.uid === empUid && bf.rol === 'empleado' && bf.usuario === 'Empleada Uno', bf);
  const ventas15 = Array.from({ length: 15 }, (_, i) => ({ id: 'vq' + i, fecha: '2026-11-30', clienteId: 'k1', items: [{ servId: 's1', precio: 35 }], total: 35, pagos: [{ metodo: 'Yape', monto: 35 }], estado: 'Pagado' }));
  const ops = ventas15.flatMap((v, i) => [{ c: 'ventas', i: v.id, d: J(v) }, { c: 'movimientos', i: 'mq' + i, d: J({ id: 'mq' + i, prod: 'p1', cant: -1, ventaId: v.id }) }]).concat([{ c: 'productos', i: 'p1', d: J({ ...(await fila('productos', 'p1')), stock: 1 }) }]);
  viajes = 0; const rq = await sync(emp, { up: ops });
  check('15 offline sales sync in at most 10 D1 round trips', rq.status === 200 && viajes <= 10, { st: rq.status, viajes });

  // Salon settings: protected keys keep the server value instead of rejecting the whole batch
  const ajEmp = { ...ajBase, recordatorio24: false, horario: [{ abierto: false }], permisos: { empleado: { finanzas: true } }, salon: { nombre: 'Otro' } };
  const s9 = await sync(emp, { up: [{ c: 'ajustes', i: 'main', d: J(ajEmp) }] });
  const ajNow = await fila('ajustes', 'main');
  check('employee: reminder setting saved, salon data/schedule/permissions keep the server value, no 403', s9.status === 200 && ajNow.recordatorio24 === false && ajNow.horario[0].abierto === true && ajNow.salon.nombre === 'Mi Salón' && !(ajNow.permisos && ajNow.permisos.empleado && ajNow.permisos.empleado.finanzas), { st: s9.status, ajNow });
  const s10 = await sync(adm, { up: [{ c: 'ajustes', i: 'main', d: J({ ...ajNow, horario: [{ abierto: true, abre: '10:00', cierra: '19:00' }], permisos: { empleado: { finanzas: true } } }) }] });
  const ajAdm = await fila('ajustes', 'main');
  check('admin changes the schedule but not the permissions', s10.status === 200 && ajAdm.horario[0].abre === '10:00' && !(ajAdm.permisos && ajAdm.permisos.empleado && ajAdm.permisos.empleado.finanzas), { st: s10.status, ajAdm });
  const s11 = await sync(own, { up: [{ c: 'ajustes', i: 'main', d: J({ ...ajAdm, permisos: { ...(ajAdm.permisos || {}), empleado: { ...((ajAdm.permisos || {}).empleado || {}), inventario: true } } }) }] });
  check('owner changes permissions', s11.status === 200 && (await fila('ajustes', 'main')).permisos.empleado.inventario === true, { st: s11.status });
  const s12 = await sync(emp, { up: [{ c: 'servicios', i: 's1', d: J({ ...s1, opciones: [{ ...s1.opciones[0], usa: [] }] }) }, { c: 'productos', i: 'p9', d: J({ id: 'p9', nombre: 'Tinte', stock: 0 }) }] });
  check('employee granted Inventario can update the products a service uses', s12.status === 200 && (await fila('servicios', 's1'))?.opciones[0].usa.length === 0, { st: s12.status, body: s12.body });
}

/* ---------- Claiming a salon client by phone needs the salon's approval ---------- */
{
  const own2 = (await call('POST', 'admin/entrar', { ip: '11.0.0.1', body: { uid: 'u-dueno', pin: '123456' } })).body.token;
  const real = { id: 'kR', nombre: 'Carla Real', telefono: '966666666', email: 'carla@example.com', cumple: '05-04', alta: '2025-01-01', promos: false };
  await sync(own2, { up: [{ c: 'clientes', i: 'kR', d: J(real) }, { c: 'ventas', i: 'vR', d: J({ id: 'vR', clienteId: 'kR', fecha: '2026-10-01', items: [], total: 90, pagos: [{ metodo: 'Yape', monto: 90 }], estado: 'Pagado' }) }, { c: 'citas', i: 'aR', d: J({ id: 'aR', clienteId: 'kR', fecha: '2026-12-20', hora: '10:00', estado: 'Confirmada' }) }] });
  const reg = await call('POST', 'cliente/registro', { ip: '11.0.0.2', body: { nombre: 'Intruso Uno', telefono: '966666666', email: 'intruso@example.com', pass: 'intruso123', promos: true } });
  const c = reg.body.cliente || {};
  check('stranger with a known phone: account is pending and sees no salon data', reg.status === 200 && c.pendiente === true && c.nombre === 'Intruso Uno' && !c.email && !c.cumple && reg.body.ventas.length === 0 && reg.body.citas.length === 0, reg.body);
  const ficha = await fila('clientes', 'kR');
  check('the salon client record is not touched by the pending registration', ficha.email === 'carla@example.com' && ficha.promos === false && ficha.nombre === 'Carla Real', ficha);
  const yo = await call('GET', 'cliente/yo', { token: reg.body.token });
  check('pending account: cliente/yo stays limited', yo.status === 200 && yo.body.cliente.pendiente === true && yo.body.ventas.length === 0, yo.body);
  const res = await call('POST', 'cliente/reservar', { token: reg.body.token, body: { fecha: '2026-12-21', hora: '10:00', items: [] } });
  const per = await call('POST', 'cliente/perfil', { token: reg.body.token, body: { email: 'otro@example.com' } });
  const can = await call('POST', 'cliente/cancelar', { token: reg.body.token, body: { id: 'aR' } });
  check('pending account cannot book, edit the profile or cancel (403)', res.status === 403 && per.status === 403 && can.status === 403 && (await fila('citas', 'aR')).estado === 'Confirmada', { res: res.status, per: per.status, can: can.status });
  await sync(own2, { up: [{ c: 'clientes', i: 'kR', d: J({ ...(await fila('clientes', 'kR')), telefono: '944444444' }) }] });
  const yoTel = await call('GET', 'cliente/yo', { token: reg.body.token });
  await sync(own2, { up: [{ c: 'clientes', i: 'kR', d: J({ ...(await fila('clientes', 'kR')), telefono: '966666666' }) }] });
  check('pending account does not learn the client\'s new number if the salon changes it', yoTel.body.cliente.telefono === '966666666', yoTel.body.cliente);
  const ambiguo = await call('POST', 'admin/cuenta-pendiente', { token: emp, body: { clienteId: 'kR', aprobar: 'true' } });
  check('approve/reject needs an explicit true or false (400), the account stays pending', ambiguo.status === 400 && (await call('GET', 'cliente/yo', { token: reg.body.token })).body.cliente.pendiente === true, ambiguo);
  const lst = await call('GET', 'admin/cuentas-pendientes', { token: emp });
  const p = (lst.body.pendientes || []).find(x => x.clienteId === 'kR');
  check('the panel lists the pending account with both names', lst.status === 200 && p && p.nombre === 'Intruso Uno' && p.nombreSalon === 'Carla Real' && p.telefono === '966666666', lst.body);
  check('a client token cannot read the pending list (401)', (await call('GET', 'admin/cuentas-pendientes', { token: reg.body.token })).status === 401);
  const no = await call('POST', 'admin/cuenta-pendiente', { token: emp, body: { clienteId: 'kR', aprobar: false } });
  const after = await call('GET', 'cliente/yo', { token: reg.body.token });
  check('rejecting deletes the account (its session gets 401) and keeps the client record', no.status === 200 && after.status === 401 && (await fila('clientes', 'kR'))?.nombre === 'Carla Real', { no: no.status, after: after.status });
  const reg2 = await call('POST', 'cliente/registro', { ip: '11.0.0.3', body: { nombre: 'Carla Real', telefono: '966666666', email: 'carla@example.com', pass: 'carlaReal1', cumple: '1990-05-04' } });
  check('after a rejection the real client can register (pending again)', reg2.status === 200 && reg2.body.cliente.pendiente === true, reg2.body);
  const ok = await call('POST', 'admin/cuenta-pendiente', { token: emp, body: { clienteId: 'kR', aprobar: true } });
  const yo2 = await call('GET', 'cliente/yo', { token: reg2.body.token });
  check('approving gives the client her record and history', ok.status === 200 && yo2.status === 200 && !yo2.body.cliente.pendiente && yo2.body.cliente.email === 'carla@example.com' && yo2.body.ventas.length === 1 && yo2.body.citas.length === 1, yo2.body);
  check('approved: the pending list no longer has her', !((await call('GET', 'admin/cuentas-pendientes', { token: emp })).body.pendientes || []).some(x => x.clienteId === 'kR'));
  const per2 = await call('POST', 'cliente/perfil', { token: reg2.body.token, body: { avisos: true } });
  check('approved account can edit the profile again', per2.status === 200, per2);
  const nuevo = await call('POST', 'cliente/registro', { ip: '11.0.0.4', body: { nombre: 'Clienta Nueva', telefono: '977777777', pass: 'nueva12345' } });
  check('a phone the salon does not know registers without approval (previous behavior)', nuevo.status === 200 && !nuevo.body.cliente.pendiente && nuevo.body.cliente.nombre === 'Clienta Nueva', nuevo.body);
}

/* ---------- Login user list: names are public (the sign-in screen needs them), roles only with a session ---------- */
{
  const pub = await call('GET', 'admin/usuarios-acceso', { ip: '12.0.0.1' });
  check('without a session the list has names but no roles', pub.status === 200 && pub.body.usuarios.length > 0 && pub.body.usuarios.every(u => u.id && u.nombre && !('rol' in u)), pub.body);
  const bad = await call('GET', 'admin/usuarios-acceso', { ip: '12.0.0.1', token: 'x.y.z' });
  check('an invalid token gets the public list, not an error', bad.status === 200 && bad.body.usuarios.every(u => !('rol' in u)), bad);
  const own3 = (await call('POST', 'admin/entrar', { ip: '12.0.0.2', body: { uid: 'u-dueno', pin: '123456' } })).body.token; // earlier PIN changes rotated `owner`
  const priv = await call('GET', 'admin/usuarios-acceso', { ip: '12.0.0.1', token: own3 });
  check('with a panel session the list keeps roles (authorization picker uses them)', priv.status === 200 && priv.body.usuarios.some(u => u.rol === 'dueno'), priv.body);
}

rmSync(dir, { recursive: true, force: true });
console.log(fails ? `\n${fails} FAILED` : '\nALL PASS');
process.exitCode = fails ? 1 : 0;
