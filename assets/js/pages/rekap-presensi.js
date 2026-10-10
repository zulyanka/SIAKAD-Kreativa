/* Skrip khusus halaman rekap-presensi */

  // Simple table interaction & micro-interactions
  document.addEventListener('DOMContentLoaded', () => {
    const masterCheck = document.getElementById('check-master');
    const studentChecks = document.querySelectorAll('.student-checkbox');
    const searchInput = document.getElementById('table-search');
    const tableRows = document.querySelectorAll('#attendance-rows tr');

    // Master checkbox toggle
    if (masterCheck) {
      masterCheck.addEventListener('change', (e) => {
        studentChecks.forEach(cb => cb.checked = e.target.checked);
      });
    }

    // Live search filter on table
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        const query = e.target.value.toLowerCase().trim();
        tableRows.forEach(row => {
          const text = row.innerText.toLowerCase();
          row.style.display = text.includes(query) ? '' : 'none';
        });
      });
    }

    // Export Feedback Simulation
    const btnExport = document.getElementById('btn-export-excel');
    if (btnExport) {
      btnExport.addEventListener('click', () => {
        const originalText = btnExport.innerHTML;
        btnExport.innerHTML = '<span class="material-symbols-outlined text-[18px] animate-spin">sync</span><span>Mengekspor...</span>';
        setTimeout(() => {
          btnExport.innerHTML = '<span class="material-symbols-outlined text-[18px] text-role-guru">check</span><span>Selesai Diunduh!</span>';
          setTimeout(() => {
            btnExport.innerHTML = originalText;
          }, 2000);
        }, 800);
      });
    }

    // WA Button Simulation
    const btnWA = document.getElementById('btn-send-wa');
    if (btnWA) {
      btnWA.addEventListener('click', () => {
        const checkedCount = document.querySelectorAll('.student-checkbox:checked').length;
        if (checkedCount === 0) {
          alert('Silakan pilih minimal satu siswa untuk mengirim notifikasi WhatsApp.');
        } else {
          alert(`Konfirmasi: Mengirim notifikasi presensi otomatis via WhatsApp Gateway SMPN Pamulang ke ${checkedCount} kontak orang tua/wali.`);
        }
      });
    }
  });
