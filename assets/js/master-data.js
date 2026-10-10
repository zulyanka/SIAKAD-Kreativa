/* Halaman Data Master: tabel dinamis + Tambah / Edit / Hapus (modal konfirmasi) + pencarian */
(function () {
  var E = document.body.dataset.entity; if (!E) return;
  var tb = document.querySelector('main table tbody'); if (!tb) return;
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var AV = '../assets/img/fallback/avatar-';
  function badge(s) {
    var c = s === 'Aktif' || /Aktif|PNS|Tersertifikasi/.test(s) ? 'bg-role-guru-surface text-role-guru' : /Peringatan/.test(s) ? 'bg-role-ortu-surface text-role-ortu' : 'bg-surface-container text-text-secondary';
    return '<span class="inline-flex items-center px-2.5 py-1 rounded-full ' + c + ' font-label-sm text-label-sm font-bold">' + esc(s) + '</span>';
  }
  function actions(d) {
    var b = 'class="p-1.5 rounded-lg text-text-secondary hover:bg-surface-container-high transition-colors" type="button"';
    return '<div class="flex items-center justify-center gap-1">' +
      '<button ' + b + ' data-act="edit" data-id="' + d.id + '" title="Edit Data" aria-label="Edit ' + esc(d.nama) + '"><span class="material-symbols-outlined text-[18px]">edit</span></button>' +
      '<button ' + b + ' data-act="delete" data-id="' + d.id + '" title="Hapus Data" aria-label="Hapus ' + esc(d.nama) + '"><span class="material-symbols-outlined text-[18px] text-error">delete</span></button></div>';
  }
  var TD = 'py-3.5 px-4';
  var ROW = {
    siswa: function (d, i) {
      return '<tr class="hover:bg-canvas-bg/80 transition-colors"><td class="' + TD + ' text-center"><input class="w-4 h-4 rounded text-primary" type="checkbox" aria-label="Pilih ' + esc(d.nama) + '"></td>' +
        '<td class="py-3.5 px-3 text-center text-text-secondary font-medium">' + (i + 1) + '</td>' +
        '<td class="' + TD + '"><div class="flex items-center gap-3"><img class="w-9 h-9 rounded-full object-cover shadow-sm" src="' + (d.foto ? esc(d.foto) : AV + (i % 6 + 1) + '.svg') + '" alt="Foto ' + esc(d.nama) + '"><div class="flex flex-col"><span class="font-table-data text-table-data font-bold text-text-primary tracking-wide">' + esc(d.nisn) + '</span><span class="font-label-sm text-label-sm text-text-secondary">NIK: ' + esc(d.nik) + '</span></div></div></td>' +
        '<td class="' + TD + ' font-semibold text-text-primary">' + esc(d.nama) + '</td>' +
        '<td class="py-3.5 px-3 text-center"><span class="inline-flex items-center justify-center w-6 h-6 rounded-full bg-role-siswa-surface text-role-siswa font-label-sm text-label-sm font-bold">' + esc(d.gender) + '</span></td>' +
        '<td class="' + TD + '"><span class="px-2.5 py-1 rounded-lg bg-surface-container text-on-surface font-label-md text-label-md font-medium">' + esc(d.kelas) + '</span></td>' +
        '<td class="' + TD + ' text-text-secondary">' + esc(d.jurusan) + '</td><td class="' + TD + '">' + badge(d.status) + '</td><td class="' + TD + ' text-center">' + actions(d) + '</td></tr>';
    },
    guru: function (d, i) {
      return '<tr class="hover:bg-canvas-bg/80 transition-colors"><td class="' + TD + ' text-center"><input class="w-4 h-4 rounded text-primary" type="checkbox" aria-label="Pilih ' + esc(d.nama) + '"></td>' +
        '<td class="' + TD + '"><div class="flex items-center gap-3"><img class="w-10 h-10 rounded-full object-cover shadow-sm" src="' + (d.foto ? esc(d.foto) : AV + (i % 6 + 1) + '.svg') + '" alt="Foto ' + esc(d.nama) + '"><div class="flex flex-col"><span class="font-semibold text-text-primary">' + esc(d.nama) + '</span><span class="font-label-sm text-label-sm text-text-secondary">NIP. ' + esc(d.nip) + '</span></div></div></td>' +
        '<td class="' + TD + ' text-text-secondary">' + esc(d.mapel) + '</td><td class="' + TD + ' text-text-secondary">' + esc(d.tugas || '-') + '</td>' +
        '<td class="' + TD + ' text-text-secondary">' + esc(d.beban) + ' JP / Minggu</td><td class="' + TD + '">' + badge(d.status) + '</td><td class="' + TD + ' text-center">' + actions(d) + '</td></tr>';
    }
  };
  var COLS = tb.closest('table').querySelectorAll('thead th').length, q = '';
  var counter = Array.prototype.find.call(document.querySelectorAll('main p, main span, main div'), function (e) { return !e.children.length && /^Menampilkan/.test(e.textContent.trim()); });
  function render() {
    var l = DB.list(E).filter(function (d) { return !q || JSON.stringify(d).toLowerCase().indexOf(q) > -1; });
    tb.innerHTML = l.map(ROW[E]).join('') || '<tr><td colspan="' + COLS + '" class="py-10 text-center text-text-secondary">Tidak ada data yang cocok.</td></tr>';
    if (counter) counter.textContent = 'Menampilkan ' + l.length + ' dari ' + DB.list(E).length + ' data';
  }
  tb.addEventListener('click', function (e) {
    var b = e.target.closest('[data-act]'); if (!b) return;
    var d = DB.get(E, b.dataset.id);
    if (b.dataset.act === 'edit') location.href = SIAKAD.url('form-' + E + '.html?id=' + b.dataset.id);
    else SIAKAD.confirm({ title: 'Hapus data ini?', message: '<b>' + esc(d.nama) + '</b> akan dihapus dari daftar. Tindakan ini tidak dapat dibatalkan.', okText: 'Ya, hapus', danger: true,
      onOk: function () { DB.remove(E, d.id); render(); SIAKAD.toast('Data berhasil dihapus'); } });
  });
  var si = document.querySelector('main input[placeholder*="ari" i], header input[placeholder*="ari" i]');
  if (si) si.addEventListener('input', function () { q = si.value.trim().toLowerCase(); render(); });
  document.querySelectorAll('main button').forEach(function (b) { if (/tambah/i.test(b.textContent)) b.addEventListener('click', function () { location.href = SIAKAD.url('form-' + E + '.html'); }); });
  var m = new URLSearchParams(location.search).get('msg');
  if (m) setTimeout(function () { SIAKAD.toast(m === 'added' ? 'Data baru berhasil ditambahkan' : 'Perubahan data berhasil disimpan'); }, 300);
  render();
})();
