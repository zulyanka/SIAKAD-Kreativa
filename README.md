# SIAKAD Akademi Kreativa – Frontend
Tugas Pemrograman Web II · HTML5 + Tailwind CSS + JavaScript (vanilla) + Chart.js

## Struktur folder
```
siakad-kreativa/
├── index.html              <- Halaman utama / Login
├── docs/perancangan.md     <- Tugas Milestone 1
├── assets/
│   ├── css/style.css       <- stylesheet utama
│   ├── js/                 <- app.js, charts.js, master-data.js, form-data.js, ... (pages/ = skrip per halaman)
│   └── img/
│       ├── photos/         <- foto asli (diisi oleh tools/download-images)
│       └── fallback/       <- logo & avatar cadangan (dipakai bila foto gagal dimuat)
├── pages/                  <- layout.html, dashboard-*, data-*, form-*, laporan, dll
└── tools/download-images.bat  <- klik dua kali untuk mengunduh foto asli ke assets/img/photos
```
## Cara membuka
- Klik dua kali `index.html` (butuh internet), atau Live Server -> Open with Live Server.
## Foto & gambar
Semua foto asli dari desain Stitch dipertahankan (saat ini masih link internet).
Agar tersimpan lokal di `assets/img/photos/`, jalankan sekali dari folder proyek:
klik dua kali `tools/download-images.bat` (butuh internet).
## Akun demo
Pilih role di halaman login; kolom terisi otomatis.
## Deploy
GitHub: push folder ini. Vercel: Import repo -> Framework "Other" -> Deploy.
## Upload ke GitHub
```
cd siakad-kreativa
git init
git add .
git commit -m "SIAKAD frontend"
git branch -M main
git remote add origin https://github.com/USERNAME/siakad-kreativa.git
git push -u origin main
```
