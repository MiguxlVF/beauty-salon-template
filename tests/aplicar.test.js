// S8 probe: stock changes only after authorization, only for ticked counted products, with the real aplicarMov.
// Usage: node aplicar.probe.js <inventario.js> <app.js>
'use strict';
const fs = require('fs'), vm = require('vm');
const inv = fs.readFileSync(process.argv[2], 'utf8'), app = fs.readFileSync(process.argv[3], 'utf8');
const aplicarSrc = app.match(/function aplicarMov\([\s\S]*?\n}\n/)[0];
let fails = 0;
const check = (n, c, i = '') => { if (!c) fails++; console.log(`${c ? 'PASS' : 'FAIL'} ${n}${c ? '' : '  ' + JSON.stringify(i)}`); };

function setup(estado = 'Finalizado') {
  const ctx = {
    console, JSON, Math, Map, Set, Promise, setTimeout, clearTimeout,
    ICONS: {}, ACT: {}, FORMS: {}, CH: {}, ACT_PERM: {}, ui: { inv: { conteo: 'k1' } },
    U: { today: () => '2026-11-24', nowHM: () => '10:00', uid: p => p + Math.random().toString(36).slice(2, 9), fdate: x => x, sum: (a, f) => a.reduce((s, x) => s + f(x), 0), money: x => 'S/ ' + x },
    h: s => String(s), ic: () => '', qty: (n, u) => n + ' ' + u, pl: (n, a, b) => n + ' ' + (n === 1 ? a : b), kpi: () => '', td: () => '', prodImg: () => '', selectHTML: () => '',
    openSheet() { }, closeSheet() { }, save() { }, render() { }, toast() { }, commit() { }, pedirConfirmacion: () => true, usuarioActual: () => ({ id: 'u1', nombre: 'Ana' }),
    registrar: (a, d, x) => ctx.S.bitacora.unshift({ accion: a, detalle: d, ...x }),
    $$: (sel, f) => f._checked.map(value => ({ value })), $: () => ({ innerHTML: '' }),
    document: { addEventListener() { }, body: { style: {} } }, auth: null, authCalls: [],
    S: {
      productos: [
        { id: 'a', nombre: 'A', unidad: 'u', stock: 10, codigo: '111' },
        { id: 'b', nombre: 'B', unidad: 'u', stock: 5, codigo: '222' },
        { id: 'c', nombre: 'C', unidad: 'L', stock: 2.5 },
        { id: 'd', nombre: 'D', unidad: 'u', stock: 3 },
        { id: 'e', nombre: 'E', unidad: 'u', stock: 4 },
      ],
      movimientos: [], gastos: [], bitacora: [],
      conteos: [{ id: 'k1', estado, fecha: '2026-11-24', hora: '09:00', responsable: 'Ana', items: [
        { prodId: 'a', codigo: '111', cantidad: 7 }, { prodId: 'b', codigo: '222', cantidad: 7 },
        { prodId: 'c', codigo: '', cantidad: 1.2 }, { prodId: 'e', codigo: '', cantidad: 4 }, { prodId: null, codigo: '999', cantidad: 2 }], ajustes: [] }],
    },
  };
  ctx.pedirAutorizacion = async m => { ctx.authCalls.push({ m, stocks: ctx.S.productos.map(p => p.stock), movs: ctx.S.movimientos.length }); return ctx.auth; };
  ctx.window = ctx; ctx.window.addEventListener = () => { };
  vm.createContext(ctx);
  vm.runInContext(aplicarSrc, ctx);
  vm.runInContext(inv, ctx);
  return ctx;
}
const stocks = ctx => Object.fromEntries(ctx.S.productos.map(p => [p.id, p.stock]));
const ORIG = { a: 10, b: 5, c: 2.5, d: 3, e: 4 };

