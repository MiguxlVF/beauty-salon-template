// Q.slotsCombo: availability for 1-3 services, one after another or at the same time (parallel).
// Usage: node tests/slots.test.js [path/to/data.js]
'use strict';
const fs = require('fs'), vm = require('vm'), path = require('path');
const src = fs.readFileSync(process.argv[2] || path.join(__dirname, '..', 'data.js'), 'utf8');
let fails = 0;
const check = (n, c, i = '') => { if (!c) fails++; console.log(`${c ? 'PASS' : 'FAIL'} ${n}${c ? '' : '  ' + JSON.stringify(i)}`); };

const F = '2030-01-08'; // a Tuesday, far from "today"
const LUNES = '2030-01-07'; // the default schedule closes on Mondays
const base = (over = {}) => ({
  ajustes: {}, turnos: [], citas: [],
  categorias: [{ id: 'c1', nombre: 'Cabello' }, { id: 'c2', nombre: 'Uñas' }],
  servicios: [
    { id: 's1', catId: 'c1', nombre: 'Corte', opciones: [{ id: 'o1', nombre: 'Dama', duracion: 30 }, { id: 'o2', nombre: 'Caballero', duracion: 30 }] },
    { id: 's2', catId: 'c2', nombre: 'Manicure', opciones: [{ id: 'o3', nombre: 'Clásica', duracion: 45 }] },
    { id: 's9', catId: 'c9', nombre: 'Nadie lo hace', opciones: [{ id: 'o9', nombre: 'Única', duracion: 30 }] },
  ],
  empleados: [
    { id: 'e1', nombre: 'Ana', cats: ['c1'], dias: [2], inicio: '09:00', fin: '20:00' },
    { id: 'e2', nombre: 'Bea', cats: ['c1', 'c2'], dias: [2], inicio: '09:00', fin: '20:00' },
  ],
  ...over,
});
// Runs Q.slotsCombo inside a fresh copy of data.js with the given state; results come back as plain JSON
function slots(state, items, { fecha = F, ignore = [], modo } = {}) {
  const c = vm.createContext({ console });
  vm.runInContext(src, c);
  c.__s = state; c.__a = [items, fecha, ignore, modo];
  return JSON.parse(JSON.stringify(vm.runInContext('S = __s; Q.slotsCombo(__a[0], __a[1], __a[2], __a[3])', c)));
}
const it = (servId, dur, extra = {}) => ({ servId, dur, ...extra });
const at = (out, hora) => out.find(x => x.hora === hora);
const mins = hm => +hm.slice(0, 2) * 60 + +hm.slice(3);

/* ---------- working days, turnos and hours ---------- */
let st = base({ empleados: [{ id: 'e1', cats: ['c1'], dias: [3], inicio: '09:00', fin: '20:00' }, { id: 'e2', cats: ['c1'], dias: [2], inicio: '09:00', fin: '20:00' }] });
let out = slots(st, [it('s1', 30)]);
check('day off: an employee who does not work that day is never assigned', out.length > 0 && out.every(x => x.asign.every(e => e === 'e2')), out.slice(0, 3));
st.turnos = [{ empId: 'e2', fecha: F, on: false }, { empId: 'e1', fecha: F, on: true }];
out = slots(st, [it('s1', 30)]);
check('turnos: a day-off override removes e2 and an extra shift adds e1', out.length > 0 && out.every(x => x.asign.every(e => e === 'e1')), out.slice(0, 3));

st = base({ empleados: [{ id: 'e2', cats: ['c1'], dias: [2], inicio: '10:00', fin: '12:00' }] });
out = slots(st, [it('s1', 30)]);
check('hours: only inside inicio/fin (10:00 to 11:30 for 30 min)', out.length === 7 && out[0].hora === '10:00' && out[out.length - 1].hora === '11:30', out.map(x => x.hora));

check('closed day: no slots', slots(base(), [it('s1', 30)], { fecha: LUNES }).length === 0);

/* ---------- existing bookings ---------- */
st = base({ empleados: [{ id: 'e2', cats: ['c1'], dias: [2], inicio: '09:00', fin: '20:00' }], citas: [{ id: 'a1', empId: 'e2', fecha: F, hora: '10:00', dur: 60, estado: 'Confirmada' }, { id: 'a2', empId: 'e2', fecha: F, hora: '15:00', dur: 60, estado: 'Cancelada' }] });
out = slots(st, [it('s1', 30)]);
check('booking blocks that employee (09:45-10:45 gone, 09:30 and 11:00 free)', !at(out, '09:45') && !at(out, '10:00') && !at(out, '10:45') && at(out, '09:30') && at(out, '11:00'), out.map(x => x.hora));
check('a cancelled booking does not block', !!at(out, '15:00'));
check('ignore: the booking being moved does not block itself', !!at(slots(st, [it('s1', 30)], { ignore: ['a1'] }), '10:00'));

