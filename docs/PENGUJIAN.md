# Laporan Pengujian Black-box – SIAKAD Akademi Kreativa

Pengujian dilakukan dari sisi pengguna (tanpa melihat kode): login lewat halaman, menekan tombol, mengisi form, lalu memeriksa hasil di akun peran lain. Seluruh kelompok A, B, dan C dijalankan pada **SQLite** dan **PostgreSQL** dengan hasil sama. Tanggal pengujian: 16 Desember 2026.

## Ringkasan
| Kelompok | Jumlah kasus | Hasil |
|---|---|---|
| A. API: matriks hak akses + alur lintas peran (`npm run test:api`) | 107 | 107 lulus (SQLite dan PostgreSQL) |
| B. Browser: login, menu, dan akses halaman per peran | 68 | 68 lulus |
| C. Browser: alur lengkap hulu-hilir dan tampilan responsif | 52 | 52 lulus |
| **Total** | **227** | **227 lulus** | |

Temuan yang diperbaiki selama pengujian: tombol "Simpan Kata Sandi" tidak mengirim form; halaman bergeser horizontal di layar 390px (box-sizing dan lebar ikon).

## A. Hak akses (API)
Setiap endpoint diuji dengan keempat peran. Hasil yang diharapkan: peran yang berhak mendapat respons normal, peran lain mendapat **403**; tanpa token atau token palsu mendapat **401**. 33 endpoint × 4 peran = 132 kombinasi.

| Fitur | Admin | Guru | Siswa | Orang Tua |
|---|---|---|---|---|
| Data siswa, guru, kelas, akun (baca/ubah) | ✔ | ✘ | ✘ | ✘ |
| Susun/hapus jadwal | ✔ | ✘ | ✘ | ✘ |
| Lihat jadwal | semua kelas | jadwal sendiri | kelas sendiri | kelas anak |
| Isi presensi | ✘ | kelas yang diampu | ✘ | ✘ |
| Rekap presensi kelas | ✔ | kelas yang diampu | ✘ | ✘ |
| Presensi sendiri | ✘ | ✘ | ✔ | ✔ (anak) |
| Isi nilai | ✘ | mapel sendiri, kelas yang diajar | ✘ | ✘ |
| Rapor | semua | wali kelas | sendiri | anak |
| Buat tagihan, verifikasi, tunai, hapus | ✔ | ✘ | ✘ | ✘ |
| Bayar tagihan | ✘ | ✘ | tagihan sendiri | tagihan anak |
| Pengumuman: baca | semua | Semua+Guru | Semua+Siswa | Semua+Orang Tua |
| Pengumuman: tulis | ✔ | ✘ | ✘ | ✘ |
| Ajukan surat | ✘ | ✔ | ✔ | ✔ |
| Proses surat umum (TU) | ✔ | ✘ | ✘ | ✘ |
| Verifikasi izin & sakit siswa (wali kelas) | ✘ | wali kelas saja | ✘ | ✘ |
| Ajukan izin/sakit | ✘ | ✘ | ✔ | ✔ (untuk anak) |

Kasus khusus yang diuji: siswa membuka rapor siswa lain (403), guru non-wali membuka rapor/catatan (403), guru mapel lain menimpa nilai (403), guru mengisi presensi kelas yang tidak diampu (403), siswa dari kelas lain dimasukkan ke daftar presensi (403), tanggal presensi masa depan (400), nilai di luar 0–100 (400), orang tua lain membayar tagihan bukan miliknya (404), akun dinonaktifkan (token lama langsung 401).

## B. Menu dan akses halaman per peran (browser)
Untuk tiap peran: login lewat form, lalu 15 halaman dibuka lewat alamat langsung. Halaman di menu peran harus tampil tanpa galat; halaman di luar menu harus menampilkan **Akses Ditolak**. Tidak ada galat JavaScript di semua halaman.

## C. Alur hulu-hilir (browser)
| No | Alur | Hasil |
|---|---|---|
| 1 | Admin tambah siswa → siswa baru login → dashboard memuat namanya | ✔ |
| 2 | NISN ganda → pesan galat, form tetap terbuka; form kosong → validasi inline | ✔ |
| 3 | Admin edit/hapus siswa, tambah/edit/hapus guru, tambah/hapus kelas dengan wali | ✔ |
| 4 | Admin tambah jadwal → siswa melihatnya; bentrok ruang dan bentrok guru ditolak | ✔ |
| 5 | Admin buat tagihan per kelas → orang tua bayar → admin terima → orang tua melihat Lunas | ✔ |
| 6 | Admin buat pengumuman target Siswa → siswa melihat, orang tua tidak | ✔ |
| 7 | Siswa ajukan izin → wali kelas (guru) setujui → presensi siswa tercatat Izin, siswa melihat status, admin melihat rekap (tanpa bisa memproses) | ✔ |
| 8 | Guru isi presensi (Sakit) → siswa melihat riwayat; admin melihat rekap periode | ✔ |
| 9 | Guru isi nilai (NA terhitung langsung) → siswa melihat di e-rapor | ✔ |
| 10 | Wali kelas tulis catatan rapor → orang tua membaca, tanpa bisa mengedit | ✔ |
| 11 | Siswa ganti sandi (sandi tidak sama ditolak) → sandi lama tidak bisa, sandi baru bisa | ✔ |
| 12 | Admin reset sandi → login sandi bawaan; nonaktifkan akun → login ditolak dan sesi aktif keluar | ✔ |
| 13 | Layar 390px: tanpa scroll horizontal, sidebar tersembunyi dan terbuka lewat tombol menu | ✔ |

## Catatan
- Grafik Chart.js dan font Google bergantung pada internet; pengujian memakai salinan lokal Chart.js.
