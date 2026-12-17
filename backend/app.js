// API SIAKAD (Express). Dipakai oleh backend/server.js (lokal) dan api/index.js (Vercel).
// Semua aturan hak akses ada DI SINI (server), bukan hanya di tampilan.
const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('./db');
const { MAPEL, BULAN } = require('./db/seed');

const SECRET = process.env.JWT_SECRET || 'siakad-dev-secret-ganti-di-produksi';
if (db.isPg && !process.env.JWT_SECRET) console.warn('[peringatan] JWT_SECRET belum diatur; atur variabel ini di pengaturan hosting.');

const HARI = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat'];
const STATUS_HADIR = ['hadir', 'sakit', 'izin', 'alpa'];
const JENIS_WALI = ['Surat Izin', 'Surat Sakit'];   // izin & sakit siswa: diverifikasi wali kelas, lalu direkap ke TU
const JENIS_SURAT = { siswa: ['Surat Izin', 'Surat Sakit', 'Surat Keterangan Siswa Aktif', 'Surat Pindah Sekolah'], ortu: ['Surat Izin', 'Surat Sakit', 'Surat Keterangan Siswa Aktif', 'Surat Pindah Sekolah'], guru: ['Surat Keterangan Mengajar', 'Surat Izin'], admin: [] };
const PASS_DEFAULT = { admin: 'admin123', guru: 'guru123', siswa: 'siswa123', ortu: 'ortu123' };
const KKM = 75;

const app = express();
app.use(express.json({ limit: '1mb' }));

/* ---------- helper ---------- */
class Err extends Error { constructor(status, pesan) { super(pesan); this.status = status; } }
const bad = p => new Err(400, p), forbid = p => new Err(403, p || 'Anda tidak memiliki akses ke data ini.'), notFound = p => new Err(404, p || 'Data tidak ditemukan.'), conflict = p => new Err(409, p);
const H = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(e => onError(res, e));
function onError(res, e) {
  if (e instanceof Err) return res.status(e.status).json({ pesan: e.message });
  if (e.code === '23505' || /UNIQUE|duplicate key/i.test(e.message)) return res.status(409).json({ pesan: 'Data dengan nomor/identitas yang sama sudah terdaftar.' });
  if (['23502', '23514', '22P02', '23503'].includes(e.code) || /CHECK|NOT NULL|invalid input|FOREIGN KEY/i.test(e.message)) return res.status(400).json({ pesan: 'Data tidak lengkap atau tidak valid.' });
  console.error(e); res.status(500).json({ pesan: 'Terjadi kesalahan pada server.' });
}
const auth = H(async (req, res, next) => {
  let t; try { t = jwt.verify((req.headers.authorization || '').replace(/^Bearer /, ''), SECRET); } catch (e) { throw new Err(401, 'Sesi berakhir, silakan login kembali.'); }
  const u = await db.get('SELECT id, identitas, nama, role, ref_id, aktif FROM users WHERE id = ?', [t.id]);
  if (!u || !u.aktif || u.role !== t.role) throw new Err(401, 'Akun tidak aktif atau sesi tidak valid.');
  req.user = { id: u.id, identitas: u.identitas, nama: u.nama, role: u.role, ref: u.ref_id };
  next();
});
const allow = (...roles) => (req, res, next) => roles.includes(req.user.role) ? next() : res.status(403).json({ pesan: 'Anda tidak memiliki akses ke data ini.' });
const str = v => String(v === undefined || v === null ? '' : v).trim();
const int = v => Number.isFinite(+v) ? Math.trunc(+v) : NaN;
const cnt = async (sql, p) => (await db.get(sql, p)).c;
const pad = (n, w = 2) => String(n).padStart(w, '0');
const today = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Jakarta' });
const hariIni = () => new Date(today() + 'T00:00:00Z').getUTCDay();   // 1..5 = Senin..Jumat
const tglOk = t => /^\d{4}-\d{2}-\d{2}$/.test(t) && !isNaN(new Date(t + 'T00:00:00Z'));
function tahunAjaran() {
  const [y, m] = today().split('-').map(Number);
  return m >= 7 ? { tahun: `${y}/${y + 1}`, semester: 'Ganjil' } : { tahun: `${y - 1}/${y}`, semester: 'Genap' };
}
const na = n => Math.round((0.3 * n.tugas + 0.1 * n.kuis + 0.3 * n.uts + 0.3 * n.uas) * 10) / 10;
const predikat = v => v >= 90 ? 'A' : v >= 80 ? 'B' : v >= 70 ? 'C' : 'D';
const rata = a => a.length ? Math.round(a.reduce((x, y) => x + y, 0) / a.length * 10) / 10 : 0;
const persen = (a, b) => b ? Math.round(a / b * 1000) / 10 : 0;
const nilaiRow = r => { const v = na(r); return { ...r, na: v, predikat: predikat(v), tuntas: v >= KKM }; };

// guru: kelas yang diwalikan & kelas yang diajar (dari jadwal)
async function kelasGuru(ref) {
  const wali = (await db.all('SELECT nama FROM kelas WHERE wali_id = ? ORDER BY nama', [ref])).map(r => r.nama);
  const mengajar = (await db.all('SELECT DISTINCT kelas FROM jadwal WHERE guru_id = ? ORDER BY kelas', [ref])).map(r => r.kelas);
  return { wali, mengajar, semua: [...new Set([...wali, ...mengajar])].sort() };
}
const siswaSaya = ref => db.get('SELECT * FROM siswa WHERE id = ?', [ref]);
// kelas yang boleh dibuka user ini untuk melihat/mengisi data kelas
async function bolehKelas(req, kelas, { hanyaMengajar } = {}) {
  if (!kelas) throw bad('Pilih kelas terlebih dahulu.');
  if (!(await db.get('SELECT id FROM kelas WHERE nama = ?', [kelas]))) throw notFound('Kelas tidak ditemukan.');
  if (req.user.role === 'admin') return;
  if (req.user.role !== 'guru') throw forbid();
  const k = await kelasGuru(req.user.ref);
  if (!(hanyaMengajar ? k.mengajar : k.semua).includes(kelas)) throw forbid('Anda tidak mengampu kelas ini.');
}

/* ---------- health (tanpa database) ---------- */
app.get('/api/health', (req, res) => res.json({ ok: true, app: 'SIAKAD', database: db.driver, waktu: new Date().toISOString() }));
app.use('/api', (req, res, next) => db.ready().then(() => next()).catch(e => { console.error(e); res.status(503).json({ pesan: 'Database belum siap. Periksa DATABASE_URL.' }); }));

