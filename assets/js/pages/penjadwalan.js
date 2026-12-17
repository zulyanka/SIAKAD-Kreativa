SIAKAD.ready.then(function (c) {
  var me = c.me, meta = c.meta, adm = me.role === 'admin', kelas = K.q('kelas') || meta.kelas[0], guru = [];
  function load() {
    K.loading();
    var req = [API.get('/api/jadwal' + (adm ? '?kelas=' + encodeURIComponent(kelas) : ''))]; if (adm) req.push(API.get('/api/guru'));
    Promise.all(req).then(function (r) { guru = r[1] || []; draw(r[0]); }).catch(K.fail);
  }
  function draw(rows) {
    var judul = me.role === 'guru' ? 'Jadwal Mengajar' : 'Jadwal Pelajaran', gr = '';
    for (var j = 1; j <= 8; j++) {
      if (j === 5) gr += '<div class="sk-jrest">Istirahat</div>';
      gr += '<div class="sk-jt"><b>Jam ' + j + '</b><small>' + K.jam[j - 1] + '</small></div>';
      for (var h = 1; h <= 5; h++) {
        var r = rows.filter(function (x) { return x.hari === h && x.jam === j; })[0], hi = meta.hariIni === h ? ' style="box-shadow:0 0 0 2px #bfdbfe"' : '';
        if (r) gr += '<div class="sk-jc' + (adm ? ' adm' : '') + '"' + hi + (adm ? ' data-id="' + r.id + '"' : '') + '><b>' + K.esc(me.role === 'guru' ? r.mapel + ' • ' + r.kelas : r.mapel) + '</b><span>' + K.esc(me.role === 'guru' ? '' : r.guru) + '</span><span>' + K.esc(r.ruang) + '</span></div>';
        else gr += adm ? '<div class="sk-je adm" data-h="' + h + '" data-j="' + j + '"' + hi + '>' + K.ic('add') + '</div>' : '<div class="sk-je"' + hi + '>–</div>';
      }
    }
    var sub = adm ? 'Klik kotak kosong untuk menambah pelajaran; klik pelajaran untuk menghapus. Sistem menolak jadwal yang bentrok (kelas, guru, atau ruang).' : me.role === 'guru' ? 'Seluruh kelas yang Anda ajar. Kolom hari ini diberi garis biru.' : 'Jadwal kelas ' + K.esc((me.siswa || {}).kelas) + '. Kolom hari ini diberi garis biru.';
    K.mount(K.head(judul, sub, adm ? '<select class="sk-sel" id="kl">' + K.opt(meta.kelas, kelas) + '</select>' : '') +
      K.box('', '<div class="sk-body sk-tw"><div class="sk-jg"><div class="sk-jh">Jam</div>' + K.hari.map(function (h) { return '<div class="sk-jh">' + h + '</div>'; }).join('') + gr + '</div></div>'));
    if (!adm) return;
    document.getElementById('kl').onchange = function (e) { kelas = e.target.value; load(); };
    document.getElementById('isi').onclick = function (e) {
      var cell = e.target.closest('.sk-je[data-h]'), item = e.target.closest('.sk-jc[data-id]');
      if (item) { var r = rows.filter(function (x) { return x.id == item.dataset.id; })[0]; K.ask('Hapus jadwal?', K.esc(r.mapel) + ' – ' + K.esc(r.guru) + '<br>' + K.hari[r.hari - 1] + ', jam ke-' + r.jam + ' (' + K.esc(r.ruang) + ')', 'Ya, hapus', function () { return API.del('/api/jadwal/' + r.id); }, load); }
      else if (cell) {
        var h = +cell.dataset.h, j = +cell.dataset.j, ruangDefault = rows.length ? rows[0].ruang : '';
        K.form({ title: 'Tambah Pelajaran – ' + K.hari[h - 1] + ', Jam ' + j, intro: 'Kelas ' + K.esc(kelas) + ' • ' + K.jam[j - 1], fields: [{ name: 'guru_id', label: 'Guru Pengajar', type: 'select', full: true, required: true, options: guru.filter(function (g) { return g.status === 'Aktif'; }).map(function (g) { return { value: g.id, label: g.nama + ' — ' + g.mapel }; }) }, { name: 'ruang', label: 'Ruang', value: ruangDefault, required: true, full: true }],
          run: function (v) { var g = guru.filter(function (x) { return x.id == v.guru_id; })[0]; return API.post('/api/jadwal', { kelas: kelas, hari: h, jam: j, mapel: g.mapel, guru_id: g.id, ruang: v.ruang }).then(function (r) { r.pesan = 'Jadwal ditambahkan.'; return r; }); }, done: load });
      }
    };
  }
  load();
});
