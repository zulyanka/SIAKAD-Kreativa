SIAKAD.ready.then(function (c) {
  var me = c.me, meta = c.meta, role = me.role, all = [];
  var STAT = ['Diproses', 'Disetujui', 'Ditolak', 'Selesai'];
  var JALUR = function (s) { return s.tujuan === 'wali' ? K.badge('Wali Kelas', 'blue') : K.badge('Tata Usaha', 'mute'); };
  var wali = function (s) { return s.tujuan === 'wali' && s.status === 'Diproses' && role === 'guru'; };
  function load() { K.loading(); API.get('/api/surat').then(function (r) { all = r; draw(); }).catch(K.fail); }

  function draw() {
    if (role === 'admin') return drawAdmin();
    if (role === 'guru') return drawGuru();
    drawPemohon();
  }

  function drawAdmin() {
    K.mount(K.head('Layanan Surat', 'Surat umum diproses di sini. Izin dan sakit siswa sudah diverifikasi wali kelas; daftar di bawah adalah rekapnya.', '') +
      K.box('Surat Umum (perlu diproses)', K.table([
        { label: 'Tanggal', v: function (s) { return K.tgl(s.tanggal); } },
        { label: 'Pemohon', v: function (s) { return '<b>' + K.esc(s.pemohon || '(akun dihapus)') + '</b><br><span class="sk-muted">' + K.esc(s.peran || '') + '</span>'; } },
        { label: 'Jenis & Keperluan', v: function (s) { return K.esc(s.jenis) + '<br><span class="sk-muted">' + K.esc(s.keperluan) + '</span>'; } },
        { label: 'No. Surat', v: function (s) { return K.esc(s.no_surat || '-'); } },
        { label: 'Status', v: function (s) { return K.badge(s.status); } },
        { label: 'Aksi', cls: 'sk-act', v: function (s) { return K.btn('Proses', 'data-p="' + s.id + '"', { cls: 'sk-btn-sm sk-btn-primary', icon: 'edit_note' }); } }
      ], all.filter(function (s) { return s.tujuan === 'tu'; }), 'Tidak ada surat umum.')) +
      K.box('Rekap Izin & Sakit dari Wali Kelas (hanya lihat)', K.table([
        { label: 'Tanggal Tidak Masuk', v: function (s) { return K.tgl(s.tgl_izin); } },
        { label: 'Siswa', v: function (s) { return '<b>' + K.esc(s.pemohon || '') + '</b><br><span class="sk-muted">Kelas ' + K.esc(s.kelas_pemohon || '-') + '</span>'; } },
        { label: 'Jenis & Keperluan', v: function (s) { return K.esc(s.jenis) + '<br><span class="sk-muted">' + K.esc(s.keperluan) + '</span>'; } },
        { label: 'Keputusan Wali', v: function (s) { return K.badge(s.status) + (s.catatan ? '<br><span class="sk-muted">' + K.esc(s.catatan) + '</span>' : ''); } }
      ], all.filter(function (s) { return s.tujuan === 'wali'; }), 'Belum ada izin/sakit yang diputuskan wali kelas.')));
    document.getElementById('isi').onclick = function (e) {
      var b = e.target.closest('[data-p]'); if (!b) return; var s = all.filter(function (x) { return x.id == b.dataset.p; })[0];
      K.form({ title: 'Proses Surat', intro: '<b>' + K.esc(s.jenis) + '</b><br>' + K.esc(s.pemohon || '') + ' – ' + K.esc(s.keperluan), fields: [{ name: 'status', label: 'Status', type: 'select', value: s.status, options: STAT }, { name: 'catatan', label: 'Catatan untuk pemohon (wajib jika ditolak)', type: 'textarea', value: s.catatan }], run: function (v) { return API.put('/api/surat/' + s.id, v); }, done: load });
    };
  }

  function drawGuru() {
    var masuk = all.filter(function (s) { return s.tujuan === 'wali'; }), saya = all.filter(function (s) { return s.tujuan !== 'wali'; });
    K.mount(K.head('Layanan Surat', 'Izin dan sakit siswa kelas wali Anda diverifikasi di sini. Setelah disetujui, presensi siswa otomatis tercatat dan direkap ke TU.', K.btn('Ajukan Surat', 'id="a"', { cls: 'sk-btn-primary', icon: 'add' })) +
      K.box('Izin & Sakit Siswa – Verifikasi Wali Kelas', K.table([
        { label: 'Tanggal Tidak Masuk', v: function (s) { return '<b>' + K.tgl(s.tgl_izin) + '</b><br><span class="sk-muted">diajukan ' + K.tgl(s.tanggal) + '</span>'; } },
        { label: 'Siswa', v: function (s) { return '<b>' + K.esc(s.pemohon || '') + '</b><br><span class="sk-muted">Kelas ' + K.esc(s.kelas_pemohon || '-') + ' • ' + K.esc(s.peran === 'ortu' ? 'diajukan orang tua' : 'diajukan siswa') + '</span>'; } },
        { label: 'Jenis & Keperluan', v: function (s) { return K.esc(s.jenis) + '<br><span class="sk-muted">' + K.esc(s.keperluan) + '</span>'; } },
        { label: 'Status', v: function (s) { return K.badge(s.status) + (s.catatan ? '<br><span class="sk-muted">' + K.esc(s.catatan) + '</span>' : ''); } },
        { label: 'Aksi', cls: 'sk-act', v: function (s) { return wali(s) ? K.btn('Setujui', 'data-a="ok" data-id="' + s.id + '"', { cls: 'sk-btn-sm sk-btn-ok' }) + ' ' + K.btn('Tolak', 'data-a="no" data-id="' + s.id + '"', { cls: 'sk-btn-sm' }) : ''; } }
      ], masuk, 'Belum ada izin atau sakit siswa di kelas wali Anda.')) +
      K.box('Surat Saya', K.table([
        { label: 'Tanggal', v: function (s) { return K.tgl(s.tanggal); } },
        { label: 'Jenis & Keperluan', v: function (s) { return '<b>' + K.esc(s.jenis) + '</b><br><span class="sk-muted">' + K.esc(s.keperluan) + '</span>'; } },
        { label: 'No. Surat', v: function (s) { return K.esc(s.no_surat || '-'); } },
        { label: 'Status', v: function (s) { return K.badge(s.status) + (s.catatan ? '<br><span class="sk-muted">' + K.esc(s.catatan) + '</span>' : ''); } },
        { label: 'Aksi', cls: 'sk-act', v: function (s) { return s.status === 'Diproses' ? K.btn('Batalkan', 'data-d="' + s.id + '"', { cls: 'sk-btn-sm' }) : ''; } }
      ], saya, 'Anda belum pernah mengajukan surat.')));
    bindAjukan(); document.getElementById('isi').onclick = onKlikGuru;
  }

  // satu handler klik untuk seluruh halaman guru (dipasang sekali per render, bukan addEventListener berulang)
  function onKlikGuru(e) {
    var b = e.target.closest('[data-a],[data-d]'); if (!b) return;
    if (b.dataset.d) return K.ask('Batalkan permohonan?', 'Permohonan akan dihapus.', 'Ya, batalkan', function () { return API.del('/api/surat/' + b.dataset.d); }, load);
    var s = all.filter(function (x) { return x.id == b.dataset.id; })[0];
    if (b.dataset.a === 'ok') K.ask('Setujui izin?', K.esc(s.pemohon) + ' tidak masuk pada ' + K.tgl(s.tgl_izin) + '. Presensinya akan tercatat ' + (s.jenis === 'Surat Sakit' ? 'Sakit' : 'Izin') + '.', 'Ya, setujui', function () { return API.put('/api/surat/' + s.id, { status: 'Disetujui', catatan: 'Disetujui wali kelas' }); }, load, false);
    else K.form({ title: 'Tolak izin', intro: K.esc(s.pemohon) + ' – ' + K.tgl(s.tgl_izin), fields: [{ name: 'catatan', label: 'Alasan penolakan', type: 'textarea', required: true }], run: function (v) { return API.put('/api/surat/' + s.id, { status: 'Ditolak', catatan: v.catatan }); }, done: load });
  }

  function bindAjukan() {
    document.getElementById('a').onclick = function () {
      K.form({ title: 'Ajukan Surat', ok: 'Kirim Permohonan', fields: [{ name: 'jenis', label: 'Jenis Surat', type: 'select', full: true, options: meta.jenisSurat }, { name: 'tgl_izin', label: 'Tanggal tidak masuk (khusus izin/sakit siswa)', type: 'date', full: true }, { name: 'keperluan', label: 'Keperluan / alasan', type: 'textarea', required: true, placeholder: 'mis. demam, dibawa ke dokter' }],
        run: function (v) { return API.post('/api/surat', v).then(function (r) { r.pesan = r.tujuan === 'wali' ? 'Izin terkirim ke wali kelas untuk diverifikasi.' : 'Permohonan terkirim ke TU.'; return r; }); }, done: load });
    };
  }

  function drawPemohon() {
    K.mount(K.head('Layanan Surat', 'Izin dan sakit diverifikasi wali kelas. Surat lain diproses TU. Pantau statusnya di halaman ini.', K.btn('Ajukan Surat', 'id="a"', { cls: 'sk-btn-primary', icon: 'add' })) +
      K.box('Permohonan Saya', K.table([
        { label: 'Tanggal', v: function (s) { return K.tgl(s.tanggal); } },
        { label: 'Jenis & Keperluan', v: function (s) { return '<b>' + K.esc(s.jenis) + '</b><br><span class="sk-muted">' + K.esc(s.keperluan) + (s.tgl_izin ? ' • tidak masuk ' + K.tgl(s.tgl_izin) : '') + '</span>'; } },
        { label: 'Diproses oleh', v: function (s) { return JALUR(s); } },
        { label: 'No. Surat', v: function (s) { return K.esc(s.no_surat || '-'); } },
        { label: 'Status', v: function (s) { return K.badge(s.status) + (s.catatan ? '<br><span class="sk-muted">' + K.esc(s.catatan) + '</span>' : ''); } },
        { label: 'Aksi', cls: 'sk-act', v: function (s) { return s.status === 'Diproses' && s.pemohon_id === me.id ? K.btn('Batalkan', 'data-d="' + s.id + '"', { cls: 'sk-btn-sm' }) : ''; } }
      ], all, 'Anda belum pernah mengajukan surat.')));
    bindAjukan();
    document.getElementById('isi').onclick = function (e) { var b = e.target.closest('[data-d]'); if (b) K.ask('Batalkan permohonan?', 'Permohonan akan dihapus.', 'Ya, batalkan', function () { return API.del('/api/surat/' + b.dataset.d); }, load); };
  }

  load();
});
