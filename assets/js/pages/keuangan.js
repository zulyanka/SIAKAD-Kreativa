SIAKAD.ready.then(function (c) {
  var me = c.me, meta = c.meta, adm = me.role === 'admin', all = [], f = {};
  var BLN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  function load() { K.loading(); API.get('/api/tagihan').then(function (r) { all = r; adm ? drawAdmin() : drawSiswa(); if (adm && K.q('buat') && !load.done) { load.done = 1; buat(); } }).catch(K.fail); }
  function buat() {
    var now = new Date();
    K.form({ title: 'Buat Tagihan SPP', intro: 'Tagihan dibuat untuk semua siswa aktif pada kelas yang dipilih. Siswa yang sudah punya tagihan periode itu dilewati.', fields: [{ name: 'bulan', label: 'Bulan', type: 'select', value: BLN[now.getMonth()], options: BLN }, { name: 'tahun', label: 'Tahun', type: 'number', value: now.getFullYear(), required: true }, { name: 'nominal', label: 'Nominal (Rp)', type: 'number', value: 350000, required: true }, { name: 'kelas', label: 'Kelas', type: 'select', value: '', options: [{ value: '', label: 'Semua kelas' }].concat(meta.kelas) }],
      run: function (v) { return API.post('/api/tagihan/generate', { periode: v.bulan + ' ' + v.tahun, nominal: v.nominal, kelas: v.kelas }); }, done: load });
  }
  function drawAdmin() {
    var sum = function (st) { return all.filter(function (t) { return t.status === st; }); }, tot = function (a) { return a.reduce(function (x, t) { return x + t.nominal; }, 0); };
    K.mount(K.head('Tagihan & Pembayaran SPP', 'Buat tagihan, verifikasi pembayaran dari orang tua/siswa, atau catat pembayaran tunai.', K.btn('Ekspor CSV', 'id="x"', { icon: 'download' }) + K.btn('Buat Tagihan', 'id="b"', { cls: 'sk-btn-primary', icon: 'add' })) +
      (sum('Menunggu Verifikasi').length ? K.alert('warn', 'pending_actions', '<b>' + sum('Menunggu Verifikasi').length + ' pembayaran</b> menunggu verifikasi Anda.') : '') +
      '<div class="sk-g3">' + K.stat('Terkumpul', K.rp(tot(sum('Lunas'))), 'account_balance_wallet', 'green', sum('Lunas').length + ' lunas') + K.stat('Menunggu Verifikasi', K.rp(tot(sum('Menunggu Verifikasi'))), 'hourglass_top', 'amber', sum('Menunggu Verifikasi').length + ' tagihan') + K.stat('Belum Dibayar', K.rp(tot(sum('Belum Bayar'))), 'warning', 'red', sum('Belum Bayar').length + ' tagihan') + '</div>' +
      '<section class="sk-box"><div class="sk-tools"><input class="sk-in" id="q" placeholder="Cari nama / NISN…" value="' + K.esc(f.q || '') + '" style="min-width:220px"><select class="sk-sel" id="st">' + K.opt(['Belum Bayar', 'Menunggu Verifikasi', 'Lunas'], f.st, 'Semua status') + '</select><select class="sk-sel" id="kl">' + K.opt(meta.kelas, f.kl, 'Semua kelas') + '</select></div><div id="tb"></div></section>');
    function rows() { var q = (f.q || '').toLowerCase(); return all.filter(function (t) { return (!f.st || t.status === f.st) && (!f.kl || t.kelas === f.kl) && (!q || (t.nama + t.nisn).toLowerCase().indexOf(q) > -1); }); }
    var tb = document.getElementById('tb');
    function tabel() { K.pager(tb, rows(), function (r) { return K.table([{ label: 'Siswa', v: function (t) { return '<b>' + K.esc(t.nama) + '</b><br><span class="sk-muted">' + K.esc(t.kelas) + ' • ' + K.esc(t.nisn) + '</span>'; } }, { label: 'Periode', v: function (t) { return K.esc(t.periode); } }, { label: 'Nominal', v: function (t) { return K.rp(t.nominal); }, cls: 'r' }, { label: 'Status', v: function (t) { return K.badge(t.status); } },
      { label: 'Pembayaran', v: function (t) { return t.metode ? K.esc(t.metode) + (t.referensi ? '<br><span class="sk-muted">Ref: ' + K.esc(t.referensi) + '</span>' : '') + (t.tanggal_bayar ? '<br><span class="sk-muted">' + K.tgl(t.tanggal_bayar) + '</span>' : '') : '-'; } },
      { label: 'Aksi', cls: 'sk-act', v: function (t) { return (t.status === 'Menunggu Verifikasi' ? K.btn('Terima', 'data-a="terima" data-id="' + t.id + '"', { cls: 'sk-btn-sm sk-btn-ok' }) + ' ' + K.btn('Tolak', 'data-a="tolak" data-id="' + t.id + '"', { cls: 'sk-btn-sm' }) + ' ' : t.status === 'Belum Bayar' ? K.btn('Catat Tunai', 'data-a="tunai" data-id="' + t.id + '"', { cls: 'sk-btn-sm' }) + ' ' : '') + K.btn('', 'data-a="hapus" data-id="' + t.id + '" aria-label="Hapus tagihan"', { cls: 'sk-btn-sm', icon: 'delete' }); } }], r, 'Tidak ada tagihan yang cocok.'); }); }
    tabel(); var tm; document.getElementById('q').oninput = function (e) { f.q = e.target.value; clearTimeout(tm); tm = setTimeout(tabel, 150); };
    document.getElementById('st').onchange = function (e) { f.st = e.target.value; tabel(); }; document.getElementById('kl').onchange = function (e) { f.kl = e.target.value; tabel(); };
    document.getElementById('b').onclick = buat;
    document.getElementById('x').onclick = function () { var r = rows(); K.csv('tagihan.csv', ['Nama', 'Kelas', 'Periode', 'Nominal', 'Status', 'Metode', 'Referensi', 'Tanggal Bayar'], r.map(function (t) { return [t.nama, t.kelas, t.periode, t.nominal, t.status, t.metode, t.referensi, t.tanggal_bayar]; })); UI.toast(r.length + ' tagihan diekspor.'); };
    tb.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-a]'); if (!b) return; var t = all.filter(function (x) { return x.id == b.dataset.id; })[0], a = b.dataset.a;
      if (a === 'terima') K.ask('Terima pembayaran?', K.esc(t.nama) + ' – ' + K.esc(t.periode) + ' (' + K.rp(t.nominal) + ')<br>' + K.esc(t.metode) + ', ref ' + K.esc(t.referensi), 'Ya, terima', function () { return API.put('/api/tagihan/' + t.id + '/verifikasi', { aksi: 'terima' }); }, load, false);
      else if (a === 'tolak') K.ask('Tolak pembayaran?', 'Tagihan kembali ke status Belum Bayar dan orang tua dapat mengirim ulang.', 'Ya, tolak', function () { return API.put('/api/tagihan/' + t.id + '/verifikasi', { aksi: 'tolak' }); }, load);
      else if (a === 'tunai') K.ask('Catat pembayaran tunai?', K.esc(t.nama) + ' – ' + K.esc(t.periode) + ' (' + K.rp(t.nominal) + ') ditandai Lunas.', 'Ya, lunas', function () { return API.put('/api/tagihan/' + t.id + '/lunas'); }, load, false);
      else K.ask('Hapus tagihan?', K.esc(t.nama) + ' – ' + K.esc(t.periode), 'Ya, hapus', function () { return API.del('/api/tagihan/' + t.id); }, load);
    });
  }
  function drawSiswa() {
    var belum = all.filter(function (t) { return t.status === 'Belum Bayar'; }), tunggu = all.filter(function (t) { return t.status === 'Menunggu Verifikasi'; });
    K.mount(K.head('Tagihan SPP', K.esc((me.siswa || {}).nama) + ' • Kelas ' + K.esc((me.siswa || {}).kelas), '') +
      (belum.length ? K.alert('warn', 'payments', 'Ada <b>' + belum.length + ' tagihan</b> belum dibayar (' + K.rp(belum.reduce(function (x, t) { return x + t.nominal; }, 0)) + ').') : K.alert('ok', 'check_circle', 'Tidak ada tagihan yang tertunggak.')) +
      '<div class="sk-g3">' + K.stat('Belum Dibayar', belum.length, 'warning', belum.length ? 'red' : 'green') + K.stat('Menunggu Verifikasi', tunggu.length, 'hourglass_top', 'amber') + K.stat('Lunas', all.filter(function (t) { return t.status === 'Lunas'; }).length, 'check_circle', 'green') + '</div>' +
      K.box('Daftar Tagihan', K.table([{ label: 'Periode', v: function (t) { return '<b>' + K.esc(t.periode) + '</b>'; } }, { label: 'Nominal', v: function (t) { return K.rp(t.nominal); }, cls: 'r' }, { label: 'Status', v: function (t) { return K.badge(t.status); } }, { label: 'Pembayaran', v: function (t) { return t.metode ? K.esc(t.metode) + (t.tanggal_bayar ? ' • ' + K.tgl(t.tanggal_bayar) : '') : '-'; } },
        { label: 'Aksi', cls: 'sk-act', v: function (t) { return t.status === 'Belum Bayar' ? K.btn('Bayar', 'data-id="' + t.id + '"', { cls: 'sk-btn-sm sk-btn-primary', icon: 'payments' }) : t.status === 'Menunggu Verifikasi' ? '<span class="sk-muted">Menunggu admin TU</span>' : ''; } }], all, 'Belum ada tagihan.')));
    document.getElementById('isi').onclick = function (e) {
      var b = e.target.closest('button[data-id]'); if (!b) return; var t = all.filter(function (x) { return x.id == b.dataset.id; })[0];
      K.form({ title: 'Bayar SPP ' + t.periode, ok: 'Kirim Pembayaran', intro: 'Transfer <b>' + K.rp(t.nominal) + '</b> ke rekening sekolah <b>Bank Kreativa 123-456-7890 a.n. Akademi Kreativa</b>, lalu isi nomor referensi/bukti transaksi. Admin TU akan memverifikasi.', fields: [{ name: 'metode', label: 'Metode', type: 'select', options: ['Transfer Bank', 'QRIS', 'E-Wallet'] }, { name: 'referensi', label: 'No. Referensi / Bukti', required: true, placeholder: 'mis. TRF20261216001' }],
        run: function (v) { return API.put('/api/tagihan/' + t.id + '/bayar', v); }, done: load });
    };
  }
  load();
});
