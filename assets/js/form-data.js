/* Halaman Form Tambah/Edit dengan validasi input (JavaScript) */
(function () {
  var f = document.getElementById('entity-form'); if (!f) return;
  var E = f.dataset.entity, id = new URLSearchParams(location.search).get('id'), cur = id ? DB.get(E, id) : null;
  var rules = {
    required: function (v) { return v.trim() ? '' : 'Wajib diisi.'; },
    min: function (v, a) { return v.trim().length >= +a ? '' : 'Minimal ' + a + ' karakter.'; },
    digits: function (v, a) { return new RegExp('^\\d{' + a + '}$').test(v) ? '' : 'Harus berupa ' + a.replace(',', '–') + ' digit angka.'; },
    phone: function (v) { return !v || /^08\d{8,11}$/.test(v) ? '' : 'Format HP: 08xxxxxxxxxx (10–13 digit).'; },
    range: function (v, a) { var p = a.split('-'); return +v >= +p[0] && +v <= +p[1] ? '' : 'Isi angka ' + p[0] + '–' + p[1] + '.'; },
    unique: function (v, a) { return DB.list(E).some(function (x) { return x[a] === v.trim() && String(x.id) !== String(id); }) ? 'Nilai ini sudah terdaftar.' : ''; }
  };
  function check(el) {
    var box = el.closest('.sk-field'), msg = '';
    (el.dataset.rules || '').split(' ').filter(Boolean).forEach(function (r) {
      if (msg) return; var p = r.split(':'); if (rules[p[0]]) msg = rules[p[0]](el.value, p[1]);
    });
    box.classList.toggle('invalid', !!msg); box.querySelector('.sk-err').textContent = msg; return !msg;
  }
  var els = f.querySelectorAll('[data-rules]');
  els.forEach(function (el) { el.addEventListener('blur', function () { check(el); }); el.addEventListener('input', function () { if (el.closest('.sk-field').classList.contains('invalid')) check(el); }); });
  if (cur) {
    f.querySelectorAll('[name]').forEach(function (el) { if (cur[el.name] != null) el.value = cur[el.name]; });
    document.querySelectorAll('[data-mode]').forEach(function (e) { e.textContent = e.dataset.mode === 'title' ? 'Edit Data' : 'Simpan Perubahan'; });
  }
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    var ok = true, first; els.forEach(function (el) { if (!check(el)) { ok = false; first = first || el; } });
    if (!ok) { first.focus(); SIAKAD.toast('Periksa kembali isian yang ditandai merah'); return; }
    var o = cur ? Object.assign({}, cur) : { id: null };
    f.querySelectorAll('[name]').forEach(function (el) { o[el.name] = el.value.trim(); });
    DB.save(E, o);
    location.href = SIAKAD.url('data-' + E + '.html?msg=' + (cur ? 'edited' : 'added'));
  });
  document.getElementById('btn-cancel').addEventListener('click', function () { location.href = SIAKAD.url('data-' + E + '.html'); });
})();
