/* Skrip khusus halaman input-presensi */

  (function() {
    const markAllBtn = document.getElementById('mark-all-present-btn');
    if (markAllBtn) {
      markAllBtn.addEventListener('click', function() {
        const hadirRadios = document.querySelectorAll('input[type="radio"][value="hadir"]');
        hadirRadios.forEach(radio => {
          radio.checked = true;
        });
      });
    }

    const resetBtn = document.getElementById('reset-btn');
    if (resetBtn) {
      resetBtn.addEventListener('click', function() {
        const formRadios = document.querySelectorAll('input[type="radio"]');
        formRadios.forEach(r => r.checked = false);
        const defaults = ['att_00123456', 'att_00123457', 'att_00123460', 'att_00123461'];
        defaults.forEach(name => {
          const el = document.querySelector(`input[name="${name}"][value="hadir"]`);
          if (el) el.checked = true;
        });
        const sakit = document.querySelector('input[name="att_00123458"][value="sakit"]');
        if (sakit) sakit.checked = true;
        const izin = document.querySelector('input[name="att_00123459"][value="izin"]');
        if (izin) izin.checked = true;
        const alpa = document.querySelector('input[name="att_00123462"][value="alpa"]');
        if (alpa) alpa.checked = true;
      });
    }

    const saveBtn = document.getElementById('save-presensi-btn');
    const modal = document.getElementById('global-confirmation-modal');
    if (saveBtn && modal) {
      saveBtn.addEventListener('click', function() {
        modal.classList.remove('hidden');
      });
      const modalCancel = modal.querySelector('button:first-of-type');
      if (modalCancel) {
        modalCancel.addEventListener('click', function() {
          modal.classList.add('hidden');
        });
      }
      const modalConfirm = modal.querySelector('button:last-of-type');
      if (modalConfirm) {
        modalConfirm.addEventListener('click', function() {
          modal.classList.add('hidden');
        });
      }
    }
  })();
