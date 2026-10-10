/* Skrip khusus halaman penilaian */

  (function() {
    const tableBody = document.getElementById('grade-spreadsheet-body');
    if (!tableBody) return;

    function recalculateRow(row) {
      const inputs = row.querySelectorAll('input[type="number"]');
      if (inputs.length < 6) return;

      const t1 = parseFloat(inputs[0].value) || 0;
      const t2 = parseFloat(inputs[1].value) || 0;
      const t3 = parseFloat(inputs[2].value) || 0;
      const k1 = parseFloat(inputs[3].value) || 0;
      const uts = parseFloat(inputs[4].value) || 0;
      const uas = parseFloat(inputs[5].value) || 0;

      const avgTugas = (t1 + t2 + t3) / 3;
      const finalGrade = (avgTugas * 0.3) + (k1 * 0.1) + (uts * 0.3) + (uas * 0.3);
      const rounded = finalGrade.toFixed(1);

      const naCell = row.cells[8].querySelector('span');
      const predikatCell = row.cells[9].querySelector('span');
      const statusCell = row.cells[10].querySelector('span');

      if (naCell) naCell.textContent = rounded;

      let predikat = 'D (Kurang)';
      let predClass = 'bg-error-container text-error';
      if (finalGrade >= 85) {
        predikat = 'A (Sangat Baik)';
        predClass = 'bg-role-guru-surface text-role-guru';
      } else if (finalGrade >= 75) {
        predikat = 'B (Baik)';
        predClass = 'bg-primary-surface text-primary';
      } else if (finalGrade >= 65) {
        predikat = 'C (Cukup)';
        predClass = 'bg-role-ortu-surface text-role-ortu';
      }

      if (predikatCell) {
        predikatCell.className = `inline-flex items-center px-2 py-0.5 rounded font-bold text-label-md text-label-md ${predClass}`;
        predikatCell.textContent = predikat;
      }

      if (statusCell) {
        if (finalGrade >= 75) {
          statusCell.className = 'inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-role-guru-surface text-role-guru font-label-sm text-label-sm font-semibold';
          statusCell.innerHTML = '<span class="material-symbols-outlined text-[14px]">check_circle</span> Tercapai';
          row.classList.remove('bg-error-container/20');
        } else {
          statusCell.className = 'inline-flex items-center gap-1 px-3 py-1 rounded-full bg-error-container text-error font-label-sm text-label-sm font-semibold';
          statusCell.innerHTML = '<span class="material-symbols-outlined text-[14px]">warning</span> Perlu Remedial UTS';
          row.classList.add('bg-error-container/20');
        }
      }
    }

    tableBody.addEventListener('input', function(e) {
      if (e.target && e.target.matches('input[type="number"]')) {
        let val = parseFloat(e.target.value);
        if (val > 100) e.target.value = 100;
        if (val < 0) e.target.value = 0;
        const row = e.target.closest('tr');
        if (row) recalculateRow(row);
      }
    });

    tableBody.addEventListener('keydown', function(e) {
      if (!e.target.matches('input[type="number"]')) return;
      const inputs = Array.from(tableBody.querySelectorAll('input[type="number"]'));
      const index = inputs.indexOf(e.target);

      if (e.key === 'Enter') {
        e.preventDefault();
        const nextInput = inputs[index + 6] || inputs[index + 1];
        if (nextInput) nextInput.focus();
      } else if (e.key === 'ArrowRight' && e.target.selectionStart === e.target.value.length) {
        if (inputs[index + 1]) inputs[index + 1].focus();
      } else if (e.key === 'ArrowLeft' && e.target.selectionStart === 0) {
        if (inputs[index - 1]) inputs[index - 1].focus();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (inputs[index + 6]) inputs[index + 6].focus();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (inputs[index - 6]) inputs[index - 6].focus();
      }
    });
  })();
