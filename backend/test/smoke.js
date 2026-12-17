// Uji API (black-box): matriks hak akses + alur lintas peran.
// Jalankan server dulu (npm start), lalu:  npm run test:api   (atau BASE_URL=https://domainmu npm run test:api)
const BASE = process.env.BASE_URL || 'http://localhost:3000';
let gagal = 0, total = 0;
const cek = (nama, ok, info = '') => { total++; if (!ok) gagal++; console.log((ok ? 'LULUS  ' : 'GAGAL  ') + nama + (ok || !info ? '' : '   -> ' + info)); };
const call = async (m, p, body, tok) => {
  const r = await fetch(BASE + p, { method: m, headers: { 'Content-Type': 'application/json', ...(tok ? { Authorization: 'Bearer ' + tok } : {}) }, body: body ? JSON.stringify(body) : undefined });
  let j = {}; try { j = await r.json(); } catch (e) {} return { s: r.status, j };
};
const login = async (identitas, password, role) => (await call('POST', '/api/auth/login', { identitas, password, role })).j.token;
const tglMundur = n => { const d = new Date(); d.setDate(d.getDate() - n); return d.toLocaleDateString('sv-SE'); };

(async () => {
  const h = await call('GET', '/api/health'); cek('server hidup', h.s === 200, JSON.stringify(h.j));
  const T = {
    admin: await login('admin', 'admin123', 'admin'), guru: await login('198709182011011004', 'guru123', 'guru'),
    siswa: await login('00123456', 'siswa123', 'siswa'), ortu: await login('08123400001', 'ortu123', 'ortu'),
    guru2: await login('198211222006042003', 'guru123', 'guru')   // Sri Wahyuni (Matematika, wali VII-A)
  };
  cek('login 4 peran berhasil', T.admin && T.guru && T.siswa && T.ortu);
  cek('sandi salah -> 401', (await call('POST', '/api/auth/login', { identitas: 'admin', password: 'x', role: 'admin' })).s === 401);
  cek('peran salah -> 401', (await call('POST', '/api/auth/login', { identitas: 'admin', password: 'admin123', role: 'guru' })).s === 401);
  cek('tanpa token -> 401', (await call('GET', '/api/me')).s === 401);
  cek('token palsu -> 401', (await call('GET', '/api/me', null, 'abc.def.ghi')).s === 401);

  // ---------- matriks hak akses: [metode, path, body, {peran: statusYangDiharapkan}] ----------
  // 'ok' = 2xx/4xx validasi (boleh akses), 403 = ditolak karena peran.
  const ok = r => r.s !== 403 && r.s !== 401;
  const MATRIKS = [
    ['GET', '/api/siswa', null, { admin: 1, guru: 0, siswa: 0, ortu: 0 }],
    ['POST', '/api/siswa', {}, { admin: 1, guru: 0, siswa: 0, ortu: 0 }],
    ['GET', '/api/guru', null, { admin: 1, guru: 0, siswa: 0, ortu: 0 }],
    ['POST', '/api/guru', {}, { admin: 1, guru: 0, siswa: 0, ortu: 0 }],
    ['GET', '/api/kelas', null, { admin: 1, guru: 0, siswa: 0, ortu: 0 }],
    ['POST', '/api/kelas', {}, { admin: 1, guru: 0, siswa: 0, ortu: 0 }],
    ['GET', '/api/akun', null, { admin: 1, guru: 0, siswa: 0, ortu: 0 }],
    ['PUT', '/api/akun/1/reset', null, { admin: 1, guru: 0, siswa: 0, ortu: 0 }],
    ['POST', '/api/jadwal', {}, { admin: 1, guru: 0, siswa: 0, ortu: 0 }],
    ['DELETE', '/api/jadwal/999999', null, { admin: 1, guru: 0, siswa: 0, ortu: 0 }],
    ['GET', '/api/jadwal', null, { admin: 1, guru: 1, siswa: 1, ortu: 1 }],
    ['GET', '/api/presensi/kelas?kelas=IX-A', null, { admin: 0, guru: 1, siswa: 0, ortu: 0 }],
    ['POST', '/api/presensi/bulk', {}, { admin: 0, guru: 1, siswa: 0, ortu: 0 }],
    ['GET', '/api/presensi/rekap?kelas=IX-A', null, { admin: 1, guru: 1, siswa: 0, ortu: 0 }],
    ['GET', '/api/presensi/saya', null, { admin: 0, guru: 0, siswa: 1, ortu: 1 }],
    ['GET', '/api/nilai/kelas?kelas=IX-A&mapel=Informatika', null, { admin: 1, guru: 1, siswa: 0, ortu: 0 }],
    ['POST', '/api/nilai/bulk', {}, { admin: 0, guru: 1, siswa: 0, ortu: 0 }],
    ['GET', '/api/nilai/saya', null, { admin: 0, guru: 0, siswa: 1, ortu: 1 }],
    ['GET', '/api/rapor/siswa?kelas=IX-A', null, { admin: 1, guru: 1, siswa: 0, ortu: 0 }],
    ['GET', '/api/tagihan', null, { admin: 1, guru: 0, siswa: 1, ortu: 1 }],
    ['POST', '/api/tagihan/generate', {}, { admin: 1, guru: 0, siswa: 0, ortu: 0 }],
    ['PUT', '/api/tagihan/1/bayar', {}, { admin: 0, guru: 0, siswa: 1, ortu: 1 }],
    ['PUT', '/api/tagihan/1/verifikasi', {}, { admin: 1, guru: 0, siswa: 0, ortu: 0 }],
    ['PUT', '/api/tagihan/1/lunas', {}, { admin: 1, guru: 0, siswa: 0, ortu: 0 }],
    ['DELETE', '/api/tagihan/999999', null, { admin: 1, guru: 0, siswa: 0, ortu: 0 }],
    ['GET', '/api/pengumuman', null, { admin: 1, guru: 1, siswa: 1, ortu: 1 }],
    ['POST', '/api/pengumuman', {}, { admin: 1, guru: 0, siswa: 0, ortu: 0 }],
    ['GET', '/api/surat', null, { admin: 1, guru: 1, siswa: 1, ortu: 1 }],
    ['POST', '/api/surat', {}, { admin: 0, guru: 1, siswa: 1, ortu: 1 }],
    ['PUT', '/api/surat/1', {}, { admin: 1, guru: 0, siswa: 0, ortu: 0 }],
    ['GET', '/api/dashboard', null, { admin: 1, guru: 1, siswa: 1, ortu: 1 }],
    ['GET', '/api/notifikasi', null, { admin: 1, guru: 1, siswa: 1, ortu: 1 }],
    ['GET', '/api/meta', null, { admin: 1, guru: 1, siswa: 1, ortu: 1 }]
  ];
  let salahMatriks = [];
  for (const [m, p, b, tab] of MATRIKS) for (const [peran, boleh] of Object.entries(tab)) {
    const r = await call(m, p, b, T[peran]);
    if (boleh ? !ok(r) : r.s !== 403) salahMatriks.push(`${peran} ${m} ${p} -> ${r.s}`);
  }
  cek(`matriks hak akses (${MATRIKS.length * 4} kombinasi)`, !salahMatriks.length, salahMatriks.join(' | '));

  // ---------- cakupan data (siswa/ortu hanya miliknya) ----------
  const me = (await call('GET', '/api/me', null, T.siswa)).j, meO = (await call('GET', '/api/me', null, T.ortu)).j;
  cek('/me siswa & ortu menunjuk siswa yang sama', me.siswa && me.siswa.nisn === '00123456' && meO.siswa.id === me.siswa.id);
  const tg = (await call('GET', '/api/tagihan', null, T.siswa)).j;
  cek('siswa hanya melihat tagihan miliknya', tg.length === 3 && tg.every(t => t.siswa_id === me.ref));
  const jd = (await call('GET', '/api/jadwal', null, T.siswa)).j;
  cek('siswa hanya melihat jadwal kelasnya', jd.length === 20 && jd.every(j => j.kelas === 'IX-A'));
  const jg = (await call('GET', '/api/jadwal', null, T.guru)).j;
  cek('guru hanya melihat jadwal mengajarnya', jg.length > 0 && jg.every(j => j.mapel === 'Informatika'));
  const pg = (await call('GET', '/api/pengumuman', null, T.siswa)).j;
  cek('pengumuman difilter menurut peran', pg.every(p => ['Semua', 'Siswa'].includes(p.target)) && (await call('GET', '/api/pengumuman', null, T.guru)).j.every(p => ['Semua', 'Guru'].includes(p.target)));
  const other = (await call('GET', '/api/siswa?kelas=IX-B', null, T.admin)).j[0];
  cek('siswa tidak bisa buka rapor siswa lain', (await call('GET', '/api/rapor/' + other.id, null, T.siswa)).s === 403);
  cek('guru bukan wali tidak bisa buka rapor', (await call('GET', '/api/rapor/' + other.id, null, T.guru)).s === 403);
  cek('wali kelas bisa buka rapor siswanya', (await call('GET', '/api/rapor/' + me.ref, null, T.guru)).s === 200);
  cek('siswa buka rapor sendiri', (await call('GET', '/api/rapor/' + me.ref, null, T.siswa)).s === 200);
  const rp = (await call('GET', '/api/rapor/' + me.ref, null, T.ortu)).j;
  cek('rapor: 8 mapel, rata-rata & presensi terisi', rp.nilai.length === 8 && rp.rata > 0 && rp.presensi.hadir > 0);
  cek('guru tidak boleh isi nilai mapel lain', (await call('GET', '/api/nilai/kelas?kelas=IX-A&mapel=Matematika', null, T.guru)).s === 403);
  cek('guru tidak boleh isi presensi kelas asing', (await call('POST', '/api/presensi/bulk', { kelas: 'VII-A', tanggal: tglMundur(0), items: [{ siswa_id: me.ref, status: 'hadir' }] }, T.guru)).s === 403);
  cek('presensi tanggal masa depan ditolak', (await call('POST', '/api/presensi/bulk', { kelas: 'IX-A', tanggal: '2999-01-01', items: [{ siswa_id: me.ref, status: 'hadir' }] }, T.guru)).s === 400);
  cek('siswa lain kelas ditolak masuk daftar presensi', (await call('POST', '/api/presensi/bulk', { kelas: 'IX-A', tanggal: tglMundur(0), items: [{ siswa_id: other.id, status: 'hadir' }] }, T.guru)).s === 403);

  // ---------- alur 1: admin tambah siswa -> siswa & ortu baru bisa login ----------
  const nisn = String(Date.now()).slice(-9), hp = '08' + String(Date.now()).slice(-10);
  const add = await call('POST', '/api/siswa', { nisn, nama: 'Uji Coba Baru', gender: 'L', kelas: 'IX-A', hp }, T.admin);
  cek('admin menambah siswa', add.s === 201 && add.j.id, JSON.stringify(add.j));
  cek('NISN ganda -> 409', (await call('POST', '/api/siswa', { nisn, nama: 'Dobel', gender: 'L', kelas: 'IX-A', hp: '08999' + nisn }, T.admin)).s === 409);
  cek('HP orang tua ganda -> 409', (await call('POST', '/api/siswa', { nisn: nisn.slice(0, 8) + '9', nama: 'Dobel', gender: 'L', kelas: 'IX-A', hp }, T.admin)).s === 409);
  cek('data tidak valid -> 400', (await call('POST', '/api/siswa', { nisn: '12', nama: 'x' }, T.admin)).s === 400);
  const TS = await login(nisn, 'siswa123', 'siswa'), TO = await login(hp, 'ortu123', 'ortu');
  cek('siswa baru & orang tuanya bisa login', TS && TO);
  const ub = await call('PUT', '/api/siswa/' + add.j.id, { nisn, nama: 'Uji Coba Diubah', gender: 'L', kelas: 'IX-B', hp, status: 'Aktif' }, T.admin);
  cek('admin mengubah siswa (pindah kelas)', ub.s === 200 && ub.j.kelas === 'IX-B' && (await call('GET', '/api/jadwal', null, TS)).j.every(j => j.kelas === 'IX-B'));
  cek('nama akun ikut berubah', (await call('GET', '/api/me', null, TS)).j.nama === 'Uji Coba Diubah');

  // ---------- alur 2: ganti sandi ----------
  cek('ganti sandi: sandi lama salah ditolak', (await call('POST', '/api/auth/password', { lama: 'salah', baru: 'rahasia1' }, TS)).s === 400);
  cek('ganti sandi: terlalu pendek ditolak', (await call('POST', '/api/auth/password', { lama: 'siswa123', baru: '123' }, TS)).s === 400);
  cek('ganti sandi berhasil', (await call('POST', '/api/auth/password', { lama: 'siswa123', baru: 'rahasia1' }, TS)).s === 200);
  cek('login dengan sandi baru', !!(await login(nisn, 'rahasia1', 'siswa')) && !(await login(nisn, 'siswa123', 'siswa')));
  const akun = (await call('GET', '/api/akun?role=siswa', null, T.admin)).j.find(a => a.identitas === nisn);
  cek('admin reset sandi', (await call('PUT', `/api/akun/${akun.id}/reset`, null, T.admin)).s === 200 && !!(await login(nisn, 'siswa123', 'siswa')));
  cek('admin nonaktifkan akun -> tidak bisa login & token lama mati', (await call('PUT', `/api/akun/${akun.id}/aktif`, { aktif: false }, T.admin)).s === 200 && !(await login(nisn, 'siswa123', 'siswa')) && (await call('GET', '/api/me', null, TS)).s === 401);
  cek('admin aktifkan kembali', (await call('PUT', `/api/akun/${akun.id}/aktif`, { aktif: true }, T.admin)).s === 200 && !!(await login(nisn, 'siswa123', 'siswa')));
  cek('admin tidak bisa nonaktifkan dirinya', (await call('PUT', `/api/akun/${(await call('GET', '/api/me', null, T.admin)).j.id}/aktif`, { aktif: false }, T.admin)).s === 400);

  // ---------- alur 3: keuangan (generate -> bayar -> verifikasi) ----------
  const per = 'Desember 2099';
  const gen = await call('POST', '/api/tagihan/generate', { periode: per, nominal: 400000, kelas: 'IX-B' }, T.admin);
  cek('admin membuat tagihan per kelas', gen.s === 200 && gen.j.dibuat >= 1, JSON.stringify(gen.j));
  cek('generate ulang tidak menggandakan', (await call('POST', '/api/tagihan/generate', { periode: per, nominal: 400000, kelas: 'IX-B' }, T.admin)).j.dibuat === 0);
  cek('periode/nominal tidak valid ditolak', (await call('POST', '/api/tagihan/generate', { periode: 'abc', nominal: 5 }, T.admin)).s === 400);
  const tOrtu = (await call('GET', '/api/tagihan', null, TO)).j.find(t => t.periode === per);
  cek('orang tua siswa baru melihat tagihannya', !!tOrtu && tOrtu.status === 'Belum Bayar');
  cek('ortu lain tidak bisa membayar tagihan ini', (await call('PUT', `/api/tagihan/${tOrtu.id}/bayar`, { metode: 'QRIS', referensi: 'ABC123' }, T.ortu)).s === 404);
  cek('bayar tanpa referensi ditolak', (await call('PUT', `/api/tagihan/${tOrtu.id}/bayar`, { metode: 'QRIS', referensi: '' }, TO)).s === 400);
  cek('ortu membayar -> Menunggu Verifikasi', (await call('PUT', `/api/tagihan/${tOrtu.id}/bayar`, { metode: 'QRIS', referensi: 'QR12345' }, TO)).s === 200);
  cek('bayar dua kali ditolak', (await call('PUT', `/api/tagihan/${tOrtu.id}/bayar`, { metode: 'QRIS', referensi: 'QR12345' }, TO)).s === 409);
  cek('admin menolak -> kembali Belum Bayar', (await call('PUT', `/api/tagihan/${tOrtu.id}/verifikasi`, { aksi: 'tolak' }, T.admin)).s === 200 && (await call('GET', '/api/tagihan', null, TO)).j.find(t => t.id === tOrtu.id).status === 'Belum Bayar');
  await call('PUT', `/api/tagihan/${tOrtu.id}/bayar`, { metode: 'Transfer Bank', referensi: 'TRF999' }, TO);
  cek('admin menerima -> Lunas', (await call('PUT', `/api/tagihan/${tOrtu.id}/verifikasi`, { aksi: 'terima' }, T.admin)).s === 200 && (await call('GET', '/api/tagihan', null, TS)).j.find(t => t.id === tOrtu.id).status === 'Lunas');
  cek('verifikasi tagihan non-menunggu ditolak', (await call('PUT', `/api/tagihan/${tOrtu.id}/verifikasi`, { aksi: 'terima' }, T.admin)).s === 409);
  const sisa = (await call('GET', '/api/tagihan?status=Belum Bayar&kelas=IX-B', null, T.admin)).j.find(t => t.periode === per && t.id !== tOrtu.id);
  cek('admin catat bayar tunai', !sisa || (await call('PUT', `/api/tagihan/${sisa.id}/lunas`, null, T.admin)).s === 200);

  // ---------- alur 4: pengumuman ----------
  const pn = await call('POST', '/api/pengumuman', { judul: 'Uji Pengumuman', isi: 'Hanya untuk orang tua', target: 'Orang Tua' }, T.admin);
  cek('admin membuat pengumuman', pn.s === 201);
  cek('orang tua melihat, siswa & guru tidak', (await call('GET', '/api/pengumuman', null, T.ortu)).j.some(p => p.id === pn.j.id) && !(await call('GET', '/api/pengumuman', null, T.siswa)).j.some(p => p.id === pn.j.id) && !(await call('GET', '/api/pengumuman', null, T.guru)).j.some(p => p.id === pn.j.id));
  cek('admin mengubah pengumuman', (await call('PUT', '/api/pengumuman/' + pn.j.id, { judul: 'Uji Diubah', isi: 'Untuk semua', target: 'Semua', disematkan: 1 }, T.admin)).s === 200 && (await call('GET', '/api/pengumuman', null, T.siswa)).j.some(p => p.id === pn.j.id));
  cek('admin menghapus pengumuman', (await call('DELETE', '/api/pengumuman/' + pn.j.id, null, T.admin)).s === 200);

  // ---------- alur 5: surat (izin/sakit -> wali kelas -> presensi -> rekap TU; surat lain -> TU) ----------
  cek('jenis surat salah ditolak', (await call('POST', '/api/surat', { jenis: 'Surat Aneh', keperluan: 'Uji coba' }, T.siswa)).s === 400);
  cek('izin tanpa tanggal ditolak', (await call('POST', '/api/surat', { jenis: 'Surat Izin', keperluan: 'Acara keluarga' }, T.siswa)).s === 400);
  const tIzin = tglMundur(20);
  const sr = await call('POST', '/api/surat', { jenis: 'Surat Izin', keperluan: 'Acara keluarga di luar kota', tgl_izin: tIzin }, T.siswa);
  cek('siswa mengajukan izin', sr.s === 201 && sr.j.tujuan === 'wali');
  cek('ortu mengajukan sakit (wali kelas)', (await call('POST', '/api/surat', { jenis: 'Surat Sakit', keperluan: 'Demam tinggi', tgl_izin: tglMundur(21) }, T.ortu)).j.tujuan === 'wali');
  cek('izin tidak muncul di inbox TU sebelum diverifikasi', !(await call('GET', '/api/surat', null, T.admin)).j.some(s => s.id === sr.j.id));
  cek('admin TU tidak bisa memverifikasi izin siswa', (await call('PUT', '/api/surat/' + sr.j.id, { status: 'Disetujui' }, T.admin)).s === 403);
  cek('guru bukan wali tidak bisa memverifikasi', (await call('PUT', '/api/surat/' + sr.j.id, { status: 'Disetujui' }, T.guru2)).s === 403);
  cek('wali kelas melihat izin siswanya di layanan surat', (await call('GET', '/api/surat', null, T.guru)).j.some(s => s.id === sr.j.id));
  cek('wali menolak izin tanpa alasan ditolak', (await call('PUT', '/api/surat/' + sr.j.id, { status: 'Ditolak', catatan: '' }, T.guru)).s === 400);
  cek('ortu melihat status izin anak', (await call('GET', '/api/surat', null, T.ortu)).j.some(s => s.id === sr.j.id));
  cek('wali menyetujui izin', (await call('PUT', '/api/surat/' + sr.j.id, { status: 'Disetujui', catatan: 'Silakan' }, T.guru)).s === 200);
  cek('izin disetujui mengisi presensi siswa pada tanggal izin', (await call('GET', `/api/presensi/saya`, null, T.siswa)).j.riwayat.some(r => r.tanggal === tIzin && r.status === 'izin'));
  cek('izin yang sudah diverifikasi tidak bisa diubah lagi', (await call('PUT', '/api/surat/' + sr.j.id, { status: 'Ditolak', catatan: 'Ubah' }, T.guru)).s === 409);
  cek('izin yang disetujui muncul sebagai rekap di TU', (await call('GET', '/api/surat', null, T.admin)).j.some(s => s.id === sr.j.id && s.status === 'Disetujui'));
  cek('siswa tak bisa batalkan izin yang sudah diputuskan', (await call('DELETE', '/api/surat/' + sr.j.id, null, T.siswa)).s === 403);
  const sr3 = await call('POST', '/api/surat', { jenis: 'Surat Keterangan Siswa Aktif', keperluan: 'Syarat beasiswa' }, T.siswa);
  cek('surat non-izin langsung ke TU', sr3.j.tujuan === 'tu' && (await call('GET', '/api/surat', null, T.admin)).j.some(s => s.id === sr3.j.id));
  cek('wali tidak bisa memproses surat TU', (await call('PUT', '/api/surat/' + sr3.j.id, { status: 'Disetujui' }, T.guru)).s === 403);
  cek('admin menyetujui surat TU -> nomor surat terbit', (await call('PUT', '/api/surat/' + sr3.j.id, { status: 'Disetujui', catatan: 'OK' }, T.admin)).s === 200 && !!(await call('GET', '/api/surat', null, T.siswa)).j.find(s => s.id === sr3.j.id).no_surat);
  const sr2 = await call('POST', '/api/surat', { jenis: 'Surat Keterangan Mengajar', keperluan: 'Sertifikasi guru' }, T.guru);
  cek('guru mengajukan surat (jenis khusus guru)', sr2.s === 201 && sr2.j.tujuan === 'tu' && (await call('DELETE', '/api/surat/' + sr2.j.id, null, T.guru)).s === 200);
  cek('siswa tak bisa ajukan jenis surat guru', (await call('POST', '/api/surat', { jenis: 'Surat Keterangan Mengajar', keperluan: 'Uji coba' }, T.siswa)).s === 400);

  // ---------- alur 6: presensi guru -> terlihat siswa/ortu/admin ----------
  const tgl = tglMundur(30);
  const dp = (await call('GET', `/api/presensi/kelas?kelas=IX-A&tanggal=${tgl}`, null, T.guru)).j;
  cek('guru memuat daftar presensi kelas', dp.siswa && dp.siswa.length === 20);
  const items = dp.siswa.map(s => ({ siswa_id: s.siswa_id, status: s.siswa_id === me.ref ? 'sakit' : 'hadir' }));
  cek('guru menyimpan presensi', (await call('POST', '/api/presensi/bulk', { kelas: 'IX-A', tanggal: tgl, items }, T.guru)).s === 200);
  cek('simpan ulang tidak menggandakan', (await call('POST', '/api/presensi/bulk', { kelas: 'IX-A', tanggal: tgl, items }, T.guru)).s === 200);
  const ps = (await call('GET', '/api/presensi/saya', null, T.ortu)).j;
  cek('ortu melihat presensi anak (sakit)', ps.riwayat.some(r => r.tanggal === tgl && r.status === 'sakit') && ps.total >= 11);
  const rk = (await call('GET', `/api/presensi/rekap?kelas=IX-A&dari=${tgl}&sampai=${tgl}`, null, T.admin)).j;
  cek('admin melihat rekap kelas (filter tanggal)', rk.siswa.length === 20 && rk.siswa.find(s => s.siswa_id === me.ref).sakit === 1 && rk.siswa.find(s => s.siswa_id === me.ref).total === 1);

  // ---------- alur 7: nilai guru -> terlihat siswa/rapor ----------
  const dn = (await call('GET', '/api/nilai/kelas?kelas=IX-A&mapel=Informatika', null, T.guru)).j;
  cek('guru memuat nilai kelas', dn.siswa && dn.siswa.length === 20);
  const nilai = dn.siswa.map(s => ({ siswa_id: s.siswa_id, tugas: s.siswa_id === me.ref ? 100 : 80, kuis: s.siswa_id === me.ref ? 100 : 80, uts: s.siswa_id === me.ref ? 100 : 80, uas: s.siswa_id === me.ref ? 100 : 80 }));
  cek('nilai di luar 0-100 ditolak', (await call('POST', '/api/nilai/bulk', { kelas: 'IX-A', mapel: 'Informatika', items: [{ ...nilai[0], uas: 101 }] }, T.guru)).s === 400);
  cek('guru menyimpan nilai', (await call('POST', '/api/nilai/bulk', { kelas: 'IX-A', mapel: 'Informatika', items: nilai }, T.guru)).s === 200);
  const ns = (await call('GET', '/api/nilai/saya', null, T.siswa)).j;
  cek('siswa melihat nilai baru (NA 100, predikat A)', ns.nilai.find(n => n.mapel === 'Informatika').na === 100 && ns.nilai.find(n => n.mapel === 'Informatika').predikat === 'A');
  cek('guru mapel lain tidak bisa menimpa nilai', (await call('POST', '/api/nilai/bulk', { kelas: 'IX-A', mapel: 'Informatika', items: nilai }, T.guru2)).s === 403);

  // ---------- alur 8: catatan rapor ----------
  cek('wali kelas menulis catatan rapor', (await call('PUT', `/api/rapor/${me.ref}/catatan`, { catatan: 'Sangat baik, pertahankan.' }, T.guru)).s === 200 && (await call('GET', '/api/rapor/' + me.ref, null, T.ortu)).j.catatan === 'Sangat baik, pertahankan.');
  cek('guru non-wali tidak bisa menulis catatan', (await call('PUT', `/api/rapor/${me.ref}/catatan`, { catatan: 'x' }, T.guru2)).s === 403);
  cek('siswa tidak bisa menulis catatan', (await call('PUT', `/api/rapor/${me.ref}/catatan`, { catatan: 'x' }, T.siswa)).s === 403);

  // ---------- alur 9: jadwal ----------
  const gl = (await call('GET', '/api/guru', null, T.admin)).j, gInf = gl.find(g => g.mapel === 'Informatika');
  const bj = await call('POST', '/api/jadwal', { kelas: 'IX-A', hari: 1, jam: 1, mapel: 'Informatika', guru_id: gInf.id, ruang: 'R-901' }, T.admin);
  cek('bentrok kelas terdeteksi', bj.s === 409, JSON.stringify(bj.j));
  const j1 = jd[0];
  cek('bentrok guru terdeteksi', (await call('POST', '/api/jadwal', { kelas: 'VII-A', hari: jg[0].hari, jam: jg[0].jam, mapel: 'Informatika', guru_id: gInf.id, ruang: 'R-902' }, T.admin)).s === 409);
  cek('bentrok ruang terdeteksi', (await call('POST', '/api/jadwal', { kelas: 'VII-A', hari: j1.hari, jam: j1.jam, mapel: 'Matematika', guru_id: gl.find(g => g.mapel === 'Matematika').id, ruang: j1.ruang }, T.admin)).s === 409);
  cek('guru hanya boleh mapel yang diampu', (await call('POST', '/api/jadwal', { kelas: 'IX-A', hari: 1, jam: 7, mapel: 'IPS', guru_id: gInf.id, ruang: 'R-903' }, T.admin)).s === 400);
  const nj = await call('POST', '/api/jadwal', { kelas: 'IX-A', hari: 5, jam: 7, mapel: 'Informatika', guru_id: gInf.id, ruang: 'R-904' }, T.admin);
  cek('jadwal tanpa bentrok tersimpan, tampil di siswa & guru', nj.s === 201 && (await call('GET', '/api/jadwal', null, T.siswa)).j.some(j => j.id === nj.j.id) && (await call('GET', '/api/jadwal', null, T.guru)).j.some(j => j.id === nj.j.id));
  cek('admin menghapus jadwal', (await call('DELETE', '/api/jadwal/' + nj.j.id, null, T.admin)).s === 200);

  // ---------- alur 10: guru & kelas ----------
  const nip = '19' + String(Date.now()).slice(-10);
  const ng = await call('POST', '/api/guru', { nip, nama: 'Guru Uji Coba', mapel: 'IPS', hp: '081200000099' }, T.admin);
  cek('admin menambah guru -> bisa login', ng.s === 201 && !!(await login(nip, 'guru123', 'guru')));
  cek('mapel guru tidak valid ditolak', (await call('POST', '/api/guru', { nip: nip + '1', nama: 'Guru X', mapel: 'Silat' }, T.admin)).s === 400);
  const kl = await call('POST', '/api/kelas', { nama: 'VII-C', tingkat: 7, wali_id: ng.j.id }, T.admin);
  cek('admin membuat kelas dengan wali', kl.s === 201);
  cek('wali ganda ditolak', (await call('POST', '/api/kelas', { nama: 'VII-D', tingkat: 7, wali_id: ng.j.id }, T.admin)).s === 409);
  cek('nama kelas salah format ditolak', (await call('POST', '/api/kelas', { nama: 'kelas 1', tingkat: 7 }, T.admin)).s === 400);
  const Tg = await login(nip, 'guru123', 'guru');
  cek('guru baru menjadi wali VII-C', (await call('GET', '/api/me', null, Tg)).j.wali.includes('VII-C'));
  cek('guru lain ditolak membuka presensi kelas yang bukan diampunya; wali baru boleh', (await call('GET', '/api/presensi/kelas?kelas=VII-C', null, T.guru)).s === 403 && (await call('GET', '/api/presensi/kelas?kelas=VII-C', null, Tg)).s === 200);
  cek('kelas berisi siswa tidak bisa dihapus', (await call('DELETE', '/api/kelas/' + (await call('GET', '/api/kelas', null, T.admin)).j.find(k => k.nama === 'IX-A').id, null, T.admin)).s === 409);
  cek('admin menghapus kelas kosong', (await call('DELETE', '/api/kelas/' + kl.j.id, null, T.admin)).s === 200);
  cek('admin menghapus guru -> akun mati', (await call('DELETE', '/api/guru/' + ng.j.id, null, T.admin)).s === 200 && !(await login(nip, 'guru123', 'guru')));

  // ---------- dashboard & notifikasi ----------
  const da = (await call('GET', '/api/dashboard', null, T.admin)).j, dg = (await call('GET', '/api/dashboard', null, T.guru)).j, ds = (await call('GET', '/api/dashboard', null, T.siswa)).j;
  cek('dashboard admin', da.siswa >= 32 && da.guru === 8 && da.kelas === 4 && Array.isArray(da.tren) && da.tagihan);
  cek('dashboard guru', dg.guru.mapel === 'Informatika' && dg.wali.includes('IX-A') && dg.totalJam > 0);
  cek('dashboard siswa', ds.siswa.kelas === 'IX-A' && ds.nilai.length === 8 && ds.kehadiran.total > 0);
  cek('notifikasi admin menunjukkan verifikasi/surat', Array.isArray((await call('GET', '/api/notifikasi', null, T.admin)).j));

  // ---------- bersih-bersih: hapus tagihan uji & siswa uji ----------
  for (const x of (await call('GET', '/api/tagihan', null, T.admin)).j.filter(x => x.periode === per)) await call('DELETE', '/api/tagihan/' + x.id, null, T.admin);
  cek('tagihan uji dibersihkan', !(await call('GET', '/api/tagihan', null, T.admin)).j.some(x => x.periode === per));
  cek('admin menghapus siswa (akun ikut hilang)', (await call('DELETE', '/api/siswa/' + add.j.id, null, T.admin)).s === 200 && !(await login(nisn, 'siswa123', 'siswa')) && !(await login(hp, 'ortu123', 'ortu')));

  console.log(`\n${total - gagal}/${total} lulus` + (gagal ? ` — ${gagal} GAGAL` : ' — semua pengujian lulus')); process.exit(gagal ? 1 : 0);
})().catch(e => { console.error('Tidak bisa menghubungi server:', e.message); process.exit(1); });
