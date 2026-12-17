/* Halaman login: memanggil API server. Tidak ada mode demo; data selalu dari database. */
var __role = 'guru';
var DEMO = { guru: ['198709182011011004', 'guru123'], siswa: ['00123456', 'siswa123'], ortu: ['08123400001', 'ortu123'], admin: ['admin', 'admin123'] };
var NAMA = { guru: 'Guru', siswa: 'Siswa', ortu: 'Orang Tua', admin: 'Admin / TU' };

function togglePasswordVisibility() {
  var pwd = document.getElementById('password-field'), icon = document.getElementById('eye-icon');
  if (!pwd || !icon) return;
  pwd.type = pwd.type === 'password' ? 'text' : 'password';
  icon.innerText = pwd.type === 'password' ? 'visibility' : 'visibility_off';
}
function pesan(html, tone) {
  var m = document.getElementById('login-msg'); if (!m) return;
  m.className = 'mt-6 rounded-xl px-4 py-3 text-sm ' + (tone === 'ok' ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800');
  m.innerHTML = html;
}
function fillDemo() { var d = DEMO[__role]; document.getElementById('user-identifier').value = d[0]; document.getElementById('password-field').value = d[1]; }
function selectRole(r, btn, hint, placeholder) {
  __role = r;
  document.querySelectorAll('.role-tab').forEach(function (b) { b.className = 'role-tab flex flex-col items-center justify-center py-2.5 px-2 rounded-xl text-text-secondary hover:text-text-primary hover:bg-surface-card/60 font-label-md text-label-md transition-all'; });
  btn.className = 'role-tab flex flex-col items-center justify-center py-2.5 px-2 rounded-xl bg-surface-card text-primary shadow-sm font-label-md text-label-md transition-all';
  document.getElementById('role-hint').innerText = hint; document.getElementById('user-identifier').placeholder = placeholder;
  fillDemo();
}
function simulateLogin() {
  var id = document.getElementById('user-identifier').value.trim(), pw = document.getElementById('password-field').value;
  if (!id || !pw) return pesan('Nomor identitas dan kata sandi wajib diisi.');
  var btn = document.getElementById('btn-login'), orig = btn.innerHTML;
  btn.innerHTML = '<span class="material-symbols-outlined animate-spin text-xl">progress_activity</span><span>Memverifikasi...</span>'; btn.disabled = true;
  API.login(id, pw, __role).then(function () {
    btn.innerHTML = '<span class="material-symbols-outlined text-xl">check_circle</span><span>Berhasil Masuk</span>';
    setTimeout(function () { location.href = 'pages/dashboard.html'; }, 400);
  }).catch(function (e) {
    btn.innerHTML = orig; btn.disabled = false;
    pesan(UI.esc(e.message) + (e.status === 401 ? '<br>Pastikan peran <b>' + NAMA[__role] + '</b> yang dipilih sesuai dengan akun Anda.' : ''));
  });
}
document.addEventListener('click', function (e) {
  var a = e.target.closest('a'); if (!a) return; var t = a.textContent.replace(/\s+/g, ' ').trim();
  if (/Lupa Sandi/i.test(t)) { e.preventDefault(); UI.modal({ title: 'Lupa Kata Sandi?', cancel: false, ok: 'Mengerti', html: '<p>Hubungi admin TU Akademi Kreativa. Admin dapat mengembalikan kata sandi Anda ke sandi bawaan lewat menu <b>Kelola Akun</b>. Setelah masuk, segera ganti sandi di menu <b>Profil</b>.</p>' }); }
  else if (/WhatsApp TU/i.test(t)) { e.preventDefault(); UI.modal({ title: 'Hubungi TU', cancel: false, ok: 'Tutup', html: '<p>Layanan Terpadu TU Akademi Kreativa<br><b>Senin–Jumat, 07.00–15.00 WIB</b><br>Email: siakad@akademikreativa.sch.id</p>' }); }
}, true);
document.addEventListener('DOMContentLoaded', function () {
  fillDemo();
  var s = new URLSearchParams(location.search).get('s');
  if (s === 'habis') pesan('Sesi Anda berakhir. Silakan masuk kembali.');
  else if (s === 'login') pesan('Silakan masuk terlebih dahulu.');
  if (location.protocol === 'file:') pesan('Halaman ini dibuka langsung dari file. Jalankan <b>npm start</b> lalu buka <b>http://localhost:3000</b>, atau buka alamat hosting.');
  else if (API.token()) API.get('/api/me').then(function () { location.href = 'pages/dashboard.html'; }).catch(function () {});
});
