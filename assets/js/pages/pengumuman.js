/* Skrip khusus halaman pengumuman */

  // Tab switching logic for visual active states
  const tabs = document.querySelectorAll('.category-tab');
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => {
        t.classList.remove('bg-primary', 'text-on-primary', 'shadow-sm');
        t.classList.add('bg-surface-container-lowest', 'text-on-surface-variant');
      });
      tab.classList.add('bg-primary', 'text-on-primary', 'shadow-sm');
      tab.classList.remove('bg-surface-container-lowest', 'text-on-surface-variant');
    });
  });

  // Focus and Highlight Composer helper
  function focusComposer() {
    const composer = document.getElementById('composerCard');
    const inputTitle = document.getElementById('postTitle');
    if (composer && inputTitle) {
      composer.scrollIntoView({ behavior: 'smooth', block: 'start' });
      inputTitle.focus();
      composer.classList.add('ring-2', 'ring-primary');
      setTimeout(() => {
        composer.classList.remove('ring-2', 'ring-primary');
      }, 1500);
    }
  }

  // Toast notifier helper
  function triggerToast(title, message) {
    const toast = document.getElementById('toastAlert');
    const tTitle = document.getElementById('toastTitle');
    const tMsg = document.getElementById('toastMessage');
    
    tTitle.textContent = title;
    tMsg.textContent = message;

    toast.classList.remove('translate-y-24', 'opacity-0');
    toast.classList.add('translate-y-0', 'opacity-100');

    setTimeout(() => {
      toast.classList.add('translate-y-24', 'opacity-0');
      toast.classList.remove('translate-y-0', 'opacity-100');
    }, 3800);
  }

  // Form actions
  function saveDraftNotification() {
    triggerToast('Draf Tersimpan', 'Maklumat disimpan di folder draf pribadi Anda.');
  }

  function publishAnnouncement() {
    const title = document.getElementById('postTitle').value;
    triggerToast('Siaran Berhasil!', `"${title.substring(0, 30)}..." telah aktif & disiarkan ke antrean WA.`);
  }

  // Live quick search demonstration filter
  const searchInput = document.getElementById('searchInput');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      const term = e.target.value.toLowerCase();
      const cards = document.querySelectorAll('.lg\\:col-span-7 .rounded-xl');
      cards.forEach(card => {
        const text = card.textContent.toLowerCase();
        if (text.includes(term) || term === '') {
          card.style.display = 'block';
        } else {
          card.style.display = 'none';
        }
      });
    });
  }
