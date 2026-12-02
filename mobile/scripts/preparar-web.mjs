// Copia la web del salón a mobile/www para empaquetarla en la app nativa.
// Uso: SALON_API_URL=https://tu-dominio npm run web
// En la app nativa la página no vive en tu dominio, así que config.js debe apuntar a la API publicada.
import { cpSync, mkdirSync, rmSync, writeFileSync, readdirSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const destino = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'www');
const api = (process.env.SALON_API_URL || '').trim().replace(/\/+$/, '');
if (!/^https:\/\/[^/]+$/.test(api)) {
  console.error('Falta SALON_API_URL con la dirección https de la web publicada (sin barra al final).\nEjemplo: SALON_API_URL=https://tu-salon.pages.dev npm run web');
  process.exit(1);
}
// Solo lo que necesita el navegador: nada del servidor, documentos ni carpetas de trabajo
const FUERA = new Set(['mobile', 'odd', 'tests', 'scripts', 'publicar', '.claude', '.git', 'node_modules', '_worker.js', '_headers', '_routes.json', 'sw.js']);
rmSync(destino, { recursive: true, force: true });
mkdirSync(destino, { recursive: true });
for (const n of readdirSync(raiz)) if (!FUERA.has(n) && !n.startsWith('.')) cpSync(join(raiz, n), join(destino, n), { recursive: true });
writeFileSync(join(destino, 'config.js'), `/* Generado por mobile/scripts/preparar-web.mjs */\nwindow.SALON_API = ${JSON.stringify(api)};\n`);
console.log(`Web copiada a ${destino} con la API en ${api}`);
