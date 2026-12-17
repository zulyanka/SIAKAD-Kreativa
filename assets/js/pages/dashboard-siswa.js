/* Skrip khusus halaman dashboard-siswa */

    const btnUnduh = document.getElementById('btnUnduhRapor');
    if (btnUnduh) {
      btnUnduh.addEventListener('click', () => {
        const originalText = btnUnduh.innerHTML;
        btnUnduh.disabled = true;
        btnUnduh.innerHTML = '<span class="material-symbols-outlined text-base animate-spin">progress_activity</span><span>Memproses E-Rapor...</span>';
        
        setTimeout(() => {
          btnUnduh.innerHTML = '<span class="material-symbols-outlined text-base">task_alt</span><span>Rapor Terunduh!</span>';
          btnUnduh.classList.remove('bg-primary');
          btnUnduh.classList.add('bg-role-guru');
          
          setTimeout(() => {
            btnUnduh.innerHTML = originalText;
            btnUnduh.classList.remove('bg-role-guru');
            btnUnduh.classList.add('bg-primary');
            btnUnduh.disabled = false;
          }, 2500);
        }, 1200);
      });
    }
  