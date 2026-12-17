/* Mock data + penyimpanan lokal (localStorage, fallback memori). Backend akan menggantikan file ini. */
window.DB = (function () {
  var mem = {};
  function seed(k) { return JSON.parse(JSON.stringify((window.SEED || {})[k] || [])); }
  function load(k) {
    if (mem[k]) return mem[k];
    try { var v = localStorage.getItem('siakad_db_' + k); if (v) return (mem[k] = JSON.parse(v)); } catch (e) {}
    return (mem[k] = seed(k));
  }
  function persist(k) { try { localStorage.setItem('siakad_db_' + k, JSON.stringify(mem[k])); } catch (e) {} }
  return {
    list: function (k) { return load(k).slice(); },
    get: function (k, id) { return load(k).filter(function (x) { return String(x.id) === String(id); })[0]; },
    save: function (k, o) {
      var l = load(k);
      if (o.id) { l = l.map(function (x) { return String(x.id) === String(o.id) ? o : x; }); }
      else { o.id = Date.now(); l.push(o); }
      mem[k] = l; persist(k); return o;
    },
    remove: function (k, id) { mem[k] = load(k).filter(function (x) { return String(x.id) !== String(id); }); persist(k); },
    reset: function (k) { delete mem[k]; try { localStorage.removeItem('siakad_db_' + k); } catch (e) {} }
  };
})();
