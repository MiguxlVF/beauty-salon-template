// Mixed-version rollout probe: a panel tab running a given nube.js receives a `conteos` row from the server
// (first via admin/cambios polling, then via admin/todo) and then saves an unrelated edit.
// Prints which deletions it sends to admin/sync.  Usage: node stale-client.probe.js <nube.js>
'use strict';
const fs = require('fs'), vm = require('vm');
const src = fs.readFileSync(process.argv[2], 'utf8');

async function scenario(viaPolling) {
  const store = new Map([['salon-sesion-panel', 'tok']]), sent = [], docL = {};
  let filasTodo = [['productos', 'p1', { id: 'p1', nombre: 'Tinte', stock: 5 }], ['ajustes', 'main', {}]];
  if (!viaPolling) filasTodo.push(['conteos', 'kc1', { id: 'kc1', estado: 'Finalizado', items: [] }]);
  const cambios = viaPolling ? [['conteos', 'kc1', { id: 'kc1', estado: 'Finalizado', items: [] }, 0]] : [];
  const ctx = {
    console, JSON, Date, Map, Set, Promise, setTimeout, clearTimeout, setInterval: () => 0, clearInterval: () => { }, AbortController,
    localStorage: { getItem: k => store.has(k) ? store.get(k) : null, setItem: (k, v) => store.set(k, String(v)), removeItem: k => store.delete(k) },
    document: { hidden: false, activeElement: null, addEventListener: (t, f) => { docL[t] = f; }, querySelectorAll: () => [], querySelector: () => null },
    location: { hash: '#inventario', replace() { } },
    toast() { }, render() { }, ui: {}, S: null, seed: () => ({}), DATOS_BASE: {},
    fetch: async (url, o = {}) => {
      const ruta = url.split('/api/')[1];
      let body = { ok: true };
      if (ruta === 'admin/todo') body = { ahora: Date.now(), filas: filasTodo };
      else if (ruta.startsWith('admin/cambios')) body = { ahora: Date.now(), filas: cambios.splice(0) };
      else if (ruta === 'admin/sync') { sent.push(JSON.parse(o.body)); body = { ok: true, ahora: Date.now() }; }
      return { ok: true, status: 200, json: async () => body };
    },
  };
  ctx.window = ctx; ctx.window.SALON_API = 'https://x.test'; ctx.window.addEventListener = () => { };
  vm.createContext(ctx);
  vm.runInContext(src, ctx);
  const N = ctx.NUBE;
  await N.cargarAdmin();
  if (viaPolling) { docL.visibilitychange(); await new Promise(r => setTimeout(r, 50)); }
  ctx.S.productos[0].stock = 4; // unrelated edit on this tab
  N.guardar();
  await new Promise(r => setTimeout(r, 500));
  const dels = sent.flatMap(s => s.del).filter(d => d.c === 'conteos');
  console.log(`${viaPolling ? 'via polling ' : 'via reload  '} -> sync calls: ${sent.length}, conteos deletions sent: ${JSON.stringify(dels)}`);
  return dels.length;
}
(async () => {
  const n = (await scenario(true)) + (await scenario(false));
  console.log(n ? 'RESULT: this client DELETES conteos it does not know' : 'RESULT: conteos preserved');
  process.exitCode = n ? 1 : 0;
})();
