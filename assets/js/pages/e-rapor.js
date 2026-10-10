/* Skrip khusus halaman e-rapor */

  function selectStudent(name, nisn, score, predikat, status) {
    const previewName = document.getElementById('previewName');
    const previewNisn = document.getElementById('previewNisn');
    const previewNotes = document.getElementById('previewNotes');
    const paperDoc = document.getElementById('paperDoc');

    if (previewName && previewNisn) {
      previewName.textContent = name;
      previewNisn.textContent = '222307' + nisn.slice(-2) + ' / ' + nisn;
      
      if (status === 'review') {
        previewNotes.innerHTML = '&ldquo;Perlu ditingkatkan lagi kedisiplinan pengumpulan tugas portofolio mandiri. Potensi dasar sangat baik, namun membutuhkan fokus konsisten di paruh semester mendatang.&rdquo;';
      } else {
        previewNotes.innerHTML = `&ldquo;Ananda ${name.split(' ')[0]} memperlihatkan kesungguhan yang luar biasa dalam mengikuti pembelajaran intrakurikuler dan projek kolaboratif. Teruslah menjadi teladan kebaikan di lingkungan sekolah.&rdquo;`;
      }

      // Quick visual feedback blink
      paperDoc.classList.add('ring-2', 'ring-primary', 'transition-all');
      setTimeout(() => {
        paperDoc.classList.remove('ring-2', 'ring-primary');
      }, 350);
    }
  }

  document.getElementById('btnGenerateBulk')?.addEventListener('click', function() {
    const originalText = this.innerHTML;
    this.innerHTML = '<span class="material-symbols-outlined text-[18px] animate-spin">progress_activity</span><span>Memproses 36 E-Rapor...</span>';
    this.disabled = true;

    setTimeout(() => {
      this.innerHTML = '<span class="material-symbols-outlined text-[18px]">check_circle</span><span>Selesai Digenerate!</span>';
      this.classList.replace('bg-primary', 'bg-role-guru');
      setTimeout(() => {
        this.innerHTML = originalText;
        this.classList.replace('bg-role-guru', 'bg-primary');
        this.disabled = false;
      }, 2500);
    }, 1800);
  });
