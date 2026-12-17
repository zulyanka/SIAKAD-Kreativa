/* Klien API: semua data berasal dari server (npm start lokal, atau Vercel). Tidak ada data palsu di browser. */
(function () {
  var T = 'siakad_token', U = 'siakad_user';
  var get = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } };
  var set = function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} };
  var del = function (k) { try { localStorage.removeItem(k); } catch (e) {} };
  var inPages = /\/pages\//.test(location.pathname);
  function home(q) { return (inPages ? '../' : '') + 'index.html' + (q || ''); }
  function clear() { [T, U].forEach(del); }
  function req(method, path, body) {
    var h = { 'Content-Type': 'application/json' }, tk = get(T); if (tk) h.Authorization = 'Bearer ' + tk;
    return fetch(path, { method: method, headers: h, body: body ? JSON.stringify(body) : undefined }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) {
        if (r.status === 401 && tk) { clear(); location.href = home('?s=habis'); throw new Error('Sesi berakhir.'); }
        if (!r.ok) { var e = new Error(j.pesan || 'Permintaan gagal (' + r.status + ')'); e.status = r.status; throw e; }
        return j;
      });
    }, function () { throw new Error('Server tidak dapat dihubungi. Pastikan aplikasi dijalankan lewat "npm start" atau dibuka dari alamat hosting.'); });
  }
  window.API = {
    get: function (p) { return req('GET', p); }, post: function (p, b) { return req('POST', p, b || {}); },
    put: function (p, b) { return req('PUT', p, b || {}); }, del: function (p) { return req('DELETE', p); },
    token: function () { return get(T); },
    user: function () { try { return JSON.parse(get(U) || 'null'); } catch (e) { return null; } },
    login: function (identitas, password, role) {
      return req('POST', '/api/auth/login', { identitas: identitas, password: password, role: role }).then(function (j) { set(T, j.token); set(U, JSON.stringify(j.user)); return j.user; });
    },
    logout: function () { clear(); location.href = home(); },
    home: home
  };
})();
