// Self-check of compararConteo (pure). Run: node conteo.test.js "<path to inventario.js>"
const assert = require('assert');
const { compararConteo } = require(process.argv[2]);
const prods = [
  { id: 'a', nombre: 'A', unidad: 'u', stock: 10, codigo: '111' },
  { id: 'b', nombre: 'B', unidad: 'u', stock: 5, codigo: '222' },
  { id: 'c', nombre: 'C', unidad: 'L', stock: 2.5 },
  { id: 'd', nombre: 'D', unidad: 'u', stock: 3 },
];
const items = [
  { prodId: 'a', codigo: '111', cantidad: 7 },     // faltante -3
  { prodId: null, codigo: '222', cantidad: 4 },    // linked by code later -> sums with next
  { prodId: 'b', codigo: '222', cantidad: 3 },     // b total 7 -> excedente +2
  { prodId: 'c', codigo: '', cantidad: 2.5 },      // coincide (decimal)
  { prodId: null, codigo: '999', cantidad: 2 },    // sin registrar
  { prodId: null, codigo: '999', cantidad: 1 },
];
const r = compararConteo(prods, items);
const g = id => r.filas.find(f => f.prodId === id);
assert.deepStrictEqual([g('a').grupo, g('a').dif, g('a').contado], ['faltante', -3, 7]);
assert.deepStrictEqual([g('b').grupo, g('b').dif, g('b').contado], ['excedente', 2, 7]);
assert.deepStrictEqual([g('c').grupo, g('c').dif], ['ok', 0]);
assert.deepStrictEqual([g('d').grupo, g('d').contado, g('d').dif, g('d').registrado], ['nocontado', null, null, 3]);
assert.deepStrictEqual(r.sinRegistrar, [{ codigo: '999', cantidad: 3 }]);
// floating point: 0.1 + 0.2 counted against 0.3 registered must coincide
const f = compararConteo([{ id: 'x', nombre: 'X', unidad: 'L', stock: 0.3 }], [{ prodId: 'x', cantidad: 0.1 }, { prodId: 'x', cantidad: 0.2 }]);
assert.strictEqual(f.filas[0].grupo, 'ok');
// does not mutate inputs
assert.strictEqual(items[1].prodId, null);
assert.strictEqual(prods[0].stock, 10);
// empty count: everything not counted, nothing unregistered
const e = compararConteo(prods, []);
assert.ok(e.filas.every(x => x.grupo === 'nocontado') && e.sinRegistrar.length === 0);
console.log('compararConteo: all assertions passed');
