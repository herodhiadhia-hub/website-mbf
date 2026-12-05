// ★ GANTI LINK MENU DI SINI (berlaku untuk halaman daftar dan halaman penjelasan) ★
(function () {
  var NAVBAR =
    '<div class="site-shell"><header class="topbar"><nav class="mbi-navbar">' +
      '<a href="homepage.html" class="nav-logo-btn" aria-label="MBF, ke beranda">' +
        '<img src="assets/logo-mbf18.png" alt="Logo MBI Big Fair" style="height:36px;width:36px;border-radius:50%;object-fit:cover;">' +
        '<span class="nav-brand-text">Mbi Big Fair</span>' +
      '</a>' +
      '<div class="nav-pill-container" id="navPill">' +
        '<div class="nav-indicator" id="navIndicator"></div>' +
        '<a href="homepage.html" class="nav-item">Home</a>' +
        '<a href="lomba-list.html" class="nav-item active">Lomba</a>' +
        '<a href="sub-event-page.html" class="nav-item">Sub Event</a>' +
        '<a href="galang-ceria.html" class="nav-item">Galcer</a>' +
        '<a href="grand-prize.html" class="nav-item">Grand Prize</a>' +
        '<a href="registration.html" class="nav-item">Daftar</a>' +
      '</div>' +
      '<a href="grand-prize.html" class="nav-profile-btn" id="navProfileBtn" aria-label="Halaman Profil">' +
        '<svg id="profileDefaultIcon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
          '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle>' +
        '</svg>' +
        '<img id="profileAvatarImg" src="" alt="Foto Profil" style="display:none">' +
      '</a>' +
    '</nav></header></div>';

  document.body.insertAdjacentHTML("afterbegin", NAVBAR);
})();