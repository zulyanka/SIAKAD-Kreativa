SIAKAD.ready.then(function (c) {
  var meta = c.meta, all = [], q = '';
  var F = function (g) { g = g || {}; return [{ name: 'nip', label: 'NIP (8-18 digit)', value: g.nip, required: true }, { name: 'nama', label: 'Nama Lengkap & Gelar', value: g.nama, required: true }, { name: 'mapel', label: 'Mata Pelajaran', type: 'select', value: g.mapel, options: meta.mapel }, { name: 'hp', label: 'No. HP', value: g.hp, placeholder: '08xxxxxxxxxx' }, { name: 'status', label: 'Status', type: 'select', value: g.status || 'Aktif', options: ['Aktif', 'Cuti', 'Nonaktif'] }]; };
  function load() { K.loading(); API.get('/api/guru').then(function (r) { all = r; draw(); if (K.q('tambah') && !load.done) { load.done = 1; tambah(); } }).catch(K.fail); }
  function tambah() { K.form({ title: 'Tambah Guru', fields: F(), run: function (v) { return API.post('/api/guru', v).then(function (r) { r.pesan = 'Guru ditambahkan. Login: NIP / guru123.'; return r; }); }, done: load }); }
  function draw() {
    K.mount(K.head('Data Guru', all.length + ' guru. Setiap guru mengampu satu mata pelajaran dan otomatis punya akun login.', K.btn('Tambah Guru', 'id="t"', { cls: 'sk-btn-primary', icon: 'person_add' })) +
      '<section class="sk-box"><div class="sk-tools"><input class="sk-in" id="q" placeholder="Cari nama / NIP / mapel…" value="' + K.esc(q) + '" style="min-width:240px"></div><div id="tb"></div></section>');
    var tb = document.getElementById('tb');
    function tabel() { var rows = all.filter(function (g) { return !q || (g.nama + g.nip + g.mapel).toLowerCase().indexOf(q.toLowerCase()) > -1; });
      K.pager(tb, rows, function (r) { return K.table([{ label: 'NIP', v: function (g) { return K.esc(g.nip); } }, { label: 'Nama', v: function (g) { return '<b>' + K.esc(g.nama) + '</b>'; } }, { label: 'Mapel', v: function (g) { return K.esc(g.mapel); } }, { label: 'Wali Kelas', v: function (g) { return g.wali.length ? K.esc(g.wali.join(', ')) : '-'; } }, { label: 'Jam/Minggu', v: function (g) { return g.jam; }, cls: 'c' }, { label: 'Status', v: function (g) { return K.badge(g.status); } },
        { label: 'Aksi', cls: 'sk-act', v: function (g) { return K.btn('Edit', 'data-e="' + g.id + '"', { cls: 'sk-btn-sm', icon: 'edit' }) + ' ' + K.btn('Hapus', 'data-d="' + g.id + '"', { cls: 'sk-btn-sm', icon: 'delete' }); } }], r, 'Tidak ada guru yang cocok.'); }); }
    tabel(); var t; document.getElementById('q').oninput = function (e) { q = e.target.value; clearTimeout(t); t = setTimeout(tabel, 150); };
    document.getElementById('t').onclick = tambah;
    tb.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-e],button[data-d]'); if (!b) return; var g = all.filter(function (x) { return x.id == (b.dataset.e || b.dataset.d); })[0];
      if (b.dataset.e) K.form({ title: 'Edit Guru', fields: F(g), run: function (v) { return API.put('/api/guru/' + g.id, v).then(function (r) { r.pesan = 'Data guru diperbarui.'; return r; }); }, done: load });
      else K.ask('Hapus guru?', 'Guru <b>' + K.esc(g.nama) + '</b>, akun loginnya, dan seluruh jadwal mengajarnya akan dihapus.', 'Ya, hapus', function () { return API.del('/api/guru/' + g.id); }, load);
    });
  }
  load();
});
