SIAKAD.ready.then(function (c) {
  var me = c.me, meta = c.meta, own = me.role === 'siswa' || me.role === 'ortu', opsi = me.role === 'admin' ? meta.kelas : me.wali || [], kelas = opsi[0], daftar = [], sid = null;
  if (own) return rapor(me.ref);
  if (!opsi.length) return K.mount(K.head('E-Rapor') + K.alert('info', 'info', 'Hanya wali kelas yang dapat membuka e-rapor kelasnya.'));
  function pilih() {
    K.loading();
    API.get('/api/rapor/siswa?kelas=' + encodeURIComponent(kelas)).then(function (r) { daftar = r; sid = r.length ? r[0].id : null; if (sid) rapor(sid); else K.mount(K.head('E-Rapor') + tools() + K.box('', K.empty('Kelas ini belum memiliki siswa.'))); bind(); }).catch(K.fail);
  }
  function tools() { return '<section class="sk-box no-print" id="pk"><div class="sk-tools"><select class="sk-sel" id="kl">' + K.opt(opsi, kelas) + '</select><select class="sk-sel" id="ss">' + K.opt(daftar.map(function (s) { return { value: s.id, label: s.nama }; }), sid) + '</select></div></section>'; }
  function bind() { var kl = document.getElementById('kl'), ss = document.getElementById('ss'); if (kl) kl.onchange = function (e) { kelas = e.target.value; pilih(); }; if (ss) ss.onchange = function (e) { sid = +e.target.value; rapor(sid); }; }
  function rapor(id) {
    API.get('/api/rapor/' + id).then(function (r) {
      var edit = me.role === 'admin' || (me.wali || []).indexOf(r.siswa.kelas) > -1, p = r.presensi, hari = p.hadir + p.sakit + p.izin + p.alpa;
      K.mount(K.head('E-Rapor', own ? K.esc(r.siswa.nama) + ' • Kelas ' + K.esc(r.siswa.kelas) : 'Laporan hasil belajar siswa. Wali kelas dapat menulis catatan.', K.btn('Cetak / Simpan PDF', 'id="pr"', { cls: 'sk-btn-primary', icon: 'print' })) + (own ? '' : tools()) +
        '<section class="sk-box"><div class="sk-rapor"><h2>LAPORAN HASIL BELAJAR</h2><div class="sub">Akademi Kreativa • Tahun Ajaran ' + K.esc(r.tahunAjaran.tahun) + ' Semester ' + K.esc(r.tahunAjaran.semester) + '</div>' +
        '<div class="idg"><div><span>Nama</span><br><b>' + K.esc(r.siswa.nama) + '</b></div><div><span>NISN</span><br><b>' + K.esc(r.siswa.nisn) + '</b></div><div><span>Kelas</span><br><b>' + K.esc(r.siswa.kelas) + '</b></div><div><span>Wali Kelas</span><br><b>' + K.esc(r.wali || '-') + '</b></div></div>' +
        K.table([{ label: 'No', v: function (n, i) { return i + 1; }, cls: 'c' }, { label: 'Mata Pelajaran', v: function (n) { return K.esc(n.mapel); } }, { label: 'Tugas', v: function (n) { return n.tugas; }, cls: 'c' }, { label: 'Kuis', v: function (n) { return n.kuis; }, cls: 'c' }, { label: 'UTS', v: function (n) { return n.uts; }, cls: 'c' }, { label: 'UAS', v: function (n) { return n.uas; }, cls: 'c' }, { label: 'Nilai Akhir', v: function (n) { return '<b>' + n.na + '</b>'; }, cls: 'c' }, { label: 'Predikat', v: function (n) { return K.badge(n.predikat, n.tuntas ? 'ok' : 'bad'); }, cls: 'c' }], r.nilai, 'Belum ada nilai.') +
        '<div class="sk-g3" style="margin-top:18px"><div class="sk-stat"><div><small>Rata-rata</small><strong>' + r.rata + '</strong></div></div><div class="sk-stat"><div><small>Kehadiran</small><strong>' + (hari ? Math.round(p.hadir / hari * 100) : 0) + '%</strong><em>S ' + p.sakit + ' • I ' + p.izin + ' • A ' + p.alpa + '</em></div></div><div class="sk-stat"><div><small>Mapel Tuntas (KKM ' + r.kkm + ')</small><strong>' + r.nilai.filter(function (n) { return n.tuntas; }).length + ' / ' + r.nilai.length + '</strong></div></div></div>' +
        '<div style="margin-top:18px"><b>Catatan Wali Kelas</b>' + (edit ? '<textarea class="sk-in" id="ct" rows="3" maxlength="500" style="width:100%;height:auto;padding:10px;margin-top:6px" placeholder="Tulis catatan perkembangan siswa…">' + K.esc(r.catatan) + '</textarea><div class="no-print" style="margin-top:8px">' + K.btn('Simpan Catatan', 'id="sc"', { icon: 'save' }) + '</div>' : '<p style="margin:6px 0 0">' + (K.esc(r.catatan) || '<span class="sk-muted">Belum ada catatan.</span>') + '</p>') + '</div></div></section>');
      bind(); document.getElementById('pr').onclick = function () { window.print(); };
      if (edit) document.getElementById('sc').onclick = function () { K.act(API.put('/api/rapor/' + r.siswa.id + '/catatan', { catatan: document.getElementById('ct').value })); };
      var ss = document.getElementById('ss'); if (ss) ss.value = r.siswa.id;
    }).catch(K.fail);
  }
  pilih();
});