/* ---------- auth ---------- */
app.post('/api/auth/login', H(async (req, res) => {
  const { identitas, password, role } = req.body || {};
  const u = await db.get('SELECT * FROM users WHERE identitas = ? AND role = ?', [str(identitas), str(role)]);
  if (!u || !bcrypt.compareSync(str(password), u.password_hash)) throw new Err(401, 'Nomor identitas atau kata sandi salah.');
  if (!u.aktif) throw new Err(403, 'Akun dinonaktifkan. Hubungi admin TU.');
  const user = { id: u.id, nama: u.nama, role: u.role, ref: u.ref_id };
  res.json({ token: jwt.sign({ id: u.id, role: u.role }, SECRET, { expiresIn: '8h' }), user });
}));
app.get('/api/me', auth, H(async (req, res) => {
  const me = { id: req.user.id, identitas: req.user.identitas, nama: req.user.nama, role: req.user.role, ref: req.user.ref };
  if (me.role === 'guru') { const g = await db.get('SELECT * FROM guru WHERE id = ?', [me.ref]); me.mapel = g && g.mapel; me.hp = g && g.hp; Object.assign(me, await kelasGuru(me.ref)); }
  if (me.role === 'siswa' || me.role === 'ortu') me.siswa = await siswaSaya(me.ref);
  res.json(me);
}));
app.post('/api/auth/password', auth, H(async (req, res) => {
  const { lama, baru } = req.body || {};
  const u = await db.get('SELECT password_hash FROM users WHERE id = ?', [req.user.id]);
  if (!bcrypt.compareSync(str(lama), u.password_hash)) throw bad('Kata sandi lama salah.');
  if (str(baru).length < 6) throw bad('Kata sandi baru minimal 6 karakter.');
  await db.run('UPDATE users SET password_hash = ? WHERE id = ?', [bcrypt.hashSync(str(baru), 8), req.user.id]);
  res.json({ pesan: 'Kata sandi berhasil diganti.' });
}));

/* ---------- meta ---------- */
app.get('/api/meta', auth, H(async (req, res) => {
  const kelas = await db.all('SELECT nama, tingkat FROM kelas ORDER BY tingkat DESC, nama');
  res.json({ kelas: kelas.map(k => k.nama), mapel: MAPEL, hari: HARI, jenisSurat: JENIS_SURAT[req.user.role], tahunAjaran: tahunAjaran(), kkm: KKM, hariIni: hariIni(), tanggal: today() });
}));

/* ---------- siswa (admin) ---------- */
const validSiswa = async (d, id) => {
  const o = { nisn: str(d.nisn), nama: str(d.nama), gender: str(d.gender), kelas: str(d.kelas), hp: str(d.hp), status: str(d.status) || 'Aktif' };
  if (!/^\d{8,10}$/.test(o.nisn)) throw bad('NISN harus 8-10 digit angka.');
  if (o.nama.length < 3) throw bad('Nama minimal 3 karakter.');
  if (!['L', 'P'].includes(o.gender)) throw bad('Pilih jenis kelamin.');
  if (!(await db.get('SELECT id FROM kelas WHERE nama = ?', [o.kelas]))) throw bad('Kelas tidak valid.');
  if (!/^\d{9,14}$/.test(o.hp)) throw bad('No. HP orang tua harus 9-14 digit angka (dipakai sebagai login orang tua).');
  if (!['Aktif', 'Lulus', 'Pindah', 'Nonaktif'].includes(o.status)) throw bad('Status tidak valid.');
  if (await db.get('SELECT id FROM siswa WHERE nisn = ? AND id <> ?', [o.nisn, id || 0])) throw conflict('NISN sudah terdaftar.');
  if (await db.get("SELECT id FROM users WHERE identitas = ? AND role = 'ortu' AND (ref_id IS NULL OR ref_id <> ?)", [o.hp, id || 0])) throw conflict('No. HP sudah dipakai orang tua siswa lain.');
  return o;
};
const namaOrtu = nama => 'Orang Tua ' + nama.split(' ')[0];
const siswa = express.Router();
siswa.use(auth, allow('admin'));
siswa.get('/', H(async (req, res) => {
  const w = [], p = [];
  if (req.query.kelas) { w.push('kelas = ?'); p.push(req.query.kelas); }
  res.json(await db.all(`SELECT * FROM siswa ${w.length ? 'WHERE ' + w.join(' AND ') : ''} ORDER BY kelas, nama`, p));
}));
siswa.post('/', H(async (req, res) => {
  const o = await validSiswa(req.body || {});
  const row = await db.tx(async q => {
    const s = await q.get('INSERT INTO siswa (nisn,nama,gender,kelas,status,hp) VALUES (?,?,?,?,?,?) RETURNING *', [o.nisn, o.nama, o.gender, o.kelas, o.status, o.hp]);
    await q.run("INSERT INTO users (identitas,nama,role,password_hash,ref_id) VALUES (?,?,'siswa',?,?)", [o.nisn, o.nama, bcrypt.hashSync(PASS_DEFAULT.siswa, 8), s.id]);
    await q.run("INSERT INTO users (identitas,nama,role,password_hash,ref_id) VALUES (?,?,'ortu',?,?)", [o.hp, namaOrtu(o.nama), bcrypt.hashSync(PASS_DEFAULT.ortu, 8), s.id]);
    return s;
  });
  res.status(201).json(row);
}));
siswa.put('/:id', H(async (req, res) => {
  const id = int(req.params.id); if (!(await db.get('SELECT id FROM siswa WHERE id = ?', [id]))) throw notFound();
  const o = await validSiswa(req.body || {}, id);
  const row = await db.tx(async q => {
    await q.run('UPDATE siswa SET nisn=?, nama=?, gender=?, kelas=?, status=?, hp=? WHERE id=?', [o.nisn, o.nama, o.gender, o.kelas, o.status, o.hp, id]);
    await q.run("UPDATE users SET identitas=?, nama=? WHERE role='siswa' AND ref_id=?", [o.nisn, o.nama, id]);
    await q.run("UPDATE users SET identitas=?, nama=? WHERE role='ortu' AND ref_id=?", [o.hp, namaOrtu(o.nama), id]);
    return q.get('SELECT * FROM siswa WHERE id = ?', [id]);
  });
  res.json(row);
}));
siswa.delete('/:id', H(async (req, res) => {
  const id = int(req.params.id);
  if (!(await db.get('SELECT id FROM siswa WHERE id = ?', [id]))) throw notFound();
  await db.tx(async q => { await q.run("DELETE FROM users WHERE role IN ('siswa','ortu') AND ref_id = ?", [id]); await q.run('DELETE FROM siswa WHERE id = ?', [id]); });
  res.json({ pesan: 'Siswa beserta akun login dan datanya dihapus.' });
}));
app.use('/api/siswa', siswa);

