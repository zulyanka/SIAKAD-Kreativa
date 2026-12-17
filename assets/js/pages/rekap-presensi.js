SIAKAD.ready.then(function (c) {
  var me = c.me, meta = c.meta;
  if (me.role === 'siswa' || me.role === 'ortu') return saya();
  var opsi = me.role === 'admin' ? meta.kelas : me.semua, kelas = opsi[0], dari = '', sampai = '', data = null;
  if (!opsi.length) return K.mount(K.head('Rekap Presensi') + K.alert('info', 'info', 'Anda belum memiliki kelas yang diampu.'));
  function load() { K.loading(); API.get('/api/presensi/rekap?kelas=' + encodeURIComponent(kelas) + (dari ? '&dari=' + dari : '') + (sampai ? '&sampai=' + sampai : '')).then(function (r) { data = r; draw(); }).catch(K.fail); }
  function draw() {
    var tot = data.siswa.reduce(function (a, s) { a.h += s.hadir; a.t += s.total; return a; }, { h: 0, t: 0 });
    K.mount(K.head('Rekap Presensi', 'Rekap kehadiran per siswa. Atur rentang tanggal untuk laporan periode tertentu.', K.btn('Ekspor CSV', 'id="x"', { icon: 'download' }) + K.btn('Cetak', 'id="p"', { cls: 'sk-btn-primary', icon: 'print' })) +
      K.box('Kelas ' + K.esc(kelas) + ' — kehadiran rata-rata ' + (tot.t ? Math.round(tot.h / tot.t * 1000) / 10 : 0) + '%', '<div class="sk-tools"><select class="sk-sel" id="kl">' + K.opt(opsi, kelas) + '</select><label class="sk-muted">Dari <input type="date" class="sk-in" id="d1" value="' + dari + '"></label><label class="sk-muted">Sampai <input type="date" class="sk-in" id="d2" value="' + sampai + '"></label></div>' +
        K.table([{ label: 'No', v: function (s, i) { return i + 1; }, cls: 'c' }, { label: 'Nama', v: function (s) { return '<b>' + K.esc(s.nama) + '</b>'; } }, { label: 'Hadir', v: function (s) { return s.hadir; }, cls: 'c' }, { label: 'Sakit', v: function (s) { return s.sakit; }, cls: 'c' }, { label: 'Izin', v: function (s) { return s.izin; }, cls: 'c' }, { label: 'Alpa', v: function (s) { return s.alpa ? '<b style="color:#dc2626">' + s.alpa + '</b>' : 0; }, cls: 'c' }, { label: 'Total Hari', v: function (s) { return s.total; }, cls: 'c' }, { label: 'Kehadiran', v: function (s) { return K.persenBar(s.persen); } }], data.siswa, 'Tidak ada siswa.')));
    document.getElementById('isi').onchange = function (e) { if (e.target.id === 'kl') kelas = e.target.value; else if (e.target.id === 'd1') dari = e.target.value; else if (e.target.id === 'd2') sampai = e.target.value; else return; load(); };
    document.getElementById('p').onclick = function () { window.print(); };
    document.getElementById('x').onclick = function () { K.csv('rekap-presensi-' + kelas + '.csv', ['Nama', 'Hadir', 'Sakit', 'Izin', 'Alpa', 'Total', 'Persen'], data.siswa.map(function (s) { return [s.nama, s.hadir, s.sakit, s.izin, s.alpa, s.total, s.persen]; })); UI.toast('Rekap diekspor.'); };
  }
  function saya() {
    K.loading();
    API.get('/api/presensi/saya').then(function (d) {
      var who = me.role === 'ortu' ? 'Presensi Anak' : 'Presensi Saya';
      K.mount(K.head(who, K.esc((me.siswa || {}).nama) + ' • Kelas ' + K.esc((me.siswa || {}).kelas), '') +
        '<div class="sk-g4">' + K.stat('Kehadiran', d.persen + '%', 'how_to_reg', d.persen >= 90 ? 'green' : 'amber', d.hadir + ' dari ' + d.total + ' hari') + K.stat('Sakit', d.sakit, 'sick', 'sky') + K.stat('Izin', d.izin, 'mail', 'amber') + K.stat('Alpa', d.alpa, 'event_busy', d.alpa ? 'red' : 'green') + '</div>' +
        K.box('Riwayat Kehadiran', K.table([{ label: 'Tanggal', v: function (r) { return K.tgl(r.tanggal); } }, { label: 'Status', v: function (r) { return K.badge(r.status.charAt(0).toUpperCase() + r.status.slice(1), r.status); } }], d.riwayat.slice(0, 30), 'Belum ada data presensi.')));
    }).catch(K.fail);
  }
  load();
});
