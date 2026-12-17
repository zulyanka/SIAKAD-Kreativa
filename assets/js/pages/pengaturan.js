/* Skrip khusus halaman pengaturan */

  (function() {
    const saveBtn = document.getElementById('saveChangesBtn');
    if (saveBtn) {
      saveBtn.addEventListener('click', function() {
        const originalText = saveBtn.innerHTML;
        saveBtn.innerHTML = '<span class="material-symbols-outlined text-[18px] animate-spin">refresh</span> Menyimpan Data...';
        saveBtn.disabled = true;
        
        setTimeout(() => {
          saveBtn.innerHTML = '<span class="material-symbols-outlined text-[18px]">done_all</span> Berhasil Disimpan!';
          saveBtn.classList.remove('bg-primary-container');
          saveBtn.classList.add('bg-role-guru');
          
          setTimeout(() => {
            saveBtn.innerHTML = originalText;
            saveBtn.classList.remove('bg-role-guru');
            saveBtn.classList.add('bg-primary-container');
            saveBtn.disabled = false;
          }, 2000);
        }, 900);
      });
    }
  })();
