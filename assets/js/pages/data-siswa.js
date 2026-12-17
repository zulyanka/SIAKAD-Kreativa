SIAKAD.ready.then(function (c) {
  var meta = c.meta, all = [], sel = {};
  var F = function (s) {
    s = s || {};
    return [{ name: 'nisn', label: 'NISN (8-10 digit)', value: s.nisn, required: true, placeholder: 'mis. 00123456' }, { name: 'nama', label: 'Nama Lengkap', value: s.nama, required: true }, { name: 'gender', label: 'Jenis Kelamin', type: 'select', value: s.gender || 'L', options: [{ value: 'L', label: 'Laki-laki' }, { value: 'P', label: 'Perempuan' }] },
      { name: 'kelas', label: 'Kelas', type: 'select', value: s.kelas || meta.kelas[0], options: meta.kelas }, { name: 'hp', label: 'No. HP Orang Tua (login ortu)', value: s.hp, required: true, placeholder: '08xxxxxxxxxx' },
      { name: 'status', label: 'Status', type: 'select', value: s.status || 'Aktif', options: ['Aktif', 'Lulus', 'Pindah', 'Nonaktif'] }];
  };
  function load() { K.loading(); API.get('/api/siswa').then(function (r) { all = r; draw(); if (K.q('tambah') && !load.done) { load.done = 1; tambah(); } }).catch(K.fail); }
  function tambah() { K.form({ title: 'Tambah Siswa', fields: F(), run: function (v) { return API.post('/api/siswa', v).then(function (r) { r.pesan = 'Siswa ditambahkan. Login siswa: NISN / siswa123, login orang tua: No. HP / ortu123.'; return r; }); }, done: load }); }
  function filtered() { var q = (sel.q || '').toLowerCase(); return all.filter(function (s) { return (!sel.kelas || s.kelas === sel.kelas) && (!sel.status || s.status === sel.status) && (!q || (s.nama + s.nisn).toLowerCase().indexOf(q) > -1); }); }
  function draw() {
    K.mount(K.head('Data Siswa', all.length + ' siswa terdaftar. Menambah siswa otomatis membuat akun login siswa dan orang tua.', K.btn('Ekspor CSV', 'id="x"', { icon: 'download' }) + K.btn('Tambah Siswa', 'id="t"', { cls: 'sk-btn-primary', icon: 'person_add' })) +
      '<section class="sk-box"><div class="sk-tools"><input class="sk-in" id="q" placeholder="Cari nama / NISN…" value="' + K.esc(sel.q || '') + '" style="min-width:220px"><select class="sk-sel" id="k">' + K.opt(meta.kelas, sel.kelas, 'Semua kelas') + '</select><select class="sk-sel" id="s">' + K.opt(['Aktif', 'Lulus', 'Pindah', 'Nonaktif'], sel.status, 'Semua status') + '</select></div><div id="tb"></div></section>');
    var tb = document.getElementById('tb');
    function tabel() { K.pager(tb, filtered(), function (rows) { return K.table([{ label: 'NISN', v: function (s) { return K.esc(s.nisn); } }, { label: 'Nama', v: function (s) { return '<b>' + K.esc(s.nama) + '</b>'; } }, { label: 'L/P', v: function (s) { return s.gender; }, cls: 'c' }, { label: 'Kelas', v: function (s) { return K.esc(s.kelas); } }, { label: 'HP Orang Tua', v: function (s) { return K.esc(s.hp); } }, { label: 'Status', v: function (s) { return K.badge(s.status); } },
      { label: 'Aksi', cls: 'sk-act', v: function (s) { return K.btn('Edit', 'data-e="' + s.id + '"', { cls: 'sk-btn-sm', icon: 'edit' }) + ' ' + K.btn('Hapus', 'data-d="' + s.id + '"', { cls: 'sk-btn-sm', icon: 'delete' }); } }], rows, 'Tidak ada siswa yang cocok dengan filter.'); }); }
    tabel();
    var t; document.getElementById('q').oninput = function (e) { sel.q = e.target.value; clearTimeout(t); t = setTimeout(tabel, 150); };
    document.getElementById('k').onchange = function (e) { sel.kelas = e.target.value; tabel(); }; document.getElementById('s').onchange = function (e) { sel.status = e.target.value; tabel(); };
    document.getElementById('t').onclick = tambah;
    document.getElementById('x').onclick = function () { var r = filtered(); K.csv('data-siswa.csv', ['NISN', 'Nama', 'JK', 'Kelas', 'HP Orang Tua', 'Status'], r.map(function (s) { return [s.nisn, s.nama, s.gender, s.kelas, s.hp, s.status]; })); UI.toast(r.length + ' data diekspor.'); };
    tb.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-e],button[data-d]'); if (!b) return;
      var s = all.filter(function (x) { return x.id == (b.dataset.e || b.dataset.d); })[0];
      if (b.dataset.e) K.form({ title: 'Edit Siswa', fields: F(s), run: function (v) { return API.put('/api/siswa/' + s.id, v).then(function (r) { r.pesan = 'Data siswa diperbarui.'; return r; }); }, done: load });
      else K.ask('Hapus siswa?', 'Siswa <b>' + K.esc(s.nama) + '</b> beserta akun login, presensi, nilai, dan tagihannya akan dihapus permanen.', 'Ya, hapus', function () { return API.del('/api/siswa/' + s.id); }, load);
    });
  }
  load();
});
