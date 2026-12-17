SIAKAD.ready.then(function (c) {
  var me = c.me, adm = me.role === 'admin', all = [];
  var F = function (p) { p = p || {}; return [{ name: 'judul', label: 'Judul', value: p.judul, required: true, full: true }, { name: 'isi', label: 'Isi Pengumuman', type: 'textarea', value: p.isi, required: true }, { name: 'target', label: 'Ditujukan untuk', type: 'select', value: p.target || 'Semua', options: ['Semua', 'Guru', 'Siswa', 'Orang Tua'] }, { name: 'disematkan', label: 'Sematkan di atas?', type: 'select', value: p.disematkan ? '1' : '0', options: [{ value: '0', label: 'Tidak' }, { value: '1', label: 'Ya' }] }]; };
  var body = function (v) { return { judul: v.judul, isi: v.isi, target: v.target, disematkan: v.disematkan === '1' }; };
  function load() { K.loading(); API.get('/api/pengumuman').then(function (r) { all = r; draw(); if (adm && K.q('buat') && !load.done) { load.done = 1; baru(); } }).catch(K.fail); }
  function baru() { K.form({ title: 'Buat Pengumuman', fields: F(), run: function (v) { return API.post('/api/pengumuman', body(v)).then(function (r) { r.pesan = 'Pengumuman diterbitkan.'; return r; }); }, done: load }); }
  function draw() {
    K.mount(K.head('Pengumuman', adm ? 'Pengumuman tampil sesuai target: Semua, atau khusus Guru / Siswa / Orang Tua.' : 'Informasi dari sekolah untuk Anda.', adm ? K.btn('Buat Pengumuman', 'id="b"', { cls: 'sk-btn-primary', icon: 'add' }) : '') +
      K.box('', all.length ? all.map(function (p) { return '<div class="sk-news"><div style="flex:1"><h3>' + (p.disematkan ? K.ic('push_pin').replace('<span', '<span style="font-size:18px;color:#d97706;vertical-align:-3px"') + ' ' : '') + K.esc(p.judul) + '</h3><time>' + K.tgl(p.dibuat) + '</time> ' + (adm ? K.badge('Untuk: ' + p.target, 'blue') : '') + '<p style="margin-top:8px">' + K.esc(p.isi) + '</p></div>' + (adm ? '<div style="white-space:nowrap">' + K.btn('', 'data-e="' + p.id + '" aria-label="Edit"', { cls: 'sk-btn-sm', icon: 'edit' }) + ' ' + K.btn('', 'data-d="' + p.id + '" aria-label="Hapus"', { cls: 'sk-btn-sm', icon: 'delete' }) + '</div>' : '') + '</div>'; }).join('') : K.empty('Belum ada pengumuman.', 'campaign')));
    if (!adm) return; document.getElementById('b').onclick = baru;
    document.getElementById('isi').onclick = function (e) {
      var b = e.target.closest('button[data-e],button[data-d]'); if (!b) return; var p = all.filter(function (x) { return x.id == (b.dataset.e || b.dataset.d); })[0];
      if (b.dataset.e) K.form({ title: 'Edit Pengumuman', fields: F(p), run: function (v) { return API.put('/api/pengumuman/' + p.id, body(v)).then(function (r) { r.pesan = 'Pengumuman diperbarui.'; return r; }); }, done: load });
      else K.ask('Hapus pengumuman?', K.esc(p.judul), 'Ya, hapus', function () { return API.del('/api/pengumuman/' + p.id); }, load);
    };
  }
  load();
});
