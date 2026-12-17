/* Helper tampilan bersama: format, badge, tabel, kartu, kepala halaman. */
(function () {
  var esc = function (s) { return UI.esc(s); };
  var BLN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  var TONE = { ok: 't-green', warn: 't-amber', bad: 't-red', info: 't-sky', blue: 't-blue', mute: '' };
  var STATUS = { 'Lunas': 'ok', 'Menunggu Verifikasi': 'warn', 'Belum Bayar': 'bad', 'Diproses': 'warn', 'Disetujui': 'info', 'Selesai': 'ok', 'Ditolak': 'bad', 'Aktif': 'ok', 'Cuti': 'warn', 'Nonaktif': 'bad', 'Lulus': 'info', 'Pindah': 'mute', hadir: 'ok', sakit: 'info', izin: 'warn', alpa: 'bad' };
  var K = {
    esc: esc,
    rp: function (n) { return 'Rp' + Number(n || 0).toLocaleString('id-ID'); },
    tgl: function (s) { if (!s) return '-'; var p = String(s).slice(0, 10).split('-'); return +p[2] + ' ' + BLN[+p[1] - 1] + ' ' + p[0]; },
    badge: function (txt, tone) { tone = tone || STATUS[txt] || 'mute'; return '<span class="sk-bdg ' + TONE[tone] + '" style="' + (tone === 'mute' ? 'background:#f1f5f9;color:#475569' : '') + '">' + esc(txt) + '</span>'; },
    ic: function (n, cls) { return '<span class="material-symbols-outlined' + (cls ? ' ' + cls : '') + '">' + n + '</span>'; },
    btn: function (label, attrs, o) { o = o || {}; return '<button type="button" class="sk-btn ' + (o.cls || '') + '" ' + (attrs || '') + '>' + (o.icon ? K.ic(o.icon) : '') + label + '</button>'; },
    ini: function (nama, warna) { return '<span class="sk-ini" style="background:' + (warna || '#1e40af') + '">' + esc((nama || '?').trim().charAt(0).toUpperCase()) + '</span>'; },
    /* avatar ilustrasi (deterministik per nama) dengan cadangan inisial bila gambar gagal dimuat */
    avatar: function (nama, warna, size) {
      size = size || 36; var n = (nama || '?').trim(), h = 0;
      for (var i = 0; i < n.length; i++) h = (h * 31 + n.charCodeAt(i)) >>> 0;
      return '<span class="sk-ava" style="width:' + size + 'px;height:' + size + 'px;background:' + (warna || '#1e40af') + ';font-size:' + Math.round(size * .4) + 'px">' + esc(n.charAt(0).toUpperCase()) +
        '<img src="../assets/img/fallback/avatar-' + ((h % 6) + 1) + '.svg" alt="" onerror="this.remove()"></span>';
    },
    stat: function (label, val, icon, tone, sub) { return '<div class="sk-stat"><div><small>' + esc(label) + '</small><strong>' + val + '</strong>' + (sub ? '<em>' + sub + '</em>' : '') + '</div><div class="sk-sic ' + (TONE[tone] || 't-blue') + '">' + K.ic(icon) + '</div></div>'; },
    box: function (title, body, actions) { return '<section class="sk-box">' + (title ? '<h2><span>' + title + '</span>' + (actions || '') + '</h2>' : '') + body + '</section>'; },
    head: function (title, desc, actions) { return '<div class="sk-head"><div><h1>' + esc(title) + '</h1>' + (desc ? '<p>' + desc + '</p>' : '') + '</div><div class="sk-acts">' + (actions || '') + '</div></div>'; },
    alert: function (tone, icon, html) { return '<div class="sk-alert a-' + tone + '">' + K.ic(icon) + '<div>' + html + '</div></div>'; },
    empty: function (txt, icon) { return '<div class="sk-empty">' + K.ic(icon || 'inbox') + esc(txt) + '</div>'; },
    /* cols: [{label, v: row=>html, cls}] */
    table: function (cols, rows, emptyTxt) {
      if (!rows.length) return K.empty(emptyTxt || 'Belum ada data.');
      return '<div class="sk-tw"><table class="sk-table"><thead><tr>' + cols.map(function (c) { return '<th class="' + (c.cls || '') + '">' + c.label + '</th>'; }).join('') + '</tr></thead><tbody>' +
        rows.map(function (r, i) { return '<tr>' + cols.map(function (c) { return '<td class="' + (c.cls || '') + '">' + c.v(r, i) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
    },
    /* modal form dengan simpan ke server: o {title, fields, ok, intro, run(values)->promise, done(hasil)} */
    form: function (o) {
      UI.formModal({ title: o.title, fields: o.fields, ok: o.ok, intro: o.intro, wide: o.wide, onSave: function (v, box) {
        var b = box.closest('.sk-modal').querySelector('[data-x=ok]'); b.disabled = true;
        o.run(v).then(function (r) { box.closest('.sk-modal').remove(); if (r && r.pesan) UI.toast(r.pesan); if (o.done) o.done(r); }, function (e) { UI.toast(e.message); b.disabled = false; });
        return false;
      } });
    },
    /* konfirmasi lalu jalankan aksi server */
    ask: function (title, message, okText, run, done, danger) {
      UI.confirm({ title: title, message: message, okText: okText, danger: danger !== false, onOk: function () { run().then(function (r) { if (r && r.pesan) UI.toast(r.pesan); if (done) done(r); }, function (e) { UI.toast(e.message); }); } });
    },
    q: function (name) { return new URLSearchParams(location.search).get(name); },
    mount: function (html) { document.getElementById('isi').innerHTML = html; return document.getElementById('isi'); },
    loading: function () { K.mount('<div class="sk-load">Memuat data…</div>'); },
    fail: function (e) { K.mount(K.alert('bad', 'error', 'Gagal memuat halaman: ' + esc(e.message || e))); },
    /* jalankan aksi API: toast hasil, lalu panggil lagi (muat ulang) */
    act: function (promise, then) {
      return promise.then(function (r) { if (r && r.pesan) UI.toast(r.pesan); if (then) return then(r); return r; }, function (e) { UI.toast(e.message); throw e; });
    },
    /* halaman bertabel dengan pagination sisi klien */
    pager: function (host, rows, render, per) {
      per = per || 10; var page = 1, pages = Math.max(1, Math.ceil(rows.length / per));
      function draw() {
        var s = (page - 1) * per, part = rows.slice(s, s + per);
        host.innerHTML = render(part, s) + (rows.length > per ? '<div class="sk-pg"><span>Menampilkan ' + (s + 1) + '-' + (s + part.length) + ' dari ' + rows.length + '</span><div>' +
          K.btn('Sebelumnya', 'data-pg="-1"' + (page === 1 ? ' disabled' : ''), { cls: 'sk-btn-sm' }) + '<span style="align-self:center">' + page + ' / ' + pages + '</span>' + K.btn('Berikutnya', 'data-pg="1"' + (page === pages ? ' disabled' : ''), { cls: 'sk-btn-sm' }) + '</div></div>' : (rows.length ? '<div class="sk-pg"><span>' + rows.length + ' data</span></div>' : ''));
      }
      host.onclick = function (e) { var b = e.target.closest('[data-pg]'); if (b && !b.disabled) { page += +b.dataset.pg; draw(); } };
      draw();
    },
    csv: function (nama, header, rows) {
      var q = function (v) { v = String(v == null ? '' : v); return /[",\n;]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
      UI.download(nama, '﻿' + [header].concat(rows).map(function (r) { return r.map(q).join(','); }).join('\r\n'), 'text/csv;charset=utf-8');
    },
    opt: function (arr, sel, ph) { return (ph ? '<option value="">' + esc(ph) + '</option>' : '') + arr.map(function (o) { var v = typeof o === 'object' ? o.value : o, l = typeof o === 'object' ? o.label : o; return '<option value="' + esc(v) + '"' + (String(v) === String(sel) ? ' selected' : '') + '>' + esc(l) + '</option>'; }).join(''); },
    persenBar: function (p) { return '<div style="display:flex;gap:8px;align-items:center"><div class="sk-bar2" style="flex:1"><i style="width:' + Math.min(100, p) + '%;background:' + (p >= 90 ? '#16a34a' : p >= 75 ? '#d97706' : '#dc2626') + '"></i></div><b style="font-size:12.5px;min-width:44px;text-align:right">' + p + '%</b></div>'; },
    /* tautan WhatsApp: normalisasi 08xxx -> 62xxx, pesan sudah terisi otomatis. Tetap klik manual (tidak ada pengiriman otomatis tanpa API berbayar). */
    waUrl: function (hp, pesan) { var n = String(hp || '').replace(/\D/g, ''); if (n.charAt(0) === '0') n = '62' + n.slice(1); else if (n.slice(0, 2) !== '62') n = '62' + n; return 'https://wa.me/' + n + (pesan ? '?text=' + encodeURIComponent(pesan) : ''); },
    waBtn: function (hp, pesan, label) { return hp ? '<a class="sk-btn sk-btn-sm sk-wa" target="_blank" rel="noopener" href="' + K.waUrl(hp, pesan) + '">' + K.ic('chat') + esc(label || 'WhatsApp') + '</a>' : '<span class="sk-muted">tanpa HP</span>'; },
    hari: ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat'],
    jam: ['07.00-07.40', '07.40-08.20', '08.20-09.00', '09.00-09.40', '10.00-10.40', '10.40-11.20', '11.20-12.00', '12.40-13.20']
  };
  window.K = K;
})();
