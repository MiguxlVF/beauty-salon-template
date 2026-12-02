// Probes POST cliente/reservar (S15c): up to 3 services, optional per-item start time (several people at once),
// the same rules as the portal and the atomic duplicate protection. Runs the real worker on a SQLite D1 shim.
// Usage: node --no-warnings tests/reservar.test.mjs _worker.js   (needs Node >= 22.5 for node:sqlite)
import { pathToFileURL } from 'node:url';
import { copyFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { client } from './d1.mjs';

const tmpWorker = join(mkdtempSync(join(tmpdir(), 'salon-')), 'worker.mjs');
copyFileSync(process.argv[2], tmpWorker);
const out = console.log.bind(console);
for (const k of ['log', 'error', 'warn', 'info']) console[k] = () => { };
let fails = 0;
const check = (name, cond, info = '') => { if (!cond) fails++; out(`${cond ? 'PASS' : 'FAIL'} ${name}${cond ? '' : '  ' + JSON.stringify(info)}`); };

const { env, call } = await client(pathToFileURL(tmpWorker).href);
const nCitas = () => env.DB.raw.prepare(`SELECT COUNT(*) AS n FROM registros WHERE col = 'citas' AND borrado = 0`).get().n;
const cita = id => JSON.parse(env.DB.raw.prepare(`SELECT data FROM registros WHERE col = 'citas' AND id = ?`).get(id).data);

// A date a week ahead (Lima time) that is not a Monday (the default schedule closes on Mondays)
let F = new Date(Date.now() - 5 * 3600e3 + 7 * 864e5);
if (F.getUTCDay() === 1) F = new Date(F.getTime() + 864e5);
F = F.toISOString().slice(0, 10);

// Salon data through the panel sync
const tPanel = (await call('POST', 'admin/configurar', { body: { pin: '123456', nombre: 'Dueña' } })).body.token;
const todos = [0, 1, 2, 3, 4, 5, 6];
const reg = (c, o) => ({ c, i: o.id, d: JSON.stringify(o) });
let r = await call('POST', 'admin/sync', { token: tPanel, body: { up: [
  reg('categorias', { id: 'c1', nombre: 'Cabello' }), reg('categorias', { id: 'c2', nombre: 'Uñas' }),
  reg('servicios', { id: 's1', catId: 'c1', nombre: 'Corte', opciones: [{ id: 'o1', nombre: 'Dama', precio: 35, duracion: 30 }, { id: 'o2', nombre: 'Caballero', precio: 25, duracion: 30 }] }),
  reg('servicios', { id: 's2', catId: 'c2', nombre: 'Manicure', opciones: [{ id: 'o3', nombre: 'Clásica', precio: 25, duracion: 45 }] }),
  reg('empleados', { id: 'e1', nombre: 'Ana', cats: ['c1'], dias: todos, inicio: '09:00', fin: '20:00' }),
  reg('empleados', { id: 'e2', nombre: 'Bea', cats: ['c1'], dias: todos, inicio: '09:00', fin: '20:00' }),
  reg('empleados', { id: 'e3', nombre: 'Cris', cats: ['c1'], dias: todos, inicio: '09:00', fin: '12:00' }),
  reg('empleados', { id: 'e4', nombre: 'Dora', cats: ['c2'], dias: todos, inicio: '09:00', fin: '20:00' }),
] } });
check('setup: salon data saved', r.status === 200, r);
const A = await call('POST', 'cliente/registro', { ip: '9.9.9.1', body: { nombre: 'Ana Pérez', telefono: '911111111', pass: 'secretaA1' } });
const B = await call('POST', 'cliente/registro', { ip: '9.9.9.2', body: { nombre: 'Bea Ruiz', telefono: '922222222', pass: 'secretaB1' } });
const tA = A.body.token, tB = B.body.token;
check('setup: two clients', tA && tB);
const reservar = (token, body) => call('POST', 'cliente/reservar', { token, body: { fecha: F, ...body } });
const corte = (empId, opId = 'o1', extra = {}) => ({ servId: 's1', opId, empId, ...extra });

/* ---------- how many services ---------- */
let n0 = nCitas();
r = await reservar(tA, { hora: '10:00', items: [corte('e1'), corte('e1', 'o2'), corte('e1')] });
check('3 services accepted', r.status === 200 && r.body.grupo && r.body.grupo.length === 3, r);
const seq = r.status === 200 ? r.body.grupo.map(cita) : [];
check('legacy request without per-item hora: one after another (10:00, 10:30, 11:00)', seq.map(c => c.hora).join() === '10:00,10:30,11:00' && seq.every(c => c.empId === 'e1'), seq.map(c => c.hora));
check('3 services share one group with orden 1..3', seq.length === 3 && new Set(seq.map(c => c.grupo)).size === 1 && seq.map(c => c.orden).join() === '1,2,3', seq);
n0 = nCitas();
r = await reservar(tA, { hora: '13:00', items: [corte('e1'), corte('e2'), corte('e3'), corte('e1', 'o2')] });
check('4 services rejected (400)', r.status === 400 && /3 servicios/.test(r.body.error), r);
check('4 services: nothing written', nCitas() === n0);

/* ---------- several people at the same time ---------- */
r = await reservar(tA, { hora: '12:00', items: [corte('e1', 'o1', { hora: '12:00' }), corte('e2', 'o2', { hora: '12:00' })] });
check('parallel per-item hora on two employees accepted', r.status === 200, r);
const par = r.status === 200 ? r.body.grupo.map(cita) : [];
check('parallel: both start at 12:00 with e1 and e2', par.map(c => c.hora + c.empId).join() === '12:00e1,12:00e2', par);
n0 = nCitas();
r = await reservar(tA, { hora: '14:00', items: [corte('e1', 'o1', { hora: '14:00' }), corte('e1', 'o2', { hora: '14:00' })] });
check('two items overlapping on the SAME employee rejected (409)', r.status === 409, r);
r = await reservar(tA, { hora: '14:00', items: [corte('e1', 'o1', { hora: '14:00' }), corte('e1', 'o2', { hora: '14:15' })] });
check('same employee, partly overlapping per-item times rejected (409)', r.status === 409, r);
check('overlap on one employee: nothing written', nCitas() === n0);

/* ---------- per-item time validation ---------- */
r = await reservar(tA, { hora: '11:45', items: [corte('e3', 'o1', { hora: '11:45' })] });
check('item ending after the employee leaves (e3 until 12:00) rejected (409)', r.status === 409, r);
r = await reservar(tA, { hora: '11:00', items: [corte('e3', 'o1', { hora: '11:00' }), corte('e2', 'o2', { hora: '19:45' })] });
check('item ending after the salon closes (19:45 + 30) rejected (409)', r.status === 409, r);
r = await reservar(tA, { hora: '11:00', items: [corte('e3', 'o1', { hora: '10:45' })] });
check('item before the booking hora rejected (400)', r.status === 400, r);
r = await reservar(tA, { hora: '11:00', items: [corte('e3', 'o1', { hora: '11:10' })] });
check('item hora not on a 15-minute step rejected (400)', r.status === 400, r);
r = await reservar(tA, { hora: '11:00', items: [corte('e3', 'o1', { hora: '10:75' })] });
check('malformed item hora rejected (400)', r.status === 400, r);
r = await reservar(tA, { hora: '11:00', items: [{ servId: 's2', opId: 'o3', empId: 'e1', hora: '11:00' }] });
check('employee who does not do that service rejected (409)', r.status === 409, r);
check('rejected requests wrote nothing', nCitas() === n0);
r = await reservar(tA, { hora: '16:00', servId: 's1', opId: 'o1', empId: 'e2' });
check('legacy single-service format still accepted', r.status === 200 && cita(r.body.cita.id).hora === '16:00', r);

/* ---------- duplicates ---------- */
n0 = nCitas();
r = await reservar(tB, { hora: '10:00', items: [corte('e1')] });
check('second booking of an already taken slot rejected (409)', r.status === 409, r);
r = await reservar(tB, { hora: '10:30', items: [corte('e2', 'o1', { hora: '10:30' }), corte('e1', 'o2', { hora: '10:30' })] });
check('parallel booking where one employee is taken rejected as a whole (409)', r.status === 409, r);
check('duplicates: nothing written', nCitas() === n0);
r = await reservar(tB, { hora: '10:30', items: [corte('e2', 'o1', { hora: '10:30' }), corte('e3', 'o2', { hora: '10:30' })] });
check('same time with two free employees accepted', r.status === 200, r);

/* ---------- changing the date keeps each item's offset ---------- */
r = await reservar(tA, { hora: '17:00', reprogId: par[0] && par[0].id, items: [{ empId: 'e1' }, { empId: 'e2' }] });
const par2 = par.map(c => cita(c.id));
check('reprog of a parallel group without per-item hora keeps them together (17:00, 17:00)', r.status === 200 && par2.map(c => c.hora).join() === '17:00,17:00', [r.status, par2.map(c => c.hora)]);
r = await reservar(tA, { hora: '15:00', reprogId: seq[1] && seq[1].id, items: [{ empId: 'e1' }, { empId: 'e1' }, { empId: 'e1' }] });
const seq2 = seq.map(c => cita(c.id));
check('reprog of a sequential group keeps one after another (15:00, 15:30, 16:00)', r.status === 200 && seq2.map(c => c.hora).join() === '15:00,15:30,16:00', [r.status, seq2.map(c => c.hora)]);
r = await reservar(tA, { hora: '18:00', reprogId: par[0] && par[0].id, items: [{ empId: 'e1', hora: '18:00' }, { empId: 'e1', hora: '18:00' }] });
check('reprog putting both items on one employee at once rejected (409)', r.status === 409, r);
check('rejected reprog leaves the group where it was', par.map(c => cita(c.id).hora).join() === '17:00,17:00');
r = await reservar(tA, { hora: '18:00', reprogId: par[0] && par[0].id, items: [{ empId: 'e2', hora: '18:00' }, { empId: 'e1', hora: '18:30' }] });
check('reprog with explicit per-item times accepted', r.status === 200 && par.map(c => cita(c.id).hora + cita(c.id).empId).join() === '18:00e2,18:30e1', [r.status, par.map(c => cita(c.id).hora)]);

out(fails ? `\n${fails} FAILED` : '\nALL PASS');
process.exit(fails ? 1 : 0);
