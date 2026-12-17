SIAKAD.ready.then(function (c) {
  var me = c.me, LABEL = { admin: 'Admin / Tata Usaha', guru: 'Guru', siswa: 'Siswa', ortu: 'Orang Tua' }, rows = [['Nama', me.nama], ['Peran', LABEL[me.role]], [me.role === 'guru' ? 'NIP (login)' : me.role === 'siswa' ? 'NISN (login)' : me.role === 'ortu' ? 'No. HP (login)' : 'ID Login', me.identitas]];
  if (me.role === 'guru') rows.push(['Mata Pelajaran', me.mapel], ['Wali Kelas', (me.wali || []).join(', ') || '-'], ['Kelas Diajar', (me.mengajar || []).join(', ') || '-']);
  if (me.siswa) rows.push([me.role === 'ortu' ? 'Nama Anak' : 'Kelas', me.role === 'ortu' ? me.siswa.nama : me.siswa.kelas]), me.role === 'ortu' && rows.push(['Kelas Anak', me.siswa.kelas]);
  var WARNA = { admin: '#DC2626', guru: '#16A34A', siswa: '#0284C7', ortu: '#D97706' };
  K.mount(K.head('Profil Saya', 'Data akun dan penggantian kata sandi.') + '<div class="sk-g2">' +
    K.box('Data Akun', '<div class="sk-body"><div style="display:flex;align-items:center;gap:14px;margin-bottom:16px">' + K.avatar(me.nama, WARNA[me.role], 72) + '<div><b style="font-size:16px">' + K.esc(me.nama) + '</b><div class="sk-muted">' + LABEL[me.role] + '</div></div></div><dl class="sk-kv">' + rows.map(function (r) { return '<dt>' + r[0] + '</dt><dd>' + K.esc(r[1]) + '</dd>'; }).join('') + '</dl></div>') +
    K.box('Ganti Kata Sandi', '<form class="sk-body" id="fp" novalidate>' + UI.fields([{ name: 'lama', label: 'Kata sandi lama', type: 'password', required: true, full: true }, { name: 'baru', label: 'Kata sandi baru (min. 6 karakter)', type: 'password', required: true, full: true }, { name: 'ulang', label: 'Ulangi kata sandi baru', type: 'password', required: true, full: true }]) + '<div style="margin-top:16px">' + '<button type="submit" class="sk-btn sk-btn-primary">' + K.ic('save') + 'Simpan Kata Sandi</button>' + '</div></form>') + '</div>');
  document.getElementById('fp').addEventListener('submit', function (e) {
    e.preventDefault(); var f = e.target, v = UI.values(f);
    if (!UI.validate(f, ['lama', 'baru', 'ulang'])) return;
    if (v.baru.length < 6) { f.querySelector('[name=baru]').closest('.sk-field').classList.add('invalid'); f.querySelector('[name=baru] ~ .sk-err').textContent = 'Minimal 6 karakter.'; return; }
    if (v.baru !== v.ulang) { var w = f.querySelector('[name=ulang]').closest('.sk-field'); w.classList.add('invalid'); w.querySelector('.sk-err').textContent = 'Kata sandi tidak sama.'; return; }
    K.act(API.post('/api/auth/password', { lama: v.lama, baru: v.baru }), function () { f.reset(); });
  });
});