(async () => {
  // 1. authorization cancelled
  let x = setup(); x.auth = null;
  await x.FORMS['cnt-aplicar']({ _checked: ['a', 'b', 'c'] });
  check('cancelled auth: auth was asked', x.authCalls.length === 1);
  check('cancelled auth: no stock change before or after', JSON.stringify(x.authCalls[0].stocks) === JSON.stringify(Object.values(ORIG)) && JSON.stringify(stocks(x)) === JSON.stringify(ORIG), stocks(x));
  check('cancelled auth: no movements, count still Finalizado', x.S.movimientos.length === 0 && x.S.conteos[0].estado === 'Finalizado');

  // 2. authorized, b unticked; d uncounted; e equal; 999 unregistered
  x = setup(); x.auth = { nombre: 'Dueña' };
  await x.FORMS['cnt-aplicar']({ _checked: ['a', 'c'] });
  check('authorized: stock untouched at authorization time', x.authCalls[0].movs === 0 && JSON.stringify(x.authCalls[0].stocks) === JSON.stringify(Object.values(ORIG)));
  check('authorized: only ticked a, c adjusted (decimal exact)', JSON.stringify(stocks(x)) === JSON.stringify({ a: 7, b: 5, c: 1.2, d: 3, e: 4 }), stocks(x));
  const ms = x.S.movimientos;
  check('authorized: 2 movements, Salida 3 and 1.3, motive', ms.length === 2 && ms.every(m => m.tipo === 'Salida' && m.motivo === 'Ajuste por conteo físico') && ms.map(m => m.cantidad).sort().join() === '1.3,3', ms);
  check('authorized: movement shape = guardarMov Salida shape', ms.every(m => Object.keys(m).join() === 'id,prodId,fecha,tipo,cantidad,motivo'), ms.map(m => Object.keys(m)));
  check('authorized: no gastos created', x.S.gastos.length === 0);
  const c = x.S.conteos[0];
  check('authorized: count Aplicado with authorizer and 2 ajustes linked to movements', c.estado === 'Aplicado' && c.autorizadoPor === 'Dueña' && c.ajustes.length === 2 && c.ajustes.every(a => ms.some(m => m.id === a.movId)), c);
  check('authorized: bitacora records authorizer', x.S.bitacora[0].autorizadoPor === 'Dueña');

  // 3. nothing ticked: no auth asked, no stock change
  x = setup(); x.auth = { nombre: 'Dueña' };
  await x.FORMS['cnt-aplicar']({ _checked: [] });
  check('none ticked: no auth asked, no stock change', x.authCalls.length === 0 && JSON.stringify(stocks(x)) === JSON.stringify(ORIG) && x.S.movimientos.length === 0);
  console.log(`INFO none ticked: count closes as ${x.S.conteos[0].estado} with ${x.S.conteos[0].ajustes.length} ajustes`);

  // 4. forged tick of an uncounted / equal product is ignored
  x = setup(); x.auth = { nombre: 'Dueña' };
  await x.FORMS['cnt-aplicar']({ _checked: ['d', 'e'] });
  check('forged tick of uncounted d / equal e: no change', JSON.stringify(stocks(x)) === JSON.stringify(ORIG) && x.S.movimientos.length === 0, stocks(x));

  // 5. stock moved on another device between review and apply
  x = setup(); x.auth = { nombre: 'Dueña' };
  x.pedirAutorizacion = async () => { x.S.productos[0].stock = 8; return x.auth; };
  await x.FORMS['cnt-aplicar']({ _checked: ['a'] });
  console.log(`INFO stock changed during authorization: a ends at ${x.S.productos[0].stock}, movement ${x.S.movimientos.map(m => m.tipo + ' ' + m.cantidad)}`);

  // 6. not Finalizado: submit ignored; lifecycle actions never touch stock
  x = setup('En curso'); x.auth = { nombre: 'Dueña' };
  await x.FORMS['cnt-aplicar']({ _checked: ['a'] });
  check('En curso: apply ignored', JSON.stringify(stocks(x)) === JSON.stringify(ORIG) && x.authCalls.length === 0);
  x.ACT['cnt-mas']({ dataset: { i: '0' } }); x.ACT['cnt-pausar'](); x.ACT['cnt-continuar'](); x.ACT['cnt-finalizar']();
  x.ACT['cnt-reabrir'](); x.ACT['cnt-descartar']({});
  check('lifecycle (mas/pausar/continuar/finalizar/reabrir/descartar): stock unchanged', JSON.stringify(stocks(x)) === JSON.stringify(ORIG) && x.S.movimientos.length === 0, stocks(x));
  check('descartar keeps the record (history)', x.S.conteos.length === 1 && x.S.conteos[0].estado === 'Descartado');

  console.log(fails ? `\n${fails} FAILED` : '\nALL PASS');
  process.exitCode = fails ? 1 : 0;
})();
