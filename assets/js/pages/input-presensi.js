SIAKAD.ready.then(function (c) {
  var me = c.me, meta = c.meta, opsi = me.semua, kelas = (opsi.indexOf(K.q('kelas')) > -1 ? K.q('kelas') : (me.wali[0] || opsi[0])), tgl = meta.tanggal, data = null;
  if (!opsi.length) return K.mount(K.head('Input Presensi') + K.alert('info', 'info', 'Anda belum memiliki kelas yang diampu.'));
  function load() { K.loading(); API.get('/api/presensi/kelas?kelas=' + encodeURIComponent(kelas) + '&tanggal=' + tgl).then(function (r) { data = r; draw(); }).catch(K.fail); }
  function draw() {
    var kosong = data.siswa.every(function (s) { return !s.status; });
    K.mount(K.head('Input Presensi', 'Pilih kelas dan tanggal, tandai kehadiran tiap siswa, lalu simpan. Menyimpan ulang pada tanggal yang sama memperbarui data.', '') +
      K.box('', '<div class="sk-tools"><select class="sk-sel" id="kl">' + K.opt(opsi.map(function (k) { return { value: k, label: 'Kelas ' + k + (me.wali.indexOf(k) > -1 ? ' (wali)' : '') }; }), kelas) + '</select><input type="date" class="sk-in" id="tg" max="' + meta.tanggal + '" value="' + tgl + '"><span class="sk-sp"></span><div class="sk-sum" id="sm"></div>' + K.btn('Semua Hadir', 'id="all"', { icon: 'done_all' }) + K.btn('Simpan Presensi', 'id="sv"', { cls: 'sk-btn-primary', icon: 'save' }) + '</div>' +
        (kosong ? '<div class="sk-body" style="padding-bottom:0">' + K.alert('info', 'info', 'Presensi tanggal ini belum pernah disimpan. Semua siswa diset <b>Hadir</b>; ubah yang tidak hadir lalu simpan.') + '</div>' : '') +
        K.table([{ label: 'No', v: function (s, i) { return i + 1; }, cls: 'c' }, { label: 'NISN', v: function (s) { return K.esc(s.nisn); } }, { label: 'Nama', v: function (s) { return '<b>' + K.esc(s.nama) + '</b>'; } },
          { label: 'Kehadiran', v: function (s) { return '<div class="sk-seg" data-s="' + s.siswa_id + '">' + ['hadir', 'sakit', 'izin', 'alpa'].map(function (st) { return '<label><input type="radio" name="p' + s.siswa_id + '" value="' + st + '"' + ((s.status || 'hadir') === st ? ' checked' : '') + '><span class="s-' + st + '">' + st.charAt(0).toUpperCase() + st.slice(1) + '</span></label>'; }).join('') + '</div>'; } },
          { label: 'Hubungi Ortu', cls: 'c', v: function (s) { return K.waBtn(s.hp, 'Assalamualaikum, Bapak/Ibu Orang Tua/Wali dari ananda ' + s.nama + '. Kami dari pihak sekolah (wali kelas ' + kelas + ') ingin menginformasikan sesuatu terkait ananda. Mohon waktunya sebentar, terima kasih.'); } }], data.siswa, 'Kelas ini belum memiliki siswa aktif.')));
    function sum() { var n = { hadir: 0, sakit: 0, izin: 0, alpa: 0 }; document.querySelectorAll('input[type=radio]:checked').forEach(function (r) { n[r.value]++; }); document.getElementById('sm').innerHTML = [['hadir', 'ok'], ['sakit', 'info'], ['izin', 'warn'], ['alpa', 'bad']].map(function (x) { return K.badge(x[0].charAt(0).toUpperCase() + x[0].slice(1) + ' ' + n[x[0]], x[1]); }).join(''); }
    sum();
    document.getElementById('isi').onchange = function (e) { if (e.target.id === 'kl') { kelas = e.target.value; load(); } else if (e.target.id === 'tg') { if (e.target.value) { tgl = e.target.value; load(); } } else sum(); };
    document.getElementById('all').onclick = function () { document.querySelectorAll('input[value=hadir]').forEach(function (r) { r.checked = true; }); sum(); };
    document.getElementById('sv').onclick = function () {
      var items = [].map.call(document.querySelectorAll('.sk-seg'), function (d) { return { siswa_id: +d.dataset.s, status: d.querySelector('input:checked').value }; });
      if (!items.length) return UI.toast('Tidak ada siswa untuk disimpan.');
      var b = this; b.disabled = true;
      K.act(API.post('/api/presensi/bulk', { kelas: kelas, tanggal: tgl, items: items }), function (r) {
        load();
        if (r.notifWA && r.notifWA.length) notifModal(r.notifWA);
      }).catch(function () { b.disabled = false; });
    };
    function notifModal(list) {
      var LBL = { sakit: 'Sakit', izin: 'Izin', alpa: 'Alpa' };
      UI.modal({ title: 'Info ke Orang Tua (' + list.length + ' siswa tidak hadir)', ok: false, cancel: 'Tutup', wide: true, html:
        '<p class="sk-muted">Pesan sudah disiapkan otomatis. Klik tiap tombol untuk membuka WhatsApp dan kirim ke orang tua masing-masing.</p>' +
        '<div class="sk-tw"><table class="sk-table"><thead><tr><th>Nama</th><th>Status</th><th>Aksi</th></tr></thead><tbody>' +
        list.map(function (n) { return '<tr><td><b>' + K.esc(n.nama) + '</b></td><td>' + K.badge(LBL[n.status], n.status === 'alpa' ? 'bad' : n.status === 'izin' ? 'warn' : 'info') + '</td><td>' + K.waBtn(n.hp, n.pesan, 'Kirim WA') + '</td></tr>'; }).join('') +
        '</tbody></table></div>' });
    }
  }
  load();
});
