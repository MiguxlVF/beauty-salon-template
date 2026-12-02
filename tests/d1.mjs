// Minimal D1 shim over node:sqlite (real SQLite, JSON1 included) for probing _worker.js
import { DatabaseSync } from 'node:sqlite';
export function fakeD1() {
  const db = new DatabaseSync(':memory:');
  const stmt = (sql, binds) => {
    const o = {
      bind: (...b) => stmt(sql, b),
      first: async () => { const r = db.prepare(sql).get(...binds); return r ? { ...r } : null; },
      all: async () => ({ results: db.prepare(sql).all(...binds).map(r => ({ ...r })) }),
      run: async () => o._run(),
      _run: () => { const r = db.prepare(sql).run(...binds); return { meta: { changes: Number(r.changes) } }; },
    };
    return o;
  };
  return {
    raw: db,
    prepare: sql => stmt(sql, []),
    async batch(list) { db.exec('BEGIN'); try { const r = list.map(s => s._run()); db.exec('COMMIT'); return r; } catch (e) { db.exec('ROLLBACK'); throw e; } },
  };
}
export async function client(workerPath) {
  const w = (await import(workerPath)).default;
  const env = { DB: fakeD1() };
  const call = async (method, path, { body, token, ip = '1.1.1.1', extra = {} } = {}) => {
    const headers = { 'cf-connecting-ip': ip, ...extra };
    if (token) headers.authorization = 'Bearer ' + token;
    const r = await w.fetch(new Request('https://x.test/api/' + path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) }), env);
    return { status: r.status, body: await r.json() };
  };
  return { env, call };
}
