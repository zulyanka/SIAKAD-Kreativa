// Lapisan database: PostgreSQL bila DATABASE_URL diisi (mis. Neon), selain itu SQLite lokal.
// Semua fungsi mengembalikan Promise sehingga kode server sama untuk kedua database.
const path = require('path'), fs = require('fs');

const PG_URL = process.env.DATABASE_URL || '';
const isPg = /^postgres(ql)?:/i.test(PG_URL);
const NO_DB = !isPg && !!process.env.VERCEL;   // di Vercel disk bersifat sementara & hanya-baca: wajib pakai PostgreSQL
let core;

if (isPg) {
  const { Pool, types } = require('pg');
  types.setTypeParser(20, v => parseInt(v, 10));   // bigint -> number
  types.setTypeParser(1700, v => parseFloat(v));   // numeric -> number
  const local = /@(localhost|127\.0\.0\.1)/.test(PG_URL);
  const pool = new Pool({ connectionString: PG_URL, ssl: local || process.env.PGSSL === 'off' ? false : { rejectUnauthorized: false }, max: +process.env.PGPOOL_MAX || 3 });
  const conv = s => { let i = 0; return s.replace(/\?/g, () => '$' + (++i)); };   // ? -> $1, $2, ...
  const wrap = c => ({
    all: (s, p = []) => c.query(conv(s), p).then(r => r.rows),
    run: (s, p = []) => c.query(conv(s), p).then(r => ({ changes: r.rowCount })),
    exec: s => c.query(s).then(() => {})
  });
  core = Object.assign(wrap(pool), {
    tx: async fn => {
      const c = await pool.connect();
      try { await c.query('BEGIN'); const r = await fn(wrap(c)); await c.query('COMMIT'); return r; }
      catch (e) { try { await c.query('ROLLBACK'); } catch (_) {} throw e; }
      finally { c.release(); }
    }
  });
} else if (NO_DB) {
  const gagal = () => Promise.reject(new Error('DATABASE_URL belum diatur di Vercel'));
  core = { all: gagal, run: gagal, exec: gagal, tx: gagal };
} else {
  const Database = require('better-sqlite3');
  const FILE = process.env.DB_FILE || path.join(__dirname, 'siakad.db');
  const db = new Database(FILE);
  db.pragma('journal_mode = WAL'); db.pragma('foreign_keys = ON');
  const q = {
    all: (s, p = []) => Promise.resolve(db.prepare(s).all(...p)),
    run: (s, p = []) => Promise.resolve({ changes: db.prepare(s).run(...p).changes }),
    exec: s => { db.exec(s); return Promise.resolve(); }
  };
  core = Object.assign({}, q, {
    tx: async fn => { db.exec('BEGIN'); try { const r = await fn(q); db.exec('COMMIT'); return r; } catch (e) { db.exec('ROLLBACK'); throw e; } }
  });
}
const withGet = q => Object.assign({}, q, { get: (s, p) => q.all(s, p).then(r => r[0]) });
const api = withGet(core);

let readyP;
function ready() { return readyP || (readyP = init().catch(e => { readyP = null; throw e; })); }
const VERSI = '4';   // naikkan angka ini jika skema berubah: tabel lama dihapus dan dibuat ulang
const DROP = ['rapor', 'surat', 'jadwal', 'nilai', 'presensi', 'tagihan', 'pengumuman', 'users', 'siswa', 'kelas', 'guru'];
async function init() {
  const schema = fs.readFileSync(path.join(__dirname, isPg ? 'schema.pg.sql' : 'schema.sqlite.sql'), 'utf8');
  await core.tx(async raw => {
    const q = withGet(raw);
    if (isPg) await q.run('SELECT pg_advisory_xact_lock(727)');   // cegah seed ganda saat beberapa instance menyala bersamaan
    await q.exec('CREATE TABLE IF NOT EXISTS meta (k TEXT PRIMARY KEY, v TEXT NOT NULL)');
    const v = await q.get("SELECT v FROM meta WHERE k = 'schema'");
    if (!v || v.v !== VERSI) {
      for (const t of DROP) await q.exec('DROP TABLE IF EXISTS ' + t + (isPg ? ' CASCADE' : ''));
      await q.exec(schema);
      await q.run("INSERT INTO meta (k, v) VALUES ('schema', ?) ON CONFLICT (k) DO UPDATE SET v = excluded.v", [VERSI]);
    }
    await require('./seed').seedIfEmpty(q, { isPg });
  });
}
async function reseed() { await ready(); await core.tx(raw => require('./seed').seedIfEmpty(withGet(raw), { isPg, force: true })); }

module.exports = Object.assign(api, { ready, reseed, isPg, driver: isPg ? 'postgres' : NO_DB ? 'belum diatur (isi DATABASE_URL)' : 'sqlite', tx: fn => core.tx(raw => fn(withGet(raw))) });
