SIAKAD.ready.then(function () {
  var kelas = [], guru = [];
  var F = function (k) { k = k || {}; return [{ name: 'nama', label: 'Nama Kelas (mis. VII-B)', value: k.nama, required: true }, { name: 'tingkat', label: 'Tingkat', type: 'select', value: k.tingkat || 7, options: [7, 8, 9] },
    { name: 'wali_id', label: 'Wali Kelas', type: 'select', full: true, value: k.wali_id || '', options: [{ value: '', label: '— belum ditentukan —' }].concat(guru.map(function (g) { return { value: g.id, label: g.nama + ' (' + g.mapel + ')' }; })) }]; };
  function load() { K.loading(); Promise.all([API.get('/api/kelas'), API.get('/api/guru')]).then(function (r) { kelas = r[0]; guru = r[1]; draw(); }).catch(K.fail); }
  function draw() {
    K.mount(K.head('Data Kelas', 'Rombongan belajar dan wali kelas. Wali kelas berhak mengisi catatan e-rapor.', K.btn('Tambah Kelas', 'id="t"', { cls: 'sk-btn-primary', icon: 'add' })) +
      K.box('', K.table([{ label: 'Kelas', v: function (k) { return '<b>' + K.esc(k.nama) + '</b>'; } }, { label: 'Tingkat', v: function (k) { return 'Kelas ' + k.tingkat; } }, { label: 'Wali Kelas', v: function (k) { return k.wali ? K.esc(k.wali) : '<span class="sk-muted">belum ada</span>'; } }, { label: 'Jumlah Siswa', v: function (k) { return k.jumlah; }, cls: 'c' },
        { label: 'Aksi', cls: 'sk-act', v: function (k) { return '<a class="sk-btn sk-btn-sm" href="penjadwalan.html?kelas=' + encodeURIComponent(k.nama) + '">' + K.ic('calendar_month') + 'Jadwal</a> ' + K.btn('Edit', 'data-e="' + k.id + '"', { cls: 'sk-btn-sm', icon: 'edit' }) + ' ' + K.btn('Hapus', 'data-d="' + k.id + '"', { cls: 'sk-btn-sm', icon: 'delete' }); } }], kelas)));
    document.getElementById('t').onclick = function () { K.form({ title: 'Tambah Kelas', fields: F(), run: function (v) { return API.post('/api/kelas', v).then(function (r) { r.pesan = 'Kelas ditambahkan.'; return r; }); }, done: load }); };
    document.getElementById('isi').onclick = function (e) {
      var b = e.target.closest('button[data-e],button[data-d]'); if (!b) return; var k = kelas.filter(function (x) { return x.id == (b.dataset.e || b.dataset.d); })[0];
      if (b.dataset.e) K.form({ title: 'Edit Kelas ' + k.nama, fields: F(k), run: function (v) { return API.put('/api/kelas/' + k.id, v).then(function (r) { r.pesan = 'Kelas diperbarui.'; return r; }); }, done: load });
      else K.ask('Hapus kelas?', 'Kelas <b>' + K.esc(k.nama) + '</b> dan jadwalnya akan dihapus. Kelas yang masih berisi siswa tidak bisa dihapus.', 'Ya, hapus', function () { return API.del('/api/kelas/' + k.id); }, load);
    };
  }
  load();
});
