-- Skema SIAKAD untuk SQLite (lokal). Versi skema dicatat di tabel meta (lihat index.js).
CREATE TABLE guru (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nip TEXT NOT NULL UNIQUE, nama TEXT NOT NULL, mapel TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Aktif', hp TEXT NOT NULL DEFAULT ''
);
CREATE TABLE kelas (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nama TEXT NOT NULL UNIQUE, tingkat INTEGER NOT NULL,
  wali_id INTEGER REFERENCES guru(id) ON DELETE SET NULL
);
CREATE TABLE siswa (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nisn TEXT NOT NULL UNIQUE, nama TEXT NOT NULL,
  gender TEXT NOT NULL CHECK (gender IN ('L','P')), kelas TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Aktif', hp TEXT NOT NULL DEFAULT ''
);
-- ref_id: guru.id (guru) atau siswa.id (siswa / ortu = anaknya)
CREATE TABLE users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  identitas TEXT NOT NULL, nama TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('admin','guru','siswa','ortu')),
  password_hash TEXT NOT NULL, ref_id INTEGER, aktif INTEGER NOT NULL DEFAULT 1,
  UNIQUE (identitas, role)
);
CREATE TABLE pengumuman (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  judul TEXT NOT NULL, isi TEXT NOT NULL,
  target TEXT NOT NULL DEFAULT 'Semua' CHECK (target IN ('Semua','Guru','Siswa','Orang Tua')),
  disematkan INTEGER NOT NULL DEFAULT 0, dibuat TEXT NOT NULL DEFAULT (datetime('now','localtime'))
);
CREATE TABLE tagihan (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  siswa_id INTEGER NOT NULL REFERENCES siswa(id) ON DELETE CASCADE,
  periode TEXT NOT NULL, nominal INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'Belum Bayar' CHECK (status IN ('Belum Bayar','Menunggu Verifikasi','Lunas')),
  metode TEXT NOT NULL DEFAULT '', referensi TEXT NOT NULL DEFAULT '', tanggal_bayar TEXT NOT NULL DEFAULT '',
  UNIQUE (siswa_id, periode)
);
CREATE TABLE presensi (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  siswa_id INTEGER NOT NULL REFERENCES siswa(id) ON DELETE CASCADE,
  tanggal TEXT NOT NULL, status TEXT NOT NULL CHECK (status IN ('hadir','sakit','izin','alpa')),
  UNIQUE (siswa_id, tanggal)
);
CREATE TABLE nilai (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  siswa_id INTEGER NOT NULL REFERENCES siswa(id) ON DELETE CASCADE,
  mapel TEXT NOT NULL, tugas INTEGER NOT NULL DEFAULT 0, kuis INTEGER NOT NULL DEFAULT 0,
  uts INTEGER NOT NULL DEFAULT 0, uas INTEGER NOT NULL DEFAULT 0,
  UNIQUE (siswa_id, mapel)
);
CREATE TABLE jadwal (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  kelas TEXT NOT NULL, hari INTEGER NOT NULL CHECK (hari BETWEEN 1 AND 5), jam INTEGER NOT NULL CHECK (jam BETWEEN 1 AND 8),
  mapel TEXT NOT NULL, guru_id INTEGER NOT NULL REFERENCES guru(id) ON DELETE CASCADE, ruang TEXT NOT NULL DEFAULT ''
);
CREATE TABLE surat (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  no_surat TEXT NOT NULL DEFAULT '', jenis TEXT NOT NULL,
  pemohon_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  tujuan TEXT NOT NULL DEFAULT 'tu' CHECK (tujuan IN ('tu','wali')), tgl_izin TEXT NOT NULL DEFAULT '',
  keperluan TEXT NOT NULL DEFAULT '', tanggal TEXT NOT NULL DEFAULT (date('now','localtime')),
  status TEXT NOT NULL DEFAULT 'Diproses' CHECK (status IN ('Diproses','Disetujui','Ditolak','Selesai')),
  catatan TEXT NOT NULL DEFAULT ''
);
CREATE TABLE rapor (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  siswa_id INTEGER NOT NULL UNIQUE REFERENCES siswa(id) ON DELETE CASCADE,
  catatan TEXT NOT NULL DEFAULT ''
);
