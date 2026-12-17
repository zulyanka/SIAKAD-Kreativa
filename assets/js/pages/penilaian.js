SIAKAD.ready.then(function (c) {
  var me = c.me, meta = c.meta, guru = me.role === 'guru', opsi = guru ? me.mengajar : meta.kelas, kelas = opsi[0], mapel = guru ? me.mapel : meta.mapel[0], data = null;
  if (!opsi.length) return K.mount(K.head('Input Nilai') + K.alert('info', 'info', 'Anda belum memiliki jadwal mengajar.'));
  function load() { K.loading(); API.get('/api/nilai/kelas?kelas=' + encodeURIComponent(kelas) + '&mapel=' + encodeURIComponent(mapel)).then(function (r) { data = r; draw(); }).catch(K.fail); }
  var hit = function (t, k, u, a) { return Math.round((0.3 * t + 0.1 * k + 0.3 * u + 0.3 * a) * 10) / 10; }, pred = function (v) { return v >= 90 ? 'A' : v >= 80 ? 'B' : v >= 70 ? 'C' : 'D'; };
  function draw() {
    var inp = function (s, f) { return '<input type="number" min="0" max="100" class="sk-in" style="width:84px;text-align:center" data-f="' + f + '" value="' + s[f] + '"' + (guru ? '' : ' disabled') + '>'; };
    K.mount(K.head(guru ? 'Input Nilai' : 'Nilai Siswa', (guru ? 'Mata pelajaran Anda: <b>' + K.esc(mapel) + '</b>. ' : 'Tampilan pemantauan (hanya guru mapel yang dapat mengisi). ') + 'Nilai Akhir = 30% Tugas + 10% Kuis + 30% UTS + 30% UAS. KKM ' + data.kkm + '.', guru ? K.btn('Simpan Nilai', 'id="sv"', { cls: 'sk-btn-primary', icon: 'save' }) : '') +
      K.box('', '<div class="sk-tools"><select class="sk-sel" id="kl">' + K.opt(opsi, kelas) + '</select>' + (guru ? '' : '<select class="sk-sel" id="mp">' + K.opt(meta.mapel, mapel) + '</select>') + '</div>' +
        K.table([{ label: 'No', v: function (s, i) { return i + 1; }, cls: 'c' }, { label: 'Nama', v: function (s) { return '<b>' + K.esc(s.nama) + '</b>'; } }, { label: 'Tugas', v: function (s) { return inp(s, 'tugas'); }, cls: 'c' }, { label: 'Kuis', v: function (s) { return inp(s, 'kuis'); }, cls: 'c' }, { label: 'UTS', v: function (s) { return inp(s, 'uts'); }, cls: 'c' }, { label: 'UAS', v: function (s) { return inp(s, 'uas'); }, cls: 'c' },
          { label: 'Nilai Akhir', v: function (s) { return '<b data-na="' + s.siswa_id + '"></b>'; }, cls: 'c' }, { label: 'Predikat', v: function (s) { return '<span data-pr="' + s.siswa_id + '"></span>'; }, cls: 'c' }], data.siswa, 'Kelas ini belum memiliki siswa aktif.')));
    function rows() { return [].map.call(document.querySelectorAll('tbody tr'), function (tr, i) { var o = { siswa_id: data.siswa[i].siswa_id }; tr.querySelectorAll('input[data-f]').forEach(function (e) { o[e.dataset.f] = e.value; }); return o; }); }
    function hitung() { rows().forEach(function (o) {
      var full = ['tugas', 'kuis', 'uts', 'uas'].every(function (f) { return o[f] !== '' && +o[f] >= 0 && +o[f] <= 100; }), na = document.querySelector('[data-na="' + o.siswa_id + '"]'), pr = document.querySelector('[data-pr="' + o.siswa_id + '"]');
      if (full) { var v = hit(+o.tugas, +o.kuis, +o.uts, +o.uas); na.textContent = v; pr.innerHTML = K.badge(pred(v) + (v >= data.kkm ? '' : ' • remedial'), v >= data.kkm ? 'ok' : 'bad'); } else { na.textContent = '-'; pr.textContent = ''; }
    }); }
    hitung();
    document.getElementById('isi').oninput = function (e) { if (e.target.dataset.f) { e.target.style.borderColor = (e.target.value !== '' && (+e.target.value < 0 || +e.target.value > 100)) ? '#dc2626' : ''; hitung(); } };
    document.getElementById('isi').onchange = function (e) { if (e.target.id === 'kl') { kelas = e.target.value; load(); } else if (e.target.id === 'mp') { mapel = e.target.value; load(); } };
    if (guru) document.getElementById('sv').onclick = function () {
      var items = rows().filter(function (o) { return ['tugas', 'kuis', 'uts', 'uas'].some(function (f) { return o[f] !== ''; }); });
      if (!items.length) return UI.toast('Belum ada nilai yang diisi.');
      var bad = items.filter(function (o) { return ['tugas', 'kuis', 'uts', 'uas'].some(function (f) { return o[f] === '' || +o[f] < 0 || +o[f] > 100; }); });
      if (bad.length) return UI.toast('Ada ' + bad.length + ' siswa dengan nilai kosong atau di luar 0-100. Lengkapi keempat nilai.');
      var b = this; b.disabled = true; K.act(API.post('/api/nilai/bulk', { kelas: kelas, mapel: mapel, items: items }), load).catch(function () { b.disabled = false; });
    };
  }
  load();
});