/* ---------- guru (admin) ---------- */
const validGuru = async (d, id) => {
  const o = { nip: str(d.nip), nama: str(d.nama), mapel: str(d.mapel), hp: str(d.hp), status: str(d.status) || 'Aktif' };
  if (!/^\d{8,18}$/.test(o.nip)) throw bad('NIP harus 8-18 digit angka.');
  if (o.nama.length < 3) throw bad('Nama minimal 3 karakter.');
  if (!MAPEL.includes(o.mapel)) throw bad('Pilih mata pelajaran yang diampu.');
  if (o.hp && !/^\d{9,14}$/.test(o.hp)) throw bad('No. HP harus 9-14 digit angka.');
  if (!['Aktif', 'Cuti', 'Nonaktif'].includes(o.status)) throw bad('Status tidak valid.');
  if (await db.get('SELECT id FROM guru WHERE nip = ? AND id <> ?', [o.nip, id || 0])) throw conflict('NIP sudah terdaftar.');
  return o;
};
const guru = express.Router();
guru.use(auth, allow('admin'));
guru.get('/', H(async (req, res) => {
  const rows = await db.all('SELECT g.*, (SELECT COUNT(*) FROM jadwal j WHERE j.guru_id = g.id) AS jam FROM guru g ORDER BY g.nama');
  const wali = await db.all('SELECT nama, wali_id FROM kelas WHERE wali_id IS NOT NULL');
  res.json(rows.map(g => ({ ...g, jam: +g.jam, wali: wali.filter(k => k.wali_id === g.id).map(k => k.nama) })));
}));
guru.post('/', H(async (req, res) => {
  const o = await validGuru(req.body || {});
  const row = await db.tx(async q => {
    const g = await q.get('INSERT INTO guru (nip,nama,mapel,status,hp) VALUES (?,?,?,?,?) RETURNING *', [o.nip, o.nama, o.mapel, o.status, o.hp]);
    await q.run("INSERT INTO users (identitas,nama,role,password_hash,ref_id) VALUES (?,?,'guru',?,?)", [o.nip, o.nama, bcrypt.hashSync(PASS_DEFAULT.guru, 8), g.id]);
    return g;
  });
  res.status(201).json(row);
}));
guru.put('/:id', H(async (req, res) => {
  const id = int(req.params.id); const old = await db.get('SELECT * FROM guru WHERE id = ?', [id]); if (!old) throw notFound();
  const o = await validGuru(req.body || {}, id);
  if (o.mapel !== old.mapel && await cnt('SELECT CAST(COUNT(*) AS INTEGER) AS c FROM jadwal WHERE guru_id = ?', [id])) throw conflict('Mapel tidak bisa diubah karena guru masih punya jadwal mengajar. Hapus jadwalnya dulu.');
  const row = await db.tx(async q => {
    await q.run('UPDATE guru SET nip=?, nama=?, mapel=?, status=?, hp=? WHERE id=?', [o.nip, o.nama, o.mapel, o.status, o.hp, id]);
    await q.run("UPDATE users SET identitas=?, nama=? WHERE role='guru' AND ref_id=?", [o.nip, o.nama, id]);
    return q.get('SELECT * FROM guru WHERE id = ?', [id]);
  });
  res.json(row);
}));
guru.delete('/:id', H(async (req, res) => {
  const id = int(req.params.id);
  if (!(await db.get('SELECT id FROM guru WHERE id = ?', [id]))) throw notFound();
  await db.tx(async q => { await q.run("DELETE FROM users WHERE role = 'guru' AND ref_id = ?", [id]); await q.run('DELETE FROM guru WHERE id = ?', [id]); });
  res.json({ pesan: 'Guru, akun login, dan jadwal mengajarnya dihapus. Wali kelas yang kosong perlu diisi ulang.' });
}));
app.use('/api/guru', guru);

/* ---------- kelas ---------- */
const kelas = express.Router();
kelas.use(auth, allow('admin'));
kelas.get('/', H(async (req, res) => {
  const rows = await db.all('SELECT k.*, g.nama AS wali, (SELECT COUNT(*) FROM siswa s WHERE s.kelas = k.nama) AS jumlah FROM kelas k LEFT JOIN guru g ON g.id = k.wali_id ORDER BY k.tingkat DESC, k.nama');
  res.json(rows.map(r => ({ ...r, jumlah: +r.jumlah })));
}));
const validKelas = async (d, id) => {
  const o = { nama: str(d.nama).toUpperCase(), tingkat: int(d.tingkat), wali_id: d.wali_id ? int(d.wali_id) : null };
  if (!/^[VIX]{1,4}-[A-Z]$/.test(o.nama)) throw bad('Nama kelas memakai format seperti VII-A, VIII-B, IX-C.');
  if (![7, 8, 9].includes(o.tingkat)) throw bad('Tingkat harus 7, 8, atau 9.');
  if (o.wali_id && !(await db.get('SELECT id FROM guru WHERE id = ?', [o.wali_id]))) throw bad('Wali kelas tidak ditemukan.');
  if (o.wali_id && await db.get('SELECT id FROM kelas WHERE wali_id = ? AND id <> ?', [o.wali_id, id || 0])) throw conflict('Guru tersebut sudah menjadi wali kelas lain.');
  if (await db.get('SELECT id FROM kelas WHERE nama = ? AND id <> ?', [o.nama, id || 0])) throw conflict('Nama kelas sudah ada.');
  return o;
};
kelas.post('/', H(async (req, res) => {
  const o = await validKelas(req.body || {});
  res.status(201).json(await db.get('INSERT INTO kelas (nama,tingkat,wali_id) VALUES (?,?,?) RETURNING *', [o.nama, o.tingkat, o.wali_id]));
}));
kelas.put('/:id', H(async (req, res) => {
  const id = int(req.params.id), old = await db.get('SELECT * FROM kelas WHERE id = ?', [id]); if (!old) throw notFound();
  const o = await validKelas(req.body || {}, id);
  const row = await db.tx(async q => {
    await q.run('UPDATE kelas SET nama=?, tingkat=?, wali_id=? WHERE id=?', [o.nama, o.tingkat, o.wali_id, id]);
    if (o.nama !== old.nama) { await q.run('UPDATE siswa SET kelas=? WHERE kelas=?', [o.nama, old.nama]); await q.run('UPDATE jadwal SET kelas=? WHERE kelas=?', [o.nama, old.nama]); }
    return q.get('SELECT * FROM kelas WHERE id = ?', [id]);
  });
  res.json(row);
}));
kelas.delete('/:id', H(async (req, res) => {
  const id = int(req.params.id), k = await db.get('SELECT * FROM kelas WHERE id = ?', [id]); if (!k) throw notFound();
  if (await cnt('SELECT CAST(COUNT(*) AS INTEGER) AS c FROM siswa WHERE kelas = ?', [k.nama])) throw conflict('Kelas masih berisi siswa. Pindahkan siswanya dulu.');
  await db.tx(async q => { await q.run('DELETE FROM jadwal WHERE kelas = ?', [k.nama]); await q.run('DELETE FROM kelas WHERE id = ?', [id]); });
  res.json({ pesan: 'Kelas dan jadwalnya dihapus.' });
}));
app.use('/api/kelas', kelas);

