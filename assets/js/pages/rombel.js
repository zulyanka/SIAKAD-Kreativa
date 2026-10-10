/* Skrip khusus halaman rombel */

    function toggleMappingModal(show) {
      const modal = document.getElementById('mapping-modal');
      if (modal) {
        if (show) {
          modal.classList.remove('hidden');
          modal.classList.add('flex');
        } else {
          modal.classList.add('hidden');
          modal.classList.remove('flex');
        }
      }
    }

    function autoDistributeAlert() {
      const confirmed = confirm("Sistem akan secara otomatis mendistribusikan 5 siswa belum terpetakan ke rombel yang masih memiliki kuota kosong secara merata berdasarkan perimbangan gender dan prestasi. Lanjutkan?");
      if (confirmed) {
        alert("Distribusi otomatis berhasil dijalankan! Semua 1.247 siswa kini telah terpetakan ke dalam rombel.");
      }
    }
  