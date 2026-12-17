// Data awal (dummy, disusun konsisten untuk SMP). Tanggal dihitung dari hari ini.
//   npm run seed            -> membuat tabel + data bila masih kosong
//   npm run seed -- --reset -> hapus semua data lalu isi ulang
const bcrypt = require('bcryptjs');

const TABEL = ['rapor', 'surat', 'jadwal', 'nilai', 'presensi', 'tagihan', 'pengumuman', 'users', 'siswa', 'kelas', 'guru'];
const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const MAPEL = ['Matematika', 'Bahasa Indonesia', 'IPA', 'IPS', 'Bahasa Inggris', 'Informatika', 'Pendidikan Agama', 'PPKn'];
const GURU = [
  ['198709182011011004', 'Zulyan Widyaka K, S.Kom, M.Kom', 'Informatika'],
  ['197503122003122001', 'Dra. Nurhayati', 'Bahasa Indonesia'],
  ['198005142005011002', 'Budi Santoso, S.Pd', 'IPA'],
  ['198211222006042003', 'Sri Wahyuni, S.Pd', 'Matematika'],
  ['198507102009031005', 'Agus Setiawan, S.Pd', 'IPS'],
  ['198903152012122001', 'Rina Marlina, S.Pd', 'Bahasa Inggris'],
  ['197908202005011003', 'Hendra Gunawan, S.Ag', 'Pendidikan Agama'],
  ['199001302015032002', 'Lestari Dewi, S.Pd', 'PPKn']];
const WALI = { 'IX-A': 0, 'VIII-A': 1, 'VII-A': 3, 'IX-B': 5 };   // indeks GURU
const KELAS = [['IX-A', 9], ['IX-B', 9], ['VIII-A', 8], ['VII-A', 7]];
// 20 siswa per kelas (80 total), urut mengikuti urutan KELAS: IX-A, IX-B, VIII-A, VII-A
const NAMA = [
  // IX-A
  'Ahmad Fauzi', 'Siti Aminah', 'Budi Prasetyo', 'Dewi Lestari', 'Rizki Ramadhan', 'Putri Maharani', 'Dimas Aditya', 'Nabila Zahra',
  'Muhammad Iqbal', 'Andika Pratama', 'Fikri Ramadhan', 'Teguh Santoso', 'Wahyu Hidayat', 'Doni Saputra', 'Ayu Lestari', 'Ratna Sari',
  'Fitriani Azzahra', 'Melati Putri', 'Indah Permatasari', 'Yuni Kartika',
  // IX-B
  'Fajar Nugroho', 'Aisyah Putri', 'Rafi Pratama', 'Salsabila Nur', 'Galih Saputra', 'Intan Permata', 'Bayu Wicaksono', 'Citra Kirana',
  'Irfan Maulana', 'Bagas Setiawan', 'Alif Rahman', 'Surya Dharma', 'Yusuf Alghani', 'Rendra Wijaya', 'Rani Oktaviani', 'Shinta Dewi',
  'Hani Fadilah', 'Vivi Anggraini', 'Sari Wulandari', 'Dinda Permata',
  // VIII-A
  'Hafiz Maulana', 'Laila Safitri', 'Yoga Firmansyah', 'Anisa Rahma', 'Reza Pahlevi', 'Mega Ayu', 'Kevin Hartono', 'Nadia Azzahra',
  'Fahmi Rizki', 'Adit Permana', 'Dicky Ananta', 'Rian Hidayat', 'Fauzan Akbar', 'Eko Prasetya', 'Clara Amanda', 'Erika Puspita',
  'Novi Rahmawati', 'Winda Kusuma', 'Tasya Amelia', 'Fina Safira',
  // VII-A
  'Farhan Alamsyah', 'Tiara Anjani', 'Naufal Hakim', 'Zahra Amelia', 'Arya Wiguna', 'Keisha Putri', 'Daffa Kurniawan', 'Wulan Sari',
  'Oktaviano Putra', 'Gilang Ramadhan', 'Taufik Nugraha', 'Hendri Saputra', 'Rama Aditya', 'Nanda Firmansyah', 'Alya Ramadhani', 'Devi Anjani',
  'Putri Ayunda', 'Sinta Maharani', 'Yola Pratiwi', 'Cahya Ningrum'];

const pad = (n, w = 2) => String(n).padStart(w, '0');
const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

async function insertMany(q, table, cols, rows) {
  const per = Math.max(1, Math.floor(500 / cols.length));
  for (let i = 0; i < rows.length; i += per) {
    const part = rows.slice(i, i + per), ph = '(' + cols.map(() => '?').join(',') + ')';
    await q.run(`INSERT INTO ${table} (${cols.join(',')}) VALUES ${part.map(() => ph).join(',')}`, part.flat());
  }
}

