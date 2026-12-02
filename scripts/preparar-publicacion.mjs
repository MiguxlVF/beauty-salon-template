// Arma la carpeta "publicar" con lo que se sube a Cloudflare Pages: la web, el servidor (_worker.js) y sus reglas.
// Deja fuera documentos internos, pruebas y la app nativa. Uso: node scripts/preparar-publicacion.mjs
import { cpSync, mkdirSync, rmSync, readdirSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const destino = join(raiz, 'publicar');
const FUERA = new Set(['mobile', 'odd', 'tests', 'scripts', 'publicar', 'node_modules']);
rmSync(destino, { recursive: true, force: true });
mkdirSync(destino, { recursive: true });
const copiados = [];
for (const n of readdirSync(raiz)) if (!FUERA.has(n) && !n.startsWith('.')) { cpSync(join(raiz, n), join(destino, n), { recursive: true }); copiados.push(n); }
for (const necesario of ['index.html', '_worker.js', '_routes.json', '_headers', 'sw.js', 'config.js']) if (!copiados.includes(necesario)) { console.error('Falta ' + necesario + ' en la carpeta del proyecto.'); process.exit(1); }
console.log(`Listo: ${copiados.length} elementos en ${destino}`);