/* ---------- jadwal ---------- */
app.get('/api/jadwal', auth, H(async (req, res) => {
  const { role, ref } = req.user, w = [], p = [];
  if (role === 'guru') { w.push('j.guru_id = ?'); p.push(ref); }
  else if (role === 'siswa' || role === 'ortu') { const s = await siswaSaya(ref); w.push('j.kelas = ?'); p.push(s ? s.kelas : ''); }
  else if (req.query.kelas) { w.push('j.kelas = ?'); p.push(req.query.kelas); }
  res.json(await db.all(`SELECT j.*, g.nama AS guru FROM jadwal j JOIN guru g ON g.id = j.guru_id ${w.length ? 'WHERE ' + w.join(' AND ') : ''} ORDER BY j.hari, j.jam, j.kelas`, p));
}));
app.post('/api/jadwal', auth, allow('admin'), H(async (req, res) => {
  const b = req.body || {}, d = { kelas: str(b.kelas), hari: int(b.hari), jam: int(b.jam), mapel: str(b.mapel), guru_id: int(b.guru_id), ruang: str(b.ruang) };
  if (!(await db.get('SELECT id FROM kelas WHERE nama = ?', [d.kelas]))) throw bad('Kelas tidak valid.');
  if (!(d.hari >= 1 && d.hari <= 5) || !(d.jam >= 1 && d.jam <= 8)) throw bad('Hari (Senin-Jumat) dan jam ke-1 s/d 8 wajib diisi.');
  const g = await db.get('SELECT * FROM guru WHERE id = ?', [d.guru_id]); if (!g) throw bad('Pilih guru pengajar.');
  if (g.mapel !== d.mapel) throw bad(`${g.nama} mengampu ${g.mapel}, bukan ${d.mapel || 'mapel kosong'}.`);
  if (!d.ruang) throw bad('Ruang wajib diisi.');
  const kon = async (sql, p, msg) => { const r = await db.get(sql, p); if (r) throw conflict(msg(r)); };
  await kon('SELECT * FROM jadwal WHERE kelas=? AND hari=? AND jam=?', [d.kelas, d.hari, d.jam], r => `Bentrok: kelas ${d.kelas} sudah punya pelajaran ${r.mapel} pada jam tersebut.`);
  await kon('SELECT * FROM jadwal WHERE guru_id=? AND hari=? AND jam=?', [d.guru_id, d.hari, d.jam], r => `Bentrok: ${g.nama} sudah mengajar di kelas ${r.kelas} pada jam tersebut.`);
  await kon('SELECT * FROM jadwal WHERE ruang=? AND hari=? AND jam=?', [d.ruang, d.hari, d.jam], r => `Bentrok: ruang ${d.ruang} dipakai kelas ${r.kelas} pada jam tersebut.`);
  res.status(201).json(await db.get('INSERT INTO jadwal (kelas,hari,jam,mapel,guru_id,ruang) VALUES (?,?,?,?,?,?) RETURNING *', [d.kelas, d.hari, d.jam, d.mapel, d.guru_id, d.ruang]));
}));
app.delete('/api/jadwal/:id', auth, allow('admin'), H(async (req, res) => {
  const r = await db.run('DELETE FROM jadwal WHERE id = ?', [int(req.params.id)]);
  if (!r.changes) throw notFound(); res.json({ pesan: 'Jadwal dihapus.' });
}));

/* ---------- presensi ---------- */
// guru mengisi presensi untuk kelas yang diwalikan / diajarnya
app.get('/api/presensi/kelas', auth, allow('guru'), H(async (req, res) => {
  const kls = str(req.query.kelas), tgl = str(req.query.tanggal) || today();
  await bolehKelas(req, kls); if (!tglOk(tgl)) throw bad('Format tanggal tidak valid.');
  const rows = await db.all('SELECT s.id AS siswa_id, s.nisn, s.nama, s.hp, p.status FROM siswa s LEFT JOIN presensi p ON p.siswa_id = s.id AND p.tanggal = ? WHERE s.kelas = ? AND s.status = ? ORDER BY s.nama', [tgl, kls, 'Aktif']);
  res.json({ kelas: kls, tanggal: tgl, siswa: rows });
}));
app.post('/api/presensi/bulk', auth, allow('guru'), H(async (req, res) => {
  const { kelas: kls, tanggal, items } = req.body || {};
  await bolehKelas(req, str(kls));
  if (!tglOk(str(tanggal))) throw bad('Tanggal wajib diisi (format YYYY-MM-DD).');
  if (tanggal > today()) throw bad('Presensi tidak bisa diisi untuk tanggal yang belum terjadi.');
  if (!Array.isArray(items) || !items.length || items.some(i => !STATUS_HADIR.includes(i.status))) throw bad('Daftar presensi (hadir/sakit/izin/alpa) wajib diisi.');
  const siswaKelas = await db.all('SELECT id, nama, hp FROM siswa WHERE kelas = ?', [kls]);
  const map = new Map(siswaKelas.map(s => [s.id, s]));
  if (items.some(i => !map.has(int(i.siswa_id)))) throw forbid('Ada siswa yang bukan anggota kelas ini.');
  await db.tx(async q => { for (const i of items) await q.run('INSERT INTO presensi (siswa_id,tanggal,status) VALUES (?,?,?) ON CONFLICT (siswa_id,tanggal) DO UPDATE SET status = excluded.status', [int(i.siswa_id), tanggal, i.status]); });
  const LABEL_STATUS = { sakit: 'Sakit', izin: 'Izin', alpa: 'Alpa' };
  const notifWA = items.filter(i => i.status !== 'hadir').map(i => {
    const s = map.get(int(i.siswa_id));
    const pesan = `Assalamualaikum, Bapak/Ibu Orang Tua/Wali dari ananda ${s.nama}. Kami informasikan bahwa pada presensi tanggal ${tanggal} di kelas ${kls}, ananda tercatat *${LABEL_STATUS[i.status]}*. Terima kasih atas perhatiannya. - Wali Kelas ${kls}, SIAKAD Akademi Kreativa.`;
    return { siswa_id: s.id, nama: s.nama, status: i.status, hp: s.hp, pesan };
  });
  res.json({ pesan: `Presensi ${items.length} siswa kelas ${kls} tanggal ${tanggal} tersimpan.`, notifWA });
}));
// rekap per kelas (admin: semua kelas, guru: kelas yang diampu)
app.get('/api/presensi/rekap', auth, allow('admin', 'guru'), H(async (req, res) => {
  const kls = str(req.query.kelas); await bolehKelas(req, kls);
  const p = [], on = [];
  if (req.query.dari) { if (!tglOk(req.query.dari)) throw bad('Tanggal "dari" tidak valid.'); on.push('p.tanggal >= ?'); p.push(req.query.dari); }
  if (req.query.sampai) { if (!tglOk(req.query.sampai)) throw bad('Tanggal "sampai" tidak valid.'); on.push('p.tanggal <= ?'); p.push(req.query.sampai); }
  const rows = await db.all(`SELECT s.id, s.nisn, s.nama, p.status, COUNT(p.id) AS n FROM siswa s LEFT JOIN presensi p ON p.siswa_id = s.id ${on.map(x => 'AND ' + x).join(' ')} WHERE s.kelas = ? GROUP BY s.id, s.nisn, s.nama, p.status ORDER BY s.nama`, [...p, kls]);
  const m = new Map();
  rows.forEach(r => { if (!m.has(r.id)) m.set(r.id, { siswa_id: r.id, nisn: r.nisn, nama: r.nama, hadir: 0, sakit: 0, izin: 0, alpa: 0 }); if (r.status) m.get(r.id)[r.status] = +r.n; });
  const out = [...m.values()].map(x => { const t = x.hadir + x.sakit + x.izin + x.alpa; return { ...x, total: t, persen: persen(x.hadir, t) }; });
  res.json({ kelas: kls, siswa: out });
}));
// presensi milik siswa / anak
app.get('/api/presensi/saya', auth, allow('siswa', 'ortu'), H(async (req, res) => {
  const rows = await db.all('SELECT tanggal, status FROM presensi WHERE siswa_id = ? ORDER BY tanggal DESC', [req.user.ref]);
  const c = { hadir: 0, sakit: 0, izin: 0, alpa: 0 }; rows.forEach(r => c[r.status]++);
  res.json({ riwayat: rows, ...c, total: rows.length, persen: persen(c.hadir, rows.length) });
}));

