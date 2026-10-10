/* Skrip khusus halaman penjadwalan */

  document.addEventListener('DOMContentLoaded', () => {
    const tableCells = document.querySelectorAll('tbody td > div');
    tableCells.forEach(cell => {
      cell.addEventListener('mouseenter', () => {
        cell.classList.add('ring-2', 'ring-primary-container/20');
      });
      cell.addEventListener('mouseleave', () => {
        cell.classList.remove('ring-2', 'ring-primary-container/20');
      });
    });
  });
