# SIAKAD Akademi Kreativa
Tugas Pemrograman Web II. Sistem informasi akademik sekolah (SMP) dengan empat peran: Admin/TU, Guru, Siswa, dan Orang Tua.

**Teknologi:** HTML5, Tailwind CSS, JavaScript, Chart.js (frontend) · Node.js, Express, JWT (backend) · SQLite (lokal) / PostgreSQL (online, Neon)

## Menjalankan
```
npm install
npm start
```
Buka **http://localhost:3000**. Database SQLite `backend/db/siakad.db` dibuat otomatis beserta data contoh (dummy).
Aplikasi **selalu butuh server**: semua data diambil dari database lewat API. Membuka `index.html` langsung dari berkas tidak akan bisa login.

Perlu Node.js 18 ke atas (`node -v`). Untuk mengembalikan data contoh: `npm run seed`.

## Akun demo
| Peran | Nomor identitas | Kata sandi | Keterangan |
|---|---|---|---|
| Admin / TU | `admin` | `admin123` | |
| Guru | `198709182011011004` | `guru123` | Informatika, wali kelas IX-A |
| Siswa | `00123456` | `siswa123` | Ahmad Fauzi, kelas IX-A |
| Orang Tua | `08123400001` | `ortu123` | orang tua Ahmad Fauzi |

Data contoh: 8 guru, 4 kelas (VII-A, VIII-A, IX-A, IX-B) masing-masing 20 siswa (80 siswa total), jadwal, presensi 10 hari kerja, nilai 8 mata pelajaran, tagihan SPP 3 bulan, pengumuman, surat, dan rapor untuk semua siswa.
Guru lain memakai NIP masing-masing + `guru123`; siswa NISN `00123456`–`00123535` + `siswa123`; orang tua `08123400001`–`08123400080` + `ortu123`.
Kolom login terisi otomatis saat peran dipilih.

## Fitur per peran
| Peran | Menu |
|---|---|
| Admin / TU | Dashboard (grafik), Data Siswa, Data Guru, Data Kelas (wali kelas), Jadwal Pelajaran (anti-bentrok), Rekap Presensi, Nilai Siswa, E-Rapor, Tagihan & Pembayaran (buat, verifikasi, tunai), Pengumuman, Layanan Surat (proses), Kelola Akun, Profil |
| Guru | Dashboard, Jadwal Mengajar, Input Presensi (+ hubungi orang tua via WhatsApp), Rekap Presensi, Input Nilai (hanya mapelnya), E-Rapor + catatan (hanya jika wali kelas), Pengumuman, Layanan Surat, Profil |
| Siswa | Dashboard (+ hubungi wali kelas via WhatsApp), Jadwal, Presensi Saya, Nilai & E-Rapor, Tagihan SPP (bayar), Pengumuman, Layanan Surat, Profil |
| Orang Tua | Sama seperti siswa, untuk data anaknya |

Hak akses dijaga **di server** (`backend/app.js`), bukan hanya disembunyikan di tampilan. Siswa/orang tua hanya bisa membaca data miliknya; guru hanya kelas dan mapel yang diampu; fitur admin menjawab 403 untuk peran lain.

**Kontak WhatsApp**: guru dapat menghubungi orang tua kapan saja dari halaman Input Presensi, dan otomatis mendapat daftar siswa yang sakit/izin/alpa (lengkap dengan pesan siap kirim) begitu presensi disimpan. Siswa/orang tua dapat menghubungi wali kelasnya dari Dashboard. Tombol ini membuka WhatsApp dengan pesan yang sudah terisi — bukan pengiriman otomatis tanpa interaksi, karena itu memerlukan API WhatsApp Business berbayar yang di luar cakupan tugas ini.

## Pengujian
Server harus menyala (`npm start`), lalu: `npm run test:api` (107 pengujian: matriks hak akses + alur lintas peran).
Laporan lengkap pengujian black-box: [docs/PENGUJIAN.md](docs/PENGUJIAN.md). Uji ini menambah lalu menghapus datanya sendiri, tetapi sebaiknya tetap dijalankan di database lokal.

## Struktur
```
siakad-kreativa/
├── index.html               halaman login
├── pages/                   halaman aplikasi (layout.html = kerangka dasar)
├── assets/css, js, img      stylesheet, skrip (api.js, kit.js, ui.js, app.js, pages/*.js), gambar
├── backend/
│   ├── app.js               API Express + hak akses per peran
│   ├── server.js            menjalankan lokal (API + file web)
│   ├── db/                  index.js, schema.sqlite.sql, schema.pg.sql, seed.js
│   └── test/smoke.js        uji API
├── api/index.js             pintu masuk API untuk Vercel
├── vercel.json
├── design/                  hasil desain Google Stitch (screenshot + DESIGN.md)
└── docs/                    perancangan.md, PENGUJIAN.md, DEPLOY.md, design-system.md/.html
```

## Database
| Lingkungan | Database | Cara |
|---|---|---|
| Laptop (`npm start`) | SQLite, berkas `backend/db/siakad.db` | otomatis |
| Online (Vercel) | PostgreSQL di Neon | isi variabel `DATABASE_URL` |

Kode yang sama dipakai untuk keduanya. Tabel dan data contoh dibuat otomatis saat pertama kali dijalankan. Jika struktur tabel berubah (nomor versi di `backend/db/index.js`), tabel lama dibuat ulang otomatis.

## Deploy
Langkah lengkap GitHub, Neon, Vercel, domain, dan pengisian Excel ada di **[docs/DEPLOY.md](docs/DEPLOY.md)**.
