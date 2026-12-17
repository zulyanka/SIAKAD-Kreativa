/* SIAKAD – kerangka bersama: login wajib, menu per peran, header (notifikasi, profil), penjagaan halaman.
   Hak akses SEBENARNYA dijaga server (backend/app.js); penjagaan di sini hanya agar tampilan sesuai peran. */
(function () {
  var page = location.pathname.split('/').pop() || 'index'; if (!/\.html$/.test(page)) page += '.html';   /* npx serve menghapus .html */
  var WARNA = { admin: '#DC2626', guru: '#16A34A', siswa: '#0284C7', ortu: '#D97706' };
  var LABEL = { admin: 'Admin / Tata Usaha', guru: 'Guru', siswa: 'Siswa', ortu: 'Orang Tua' };
  var u = API.user();
  if (!u || !API.token()) { location.replace(API.home('?s=login')); return; }

  /* item: [label, file, ikon] | grup: [label, ikon, [[label, file], ...]] */
  function menuFor(me) {
    var info = ['Informasi', 'campaign', [['Pengumuman', 'pengumuman.html'], ['Layanan Surat', 'layanan-surat.html']]];
    var M = {
      admin: [
        ['Dashboard', 'dashboard.html', 'dashboard'],
        ['Data Induk', 'group', [['Data Siswa', 'data-siswa.html'], ['Data Guru', 'data-guru.html'], ['Data Kelas', 'rombel.html']]],
        ['Akademik', 'school', [['Jadwal Pelajaran', 'penjadwalan.html'], ['Rekap Presensi', 'rekap-presensi.html'], ['Nilai Siswa', 'penilaian.html'], ['E-Rapor', 'e-rapor.html']]],
        ['Keuangan', 'payments', [['Tagihan & Pembayaran', 'keuangan.html']]], info,
        ['Pengaturan', 'settings', [['Kelola Akun', 'akun.html'], ['Profil Saya', 'profil.html']]]
      ],
      guru: [
        ['Dashboard', 'dashboard.html', 'dashboard'],
        ['Jadwal Mengajar', 'penjadwalan.html', 'calendar_month'],
        ['Presensi', 'how_to_reg', [['Input Presensi', 'input-presensi.html'], ['Rekap Presensi', 'rekap-presensi.html']]],
        ['Penilaian', 'grading', [['Input Nilai', 'penilaian.html']]]
      ].concat((me.wali || []).length ? [['Wali Kelas', 'supervisor_account', [['E-Rapor Kelas Wali', 'e-rapor.html']]]] : []).concat([info, ['Profil Saya', 'person', [['Profil & Ganti Sandi', 'profil.html']]]]),
      siswa: [
        ['Dashboard', 'dashboard.html', 'dashboard'],
        ['Akademik', 'school', [['Jadwal Pelajaran', 'penjadwalan.html'], ['Presensi Saya', 'rekap-presensi.html'], ['Nilai & E-Rapor', 'e-rapor.html']]],
        ['Keuangan', 'payments', [['Tagihan SPP', 'keuangan.html']]], info, ['Profil Saya', 'person', [['Profil & Ganti Sandi', 'profil.html']]]
      ],
      ortu: [
        ['Dashboard', 'dashboard.html', 'dashboard'],
        ['Pantau Anak', 'family_restroom', [['Jadwal Pelajaran', 'penjadwalan.html'], ['Presensi Anak', 'rekap-presensi.html'], ['Nilai & E-Rapor', 'e-rapor.html']]],
        ['Keuangan', 'payments', [['Tagihan SPP', 'keuangan.html']]], info, ['Profil Saya', 'person', [['Profil & Ganti Sandi', 'profil.html']]]
      ]
    };
    return M[me.role];
  }
  var ic = function (n, c) { return '<span class="material-symbols-outlined' + (c ? ' ' + c : '') + '">' + n + '</span>'; };
  var judul = function (menu) { var t = ''; menu.forEach(function (m) { if (typeof m[2] === 'string') { if (m[1] === page) t = m[0]; } else m[2].forEach(function (c) { if (c[1] === page) t = c[0]; }); }); return t; };

  function sidebar(me, menu) {
    var aside = document.getElementById('siakad-sidebar'), html = '';
    menu.forEach(function (m) {
      if (typeof m[2] === 'string') html += '<a class="sk-row' + (m[1] === page ? ' sk-active' : '') + '" href="' + m[1] + '">' + ic(m[2]) + '<span>' + m[0] + '</span></a>';
      else {
        var open = m[2].some(function (c) { return c[1] === page; });
        html += '<div class="sk-group' + (open ? ' open' : '') + '"><button class="sk-row" type="button" aria-expanded="' + open + '">' + ic(m[1]) + '<span>' + m[0] + '</span>' + ic('expand_more', 'sk-chev') + '</button><div class="sk-sub">' +
          m[2].map(function (c) { return '<a class="sk-row' + (c[1] === page ? ' sk-active' : '') + '" href="' + c[1] + '"><span>' + c[0] + '</span></a>'; }).join('') + '</div></div>';
      }
    });
    aside.setAttribute('aria-label', 'Sidebar navigasi');
    aside.innerHTML = '<div class="sk-brand"><img src="https://lh3.googleusercontent.com/aida-public/AB6AXuBRR8lMYDFCx4K-zqIw3fCLIpcDOuVoX-dzOqwKO6F4Gg7xjFQ3zY7T2UV6Q7RgtHw61RrUE6vCuupfw7JoNM1ttWTR60UeR8uigOc6j2AlPRIqwQuiMDW7qOBJS4k9Nbtz6EabTRgF4PHf292n2mFvzgwXgU5yjMjNrk6Fx0uQy0p9GfPE7-8YClWak7sEsXAWRFqm2g1Xg7rr4JZQ-1JBiywdWms4Fq_VaUYQCg12746pfNCbK5x4MKW5COYdBQdytr0" alt="Logo Akademi Kreativa" onerror="this.onerror=null;this.src=\'../assets/img/fallback/logo-emblem.svg\'"><div><b>SIAKAD</b><small>Akademi Kreativa</small></div></div><nav class="sk-nav" aria-label="Menu utama">' + html + '</nav>' +
      '<div class="sk-user"><div class="sk-card"><div class="sk-av" style="background:' + WARNA[me.role] + '">' + K.esc(me.nama.charAt(0)) + '</div><div><b>' + K.esc(me.nama) + '</b><span class="sk-badge" style="background:' + WARNA[me.role] + '">' + LABEL[me.role] + '</span></div></div><button class="sk-row sk-out" type="button" id="sk-logout">' + ic('logout') + '<span>Keluar</span></button></div>';
    var groups = aside.querySelectorAll('.sk-group');
    function setH(g) { var s = g.querySelector('.sk-sub'); s.style.maxHeight = g.classList.contains('open') ? s.scrollHeight + 'px' : '0'; g.firstElementChild.setAttribute('aria-expanded', g.classList.contains('open')); }
    groups.forEach(setH);
    groups.forEach(function (g) { g.firstElementChild.addEventListener('click', function () { var was = g.classList.contains('open'); groups.forEach(function (x) { x.classList.remove('open'); setH(x); }); if (!was) { g.classList.add('open'); setH(g); } }); });
    document.getElementById('sk-logout').addEventListener('click', logout);
    var ov = document.createElement('div'); ov.className = 'sk-overlay'; document.body.appendChild(ov); ov.addEventListener('click', function () { document.body.classList.remove('sk-open'); });
  }
  function logout() { UI.confirm({ title: 'Keluar dari SIAKAD?', message: 'Sesi Anda akan diakhiri.', okText: 'Ya, keluar', onOk: API.logout }); }

  function header(me, menu, meta) {
    var h = document.getElementById('siakad-header');
    h.innerHTML = '<div class="sk-hl"><button type="button" class="sk-burger" id="sk-burger" aria-label="Buka/tutup sidebar">' + ic('menu') + '</button><span class="sk-ptitle">' + K.esc(judul(menu) || 'SIAKAD') + '</span>' +
      '<span class="sk-chip sk-hide-sm">' + ic('date_range') + K.esc(meta.tahunAjaran.tahun + ' - ' + meta.tahunAjaran.semester) + '</span></div>' +
      '<div class="sk-hr"><button type="button" class="sk-iconbtn" id="sk-bell" aria-label="Notifikasi">' + ic('notifications') + '<span class="sk-dot sk-hidden" id="sk-bellN">0</span></button>' +
      '<button type="button" class="sk-me" id="sk-me"><div class="sk-hide-sm"><b>' + K.esc(me.nama) + '</b><small>' + LABEL[me.role] + '</small></div>' + K.ini(me.nama, WARNA[me.role]) + '</button></div>';
    document.getElementById('sk-burger').addEventListener('click', function () { document.body.classList.toggle(window.innerWidth >= 1024 ? 'sk-collapsed' : 'sk-open'); });
    document.getElementById('sk-me').addEventListener('click', function (e) {
      UI.dropdown(e.currentTarget, '<button class="sk-drop-i" data-go="profil.html">' + ic('person') + '<span>Profil & Ganti Sandi</span></button><button class="sk-drop-i" data-go="logout">' + ic('logout') + '<span>Keluar</span></button>',
        function (d, close) { d.addEventListener('click', function (ev) { var b = ev.target.closest('[data-go]'); if (!b) return; close(); if (b.dataset.go === 'logout') logout(); else location.href = b.dataset.go; }); });
    });
    API.get('/api/notifikasi').then(function (n) {
      var d = document.getElementById('sk-bellN'); if (n.length) { d.textContent = n.length; d.classList.remove('sk-hidden'); }
      document.getElementById('sk-bell').addEventListener('click', function (e) {
        UI.dropdown(e.currentTarget, '<div class="sk-drop-h"><span>Notifikasi</span></div>' + (n.length ? n.map(function (x) { return '<button class="sk-drop-i unread" data-href="' + x.href + '">' + ic('info') + '<span>' + K.esc(x.teks) + '</span></button>'; }).join('') : '<div class="sk-empty" style="padding:24px">Tidak ada notifikasi baru.</div>'),
          function (dd, close) { dd.addEventListener('click', function (ev) { var b = ev.target.closest('[data-href]'); if (b) { close(); location.href = b.dataset.href; } }); });
      });
    }).catch(function () {});
  }

  function deny(me) {
    var d = document.createElement('div'); d.className = 'sk-deny';
    d.innerHTML = '<div>' + ic('lock').replace('<span', '<span style="font-size:56px;color:#ef4444"') + '<h2>Akses Ditolak</h2><p>Halaman ini tidak tersedia untuk akun <b>' + LABEL[me.role] + '</b>.</p><a href="dashboard.html">Kembali ke Dashboard</a></div>';
    document.body.appendChild(d); var i = document.getElementById('isi'); if (i) i.innerHTML = '';
  }

  /* SIAKAD.ready -> resolve({me, meta}) hanya jika halaman ini boleh dibuka oleh peran tersebut */
  window.SIAKAD = { ready: null, me: null, meta: null };
  SIAKAD.ready = new Promise(function (resolve) {
    Promise.all([API.get('/api/me'), API.get('/api/meta')]).then(function (r) {
      var me = r[0], meta = r[1], menu = menuFor(me), ok = page === 'layout.html';
      menu.forEach(function (m) { if (typeof m[2] === 'string') { if (m[1] === page) ok = true; } else m[2].forEach(function (c) { if (c[1] === page) ok = true; }); });
      try { localStorage.setItem('siakad_user', JSON.stringify({ id: me.id, nama: me.nama, role: me.role, ref: me.ref })); } catch (e) {}
      SIAKAD.me = me; SIAKAD.meta = meta;
      sidebar(me, menu); header(me, menu, meta);
      if (!ok) return deny(me);           /* tidak pernah resolve: skrip halaman tidak jalan */
      resolve({ me: me, meta: meta });
    }).catch(function (e) { var i = document.getElementById('isi'); if (i) i.innerHTML = '<div class="sk-alert a-bad"><span class="material-symbols-outlined">error</span><div>' + K.esc(e.message) + ' <a href="' + API.home() + '">Ke halaman login</a></div></div>'; });
  });
})();