/* ---------- nilai ---------- */
app.get('/api/nilai/kelas', auth, allow('admin', 'guru'), H(async (req, res) => {
  const kls = str(req.query.kelas), mapel = str(req.query.mapel);
  await bolehKelas(req, kls, { hanyaMengajar: req.user.role === 'guru' });
  if (!MAPEL.includes(mapel)) throw bad('Pilih mata pelajaran.');
  if (req.user.role === 'guru') { const g = await db.get('SELECT mapel FROM guru WHERE id = ?', [req.user.ref]); if (g.mapel !== mapel) throw forbid('Anda hanya boleh mengelola nilai mata pelajaran ' + g.mapel + '.'); }
  const rows = await db.all('SELECT s.id AS siswa_id, s.nisn, s.nama, n.tugas, n.kuis, n.uts, n.uas FROM siswa s LEFT JOIN nilai n ON n.siswa_id = s.id AND n.mapel = ? WHERE s.kelas = ? AND s.status = ? ORDER BY s.nama', [mapel, kls, 'Aktif']);
  res.json({ kelas: kls, mapel, kkm: KKM, siswa: rows.map(r => r.tugas === null ? { ...r, tugas: '', kuis: '', uts: '', uas: '', na: null } : { ...r, na: na(r) }) });
}));
app.post('/api/nilai/bulk', auth, allow('guru'), H(async (req, res) => {
  const { kelas: kls, mapel, items } = req.body || {};
  await bolehKelas(req, str(kls), { hanyaMengajar: true });
  const g = await db.get('SELECT mapel FROM guru WHERE id = ?', [req.user.ref]);
  if (g.mapel !== mapel) throw forbid('Anda hanya boleh mengisi nilai mata pelajaran ' + g.mapel + '.');
  if (!Array.isArray(items) || !items.length) throw bad('Data nilai kosong.');
  const ids = new Set((await db.all('SELECT id FROM siswa WHERE kelas = ?', [kls])).map(r => r.id));
  const clean = items.map(i => ({ siswa_id: int(i.siswa_id), tugas: int(i.tugas), kuis: int(i.kuis), uts: int(i.uts), uas: int(i.uas) }));
  for (const i of clean) {
    if (!ids.has(i.siswa_id)) throw forbid('Ada siswa yang bukan anggota kelas ini.');
    if (['tugas', 'kuis', 'uts', 'uas'].some(k => !(i[k] >= 0 && i[k] <= 100))) throw bad('Semua nilai harus berupa angka 0-100.');
  }
  await db.tx(async q => { for (const i of clean) await q.run('INSERT INTO nilai (siswa_id,mapel,tugas,kuis,uts,uas) VALUES (?,?,?,?,?,?) ON CONFLICT (siswa_id,mapel) DO UPDATE SET tugas=excluded.tugas, kuis=excluded.kuis, uts=excluded.uts, uas=excluded.uas', [i.siswa_id, mapel, i.tugas, i.kuis, i.uts, i.uas]); });
  res.json({ pesan: `Nilai ${mapel} kelas ${kls} untuk ${clean.length} siswa tersimpan.` });
}));
app.get('/api/nilai/saya', auth, allow('siswa', 'ortu'), H(async (req, res) => {
  const rows = (await db.all('SELECT mapel, tugas, kuis, uts, uas FROM nilai WHERE siswa_id = ? ORDER BY mapel', [req.user.ref])).map(nilaiRow);
  res.json({ nilai: rows, rata: rata(rows.map(r => r.na)), kkm: KKM });
}));

/* ---------- rapor ---------- */
async function bolehRapor(req, siswaId) {
  const s = await db.get('SELECT * FROM siswa WHERE id = ?', [siswaId]); if (!s) throw notFound('Siswa tidak ditemukan.');
  const { role, ref } = req.user;
  if (role === 'admin') return s;
  if (role === 'guru') { if ((await kelasGuru(ref)).wali.includes(s.kelas)) return s; throw forbid('Rapor hanya dapat dibuka oleh wali kelas.'); }
  if (ref === s.id) return s;
  throw forbid();
}
app.get('/api/rapor/siswa', auth, allow('admin', 'guru'), H(async (req, res) => {   // daftar siswa untuk dipilih
  const kls = str(req.query.kelas);
  if (req.user.role === 'guru') { if (!(await kelasGuru(req.user.ref)).wali.includes(kls)) throw forbid('Rapor hanya dapat dibuka oleh wali kelas.'); }
  else await bolehKelas(req, kls);
  res.json(await db.all('SELECT id, nisn, nama FROM siswa WHERE kelas = ? ORDER BY nama', [kls]));
}));
app.get('/api/rapor/:siswaId', auth, H(async (req, res) => {
  const s = await bolehRapor(req, int(req.params.siswaId));
  const nilai = (await db.all('SELECT mapel, tugas, kuis, uts, uas FROM nilai WHERE siswa_id = ? ORDER BY mapel', [s.id])).map(nilaiRow);
  const pres = await db.all('SELECT status, COUNT(*) AS n FROM presensi WHERE siswa_id = ? GROUP BY status', [s.id]);
  const c = { hadir: 0, sakit: 0, izin: 0, alpa: 0 }; pres.forEach(r => { c[r.status] = +r.n; });
  const k = await db.get('SELECT g.nama AS wali FROM kelas k LEFT JOIN guru g ON g.id = k.wali_id WHERE k.nama = ?', [s.kelas]);
  const r = await db.get('SELECT catatan FROM rapor WHERE siswa_id = ?', [s.id]);
  res.json({ siswa: { id: s.id, nisn: s.nisn, nama: s.nama, kelas: s.kelas, gender: s.gender }, wali: k ? k.wali : null, tahunAjaran: tahunAjaran(), nilai, rata: rata(nilai.map(x => x.na)), kkm: KKM, presensi: c, catatan: r ? r.catatan : '' });
}));
app.put('/api/rapor/:siswaId/catatan', auth, allow('admin', 'guru'), H(async (req, res) => {
  const s = await bolehRapor(req, int(req.params.siswaId)), c = str((req.body || {}).catatan);
  if (c.length > 500) throw bad('Catatan maksimal 500 karakter.');
  await db.run('INSERT INTO rapor (siswa_id,catatan) VALUES (?,?) ON CONFLICT (siswa_id) DO UPDATE SET catatan = excluded.catatan', [s.id, c]);
  res.json({ pesan: 'Catatan wali kelas tersimpan.' });
}));

