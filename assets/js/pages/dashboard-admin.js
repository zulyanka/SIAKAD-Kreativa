/* Skrip khusus halaman dashboard-admin */

  // Simple micro-interaction for quick refresh / state indicator
  document.addEventListener('DOMContentLoaded', () => {
    const syncButton = Array.from(document.querySelectorAll('button')).find(b=>/sync/.test(b.textContent));
    if (syncButton) {
      syncButton.addEventListener('click', () => {
        const icon = syncButton.querySelector('.material-symbols-outlined');
        if (icon) {
          icon.classList.add('animate-spin');
          setTimeout(() => {
            icon.classList.remove('animate-spin');
          }, 1200);
        }
      });
    }
  });
