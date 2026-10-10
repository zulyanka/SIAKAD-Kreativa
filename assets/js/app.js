/* SIAKAD – shell bersama: role, sidebar accordion + toggle responsif, akses per role, modal, toast */
(function () {
  var inPages = /\/pages\//.test(location.pathname), ROOT = inPages ? '../' : '', PAGES = inPages ? '' : 'pages/';
  var DASH = { admin: 'dashboard-admin.html', guru: 'dashboard-guru.html', siswa: 'dashboard-siswa.html', ortu: 'dashboard-siswa.html' };
  var USER = {
    admin: { nama: 'Administrator', label: 'Admin / Tata Usaha', warna: '#ef4444' },
    guru:  { nama: 'Guru Pengajar', label: 'Guru', warna: '#22c55e' },
    siswa: { nama: 'Siswa', label: 'Siswa', warna: '#3b82f6' },
    ortu:  { nama: 'Orang Tua / Wali', label: 'Orang Tua', warna: '#eab308' }
  };
  var role = new URLSearchParams(location.search).get('r');
  try { role = role || localStorage.getItem('siakad_role'); } catch (e) {}
  if (!DASH[role]) role = 'admin';
  try { localStorage.setItem('siakad_role', role); } catch (e) {}

  /* Menu per role – PERANCANGAN.md §1.2.  item: [label, file, ikon]  |  group: [label, ikon, [[label, file], ...]] */
  var MENU = {
    admin: [
      ['Dashboard', 'dashboard-admin.html', 'dashboard'],
      ['Manajemen Pengguna', 'group', [['Data Siswa', 'data-siswa.html'], ['Data Guru', 'data-guru.html']]],
      ['Akademik', 'school', [['Rombongan Belajar', 'rombel.html'], ['Penjadwalan KBM', 'penjadwalan.html']]],
      ['Presensi', 'how_to_reg', [['Input Presensi', 'input-presensi.html'], ['Rekap Presensi (Laporan)', 'rekap-presensi.html']]],
      ['Penilaian & Rapor', 'grading', [['Penilaian (Spreadsheet)', 'penilaian.html'], ['E-Rapor & Nilai Akhir', 'e-rapor.html']]],
      ['Keuangan SPP', 'payments', [['Tagihan & Pembayaran', 'keuangan.html']]],
      ['Informasi', 'campaign', [['Pusat Pengumuman', 'pengumuman.html'], ['Layanan Surat', 'layanan-surat.html']]],
      ['Pengaturan', 'settings', [['Pengaturan Sistem', 'pengaturan.html']]]
    ],
    guru: [
      ['Dashboard', 'dashboard-guru.html', 'dashboard'],
      ['Jadwal Mengajar', 'penjadwalan.html', 'calendar_month'],
      ['Presensi', 'how_to_reg', [['Input Presensi', 'input-presensi.html'], ['Rekap Presensi (Laporan)', 'rekap-presensi.html']]],
      ['Penilaian', 'grading', [['Input Nilai (Spreadsheet)', 'penilaian.html']]],
      ['Wali Kelas', 'supervisor_account', [['Rekap & Validasi E-Rapor', 'e-rapor.html']]],
      ['Informasi', 'campaign', [['Pusat Pengumuman', 'pengumuman.html'], ['Layanan Surat', 'layanan-surat.html']]],
      ['Profil', 'person', [['Profil & Ganti Password', 'pengaturan.html']]]
    ],
    siswa: [
      ['Dashboard', 'dashboard-siswa.html', 'dashboard'],
      ['Akademik', 'school', [['Jadwal Pelajaran', 'penjadwalan.html'], ['Rekap Presensi', 'rekap-presensi.html'], ['Nilai & E-Rapor', 'e-rapor.html']]],
      ['Keuangan', 'payments', [['Tagihan SPP', 'keuangan.html']]],
      ['Informasi', 'campaign', [['Pusat Pengumuman', 'pengumuman.html'], ['Layanan Surat', 'layanan-surat.html']]],
      ['Profil', 'person', [['Profil & Ganti Password', 'pengaturan.html']]]
    ],
    ortu: [
      ['Dashboard', 'dashboard-siswa.html', 'dashboard'],
      ['Monitoring Anak', 'family_restroom', [['Presensi Anak', 'rekap-presensi.html'], ['Nilai & E-Rapor Anak', 'e-rapor.html']]],
      ['Keuangan', 'payments', [['Tagihan SPP', 'keuangan.html']]],
      ['Informasi', 'campaign', [['Pusat Pengumuman', 'pengumuman.html'], ['Layanan Surat', 'layanan-surat.html']]],
      ['Profil', 'person', [['Profil & Ganti Password', 'pengaturan.html']]]
    ]
  };
  /* halaman turunan: hak akses & highlight mengikuti halaman induknya */
  var ALIAS = { 'form-siswa.html': 'data-siswa.html', 'form-guru.html': 'data-guru.html' };
  var page = location.pathname.split('/').pop() || 'index.html', cur = ALIAS[page] || page;
  var menu = MENU[role], allowed = { 'layout.html': 1 };
  menu.forEach(function (m) { if (typeof m[2] === 'string') allowed[m[1]] = 1; else m[2].forEach(function (c) { allowed[c[1]] = 1; }); });

  function toast(msg) {
    var t = document.createElement('div'); t.className = 'sk-toast'; t.textContent = msg;
    document.body.appendChild(t); setTimeout(function () { t.remove(); }, 2600);
  }
  /* Modal konfirmasi (dipakai untuk Hapus) */
  function confirmBox(o) {
    var m = document.createElement('div'); m.className = 'sk-modal'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true');
    m.innerHTML = '<div class="sk-modal-box"><h3>' + o.title + '</h3><p>' + o.message + '</p><div class="sk-modal-act"><button type="button" class="sk-btn" data-x="no">Batal</button><button type="button" class="sk-btn ' + (o.danger ? 'sk-btn-danger' : 'sk-btn-primary') + '" data-x="ok">' + (o.okText || 'Ya, lanjutkan') + '</button></div></div>';
    function close() { m.remove(); document.removeEventListener('keydown', esc); }
    function esc(e) { if (e.key === 'Escape') close(); }
    m.addEventListener('click', function (e) { var x = e.target.dataset.x; if (x === 'ok') { close(); o.onOk && o.onOk(); } else if (x === 'no' || e.target === m) close(); });
    document.addEventListener('keydown', esc); document.body.appendChild(m); m.querySelector('[data-x=no]').focus();
  }
  window.SIAKAD = {
    role: role, toast: toast, confirm: confirmBox,
    url: function (f) { return f + (f.indexOf('?') > -1 ? '&' : '?') + 'r=' + role; },
    logout: function () { try { localStorage.removeItem('siakad_role'); } catch (e) {} location.href = ROOT + 'index.html'; }
  };

  function icon(n) { return '<span class="material-symbols-outlined">' + n + '</span>'; }
  function buildSidebar() {
    var aside = document.getElementById('siakad-sidebar'); if (!aside) return;
    var u = USER[role], html = '';
    menu.forEach(function (m) {
      if (typeof m[2] === 'string') html += '<a class="sk-row' + (m[1] === cur ? ' sk-active' : '') + '" href="' + SIAKAD.url(m[1]) + '">' + icon(m[2]) + '<span>' + m[0] + '</span></a>';
      else {
        var open = m[2].some(function (c) { return c[1] === cur; });
        html += '<div class="sk-group' + (open ? ' open' : '') + '"><button class="sk-row" type="button" aria-expanded="' + open + '">' + icon(m[1]) + '<span>' + m[0] + '</span>' + icon('expand_more').replace('outlined"', 'outlined sk-chev"') + '</button><div class="sk-sub">';
        m[2].forEach(function (c) { html += '<a class="sk-row' + (c[1] === cur ? ' sk-active' : '') + '" href="' + SIAKAD.url(c[1]) + '"><span>' + c[0] + '</span></a>'; });
        html += '</div></div>';
      }
    });
    aside.setAttribute('aria-label', 'Sidebar navigasi');
    aside.innerHTML = '<div class="sk-brand"><img src="../assets/img/photos/foto-01.jpg" alt="Logo Akademi Kreativa" onerror="this.onerror=null;this.src=\'' + ROOT + 'assets/img/fallback/logo-emblem.svg\'"><div><b>SIAKAD</b><small>SMP Negeri Pamulang</small></div></div>' +
      '<nav class="sk-nav" aria-label="Menu utama">' + html + '</nav>' +
      '<div class="sk-user"><div class="sk-card"><div class="sk-av" style="background:' + u.warna + '">' + u.nama.charAt(0) + '</div><div><b>' + u.nama + '</b><span class="sk-badge" style="background:' + u.warna + '">' + u.label + '</span></div></div>' +
      '<button class="sk-row sk-out" type="button" id="sk-logout">' + icon('logout') + '<span>Keluar</span></button></div>';
    var groups = aside.querySelectorAll('.sk-group');
    function setH(g) { var s = g.querySelector('.sk-sub'); s.style.maxHeight = g.classList.contains('open') ? s.scrollHeight + 'px' : '0'; g.firstElementChild.setAttribute('aria-expanded', g.classList.contains('open')); }
    groups.forEach(setH);
    groups.forEach(function (g) {
      g.firstElementChild.addEventListener('click', function () {
        var was = g.classList.contains('open');
        groups.forEach(function (x) { x.classList.remove('open'); setH(x); });
        if (!was) { g.classList.add('open'); setH(g); }
      });
    });
    document.getElementById('sk-logout').addEventListener('click', function () {
      confirmBox({ title: 'Keluar dari SIAKAD?', message: 'Sesi Anda akan diakhiri.', okText: 'Ya, keluar', onOk: SIAKAD.logout });
    });
    /* toggle sidebar: hamburger di header + overlay (mobile) */
    var ov = document.createElement('div'); ov.className = 'sk-overlay'; document.body.appendChild(ov);
    var hd = document.querySelector('header'), btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'sk-burger'; btn.setAttribute('aria-label', 'Buka/tutup sidebar'); btn.innerHTML = icon('menu');
    if (hd && hd.firstElementChild) hd.firstElementChild.insertBefore(btn, hd.firstElementChild.firstChild);
    btn.addEventListener('click', function () { document.body.classList.toggle(window.innerWidth >= 1024 ? 'sk-collapsed' : 'sk-open'); });
    ov.addEventListener('click', function () { document.body.classList.remove('sk-open'); });
  }
  function guard() {
    if (!document.getElementById('siakad-sidebar') || allowed[cur] || allowed[page]) return;
    var d = document.createElement('div'); d.className = 'sk-deny';
    d.innerHTML = '<div>' + icon('lock').replace('<span', '<span style="font-size:56px;color:#ef4444"') + '<h2>Akses Ditolak</h2><p>Halaman ini tidak tersedia untuk akun <b>' + USER[role].label + '</b>.</p><a href="' + SIAKAD.url(DASH[role]) + '">Kembali ke Dashboard</a></div>';
    document.body.appendChild(d);
  }
  /* Link & tombol di dalam konten */
  function fixContent() {
    document.querySelectorAll('main a[href], header a[href]').forEach(function (a) {
      var h = a.getAttribute('href');
      if (a.dataset.nav === 'dashboard') h = DASH[role];
      if (a.dataset.nav === 'presensi') h = (role === 'siswa' || role === 'ortu') ? 'rekap-presensi.html' : 'input-presensi.html';
      if (/^[\w-]+\.html$/.test(h)) a.setAttribute('href', SIAKAD.url(h));
      else if (h === '#') a.addEventListener('click', function (e) { e.preventDefault(); toast('Fitur ini aktif setelah backend terhubung'); });
    });
    document.querySelectorAll('[data-go]').forEach(function (b) { b.addEventListener('click', function () { location.href = SIAKAD.url(b.dataset.go); }); });
    document.querySelectorAll('main button:not([onclick]):not([data-go]):not([data-act]):not([type=submit])').forEach(function (b) {
      var t = b.textContent.toLowerCase();
      if (/cetak|print/.test(t)) b.addEventListener('click', function () { window.print(); });
      else if (/export|unduh|import|download/.test(t)) b.addEventListener('click', function () { toast('Mengunduh berkas… (demo frontend)'); });
    });
  }
  document.addEventListener('DOMContentLoaded', function () { buildSidebar(); fixContent(); guard(); });
})();
