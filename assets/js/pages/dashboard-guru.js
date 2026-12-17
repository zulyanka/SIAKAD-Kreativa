/* Skrip khusus halaman dashboard-guru */

  // Simple micro-interaction for active time display
  function updateClock() {
    const clockEl = document.getElementById('live-clock');
    if (!clockEl) return;
    const now = new Date();
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    clockEl.textContent = `${hours}:${minutes} WIB`;
  }
  setInterval(updateClock, 30000);
