/* Skrip khusus halaman login */

  function togglePasswordVisibility() {
    const pwd = document.getElementById('password-field');
    const icon = document.getElementById('eye-icon');
    if (!pwd || !icon) return;
    if (pwd.type === 'password') {
      pwd.type = 'text';
      icon.innerText = 'visibility_off';
    } else {
      pwd.type = 'password';
      icon.innerText = 'visibility';
    }
  }

  function selectRole(roleKey, btnElement, hintText, placeholderText) {
    const buttons = document.querySelectorAll('.role-tab');
    buttons.forEach(btn => {
      btn.className = 'role-tab flex flex-col items-center justify-center py-2.5 px-2 rounded-xl text-text-secondary hover:text-text-primary hover:bg-surface-card/60 font-label-md text-label-md transition-all';
    });

    btnElement.className = 'role-tab flex flex-col items-center justify-center py-2.5 px-2 rounded-xl bg-surface-card text-primary shadow-sm font-label-md text-label-md transition-all';

    const hint = document.getElementById('role-hint');
    if (hint) hint.innerText = hintText;

    const input = document.getElementById('user-identifier');
    if (input) input.placeholder = placeholderText;
  }

  function simulateLogin() {
    const btn = document.getElementById('btn-login');
    if (!btn) return;
    const origHTML = btn.innerHTML;
    btn.innerHTML = '<span class="material-symbols-outlined animate-spin text-xl">progress_activity</span><span>Memverifikasi...</span>';
    btn.disabled = true;

    setTimeout(() => {
      btn.innerHTML = '<span class="material-symbols-outlined text-xl">check_circle</span><span>Berhasil Masuk</span>';
      btn.classList.remove('bg-primary');
      btn.classList.add('bg-role-guru');
      setTimeout(() => {
        btn.innerHTML = origHTML;
        btn.disabled = false;
        btn.classList.remove('bg-role-guru');
        btn.classList.add('bg-primary');
      }, 1500);
    }, 1000);
  }



var __role='guru';
var DEMO={guru:['198507122010011002','guru123'],siswa:['0012345678','siswa123'],ortu:['081234567890','ortu123'],admin:['admin','admin123']};
function fillDemo(){var d=DEMO[__role];document.getElementById('user-identifier').value=d[0];document.getElementById('password-field').value=d[1];}
var _sel=selectRole;
selectRole=function(r,b,h,p){__role=r;_sel(r,b,h,p);fillDemo();};
simulateLogin=function(){
  var btn=document.getElementById('btn-login');
  btn.innerHTML='<span class="material-symbols-outlined animate-spin text-xl">progress_activity</span><span>Memverifikasi...</span>';btn.disabled=true;
  setTimeout(function(){btn.innerHTML='<span class="material-symbols-outlined text-xl">check_circle</span><span>Berhasil Masuk</span>';
    setTimeout(function(){__go(__role);},500);},800);
};
fillDemo();

var __D={admin:'dashboard-admin.html',guru:'dashboard-guru.html',siswa:'dashboard-siswa.html',ortu:'dashboard-siswa.html'};
function __go(r){try{localStorage.setItem('siakad_role',r);}catch(e){} location.href='pages/'+__D[r]+'?r='+r;}
