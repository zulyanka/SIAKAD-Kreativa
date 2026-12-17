// Menjalankan SIAKAD lokal: API + file web.  npm start  ->  http://localhost:3000
const path = require('path');
const express = require('express');
const app = require('./app');
const db = require('./db');

const ROOT = path.join(__dirname, '..'), PORT = process.env.PORT || 3000;
// hanya folder publik yang disajikan (bukan kode server atau berkas database)
['assets', 'pages', 'docs', 'design'].forEach(d => app.use('/' + d, express.static(path.join(ROOT, d), { extensions: ['html'] })));
app.get(['/', '/index.html'], (req, res) => res.sendFile(path.join(ROOT, 'index.html')));

db.ready().then(() => app.listen(PORT, () => {
  console.log(`\n  SIAKAD berjalan di http://localhost:${PORT}   (database: ${db.driver})\n  Akun demo: lihat README.md\n`);
})).catch(e => { console.error('Gagal menyiapkan database:', e.message); process.exit(1); });
