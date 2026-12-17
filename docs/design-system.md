# Design System - SIAKAD Akademi Kreativa

Nama sistem desain: **Academic Glass Material** (dari Google Stitch). Dokumen ini merangkum token yang benar-benar dipakai di kode (`assets/js/tailwind-config.js` dan `assets/css/style.css`), supaya bisa dipindahkan ke Figma tanpa menebak-nebak.

Versi visual yang bisa dibuka di browser: [`design-system.html`](design-system.html).

## 1. Prinsip

- Tampilan bersih dan terang, kartu putih di atas latar abu sangat muda, dengan bayangan tipis.
- Satu warna utama (biru tua) untuk aksi. Warna lain hanya untuk status dan peran pengguna.
- Kepadatan sedang: tabel dan formulir dibuat untuk dipakai lama oleh staf TU, jadi teks tidak dibuat terlalu besar.
- Setiap peran punya warna sendiri supaya mudah dikenali (admin merah, guru hijau, siswa biru muda, orang tua kuning).

## 2. Warna

### Warna utama

| Token | Hex | Dipakai untuk |
|---|---|---|
| `primary` | `#00288e` | Tombol utama, link aktif, judul penting |
| `primary-hover` | `#2563EB` | Hover tombol utama |
| `primary-container` | `#1e40af` | Varian biru lebih terang (grafik, banner) |
| `primary-surface` | `#EFF6FF` | Latar item menu aktif, chip |
| `on-primary` | `#ffffff` | Teks di atas warna utama |
| `secondary` | `#0058be` | Aksen sekunder |
| `tertiary` | `#003d27` | Aksen hijau tua |

### Latar & permukaan

| Token | Hex | Dipakai untuk |
|---|---|---|
| `canvas-bg` | `#F8FAFC` | Latar halaman |
| `surface-card` | `#FFFFFF` | Latar kartu / panel |
| `surface-container-lowest` | `#ffffff` | Input, kartu di atas surface |
| `surface-container-low` | `#eff4ff` | Header tabel |
| `surface-container` | `#e5eeff` | Badge netral, chip |
| `surface-container-high` | `#dce9ff` | Pemisah / hover tabel |
| `border-subtle` | `#E2E8F0` | Garis tepi kartu dan tabel |
| `outline` | `#757684` | Garis tepi input |

### Teks

| Token | Hex | Dipakai untuk |
|---|---|---|
| `text-primary` | `#0F172A` | Judul dan teks utama |
| `text-secondary` | `#64748B` | Teks pendukung |
| `on-surface` | `#0b1c30` | Teks pada permukaan |
| `on-surface-variant` | `#444653` | Teks label |

### Warna per peran

| Token | Hex | Dipakai untuk |
|---|---|---|
| `role-admin` | `#DC2626` | Peran Admin / TU |
| `role-guru` | `#16A34A` | Peran Guru |
| `role-guru-surface` | `#ECFDF5` | Latar badge Guru |
| `role-siswa` | `#0284C7` | Peran Siswa |
| `role-siswa-surface` | `#F0F9FF` | Latar badge Siswa |
| `role-ortu` | `#D97706` | Peran Orang Tua |
| `role-ortu-surface` | `#FEF3C7` | Latar badge Orang Tua |

### Status

| Token | Hex | Dipakai untuk |
|---|---|---|
| `status-hadir` | `#10B981` | Hadir / berhasil |
| `status-izin` | `#F59E0B` | Izin / peringatan |
| `status-danger` | `#EF4444` | Alpa / bahaya |
| `status-info` | `#3B82F6` | Informasi |
| `error` | `#ba1a1a` | Teks galat |
| `error-container` | `#ffdad6` | Latar pesan galat |

## 3. Tipografi

Font utama **Plus Jakarta Sans** (judul, isi, tabel). Font **Inter** hanya untuk label kecil (`label-sm`, `label-md`). Ikon memakai **Material Symbols Outlined**.

