// GET admin/codigo: barcode → reference name + image from public databases (fetch is mocked, no network).
// Usage: node --no-warnings tests/codigo.test.mjs _worker.js   (needs Node >= 22.5 for node:sqlite)
import { pathToFileURL } from 'node:url';
import { copyFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { client } from './d1.mjs';

const dir = mkdtempSync(join(tmpdir(), 'salon-')), tmpWorker = join(dir, 'worker.mjs');
copyFileSync(process.argv[2], tmpWorker);
let fails = 0;
const check = (name, cond, info = '') => { if (!cond) fails++; console.log(`${cond ? 'PASS' : 'FAIL'} ${name}${cond ? '' : '  ' + JSON.stringify(info)}`); };

// Mocked public databases: OBF knows 3600522263685; UPCitemdb knows 0123456789012; image host returns a tiny JPEG.
const calls = [];
const realFetch = globalThis.fetch;
globalThis.fetch = async (input, init) => {
  const u = typeof input === 'string' ? input : input.url;
  if (!/^https:\/\/(world\.open|api\.upcitemdb|images\.)/.test(u)) return realFetch(input, init);
  calls.push(u);
  const json = o => new Response(JSON.stringify(o), { headers: { 'content-type': 'application/json' } });
  if (u.includes('openbeautyfacts.org/api') && u.includes('3600522263685')) return json({ status: 1, product: { product_name: 'Elvive Extraordinary Oil', brands: "L'Oréal Paris", image_front_url: 'https://images.example/elvive.jpg' } });
  if (u.includes('/api/v2/product/')) return json({ status: 0 });
  if (u.includes('upcitemdb') && u.includes('0123456789012')) return json({ code: 'OK', items: [{ title: 'Tinte Prueba 7.0', brand: 'Marca X', images: ['https://images.example/tinte.png'] }] });
  if (u.includes('upcitemdb')) return json({ code: 'OK', items: [] });
  if (u.includes('images.example')) return new Response(new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3]), { headers: { 'content-type': u.endsWith('.png') ? 'image/png' : 'image/jpeg' } });
  return new Response('', { status: 404 });
};

const { call } = await client(pathToFileURL(tmpWorker).href);
const tok = (await call('POST', 'admin/configurar', { body: { pin: '123456', nombre: 'Dueña' } })).body.token;
const A = await call('POST', 'cliente/registro', { ip: '9.9.9.1', body: { nombre: 'Ana Pérez', telefono: '911111111', pass: 'secretaA1' } });

let r = await call('GET', 'admin/codigo?c=3600522263685');
check('no token -> 401', r.status === 401, r);
r = await call('GET', 'admin/codigo?c=3600522263685', { token: A.body.token });
check('client token -> 401', r.status === 401, r);
r = await call('GET', 'admin/codigo?c=12', { token: tok });
check('too short code -> 400', r.status === 400, r);

calls.length = 0;
r = await call('GET', 'admin/codigo?c=3600522263685', { token: tok });
check('OBF hit: found with name and brand', r.status === 200 && r.body.encontrado && r.body.nombre === 'Elvive Extraordinary Oil' && r.body.marca === "L'Oréal Paris" && r.body.fuente === 'Open Beauty Facts', r.body);
check('image returned as data URL (no external URL leaks)', /^data:image\/jpeg;base64,/.test(r.body.imagen || '') && !('img' in r.body), r.body);
const n1 = calls.length;
r = await call('GET', 'admin/codigo?c=3600522263685', { token: tok });
check('second lookup served from cache (no outside calls)', r.body.encontrado && calls.length === n1, { before: n1, after: calls.length });

r = await call('GET', 'admin/codigo?c=0123456789012', { token: tok });
check('falls back to UPCitemdb when the open databases miss', r.body.encontrado && r.body.fuente === 'UPCitemdb' && r.body.nombre === 'Tinte Prueba 7.0' && /^data:image\/png;base64,/.test(r.body.imagen || ''), r.body);

r = await call('GET', 'admin/codigo?c=7750000000000', { token: tok });
check('unknown code -> encontrado:false, 200', r.status === 200 && r.body.encontrado === false, r.body);

globalThis.fetch = realFetch;
rmSync(dir, { recursive: true, force: true });
console.log(fails ? `\n${fails} FAILED` : '\nALL PASS');
process.exitCode = fails ? 1 : 0;