/* ---------- tagihan / keuangan ---------- */
app.get('/api/tagihan', auth, allow('admin', 'siswa', 'ortu'), H(async (req, res) => {
  const w = [], p = [];
  if (req.user.role !== 'admin') { w.push('t.siswa_id = ?'); p.push(req.user.ref); }
  else { if (req.query.status) { w.push('t.status = ?'); p.push(req.query.status); } if (req.query.kelas) { w.push('s.kelas = ?'); p.push(req.query.kelas); } }
  res.json(await db.all(`SELECT t.*, s.nama, s.nisn, s.kelas FROM tagihan t JOIN siswa s ON s.id = t.siswa_id ${w.length ? 'WHERE ' + w.join(' AND ') : ''} ORDER BY t.id DESC`, p));
}));
app.post('/api/tagihan/generate', auth, allow('admin'), H(async (req, res) => {
  const b = req.body || {}, periode = str(b.periode), nominal = int(b.nominal), kls = str(b.kelas);
  if (!/^(Januari|Februari|Maret|April|Mei|Juni|Juli|Agustus|September|Oktober|November|Desember) \d{4}$/.test(periode)) throw bad('Periode memakai format "Januari 2027".');
  if (!(nominal >= 10000 && nominal <= 100000000)) throw bad('Nominal tidak valid (minimal Rp10.000).');
  if (kls && !(await db.get('SELECT id FROM kelas WHERE nama = ?', [kls]))) throw bad('Kelas tidak valid.');
  const sw = await db.all(`SELECT id FROM siswa WHERE status = 'Aktif' ${kls ? 'AND kelas = ?' : ''}`, kls ? [kls] : []);
  let n = 0;
  await db.tx(async q => { for (const s of sw) n += (await q.run('INSERT INTO tagihan (siswa_id,periode,nominal) VALUES (?,?,?) ON CONFLICT (siswa_id,periode) DO NOTHING', [s.id, periode, nominal])).changes || 0; });
  res.json({ pesan: n ? `${n} tagihan ${periode} dibuat${sw.length - n ? ` (${sw.length - n} siswa sudah punya tagihan periode ini)` : ''}.` : 'Semua siswa sudah punya tagihan untuk periode ini.', dibuat: n });
}));
app.put('/api/tagihan/:id/bayar', auth, allow('siswa', 'ortu'), H(async (req, res) => {
  const t = await db.get('SELECT * FROM tagihan WHERE id = ?', [int(req.params.id)]);
  if (!t || t.siswa_id !== req.user.ref) throw notFound('Tagihan tidak ditemukan.');
  const metode = str((req.body || {}).metode), ref = str((req.body || {}).referensi);
  if (!['Transfer Bank', 'QRIS', 'E-Wallet'].includes(metode)) throw bad('Pilih metode pembayaran.');
  if (ref.length < 3) throw bad('Isi nomor referensi / bukti transaksi.');
  if (t.status !== 'Belum Bayar') throw conflict('Tagihan ini sudah dibayar atau sedang diverifikasi.');
  await db.run("UPDATE tagihan SET status='Menunggu Verifikasi', metode=?, referensi=? WHERE id=?", [metode, ref, t.id]);
  res.json({ pesan: 'Pembayaran dikirim. Menunggu verifikasi admin TU.' });
}));
app.put('/api/tagihan/:id/verifikasi', auth, allow('admin'), H(async (req, res) => {
  const t = await db.get('SELECT * FROM tagihan WHERE id = ?', [int(req.params.id)]); if (!t) throw notFound();
  const aksi = str((req.body || {}).aksi);
  if (!['terima', 'tolak'].includes(aksi)) throw bad('Aksi harus terima atau tolak.');
  if (t.status !== 'Menunggu Verifikasi') throw conflict('Tagihan ini tidak sedang menunggu verifikasi.');
  if (aksi === 'terima') await db.run("UPDATE tagihan SET status='Lunas', tanggal_bayar=? WHERE id=?", [today(), t.id]);
  else await db.run("UPDATE tagihan SET status='Belum Bayar', metode='', referensi='' WHERE id=?", [t.id]);
  res.json({ pesan: aksi === 'terima' ? 'Pembayaran diterima, tagihan Lunas.' : 'Pembayaran ditolak, tagihan kembali Belum Bayar.' });
}));
app.put('/api/tagihan/:id/lunas', auth, allow('admin'), H(async (req, res) => {   // pembayaran tunai di loket TU
  const t = await db.get('SELECT * FROM tagihan WHERE id = ?', [int(req.params.id)]); if (!t) throw notFound();
  if (t.status === 'Lunas') throw conflict('Tagihan sudah lunas.');
  await db.run("UPDATE tagihan SET status='Lunas', metode='Tunai', tanggal_bayar=? WHERE id=?", [today(), t.id]);
  res.json({ pesan: 'Pembayaran tunai dicatat, tagihan Lunas.' });
}));
app.delete('/api/tagihan/:id', auth, allow('admin'), H(async (req, res) => {
  const r = await db.run('DELETE FROM tagihan WHERE id = ?', [int(req.params.id)]); if (!r.changes) throw notFound();
  res.json({ pesan: 'Tagihan dihapus.' });
}));

/* ---------- pengumuman ---------- */
const TARGET_ROLE = { admin: null, guru: 'Guru', siswa: 'Siswa', ortu: 'Orang Tua' };
app.get('/api/pengumuman', auth, H(async (req, res) => {
  const t = TARGET_ROLE[req.user.role];
  res.json(await db.all(`SELECT * FROM pengumuman ${t ? "WHERE target IN ('Semua', ?)" : ''} ORDER BY disematkan DESC, id DESC`, t ? [t] : []));
}));
const validPengumuman = d => {
  const o = { judul: str(d.judul), isi: str(d.isi), target: str(d.target) || 'Semua', disematkan: d.disematkan ? 1 : 0 };
  if (o.judul.length < 3) throw bad('Judul minimal 3 karakter.');
  if (o.isi.length < 5) throw bad('Isi pengumuman minimal 5 karakter.');
  if (!['Semua', 'Guru', 'Siswa', 'Orang Tua'].includes(o.target)) throw bad('Target tidak valid.');
  return o;
};
app.post('/api/pengumuman', auth, allow('admin'), H(async (req, res) => {
  const o = validPengumuman(req.body || {});
  res.status(201).json(await db.get('INSERT INTO pengumuman (judul,isi,target,disematkan) VALUES (?,?,?,?) RETURNING *', [o.judul, o.isi, o.target, o.disematkan]));
}));
app.put('/api/pengumuman/:id', auth, allow('admin'), H(async (req, res) => {
  const o = validPengumuman(req.body || {}), id = int(req.params.id);
  const r = await db.run('UPDATE pengumuman SET judul=?, isi=?, target=?, disematkan=? WHERE id=?', [o.judul, o.isi, o.target, o.disematkan, id]); if (!r.changes) throw notFound();
  res.json(await db.get('SELECT * FROM pengumuman WHERE id = ?', [id]));
}));
app.delete('/api/pengumuman/:id', auth, allow('admin'), H(async (req, res) => {
  const r = await db.run('DELETE FROM pengumuman WHERE id = ?', [int(req.params.id)]); if (!r.changes) throw notFound();
  res.json({ pesan: 'Pengumuman dihapus.' });
}));

/* ---------- surat ----------
   Izin & sakit siswa/orang tua -> wali kelas memverifikasi. Persetujuan otomatis mengisi presensi siswa pada tanggal izin,
   lalu admin TU hanya melihat hasilnya (rekap, tidak bisa memverifikasi). Surat lain langsung ke TU. */
const SELECT_SURAT = `SELECT s.*, u.nama AS pemohon, u.role AS peran, k.nama AS kelas_pemohon, k.wali_id AS wali_kelas_id
  FROM surat s LEFT JOIN users u ON u.id = s.pemohon_id
  LEFT JOIN siswa sx ON sx.id = u.ref_id AND u.role IN ('siswa','ortu')
  LEFT JOIN kelas k ON k.nama = sx.kelas`;
