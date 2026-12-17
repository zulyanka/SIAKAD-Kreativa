# Panduan Deploy: GitHub, Database, Vercel, Domain

Urutan kerja: **GitHub -> Neon (database) -> Vercel (web + API) -> domain -> isi Excel**.
Semua layanan di bawah punya paket gratis. Estimasi waktu: 30-45 menit.

## Gambaran singkat

```
GitHub (kode)  ->  Vercel (menjalankan web + API)  ->  Neon (database PostgreSQL, data permanen)
                         |
                      domain
```

Database SQLite hanya dipakai saat dijalankan di laptop (`npm start`). Di internet datanya hilang setiap server restart, karena itu versi online memakai PostgreSQL di Neon. Kode otomatis memilih: jika variabel `DATABASE_URL` ada, dipakai PostgreSQL; jika tidak, SQLite.

---

## 1. GitHub

1. Buka github.com, login, lalu **New repository**. Nama: `siakad-kreativa`. Pilih **Public**. Jangan centang "Add a README".
2. Di terminal Antigravity, **di dalam folder proyek** (yang berisi `index.html`, `package.json`, `backend`, `pages`, `docs`, `design`):

```
git init
git add .
git commit -m "SIAKAD Akademi Kreativa: frontend, backend, dokumen perancangan"
git branch -M main
git remote add origin https://github.com/USERNAME/siakad-kreativa.git
git push -u origin main
```

Ganti `USERNAME`. Saat `push`, browser meminta login GitHub.

3. Buka halaman repo dan pastikan `index.html`, `pages`, `assets`, `docs`, `design`, `backend` terlihat langsung di daftar teratas.

Isi repo sesuai format tugas:
- `docs/perancangan.md` (Milestone 1) dan `docs/design-system.*`
- `design/` (hasil desain Stitch: screenshot semua halaman dan DESIGN.md)
- `assets/` (css, js, img), `pages/`, `index.html` (login)
- `backend/` dan `api/` (server dan database)

> Kalau muncul `git is not recognized`: jalankan `winget install Git.Git`, tutup lalu buka lagi terminal. Kalau muncul `Please tell me who you are`: jalankan `git config --global user.name "Nama"` dan `git config --global user.email "email@kamu.com"`.

## 2. Database di Neon

1. Buka neon.tech, daftar (bisa dengan akun GitHub).
2. **Create project**. Nama bebas, region **Singapore** (terdekat), versi PostgreSQL bawaan.
3. Di dashboard, klik **Connect**, pilih opsi **Pooled connection**, lalu salin connection string. Bentuknya:

```
postgresql://USER:PASSWORD@ep-xxxx-pooler.ap-southeast-1.aws.neon.tech/neondb?sslmode=require
```

Simpan, nanti ditempel di Vercel. **Jangan** ditaruh di GitHub.

Tabel dan data contoh dibuat otomatis saat API pertama kali dipanggil, jadi tidak perlu menjalankan SQL manual.

## 3. Vercel

1. Buka vercel.com, daftar dengan akun GitHub.
2. **Add New > Project**, pilih repo `siakad-kreativa`, klik **Import**.
3. Pengaturan:
   - Framework Preset: **Other**
   - Root Directory: `./`
   - Build Command dan Output Directory: **kosongkan**
4. Buka bagian **Environment Variables**, tambah dua:

| Name | Value |
|---|---|
| `DATABASE_URL` | connection string dari Neon |
| `JWT_SECRET` | teks acak panjang (buat dengan `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`) |

5. Klik **Deploy**. Tunggu sampai selesai (sekitar 1 menit).
6. Cek: buka `https://NAMA-PROYEK.vercel.app/api/health`. Harus tampil `"database":"postgres"`.
7. Buka alamat utamanya, login dengan akun demo (lihat README). Login pertama bisa agak lambat (beberapa detik) karena tabel dan data awal dibuat otomatis.

Setiap `git push` berikutnya otomatis ter-deploy ulang.

## 4. Domain

**Pilihan A, gratis (paling mudah):** pakai alamat `NAMA-PROYEK.vercel.app`. Nama bisa diubah di Vercel: **Settings > Domains**, edit domain bawaan, misalnya `siakad-akademikreativa.vercel.app`. Tanyakan ke dosen apakah alamat seperti ini diterima sebagai "domain".

**Pilihan B, domain sendiri:**
1. Beli domain di registrar (Niagahoster, Rumahweb, Domainesia, Namecheap, dan sejenisnya). Ekstensi `.my.id` biasanya paling murah. Harga bisa berubah, cek di situsnya.
2. Di Vercel: **Settings > Domains > Add**, ketik domain kamu.
3. Vercel menampilkan nilai DNS yang harus dipasang. Masukkan **persis seperti yang ditampilkan Vercel** di panel DNS registrar (biasanya record A untuk domain utama dan CNAME untuk `www`).
4. Tunggu propagasi (beberapa menit sampai beberapa jam). HTTPS aktif otomatis.

## 5. Isi Excel dari dosen

Isi dua kolom:

| Kolom | Isi |
|---|---|
| Link GitHub | `https://github.com/USERNAME/siakad-kreativa` |
| Domain / link aplikasi | `https://NAMA-PROYEK.vercel.app` (atau domain sendiri) |

Sebelum mengirim, buka kedua link di **jendela incognito** untuk memastikan bisa diakses tanpa login. Cantumkan juga akun demo di keterangan jika diminta.

## Checklist akhir

- [ ] Repo GitHub Public dan strukturnya sesuai (`docs/`, `assets/`, `pages/`, `index.html`)
- [ ] `docs/perancangan.md` berisi link Figma (bagian 11.5)
- [ ] `/api/health` menampilkan `"database":"postgres"`
- [ ] Login 4 peran berhasil di alamat online
- [ ] Tambah siswa, refresh, data masih ada
- [ ] Link GitHub dan domain sudah masuk Excel

## Masalah umum

| Gejala | Penyebab dan solusi |
|---|---|
| `/api/health` menampilkan `belum diatur` | `DATABASE_URL` belum diisi di Vercel. Tambahkan lalu **Redeploy**. |
| Pesan "Database belum siap" | Connection string salah atau project Neon masih tidur. Cek ulang, coba lagi beberapa detik kemudian. |
| Login pertama lama | Normal: tabel dibuat dan data awal diisi. Berikutnya cepat. Neon gratis juga "tidur" saat lama tidak dipakai, request pertama setelahnya sedikit lambat. |
| Login gagal dengan pesan "Server tidak dapat dihubungi" | API tidak terhubung. Periksa `/api/health` dan variabel `DATABASE_URL`. Aplikasi ini tidak punya mode tanpa server. |
| Perubahan kode tidak muncul | Pastikan sudah `git push`, lalu tunggu deploy selesai di dashboard Vercel. |

## Menjalankan di laptop

```
npm install
npm start
```
Buka http://localhost:3000. Untuk mengetes API: `npm run test:api` (server harus menyala).