async function seedIfEmpty(q, { isPg, force } = {}) {
  if (force) {
    if (isPg) await q.exec(`TRUNCATE ${TABEL.join(',')} RESTART IDENTITY CASCADE`);
    else { for (const t of TABEL) await q.exec(`DELETE FROM ${t}`); await q.exec("DELETE FROM sqlite_sequence"); }
  }
  if ((await q.get('SELECT CAST(COUNT(*) AS INTEGER) AS c FROM users')).c) return false;

  await insertMany(q, 'guru', ['nip', 'nama', 'mapel', 'status', 'hp'], GURU.map((g, i) => [g[0], g[1], g[2], 'Aktif', '0812000' + pad(i + 1, 4)]));
  const guru = await q.all('SELECT * FROM guru ORDER BY id');
  await insertMany(q, 'kelas', ['nama', 'tingkat', 'wali_id'], KELAS.map(([n, t]) => [n, t, guru[WALI[n]].id]));

  const siswaRows = NAMA.map((n, i) => [pad(123456 + i, 8), n, i % 2 === 0 ? 'L' : 'P', KELAS[Math.floor(i / 20)][0], 'Aktif', '08123400' + pad(i + 1, 3)]);
  // nama perempuan/laki-laki mengikuti nama aslinya
  const P = new Set(['Siti Aminah', 'Dewi Lestari', 'Putri Maharani', 'Nabila Zahra', 'Aisyah Putri', 'Salsabila Nur', 'Intan Permata', 'Citra Kirana', 'Laila Safitri', 'Anisa Rahma', 'Mega Ayu', 'Nadia Azzahra', 'Tiara Anjani', 'Zahra Amelia', 'Keisha Putri', 'Wulan Sari',
    'Ayu Lestari', 'Ratna Sari', 'Fitriani Azzahra', 'Melati Putri', 'Indah Permatasari', 'Yuni Kartika', 'Rani Oktaviani', 'Shinta Dewi', 'Hani Fadilah', 'Vivi Anggraini', 'Sari Wulandari', 'Dinda Permata',
    'Clara Amanda', 'Erika Puspita', 'Novi Rahmawati', 'Winda Kusuma', 'Tasya Amelia', 'Fina Safira', 'Alya Ramadhani', 'Devi Anjani', 'Putri Ayunda', 'Sinta Maharani', 'Yola Pratiwi', 'Cahya Ningrum']);
  siswaRows.forEach(r => { r[2] = P.has(r[1]) ? 'P' : 'L'; });
  await insertMany(q, 'siswa', ['nisn', 'nama', 'gender', 'kelas', 'status', 'hp'], siswaRows);
  const siswa = await q.all('SELECT * FROM siswa ORDER BY id');

  const hAdm = bcrypt.hashSync('admin123', 8), hG = bcrypt.hashSync('guru123', 8), hS = bcrypt.hashSync('siswa123', 8), hO = bcrypt.hashSync('ortu123', 8);
  await insertMany(q, 'users', ['identitas', 'nama', 'role', 'password_hash', 'ref_id'], [
    ['admin', 'Administrator TU', 'admin', hAdm, null],
    ...guru.map(g => [g.nip, g.nama, 'guru', hG, g.id]),
    ...siswa.map(s => [s.nisn, s.nama, 'siswa', hS, s.id]),
    ...siswa.map(s => [s.hp, 'Orang Tua ' + s.nama.split(' ')[0], 'ortu', hO, s.id])]);

  // jadwal: tanpa bentrok (guru, kelas, ruang) -> jam 1-4, Senin-Jumat
  const jadwal = [];
  KELAS.forEach(([kn], k) => {
    for (let h = 1; h <= 5; h++) for (let j = 1; j <= 4; j++) {
      const m = (h * 3 + j * 5 + k) % 8;
      jadwal.push([kn, h, j, MAPEL[m], guru[GURU.findIndex(g => g[2] === MAPEL[m])].id, 'R-' + (101 + k)]);
    }
  });
  // pastikan tidak ada guru yang sama di jam sama
  const seen = new Set();
  for (const r of jadwal) { const key = r[1] + '-' + r[2] + '-' + r[4]; if (seen.has(key)) throw new Error('seed jadwal bentrok ' + key); seen.add(key); }
  await insertMany(q, 'jadwal', ['kelas', 'hari', 'jam', 'mapel', 'guru_id', 'ruang'], jadwal);

  // presensi: 10 hari kerja terakhir
  const hari = []; for (let d = new Date(); hari.length < 10; d.setDate(d.getDate() - 1)) if (d.getDay() % 6) hari.push(iso(d));
  const pres = [];
  siswa.forEach((s, i) => hari.forEach((t, d) => pres.push([s.id, t, (i * 7 + d * 3) % 23 === 0 ? 'alpa' : (i + d * 5) % 13 === 0 ? 'sakit' : (i * 3 + d) % 17 === 0 ? 'izin' : 'hadir'])));
  await insertMany(q, 'presensi', ['siswa_id', 'tanggal', 'status'], pres);

  // nilai semua mapel
  const nilai = [];
  siswa.forEach((s, i) => MAPEL.forEach((m, k) => nilai.push([s.id, m, 70 + (i * 3 + k * 4) % 28, 65 + (i * 5 + k) % 30, 62 + (i * 4 + k * 3) % 33, 64 + (i * 2 + k * 5) % 31])));
  await insertMany(q, 'nilai', ['siswa_id', 'mapel', 'tugas', 'kuis', 'uts', 'uas'], nilai);

  // tagihan SPP 3 bulan terakhir
  const now = new Date(), tg = [];
  const per = k => { const d = new Date(now.getFullYear(), now.getMonth() - k, 1); return BULAN[d.getMonth()] + ' ' + d.getFullYear(); };
  siswa.forEach((s, i) => [2, 1, 0].forEach(k => {
    const st = k === 2 ? 'Lunas' : k === 1 ? (i % 4 === 0 ? 'Belum Bayar' : 'Lunas') : (i % 5 === 0 ? 'Menunggu Verifikasi' : i % 3 === 0 ? 'Lunas' : 'Belum Bayar');
    tg.push([s.id, per(k), 350000, st, st === 'Belum Bayar' ? '' : i % 2 ? 'QRIS' : 'Transfer Bank', st === 'Belum Bayar' ? '' : st === 'Menunggu Verifikasi' ? 'REF' + pad(i + 1, 4) : iso(new Date(now.getFullYear(), now.getMonth() - k, 5)), ]);
  }));
  await insertMany(q, 'tagihan', ['siswa_id', 'periode', 'nominal', 'status', 'metode', 'referensi'], tg.map(r => [r[0], r[1], r[2], r[3], r[4], r[5].startsWith('REF') ? r[5] : '']));
  for (const r of tg) if (r[3] === 'Lunas') await q.run('UPDATE tagihan SET tanggal_bayar = ? WHERE siswa_id = ? AND periode = ?', [r[5], r[0], r[1]]);

  await insertMany(q, 'pengumuman', ['judul', 'isi', 'target', 'disematkan'], [
    ['Jadwal Ujian Tengah Semester', 'UTS dilaksanakan pekan depan. Siswa wajib membawa kartu ujian dan alat tulis.', 'Semua', 1],
    ['Rapat Koordinasi Guru', 'Rapat koordinasi persiapan ujian hari Jumat pukul 13.00 di ruang guru.', 'Guru', 0],
    ['Pengumpulan Tugas Proyek', 'Tugas proyek Informatika dikumpulkan paling lambat akhir pekan ini.', 'Siswa', 0],
    ['Pengambilan Rapor', 'Orang tua/wali diundang mengambil rapor pada hari Sabtu pukul 08.00.', 'Orang Tua', 0]]);

  const u1 = await q.get("SELECT id FROM users WHERE role = 'siswa' ORDER BY id LIMIT 1"), o1 = await q.get("SELECT id FROM users WHERE role = 'ortu' ORDER BY id LIMIT 1");
  const yr = now.getFullYear();
  const kemarin = new Date(now); kemarin.setDate(kemarin.getDate() - 1);
  await insertMany(q, 'surat', ['no_surat', 'jenis', 'pemohon_id', 'tujuan', 'tgl_izin', 'keperluan', 'tanggal', 'status', 'catatan'], [
    [`001/TU/${yr}`, 'Surat Keterangan Siswa Aktif', u1.id, 'tu', '', 'Syarat beasiswa', iso(now), 'Selesai', 'Silakan ambil di TU.'],
    ['', 'Surat Izin', o1.id, 'wali', iso(kemarin), 'Acara keluarga di luar kota', iso(now), 'Diproses', '']]);
  const CATATAN = [
    'Pertahankan prestasi dan tingkatkan kedisiplinan.',
    'Menunjukkan peningkatan yang baik pada semester ini.',
    'Perlu lebih aktif bertanya dan berdiskusi di kelas.',
    'Rajin dan disiplin, teruskan semangat belajarnya.',
    'Cukup baik, namun perlu perbaikan pada tugas harian.',
    'Sangat baik dalam kegiatan kelompok dan kerja sama.'];
  await insertMany(q, 'rapor', ['siswa_id', 'catatan'], siswa.map((s, i) => [s.id, CATATAN[i % CATATAN.length]]));
  return true;
}

module.exports = { seedIfEmpty, MAPEL, BULAN };

if (require.main === module) {
  const db = require('./index');
  (async () => { await db.ready(); if (process.argv.includes('--reset')) await db.reseed(); console.log('Database siap (' + db.driver + ')'); process.exit(0); })()
    .catch(e => { console.error(e); process.exit(1); });
}