app.get('/api/surat', auth, H(async (req, res) => {
  const { role, id } = req.user;
  if (role === 'admin') return res.json(await db.all(`${SELECT_SURAT} WHERE s.tujuan = 'tu' OR s.status <> 'Diproses' ORDER BY s.id DESC`));
  if (role === 'guru') {
    return res.json(await db.all(`${SELECT_SURAT} WHERE (s.tujuan = 'wali' AND k.wali_id = ?) OR s.pemohon_id = ? ORDER BY s.id DESC`, [req.user.ref, id]));
  }
  // siswa: surat miliknya; orang tua: surat miliknya dan surat yang diajukan atas nama anaknya
  res.json(await db.all(`${SELECT_SURAT} WHERE s.pemohon_id = ? OR sx.id = ? ORDER BY s.id DESC`, [id, req.user.ref]));
}));
app.post('/api/surat', auth, allow('guru', 'siswa', 'ortu'), H(async (req, res) => {
  const b = req.body || {}, jenis = str(b.jenis), keperluan = str(b.keperluan), tglIzin = str(b.tgl_izin);
  if (!JENIS_SURAT[req.user.role].includes(jenis)) throw bad('Pilih jenis surat.');
  if (keperluan.length < 5) throw bad('Keperluan minimal 5 karakter.');
  const viaWali = JENIS_WALI.includes(jenis) && req.user.role !== 'guru';
  if (viaWali && !tglOk(tglIzin)) throw bad('Isi tanggal tidak masuk untuk izin/sakit.');
  if (viaWali && !(await db.get('SELECT k.id FROM siswa s JOIN kelas k ON k.nama = s.kelas WHERE s.id = ? AND k.wali_id IS NOT NULL', [req.user.ref])))
    throw bad('Kelas siswa belum memiliki wali kelas. Hubungi admin TU.');
  const row = await db.get("INSERT INTO surat (jenis,pemohon_id,tujuan,tgl_izin,keperluan,tanggal) VALUES (?,?,?,?,?,?) RETURNING *",
    [jenis, req.user.id, viaWali ? 'wali' : 'tu', viaWali ? tglIzin : '', keperluan, today()]);
  res.status(201).json(row);
}));
app.put('/api/surat/:id', auth, allow('admin', 'guru'), H(async (req, res) => {
  const s = await db.get(`${SELECT_SURAT} WHERE s.id = ?`, [int(req.params.id)]); if (!s) throw notFound();
  const status = str((req.body || {}).status), catatan = str((req.body || {}).catatan);
  if (s.tujuan === 'wali') {
    if (req.user.role !== 'guru' || s.wali_kelas_id !== req.user.ref) throw forbid('Izin dan sakit siswa diverifikasi oleh wali kelas.');
    if (s.status !== 'Diproses') throw conflict('Surat ini sudah diverifikasi.');
    if (!['Disetujui', 'Ditolak'].includes(status)) throw bad('Pilih Disetujui atau Ditolak.');
  } else {
    if (req.user.role !== 'admin') throw forbid();
    if (!['Diproses', 'Disetujui', 'Ditolak', 'Selesai'].includes(status)) throw bad('Status tidak valid.');
  }
  if (status === 'Ditolak' && catatan.length < 3) throw bad('Isi alasan penolakan pada catatan.');
  const no = s.no_surat || (['Disetujui', 'Selesai'].includes(status) ? `${pad(s.id, 3)}/${s.tujuan === 'wali' ? 'WK' : 'TU'}/${today().slice(0, 4)}` : '');
  await db.tx(async q => {
    await q.run('UPDATE surat SET status=?, catatan=?, no_surat=? WHERE id=?', [status, catatan, no, s.id]);
    if (s.tujuan === 'wali' && status === 'Disetujui' && s.tgl_izin) {
      const sw = await q.get('SELECT ref_id FROM users WHERE id = ?', [s.pemohon_id]);
      const st = s.jenis === 'Surat Sakit' ? 'sakit' : 'izin';
      await q.run('INSERT INTO presensi (siswa_id,tanggal,status) VALUES (?,?,?) ON CONFLICT (siswa_id,tanggal) DO UPDATE SET status = excluded.status', [sw.ref_id, s.tgl_izin, st]);
    }
  });
  res.json({ pesan: s.tujuan === 'wali' ? (status === 'Disetujui' ? 'Izin disetujui. Presensi siswa tercatat dan direkap ke TU.' : 'Izin ditolak.') : 'Status surat diperbarui.' });
}));
app.delete('/api/surat/:id', auth, H(async (req, res) => {
  const s = await db.get('SELECT * FROM surat WHERE id = ?', [int(req.params.id)]); if (!s) throw notFound();
  if (req.user.role !== 'admin' && !(s.pemohon_id === req.user.id && s.status === 'Diproses')) throw forbid('Hanya permohonan berstatus Diproses milik Anda yang bisa dibatalkan.');
  await db.run('DELETE FROM surat WHERE id = ?', [s.id]); res.json({ pesan: 'Permohonan dihapus.' });
}));

/* ---------- akun (admin) ---------- */
app.get('/api/akun', auth, allow('admin'), H(async (req, res) => {
  const w = [], p = [];
  if (req.query.role) { w.push('role = ?'); p.push(req.query.role); }
  res.json(await db.all(`SELECT id, identitas, nama, role, aktif FROM users ${w.length ? 'WHERE ' + w.join(' AND ') : ''} ORDER BY CASE role WHEN 'admin' THEN 0 WHEN 'guru' THEN 1 WHEN 'siswa' THEN 2 ELSE 3 END, nama`, p));
}));
app.put('/api/akun/:id/reset', auth, allow('admin'), H(async (req, res) => {
  const u = await db.get('SELECT * FROM users WHERE id = ?', [int(req.params.id)]); if (!u) throw notFound();
  await db.run('UPDATE users SET password_hash = ? WHERE id = ?', [bcrypt.hashSync(PASS_DEFAULT[u.role], 8), u.id]);
  res.json({ pesan: `Kata sandi ${u.nama} direset ke ${PASS_DEFAULT[u.role]}.` });
}));
app.put('/api/akun/:id/aktif', auth, allow('admin'), H(async (req, res) => {
  const u = await db.get('SELECT * FROM users WHERE id = ?', [int(req.params.id)]); if (!u) throw notFound();
  if (u.id === req.user.id) throw bad('Akun yang sedang dipakai tidak bisa dinonaktifkan.');
  await db.run('UPDATE users SET aktif = ? WHERE id = ?', [(req.body || {}).aktif ? 1 : 0, u.id]);
  res.json({ pesan: (req.body || {}).aktif ? 'Akun diaktifkan.' : 'Akun dinonaktifkan.' });
}));

/* ---------- dashboard & notifikasi ---------- */
const jadwalHari = async (where, p) => hariIni() >= 1 && hariIni() <= 5
  ? db.all(`SELECT j.jam, j.kelas, j.mapel, j.ruang, g.nama AS guru FROM jadwal j JOIN guru g ON g.id = j.guru_id WHERE j.hari = ? AND ${where} ORDER BY j.jam`, [hariIni(), ...p]) : [];
