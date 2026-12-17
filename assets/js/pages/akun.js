SIAKAD.ready.then(function (c) {
  var all = [], f = {}, ROLE = { admin: 'Admin', guru: 'Guru', siswa: 'Siswa', ortu: 'Orang Tua' };
  function load() { K.loading(); API.get('/api/akun').then(function (r) { all = r; draw(); }).catch(K.fail); }
  function draw() {
    K.mount(K.head('Kelola Akun', 'Reset kata sandi ke bawaan atau nonaktifkan akun. Akun dibuat otomatis saat siswa/guru ditambahkan.', '') +
      '<section class="sk-box"><div class="sk-tools"><input class="sk-in" id="q" placeholder="Cari nama / identitas…" value="' + K.esc(f.q || '') + '" style="min-width:220px"><select class="sk-sel" id="r">' + K.opt(Object.keys(ROLE).map(function (k) { return { value: k, label: ROLE[k] }; }), f.r, 'Semua peran') + '</select></div><div id="tb"></div></section>');
    var tb = document.getElementById('tb');
    function tabel() { var q = (f.q || '').toLowerCase(); K.pager(tb, all.filter(function (a) { return (!f.r || a.role === f.r) && (!q || (a.nama + a.identitas).toLowerCase().indexOf(q) > -1); }), function (r) { return K.table([{ label: 'Identitas Login', v: function (a) { return K.esc(a.identitas); } }, { label: 'Nama', v: function (a) { return '<b>' + K.esc(a.nama) + '</b>'; } }, { label: 'Peran', v: function (a) { return K.badge(ROLE[a.role], 'blue'); } }, { label: 'Status', v: function (a) { return a.aktif ? K.badge('Aktif', 'ok') : K.badge('Nonaktif', 'bad'); } },
      { label: 'Aksi', cls: 'sk-act', v: function (a) { return K.btn('Reset Sandi', 'data-r="' + a.id + '"', { cls: 'sk-btn-sm', icon: 'lock_reset' }) + ' ' + K.btn(a.aktif ? 'Nonaktifkan' : 'Aktifkan', 'data-t="' + a.id + '"', { cls: 'sk-btn-sm' }); } }], r, 'Tidak ada akun yang cocok.'); }, 12); }
    tabel(); var tm; document.getElementById('q').oninput = function (e) { f.q = e.target.value; clearTimeout(tm); tm = setTimeout(tabel, 150); }; document.getElementById('r').onchange = function (e) { f.r = e.target.value; tabel(); };
    tb.addEventListener('click', function (e) {
      var b = e.target.closest('[data-r],[data-t]'); if (!b) return; var a = all.filter(function (x) { return x.id == (b.dataset.r || b.dataset.t); })[0];
      if (b.dataset.r) K.ask('Reset kata sandi?', 'Kata sandi <b>' + K.esc(a.nama) + '</b> dikembalikan ke sandi bawaan peran ' + ROLE[a.role] + '.', 'Ya, reset', function () { return API.put('/api/akun/' + a.id + '/reset'); }, null, false);
      else K.ask(a.aktif ? 'Nonaktifkan akun?' : 'Aktifkan akun?', K.esc(a.nama) + (a.aktif ? ' tidak akan bisa login sampai diaktifkan lagi.' : ' dapat login kembali.'), 'Ya', function () { return API.put('/api/akun/' + a.id + '/aktif', { aktif: !a.aktif }); }, load, a.aktif);
    });
  }
  load();
});