/* ---------- services nobody does ---------- */
check('a service nobody does -> no slots', slots(base(), [it('s9', 30)]).length === 0);
check('one of the services nobody does -> no slots', slots(base(), [it('s1', 30), it('s9', 30)]).length === 0);

/* ---------- one after another ---------- */
out = slots(base(), [it('s1', 30)]);
check('1 service keeps the {hora, asign} shape', at(out, '10:00') && at(out, '10:00').asign.length === 1 && out[0].hora === '09:00', out[0]);
out = slots(base(), [it('s1', 30), it('s2', 45), it('s1', 30)]);
let s = at(out, '10:00');
check('3 services one after another: contiguous start times', s && JSON.stringify(s.ini) === JSON.stringify([600, 630, 675]), s);
check('3 services: the same person when she does all of them', s && s.asign.every(e => e === 'e2'), s);
check('3 services: the last start leaves the whole visit before closing (18:15)', out[out.length - 1].hora === '18:15', out[out.length - 1]);
st = base({ citas: [{ id: 'b1', empId: 'e2', fecha: F, hora: '10:00', dur: 30, estado: 'Confirmada' }] });
s = at(slots(st, [it('s1', 30), it('s2', 45)]), '10:00');
check('one after another with two people when the same one is busy', s && s.asign[0] === 'e1' && s.asign[1] === 'e2' && JSON.stringify(s.ini) === '[600,630]', s);

/* ---------- parallel ---------- */
out = slots(base(), [it('s1', 30), it('s1', 30)], { modo: 'paralelo' });
s = at(out, '10:00');
check('parallel: same start, two distinct employees', s && s.paralelo === true && s.ini[0] === 600 && s.ini[1] === 600 && s.asign[0] !== s.asign[1], s);
s = at(slots(base(), [it('s1', 30), it('s2', 45)], { modo: 'paralelo' }), '10:00');
check('parallel: each service goes to someone who does it (Manicure only e2)', s && s.paralelo && s.asign[0] === 'e1' && s.asign[1] === 'e2', s);
st = base({ citas: [{ id: 'b1', empId: 'e1', fecha: F, hora: '10:00', dur: 30, estado: 'Confirmada' }] });
s = at(slots(st, [it('s1', 30), it('s1', 30)], { modo: 'paralelo' }), '10:00');
check('parallel falls back to one after another when only one employee is free', s && s.paralelo === false && s.asign[0] === 'e2' && s.asign[1] === 'e2' && JSON.stringify(s.ini) === '[600,630]', s);
s = at(slots(st, [it('s1', 30), it('s1', 30)], { modo: 'paralelo' }), '11:00');
check('parallel again once both are free', s && s.paralelo === true, s);
out = slots(base(), [it('s1', 30), it('s1', 30), it('s1', 30)], { modo: 'paralelo' });
check('3 in parallel with 2 people: always one after another', out.length > 0 && out.every(x => x.paralelo === false), out.slice(0, 2));
out = slots(base(), [it('s1', 30), it('s1', 30)], { modo: 'paralelo' });
check('parallel: slots run until the longest service fits (19:30)', out[out.length - 1].hora === '19:30' && out[out.length - 1].paralelo === true, out[out.length - 1]);
check('parallel never gives two overlapping services to one person', out.every(x => x.ini && x.asign.every((e, k) => x.asign.every((f, j) => j === k || e !== f || x.ini[k] + 30 <= x.ini[j] || x.ini[j] + 30 <= x.ini[k]))));

/* ---------- fixed offsets (moving a booking keeps its layout) ---------- */
s = at(slots(base(), [it('s1', 30, { off: 0 }), it('s1', 30, { off: 0 })]), '10:00');
check('fixed offsets [0,0]: kept together with distinct people', s && s.ini[0] === 600 && s.ini[1] === 600 && s.asign[0] !== s.asign[1], s);
s = at(slots(base(), [it('s1', 30, { off: 0 }), it('s2', 45, { off: 30 })]), '10:00');
check('fixed offsets [0,30]: second starts 30 min later', s && JSON.stringify(s.ini) === '[600,630]', s);
check('every slot respects each employee hours', slots(base({ empleados: [{ id: 'e2', cats: ['c1', 'c2'], dias: [2], inicio: '09:00', fin: '11:00' }] }), [it('s1', 30), it('s2', 45)]).every(x => mins(x.hora) + 75 <= 660));

console.log(fails ? `\n${fails} FAILED` : '\nALL PASS');
process.exit(fails ? 1 : 0);