| Style | Ukuran | Tinggi baris | Berat | Font |
|---|---|---|---|---|
| `display-lg` | 30px | 38px | 600 | Plus Jakarta Sans |
| `display-lg-mobile` | 24px | 32px | 600 | Plus Jakarta Sans |
| `headline-lg` | 24px | 32px | 600 | Plus Jakarta Sans |
| `headline-md` | 20px | 28px | 600 | Plus Jakarta Sans |
| `headline-sm` | 18px | 24px | 600 | Plus Jakarta Sans |
| `title-md` | 16px | 24px | 500 | Plus Jakarta Sans |
| `title-sm` | 15px | 22px | 500 | Plus Jakarta Sans |
| `body-md` | 14px | 20px | 400 | Plus Jakarta Sans |
| `table-data` | 13px | 18px | 500 | Plus Jakarta Sans |
| `body-sm` | 13px | 18px | 400 | Plus Jakarta Sans |
| `label-md` | 12px | 16px | 600 | Inter |
| `label-sm` | 11px | 14px | 600 | Inter |

## 4. Spasi dan sudut

| Token | Nilai |
|---|---|
| `space-xs` | 0.25rem (4 px) |
| `space-sm` | 0.5rem (8 px) |
| `space-md` | 0.75rem (12 px) |
| `gutter-mobile` | 0.75rem (12 px) |
| `margin-mobile` | 1rem (16 px) |
| `space-lg` | 1rem (16 px) |
| `gutter` | 1.25rem (20 px) |
| `space-xl` | 1.5rem (24 px) |
| `margin` | 1.5rem (24 px) |

| Radius | Nilai |
|---|---|
| `DEFAULT` | 0.25rem |
| `lg` | 0.5rem |
| `xl` | 0.75rem |
| `full` | 9999px |

Kartu memakai `rounded-xl` (12 px), tombol dan input `rounded-lg` / 10 px, badge `rounded-full`.

## 5. Komponen

Spesifikasi dibuat dari kode yang sudah berjalan.

| Komponen | Spesifikasi |
|---|---|
| Tombol utama | Latar `primary`, teks putih, tinggi 40 px, radius 10 px, teks 14 px berat 600 |
| Tombol sekunder | Latar putih, garis `#e2e8f0`, teks `#334155` |
| Tombol bahaya | Latar `#dc2626`, teks putih (hapus / keluar) |
| Input / select | Tinggi 44 px, garis `#cbd5e1`, radius 10 px. Fokus: garis dan outline `#2563EB`. Galat: garis merah dan latar `#fef2f2`, pesan 12 px di bawah |
| Badge status | Radius penuh, teks 11-12 px berat 700, latar tipis dari warna statusnya |
| Kartu | Latar putih, radius 12 px, padding 24 px, bayangan `shadow-sm` |
| Tabel | Header latar `surface-container-low` teks `text-secondary`; baris dipisah garis `border-subtle`; teks 13 px |
| Modal | Lebar maks 420 px (640 px untuk form lebar), radius 16 px, latar gelap 50% di belakang, tombol di kanan bawah |
| Sidebar | Lebar 288 px, latar putih, item 14 px; item aktif latar `primary-surface` teks `primary`; submenu dengan garis kiri 2 px |
| Toast | Latar `#0f172a`, teks putih, kanan bawah, hilang setelah 2,6 detik |

## 6. Memindahkan ke Figma

File Figma tidak bisa dibuat otomatis dari sini, jadi langkah berikut perlu dikerjakan manual (sekitar 1-2 jam):

1. Buat file baru, halaman pertama beri nama **Design System**.
2. **Warna**: buka *Local variables* > buat collection `Color`, masukkan token dari bagian 2 (nama token sebagai nama variable, hex sebagai nilainya). Kelompokkan dengan tanda garis miring, misalnya `role/guru`.
3. **Tipografi**: buat Text styles dari tabel bagian 3 dengan nama yang sama (`headline-md`, `body-md`, dst).
4. **Spasi dan radius**: buat variable bertipe Number dari bagian 4.
5. **Komponen**: buat component untuk tombol (utama, sekunder, bahaya, nonaktif), input (normal, fokus, galat), badge status, kartu, baris tabel, dan item sidebar (biasa, aktif). Pakai *Auto layout* supaya ukurannya mengikuti isi.
6. **Halaman**: tempel screenshot tiap halaman dari Stitch sebagai referensi, lalu susun ulang memakai komponen di atas. Untuk Milestone 1 cukup halaman login, dashboard (satu per peran), data tabel, dan form.
7. Cara cepat: setelah web di-deploy, plugin **html.to.design** di Figma bisa mengimpor alamat web menjadi layer yang bisa diedit. Hasilnya tetap perlu dirapikan.
8. Setelah selesai, tempel link Figma di `docs/perancangan.md` supaya dosen bisa membukanya.
