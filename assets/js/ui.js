/* UI kit bersama: toast, modal, form-modal, progress, unduh berkas, file picker, dropdown */
(function () {
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  function toast(msg) {
    if (window.SIAKAD && SIAKAD.toast) return SIAKAD.toast(msg);
    var t = document.createElement('div'); t.className = 'sk-toast'; t.textContent = msg; document.body.appendChild(t); setTimeout(function () { t.remove(); }, 2600);
  }
  /* o: {title, html, ok, cancel(false=sembunyikan), danger, wide, onOk(box)->false agar tetap terbuka, onOpen(box)} */
  function modal(o) {
    var m = document.createElement('div'); m.className = 'sk-modal'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true');
    m.innerHTML = '<div class="sk-modal-box' + (o.wide ? ' sk-wide' : '') + '"><h3>' + o.title + '</h3><div class="sk-modal-body">' + (o.html || '') + '</div><div class="sk-modal-act">' +
      (o.cancel === false ? '' : '<button type="button" class="sk-btn" data-x="no">' + (o.cancel || 'Batal') + '</button>') +
      (o.ok === false ? '' : '<button type="button" class="sk-btn ' + (o.danger ? 'sk-btn-danger' : 'sk-btn-primary') + '" data-x="ok">' + (o.ok || 'OK') + '</button>') + '</div></div>';
    var box = m.firstChild;
    function close() { m.remove(); document.removeEventListener('keydown', onKey); }
    function onKey(e) { if (e.key === 'Escape') close(); }
    m.addEventListener('click', function (e) {
      var x = e.target.closest && e.target.closest('[data-x]'); x = x ? x.dataset.x : (e.target === m ? 'no' : '');
      if (x === 'ok') { if (!o.onOk || o.onOk(box) !== false) close(); } else if (x === 'no') close();
    });
    document.addEventListener('keydown', onKey); document.body.appendChild(m);
    var f = box.querySelector('input,select,textarea'); if (f) f.focus();
    if (o.onOpen) o.onOpen(box, close);
    return { close: close, box: box };
  }
  function confirmBox(o) { return modal({ title: o.title, html: '<p>' + (o.message || '') + '</p>', ok: o.okText || 'Ya, lanjutkan', danger: o.danger, onOk: o.onOk }); }
  /* field: {name,label,type(text|number|date|time|select|textarea),options,value,required,placeholder,full} */
  function fields(list) {
    return '<div class="sk-grid">' + list.map(function (f) {
      var v = f.value == null ? '' : f.value, id = 'f_' + f.name, inp;
      if (f.type === 'select') inp = '<select name="' + f.name + '" id="' + id + '">' + f.options.map(function (o) { var val = typeof o === 'object' ? o.value : o, lab = typeof o === 'object' ? o.label : o; return '<option value="' + esc(val) + '"' + (String(val) === String(v) ? ' selected' : '') + '>' + esc(lab) + '</option>'; }).join('') + '</select>';
      else if (f.type === 'textarea') inp = '<textarea name="' + f.name + '" id="' + id + '" rows="4" placeholder="' + esc(f.placeholder || '') + '">' + esc(v) + '</textarea>';
      else inp = '<input name="' + f.name + '" id="' + id + '" type="' + (f.type || 'text') + '" value="' + esc(v) + '" placeholder="' + esc(f.placeholder || '') + '" autocomplete="off">';
      return '<div class="sk-field' + (f.full || f.type === 'textarea' ? ' sk-full' : '') + '"><label for="' + id + '">' + esc(f.label) + (f.required ? ' *' : '') + '</label>' + inp + '<p class="sk-err">' + esc(f.msg || 'Wajib diisi.') + '</p></div>';
    }).join('') + '</div>';
  }
  function values(box) { var o = {}; box.querySelectorAll('[name]').forEach(function (e) { o[e.name] = e.type === 'checkbox' ? e.checked : e.value.trim(); }); return o; }
  function validate(box, req) {
    var ok = true;
    box.querySelectorAll('.sk-field').forEach(function (w) { var e = w.querySelector('[name]'), bad = req.indexOf(e.name) > -1 && !e.value.trim(); w.classList.toggle('invalid', bad); if (bad) ok = false; });
    return ok;
  }
  /* o: {title, fields, ok, wide, intro, onSave(values,box)->false agar tetap terbuka} */
  function formModal(o) {
    var req = o.fields.filter(function (f) { return f.required; }).map(function (f) { return f.name; });
    return modal({ title: o.title, wide: o.wide, ok: o.ok || 'Simpan', html: (o.intro ? '<p>' + o.intro + '</p>' : '') + fields(o.fields),
      onOk: function (box) { if (!validate(box, req)) return false; return o.onSave(values(box), box); } });
  }
  function progress(o) {
    var steps = o.steps || ['Memproses…'], i = 0;
    var m = modal({ title: o.title, ok: false, cancel: false, html: '<p class="sk-step">' + steps[0] + '</p><div class="sk-bar"><i></i></div>' });
    var bar = m.box.querySelector('.sk-bar i'), st = m.box.querySelector('.sk-step'), n = 0;
    var t = setInterval(function () {
      n += 4; bar.style.width = n + '%'; var k = Math.min(steps.length - 1, Math.floor(n / (100 / steps.length))); if (k !== i) { i = k; st.textContent = steps[k]; }
      if (n >= 100) { clearInterval(t); setTimeout(function () { m.close(); if (o.done) toast(o.done); if (o.onDone) o.onDone(); }, 200); }
    }, 55);
  }
  function download(name, content, mime) {
    var a = document.createElement('a'), u = URL.createObjectURL(new Blob([content], { type: mime || 'text/plain' }));
    a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 1000);
  }
  function pick(accept, cb) {
    var i = document.createElement('input'); i.type = 'file'; i.accept = accept || ''; i.style.display = 'none';
    i.addEventListener('change', function () { if (i.files[0]) cb(i.files[0]); i.remove(); }); document.body.appendChild(i); i.click();
  }
  var openDrop;
  function dropdown(anchor, html, onMount) {
    if (openDrop) { openDrop.remove(); openDrop = null; }
    var d = document.createElement('div'); d.className = 'sk-drop'; d.innerHTML = html; document.body.appendChild(d);
    var r = anchor.getBoundingClientRect(), w = d.offsetWidth; d.style.top = (r.bottom + 8) + 'px'; d.style.left = Math.max(8, Math.min(window.innerWidth - w - 8, r.right - w)) + 'px';
    openDrop = d; if (onMount) onMount(d, function () { d.remove(); openDrop = null; });
    setTimeout(function () { document.addEventListener('click', function off(e) { if (!d.contains(e.target)) { d.remove(); openDrop = null; document.removeEventListener('click', off); } }); }, 0);
    return d;
  }
  window.alert = function (msg) { modal({ title: 'Informasi', html: '<p>' + esc(msg) + '</p>', cancel: false, ok: 'Mengerti' }); };
  window.UI = { esc: esc, toast: toast, modal: modal, confirm: confirmBox, fields: fields, values: values, validate: validate, formModal: formModal, progress: progress, download: download, pick: pick, dropdown: dropdown };
})();
