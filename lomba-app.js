(function () {
  // ===== Gabung data lomba dengan nilai bawaan =====
  var DAFTAR = LOMBA.map(function (x) { return Object.assign({}, LOMBA_DEFAULT, x); });
  var halaman = document.body.dataset.halaman;

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  }

  // ==========================================================
  // NAVBAR + FOOTER (satu tempat untuk semua halaman lomba)
  // ★ GANTI LINK MENU / SOSIAL MEDIA DI SINI ★
  // ==========================================================
  var NAVBAR =
    '<nav class="mbi-navbar">' +
      '<a href="homepage.html" class="nav-logo-btn" aria-label="MBF, ke beranda">' +
        '<img src="assets/13.png" alt="Logo MBI Big Fair" style="height:36px;width:36px;border-radius:50%;object-fit:cover;">' +
        '<span class="nav-brand-text">Mbi Big Fair</span>' +
      '</a>' +
      '<div class="nav-pill-container" id="navPill">' +
        '<div class="nav-indicator" id="navIndicator"></div>' +
        '<a href="homepage.html" class="nav-item">Home</a>' +
        '<a href="lomba-list.html" class="nav-item active">Lomba</a>' +
        '<a href="sub-event-page.html" class="nav-item">Sub Event</a>' +
        '<a href="galang-ceria.html" class="nav-item">Galcer</a>' +
        '<a href="grand-prize.html" class="nav-item">Grand Prize</a>' +
        '<a href="Daftar%20FIX/login.html" class="nav-item">Daftar</a>' +
      '</div>' +
      '<a href="grand-prize.html" class="nav-profile-btn" aria-label="Halaman Profil">' +
        '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
          '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle>' +
        '</svg>' +
      '</a>' +
    '</nav>';

  var FOOTER =
    '<footer class="site-footer"><div class="footer-wrapper">' +
      '<div class="footer-brand-row">' +
        '<img src="assets/13.png" alt="Logo MBI Big Fair" class="footer-logo" onerror="this.style.display=\'none\'">' +
        '<h2 class="footer-title">MBI BIG FAIR 2027</h2>' +
      '</div>' +
      '<div class="footer-tagline">' +
        '<p>BENTANG PESONA BUANA, GITA SEMESTA MERAJUT ASA</p>' +
        '<p>"MAHADHIPA AKSARAYA"</p>' +
        '<p>MAU MBI AMANATUL UMMAH</p>' +
      '</div>' +
      '<div class="footer-socials">' +
        '<a href="https://instagram.com/" target="_blank" rel="noopener noreferrer" aria-label="Instagram">' +
          '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line></svg></a>' +
        '<a href="https://tiktok.com/" target="_blank" rel="noopener noreferrer" aria-label="TikTok">' +
          '<svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor"><path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"/></svg></a>' +
        '<a href="https://youtube.com/" target="_blank" rel="noopener noreferrer" aria-label="YouTube">' +
          '<svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg></a>' +
        '<a href="mailto:emailkamu@gmail.com" aria-label="Email">' +
          '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg></a>' +
      '</div>' +
    '</div></footer>';

  document.body.insertAdjacentHTML("afterbegin", NAVBAR);
  document.body.insertAdjacentHTML("beforeend", FOOTER);

  // ===== Bubble navbar: ikut kursor, kembali ke menu aktif saat kursor pergi =====
  var pill = document.getElementById("navPill");
  var indikator = document.getElementById("navIndicator");
  var items = pill.querySelectorAll(".nav-item");
  function geser(e) {
    if (!e) return;
    indikator.style.width = e.offsetWidth + "px";
    indikator.style.transform = "translateX(" + e.offsetLeft + "px)";
  }
  function aktif() { return pill.querySelector(".nav-item.active"); }
  items.forEach(function (it) { it.addEventListener("mouseenter", function () { geser(it); }); });
  pill.addEventListener("mouseleave", function () { geser(aktif()); });
  window.addEventListener("resize", function () { geser(aktif()); });
  setTimeout(function () { geser(aktif()); }, 100);

  // ==========================================================
  // HALAMAN DAFTAR: buat kartu tiap lomba
  // ==========================================================
  if (halaman === "daftar") {
    var grid = document.getElementById("daftarLomba");
    DAFTAR.forEach(function (d) {
      var a = el("a", "lb__card");
      a.href = "competition-detail.html?id=" + encodeURIComponent(d.id);

      var img = el("img", "lb__logo");
      img.src = d.logo; img.alt = "Logo " + d.nama;
      img.onerror = function () { this.style.visibility = "hidden"; };

      a.appendChild(img);
      a.appendChild(el("h3", "lb__nama", d.nama));
      a.appendChild(el("p", "lb__kepanjangan", d.kepanjangan));
      a.appendChild(el("p", "lb__ringkas", d.ringkas));
      a.appendChild(el("span", "lb__lihat", "Lihat penjelasan →"));
      grid.appendChild(a);
    });
  }

  // ==========================================================
  // HALAMAN DETAIL: isi dari data berdasarkan ?id=...
  // ==========================================================
  if (halaman === "detail") {
    var isi = document.getElementById("isiDetail");
    var id = new URLSearchParams(location.search).get("id");
    var idx = DAFTAR.findIndex(function (x) { return x.id === id; });
    var kotak = el("div", "dt__kotak");
    isi.appendChild(kotak);

    var kembali = el("a", "dt__kembali", "← Semua lomba");
    kembali.href = "lomba-list.html";
    kotak.appendChild(kembali);

    if (idx < 0) {
      kotak.appendChild(el("h1", "dt__nama", "Lomba tidak ditemukan"));
      kotak.appendChild(el("p", "", "Silakan pilih lomba dari halaman daftar lomba."));
    } else {
      var d = DAFTAR[idx];
      document.title = d.nama + " – Lomba MBF";

      // kepala
      var kepala = el("div", "dt__kepala");
      var logo = el("img", "lb__logo");
      logo.src = d.logo; logo.alt = "Logo " + d.nama;
      logo.onerror = function () { this.style.display = "none"; };
      kepala.appendChild(logo);
      kepala.appendChild(el("h1", "dt__nama", d.nama));
      kepala.appendChild(el("p", "dt__kepanjangan", d.kepanjangan));
      kotak.appendChild(kepala);

      // info singkat
      var info = el("dl", "dt__info");
      [["Tanggal", d.tanggal], ["Tempat", d.tempat], ["Peserta", d.peserta], ["Biaya", d.biaya]].forEach(function (p) {
        var b = el("div");
        b.appendChild(el("dt", "", p[0]));
        b.appendChild(el("dd", "", p[1]));
        info.appendChild(b);
      });
      kotak.appendChild(info);

      // bagian teks & daftar (bagian kosong otomatis tidak ditampilkan)
      function teks(judul, paragraf) {
        if (!paragraf || !paragraf.length) return;
        kotak.appendChild(el("h2", "", judul));
        paragraf.forEach(function (t) { kotak.appendChild(el("p", "", t)); });
      }
      function daftar(judul, butir) {
        if (!butir || !butir.length) return;
        kotak.appendChild(el("h2", "", judul));
        var ul = el("ul");
        butir.forEach(function (t) { ul.appendChild(el("li", "", t)); });
        kotak.appendChild(ul);
      }
      teks("Tentang lomba", d.deskripsi);
      daftar("Babak lomba", d.babak);
      daftar("Aspek penilaian", d.penilaian);
      daftar("Syarat & ketentuan", d.syarat);

      // tombol
      var tombol = el("div", "dt__tombol");
      var btnDaftar = el("a", "dt__btn", "Daftar lomba ini");
      btnDaftar.href = d.daftar;
      tombol.appendChild(btnDaftar);
      if (d.guidebook) {
        var btnGuide = el("a", "dt__btn dt__btn--kedua", "Guide Book");
        btnGuide.href = d.guidebook; btnGuide.target = "_blank"; btnGuide.rel = "noopener";
        tombol.appendChild(btnGuide);
      }
      kotak.appendChild(tombol);

      // lomba sebelumnya / berikutnya
      var lain = el("div", "dt__lain");
      var prev = DAFTAR[idx - 1], next = DAFTAR[idx + 1];
      var kiri = el("a", "", prev ? "← " + prev.nama : "");
      var kanan = el("a", "", next ? next.nama + " →" : "");
      if (prev) kiri.href = "competition-detail.html?id=" + encodeURIComponent(prev.id);
      if (next) kanan.href = "competition-detail.html?id=" + encodeURIComponent(next.id);
      lain.appendChild(kiri); lain.appendChild(kanan);
      kotak.appendChild(lain);
    }
  }

  // ==========================================================
  // Efek miring kartu saat kursor di atasnya (sama seperti sub event)
  // ==========================================================
  var bisaHover = matchMedia("(hover: hover) and (pointer: fine)").matches;
  var kurangiGerak = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (bisaHover && !kurangiGerak) {
    document.querySelectorAll(".lb__card").forEach(function (card) {
      card.addEventListener("pointermove", function (e) {
        var r = card.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5;
        var y = (e.clientY - r.top) / r.height - 0.5;
        card.style.setProperty("--ry", (x * 20) + "deg");
        card.style.setProperty("--rx", (-y * 20) + "deg");
        card.classList.add("is-tilting");
      });
      card.addEventListener("pointerleave", function () {
        card.classList.remove("is-tilting");
        card.style.setProperty("--rx", "0deg");
        card.style.setProperty("--ry", "0deg");
      });
    });
  }

  // ==========================================================
  // Efek muncul saat discroll
  // ==========================================================
  var target = [].slice.call(document.querySelectorAll(".lb__judul, .lb__sub, .lb__card, .dt__kotak, .footer-wrapper > *"));
  if (!kurangiGerak && "IntersectionObserver" in window) {
    target.forEach(function (e, i) {
      e.classList.add("pop-up");
      e.style.setProperty("--pop-delay", (i % 5) * 70 + "ms");
      // setelah selesai muncul, lepas kelasnya supaya tidak mengganggu efek miring
      e.addEventListener("transitionend", function (ev) {
        if (ev.target !== e || ev.propertyName !== "opacity" || !e.classList.contains("pop-up-visible")) return;
        e.classList.remove("pop-up", "pop-up-visible");
        e.style.removeProperty("--pop-delay");
      });
    });
    var obs = new IntersectionObserver(function (entries, o) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add("pop-up-visible");
        o.unobserve(en.target);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    target.forEach(function (e) { obs.observe(e); });
  }
})();