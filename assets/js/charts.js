/* Grafik dashboard – Chart.js */
(function () {
  if (typeof Chart === 'undefined') return;
  Chart.defaults.font.family = '"Plus Jakarta Sans", Inter, sans-serif';
  Chart.defaults.color = '#64748b';
  var C = { indigo: '#4f46e5', sky: '#0ea5e9', green: '#10b981', amber: '#f59e0b', red: '#ef4444' };
  function mk(id, cfg) { var el = document.getElementById(id); if (el) new Chart(el, cfg); }
  var opt = { responsive: true, maintainAspectRatio: false };
  mk('chartKehadiran', { type: 'line', data: { labels: ['Jul', 'Agu', 'Sep', 'Okt'], datasets: [
      { label: 'Kelas X', data: [95.1, 94.6, 93.9, 94.2], borderColor: C.green, backgroundColor: C.green, tension: .35 },
      { label: 'Kelas XI', data: [93.2, 92.8, 92.1, 91.8], borderColor: C.indigo, backgroundColor: C.indigo, tension: .35 },
      { label: 'Kelas XII', data: [90.4, 89.9, 90.8, 91.2], borderColor: C.amber, backgroundColor: C.amber, tension: .35 }] },
    options: Object.assign({ scales: { y: { min: 85, max: 100, ticks: { callback: function (v) { return v + '%'; } } } } }, opt) });
  mk('chartSPP', { type: 'doughnut', data: { labels: ['Lunas', 'Menunggu', 'Menunggak'], datasets: [{ data: [87, 8, 5], backgroundColor: [C.green, C.amber, C.red], borderWidth: 0 }] },
    options: Object.assign({ cutout: '68%', plugins: { legend: { position: 'bottom' } } }, opt) });
  mk('chartNilaiKelas', { type: 'bar', data: { labels: ['IX-A', 'IX-B', 'IX-C', 'IX-D'], datasets: [{ label: 'Rata-rata nilai', data: [82, 79, 84, 77], backgroundColor: C.indigo, borderRadius: 8 },
      { label: 'KKM', data: [75, 75, 75, 75], type: 'line', borderColor: C.red, borderDash: [6, 4], pointRadius: 0 }] },
    options: Object.assign({ scales: { y: { min: 60, max: 100 } } }, opt) });
  var ns = document.getElementById('chartNilaiSiswa');
  if (ns) mk('chartNilaiSiswa', { type: 'bar', data: { labels: JSON.parse(ns.dataset.labels), datasets: [{ label: 'Nilai', data: JSON.parse(ns.dataset.values), backgroundColor: C.indigo, borderRadius: 8 },
      { label: 'KKM 75', data: JSON.parse(ns.dataset.labels).map(function () { return 75; }), type: 'line', borderColor: C.red, borderDash: [6, 4], pointRadius: 0 }] },
    options: Object.assign({ scales: { y: { min: 50, max: 100 } } }, opt) });
})();