app.get('/api/dashboard', auth, H(async (req, res) => {
  const { role, ref } = req.user, C = sql => cnt(sql), out = { role, tahunAjaran: tahunAjaran(), tanggal: today() };
  if (role === 'admin') {
    const sd = '7 hari terakhir';
    const rows = await db.all('SELECT tanggal, status, COUNT(*) AS n FROM presensi GROUP BY tanggal, status ORDER BY tanggal DESC');
    const per = new Map(); rows.forEach(r => { if (!per.has(r.tanggal)) per.set(r.tanggal, { hadir: 0, total: 0 }); const o = per.get(r.tanggal); o.total += +r.n; if (r.status === 'hadir') o.hadir += +r.n; });
    const tren = [...per.entries()].slice(0, 7).reverse().map(([tanggal, o]) => ({ tanggal, persen: persen(o.hadir, o.total) }));
    const tg = await db.all('SELECT status, COUNT(*) AS n, SUM(nominal) AS total FROM tagihan GROUP BY status');
    const get = s => tg.find(x => x.status === s) || { n: 0, total: 0 };
    Object.assign(out, {
      siswa: await C("SELECT CAST(COUNT(*) AS INTEGER) AS c FROM siswa WHERE status = 'Aktif'"), guru: await C("SELECT CAST(COUNT(*) AS INTEGER) AS c FROM guru WHERE status = 'Aktif'"), kelas: await C('SELECT CAST(COUNT(*) AS INTEGER) AS c FROM kelas'),
      suratDiproses: await C("SELECT CAST(COUNT(*) AS INTEGER) AS c FROM surat WHERE status = 'Diproses' AND tujuan = 'tu'"), menungguVerifikasi: +get('Menunggu Verifikasi').n,
      tagihan: { lunas: +get('Lunas').n, menunggu: +get('Menunggu Verifikasi').n, belum: +get('Belum Bayar').n, terkumpul: +get('Lunas').total || 0, tunggakan: +get('Belum Bayar').total || 0 },
      tren, perKelas: (await db.all('SELECT kelas AS nama, COUNT(*) AS n FROM siswa WHERE status = ? GROUP BY kelas ORDER BY kelas', ['Aktif'])).map(r => ({ nama: r.nama, n: +r.n })), periodeTren: sd });
  } else if (role === 'guru') {
    const g = await db.get('SELECT * FROM guru WHERE id = ?', [ref]), k = await kelasGuru(ref);
    const rataKelas = [];
    for (const kn of k.mengajar) { const r = (await db.all('SELECT n.tugas, n.kuis, n.uts, n.uas FROM nilai n JOIN siswa s ON s.id = n.siswa_id WHERE s.kelas = ? AND n.mapel = ?', [kn, g.mapel])).map(na); rataKelas.push({ kelas: kn, rata: rata(r) }); }
    const belumPres = [];
    for (const kn of k.wali) if (hariIni() >= 1 && hariIni() <= 5 && !(await cnt('SELECT CAST(COUNT(*) AS INTEGER) AS c FROM presensi p JOIN siswa s ON s.id = p.siswa_id WHERE s.kelas = ? AND p.tanggal = ?', [kn, today()]))) belumPres.push(kn);
    Object.assign(out, { guru: { nama: g.nama, mapel: g.mapel }, wali: k.wali, mengajar: k.mengajar, jadwalHariIni: await jadwalHari('j.guru_id = ?', [ref]), totalJam: await cnt('SELECT CAST(COUNT(*) AS INTEGER) AS c FROM jadwal WHERE guru_id = ?', [ref]),
      jumlahSiswa: await cnt(`SELECT CAST(COUNT(*) AS INTEGER) AS c FROM siswa WHERE kelas IN (${k.semua.map(() => '?').join(',') || "''"})`, k.semua), rataKelas, belumPresensi: belumPres });
  } else {
    const s = await siswaSaya(ref);
    const pr = await db.all('SELECT status, COUNT(*) AS n FROM presensi WHERE siswa_id = ? GROUP BY status', [ref]), c = { hadir: 0, sakit: 0, izin: 0, alpa: 0 }; pr.forEach(r => { c[r.status] = +r.n; });
    const nl = (await db.all('SELECT mapel, tugas, kuis, uts, uas FROM nilai WHERE siswa_id = ? ORDER BY mapel', [ref])).map(nilaiRow);
    const tg = await db.all("SELECT * FROM tagihan WHERE siswa_id = ? AND status <> 'Lunas' ORDER BY id", [ref]);
    const kw = await db.get('SELECT g.nama, g.hp FROM kelas k JOIN guru g ON g.id = k.wali_id WHERE k.nama = ?', [s.kelas]);
    Object.assign(out, { siswa: { id: s.id, nama: s.nama, nisn: s.nisn, kelas: s.kelas }, kehadiran: { ...c, total: c.hadir + c.sakit + c.izin + c.alpa, persen: persen(c.hadir, c.hadir + c.sakit + c.izin + c.alpa) },
      nilai: nl, rata: rata(nl.map(x => x.na)), tagihanBelum: tg, jadwalHariIni: await jadwalHari('j.kelas = ?', [s.kelas]), waliKelas: kw || null,
      pengumuman: await db.all("SELECT judul, dibuat FROM pengumuman WHERE target IN ('Semua', ?) ORDER BY disematkan DESC, id DESC LIMIT 3", [TARGET_ROLE[role]]) });
  }
  res.json(out);
}));
app.get('/api/notifikasi', auth, H(async (req, res) => {
  const { role, ref, id } = req.user, n = [];
  if (role === 'admin') {
    const v = await cnt("SELECT CAST(COUNT(*) AS INTEGER) AS c FROM tagihan WHERE status = 'Menunggu Verifikasi'"), s = await cnt("SELECT CAST(COUNT(*) AS INTEGER) AS c FROM surat WHERE status = 'Diproses' AND tujuan = 'tu'");
    if (v) n.push({ teks: `${v} pembayaran menunggu verifikasi`, href: 'keuangan.html' }); if (s) n.push({ teks: `${s} permohonan surat belum diproses`, href: 'layanan-surat.html' });
  } else if (role === 'guru') {
    const k = await kelasGuru(ref);
    const sw = await cnt("SELECT CAST(COUNT(*) AS INTEGER) AS c FROM surat s JOIN kelas k ON k.wali_id = ? WHERE s.tujuan = 'wali' AND s.status = 'Diproses' AND s.pemohon_id IN (SELECT u.id FROM users u JOIN siswa sx ON sx.id = u.ref_id AND u.role IN ('siswa','ortu') WHERE sx.kelas = k.nama)", [ref]);
    if (sw) n.push({ teks: `${sw} izin/sakit siswa menunggu verifikasi Anda`, href: 'layanan-surat.html' });
    if (hariIni() >= 1 && hariIni() <= 5) for (const kn of k.wali) if (!(await cnt('SELECT CAST(COUNT(*) AS INTEGER) AS c FROM presensi p JOIN siswa s ON s.id = p.siswa_id WHERE s.kelas = ? AND p.tanggal = ?', [kn, today()]))) n.push({ teks: `Presensi kelas ${kn} hari ini belum diisi`, href: 'input-presensi.html' });
  } else {
    const t = await cnt("SELECT CAST(COUNT(*) AS INTEGER) AS c FROM tagihan WHERE siswa_id = ? AND status = 'Belum Bayar'", [ref]); if (t) n.push({ teks: `${t} tagihan belum dibayar`, href: 'keuangan.html' });
  }
  const sr = await cnt("SELECT CAST(COUNT(*) AS INTEGER) AS c FROM surat WHERE pemohon_id = ? AND status IN ('Disetujui','Selesai','Ditolak')", [id]);
  if (sr && role !== 'admin') n.push({ teks: `${sr} permohonan surat sudah ada keputusan`, href: 'layanan-surat.html' });
  res.json(n);
}));

app.use('/api', (req, res) => res.status(404).json({ pesan: 'Endpoint tidak ditemukan.' }));
app.use((e, req, res, next) => e.type === 'entity.parse.failed' ? res.status(400).json({ pesan: 'Format data tidak valid.' }) : onError(res, e));

module.exports = app;
