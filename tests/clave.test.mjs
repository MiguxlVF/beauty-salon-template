// Probes S3: POST cliente/clave and POST admin/clave-cliente against a real SQLite-backed D1 shim.
// Usage: node tests/clave.test.mjs _worker.js   (needs Node >= 22.5 for node:sqlite)
// Also covers: deletes of collections added after v7 (conteos) are ignored for clients that do not declare them.
import { pathToFileURL } from 'node:url';
import { copyFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { client } from './d1.mjs';

// the worker is an ES module with a .js name: load a temporary .mjs copy
const tmpWorker = join(mkdtempSync(join(tmpdir(), 'salon-')), 'worker.mjs');
copyFileSync(process.argv[2], tmpWorker);
const workerPath = pathToFileURL(tmpWorker).href;
const logs = [];
for (const k of ['log', 'error', 'warn', 'info']) { const o = console[k]; console[k] = (...a) => { logs.push(a.map(String).join(' ')); }; console['_' + k] = o; }
const out = (...a) => console._log(...a);
let fails = 0;
const check = (name, cond, info = '') => { if (!cond) fails++; out(`${cond ? 'PASS' : 'FAIL'} ${name}${cond ? '' : '  ' + JSON.stringify(info)}`); };

const { env, call } = await client(workerPath);
const hashOf = cid => env.DB.raw.prepare('SELECT hash FROM cuentas WHERE clienteId = ?').get(cid)?.hash;

// panel users
const conf = await call('POST', 'admin/configurar', { body: { pin: '123456', nombre: 'Dueña' } });
const tDueno = conf.body.token;
await call('POST', 'admin/usuarios/guardar', { token: tDueno, body: { nombre: 'Ana Admin', rol: 'admin', pin: '222222' } });
await call('POST', 'admin/usuarios/guardar', { token: tDueno, body: { nombre: 'Eva Emp', rol: 'empleado', pin: '333333' } });
const us = (await call('GET', 'admin/usuarios', { token: tDueno })).body.usuarios;
const admin = us.find(u => u.rol === 'admin'), emp = us.find(u => u.rol === 'empleado');
const tAdmin = (await call('POST', 'admin/entrar', { body: { uid: admin.id, pin: '222222' } })).body.token;
const tEmp = (await call('POST', 'admin/entrar', { body: { uid: emp.id, pin: '333333' } })).body.token;
check('setup tokens', tDueno && tAdmin && tEmp);

// clients
const A = await call('POST', 'cliente/registro', { ip: '9.9.9.1', body: { nombre: 'Ana Pérez', telefono: '911111111', pass: 'secretaA1' } });
const B = await call('POST', 'cliente/registro', { ip: '9.9.9.2', body: { nombre: 'Bea Ruiz', telefono: '922222222', pass: 'secretaB1' } });
const tA = A.body.token, tB = B.body.token, idA = A.body.cliente.id, idB = B.body.cliente.id;
check('setup clients', tA && tB && idA !== idB);

/* ---------- POST cliente/clave ---------- */
let r = await call('POST', 'cliente/clave', { body: { actual: 'secretaA1', nueva: 'nuevaA123' } });
check('clave: no token -> 401', r.status === 401, r);
r = await call('POST', 'cliente/clave', { token: tDueno, body: { actual: 'secretaA1', nueva: 'nuevaA123' } });
check('clave: panel token -> 401', r.status === 401, r);
r = await call('POST', 'cliente/clave', { token: tA + 'x', body: { actual: 'secretaA1', nueva: 'nuevaA123' } });
check('clave: tampered token -> 401', r.status === 401, r);

let hA = hashOf(idA), hB = hashOf(idB);
r = await call('POST', 'cliente/clave', { ip: '5.5.5.5', token: tA, body: { actual: 'mala-clave', nueva: 'nuevaA123' } });
check('clave: wrong current -> 400 (not 401)', r.status === 400 && r.body.campo === 'pn-actual' && r.body.error === 'La contraseña actual no coincide.', r);
check('clave: wrong current leaves hash identical', hashOf(idA) === hA);
r = await call('POST', 'cliente/clave', { ip: '5.5.5.5', token: tA, body: { actual: 'secretaA1', nueva: '1234567' } });
check('clave: 7-char new -> 400 pn-nueva', r.status === 400 && r.body.campo === 'pn-nueva', r);
r = await call('POST', 'cliente/clave', { ip: '5.5.5.5', token: tA, body: { actual: 'secretaA1', nueva: 'x'.repeat(201) } });
check('clave: 201-char new -> 400', r.status === 400, r);
r = await call('POST', 'cliente/clave', { ip: '5.5.5.5', token: tA, body: { actual: 12345678, nueva: 'nuevaA123' } });
check('clave: non-string current -> 400', r.status === 400, r);
r = await call('POST', 'cliente/clave', { ip: '5.5.5.5', token: tA, body: { actual: 'secretaB1', nueva: 'robadaB12', clienteId: idB, cid: idB } });
check('clave: A token + B password + B id -> 400', r.status === 400, r);
check('clave: B hash untouched by A requests', hashOf(idB) === hB);
check('clave: A hash untouched by rejected requests', hashOf(idA) === hA);

// rate limit: 8 failures per account per 15 min, then 429 (never 401). Counted per account, so a separate account is used here.
const regC = await call('POST', 'cliente/registro', { ip: '7.7.7.6', body: { nombre: 'Carla Límite', telefono: '955550001', pass: 'secretaC1' } });
const tC = regC.body.token, ipRL = '7.7.7.7'; let codes = [];
for (let i = 0; i < 9; i++) codes.push((await call('POST', 'cliente/clave', { ip: ipRL, token: tC, body: { actual: 'mala' + i, nueva: 'nuevaC123' } })).status);
check('clave: 8x400 then 429', codes.slice(0, 8).every(c => c === 400) && codes[8] === 429, codes);
r = await call('POST', 'cliente/clave', { ip: ipRL, token: tC, body: { actual: 'secretaC1', nueva: 'nuevaC123' } });
check('clave: correct password still blocked by 429 on that IP', r.status === 429, r);
r = await call('POST', 'cliente/clave', { ip: '7.7.7.8', token: tC, body: { actual: 'secretaC1', nueva: 'nuevaC123' } });
check('clave: the block follows the account to another IP', r.status === 429, r);
r = await call('POST', 'cliente/clave', { ip: ipRL, token: tC, body: { actual: 'secretaC1', nueva: 'corta' } });
check('clave: a too-short new password is a 400 that does not need an attempt', r.status === 400 && r.body.campo === 'pn-nueva', r);

r = await call('POST', 'cliente/clave', { ip: '5.5.5.6', token: tA, body: { actual: 'secretaA1', nueva: 'nuevaA123' } });
check('clave: correct current -> 200 ok', r.status === 200 && r.body.ok === true, r);
const hA2 = hashOf(idA);
check('clave: stored as pbkdf2, not plain', /^pbkdf2\$100000\$/.test(hA2) && !hA2.includes('nuevaA123'), hA2);
check('clave: B hash still untouched', hashOf(idB) === hB);
r = await call('POST', 'cliente/entrar', { ip: '6.6.6.1', body: { usuario: '911111111', pass: 'secretaA1' } });
check('clave: old password rejected at login', r.status === 401, r);
r = await call('POST', 'cliente/entrar', { ip: '6.6.6.1', body: { usuario: '911111111', pass: 'nuevaA123' } });
check('clave: new password accepted at login', r.status === 200, r.status);
r = await call('GET', 'cliente/yo', { token: tA });
out(`INFO old client token after password change -> ${r.status} (200 = sessions not revoked)`);

/* ---------- POST admin/clave-cliente ---------- */
r = await call('POST', 'admin/clave-cliente', { body: { clienteId: idB } });
check('temp: no token -> 401', r.status === 401, r);
r = await call('POST', 'admin/clave-cliente', { token: tB, body: { clienteId: idB } });
check('temp: client token -> 401', r.status === 401, r);
hB = hashOf(idB);
r = await call('POST', 'admin/clave-cliente', { token: tEmp, body: { clienteId: idB } });
check('temp: empleado -> 403', r.status === 403, r);
check('temp: empleado leaves hash identical', hashOf(idB) === hB);
r = await call('POST', 'admin/clave-cliente', { token: tAdmin, body: { clienteId: 'k-no-existe' } });
check('temp: unknown client -> 404', r.status === 404, r);
r = await call('POST', 'admin/clave-cliente', { token: tAdmin, body: { clienteId: { $ne: 1 } } });
check('temp: non-string id -> 404', r.status === 404, r);
r = await call('POST', 'admin/clave-cliente', { token: tAdmin, body: {} });
check('temp: missing id -> 404', r.status === 404, r);
check('temp: rejected calls leave hash identical', hashOf(idB) === hB);

r = await call('POST', 'admin/clave-cliente', { token: tAdmin, body: { clienteId: idB } });
const t1 = r.body.temporal;
check('temp: admin -> 200 with 10-char temp from alphabet', r.status === 200 && /^[abcdefghjkmnpqrstuvwxyz23456789]{10}$/.test(t1), r);
const hB2 = hashOf(idB);
check('temp: stored as pbkdf2, not plain', /^pbkdf2\$100000\$/.test(hB2) && !hB2.includes(t1));
check('temp: A untouched', hashOf(idA) === hA2);
r = await call('POST', 'cliente/entrar', { ip: '6.6.6.2', body: { usuario: '922222222', pass: 'secretaB1' } });
check('temp: previous password rejected', r.status === 401, r);
r = await call('POST', 'cliente/entrar', { ip: '6.6.6.2', body: { usuario: '922222222', pass: t1 } });
check('temp: temporary password logs in', r.status === 200, r.status);
r = await call('POST', 'admin/clave-cliente', { token: tDueno, body: { clienteId: idB } });
check('temp: dueño -> 200 and new temp differs', r.status === 200 && r.body.temporal !== t1, r);
r = await call('POST', 'cliente/entrar', { ip: '6.6.6.2', body: { usuario: '922222222', pass: t1 } });
check('temp: earlier temp no longer valid', r.status === 401, r);

// deactivated admin session is refused
await call('POST', 'admin/usuarios/guardar', { token: tDueno, body: { id: admin.id, nombre: 'Ana Admin', rol: 'admin', activo: false } });
r = await call('POST', 'admin/clave-cliente', { token: tAdmin, body: { clienteId: idB } });
check('temp: deactivated admin token -> 401', r.status === 401, r);

/* ---------- conteos via generic sync ---------- */
const d = JSON.stringify({ id: 'kc1', estado: 'En curso', items: [] });
r = await call('POST', 'admin/sync', { token: tEmp, body: { up: [{ c: 'conteos', i: 'kc0', d: JSON.stringify({ id: 'kc0' }) }], del: [] } });
check('sync: empleado without Inventario cannot write conteos (role enforced by the server)', r.status === 403, r);
await call('POST', 'admin/sync', { token: tDueno, body: { up: [{ c: 'ajustes', i: 'main', d: JSON.stringify({ permisos: { empleado: { inventario: true } } }) }], del: [] } });
r = await call('POST', 'admin/sync', { token: tEmp, body: { up: [{ c: 'conteos', i: 'kc1', d }], del: [] } });
check('sync: empleado with Inventario can upsert conteos', r.status === 200, r);
r = await call('GET', 'admin/todo', { token: tEmp });
check('sync: admin/todo returns conteos row', r.status === 200 && r.body.filas.some(f => f[0] === 'conteos' && f[1] === 'kc1'), r.body.filas?.length);
r = await call('POST', 'admin/sync', { token: tEmp, body: { up: [{ c: 'conteo', i: 'x', d: '{}' }], del: [] } });
check('sync: unknown collection still rejected', r.status === 400, r);
r = await call('POST', 'admin/sync', { token: tEmp, body: { up: [], del: [{ c: 'conteos', i: 'kc1' }] } });
out(`INFO empleado deleting a conteo without x-autorizacion -> ${r.status} (200 = count history not PROTEGIDAS)`);
r = await call('POST', 'admin/sync', { token: tEmp, body: { up: [], del: [{ c: 'movimientos', i: 'm1' }] } });
out(`INFO empleado deleting a movimiento without x-autorizacion -> ${r.status} (403 expected, protected)`);

/* ---------- stale panel clients cannot delete new collections ---------- */
{
  const d = JSON.stringify({ id: 'k1', estado: 'En curso', items: [] });
  let r = await call('POST', 'admin/sync', { token: tDueno, extra: { 'x-salon-cols': 'productos,conteos' }, body: { up: [{ c: 'conteos', i: 'k1', d }], del: [] } });
  check('sync: new client saves a conteo', r.status === 200, r);
  const borrado = () => env.DB.raw.prepare("SELECT borrado FROM registros WHERE col = 'conteos' AND id = 'k1'").get()?.borrado;
  r = await call('POST', 'admin/sync', { token: tDueno, body: { up: [], del: [{ c: 'conteos', i: 'k1' }] } });
  check('sync: old client (no x-salon-cols) delete of conteos is ignored, not rejected', r.status === 200 && borrado() === 0, { r, b: borrado() });
  r = await call('POST', 'admin/sync', { token: tDueno, extra: { 'x-salon-cols': 'productos,conteos' }, body: { up: [], del: [{ c: 'conteos', i: 'k1' }] } });
  check('sync: new client can delete a conteo', r.status === 200 && borrado() === 1, { r, b: borrado() });
}

/* ---------- nothing secret logged ---------- */
const secrets = ['secretaA1', 'secretaB1', 'nuevaA123', t1, 'robadaB12'];
check('no console output contains a password', !logs.some(l => secrets.some(s => l.includes(s))), logs);
out(`console lines captured: ${logs.length}`);
out(fails ? `\n${fails} FAILED` : '\nALL PASS');
process.exitCode = fails ? 1 : 0;
