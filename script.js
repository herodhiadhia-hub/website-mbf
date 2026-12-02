document.addEventListener("DOMContentLoaded", () => {
  const navItems = document.querySelectorAll(".nav-item");
  const indicator = document.getElementById("navIndicator");
  let isClicking = false;

  // Fungsi memindahkan bubble putih & menyesuaikan lebarnya
  function moveIndicator(element) {
    if (!element || !indicator) return;
    indicator.style.width = `${element.offsetWidth}px`;
    indicator.style.transform = `translateX(${element.offsetLeft}px)`;
  }

  // Fungsi menyetel item menu mana yang aktif
  function setActiveItem(element) {
    if (!element) return;
    navItems.forEach((nav) => nav.classList.remove("active"));
    element.classList.add("active");
    moveIndicator(element);
  }

  // 1. Posisikan bubble ke menu aktif saat halaman baru dibuka
  const initialActive = document.querySelector(".nav-item.active");
  if (initialActive) {
    setTimeout(() => moveIndicator(initialActive), 100);
  }

  // 2. Bubble mutlak mengikuti kursor (hover) & tetap diam di menu terakhir
  navItems.forEach((item) => {
    item.addEventListener("mouseenter", () => {
      setActiveItem(item);
    });

    item.addEventListener("click", () => {
      isClicking = true;
      setActiveItem(item);

      // Beri jeda agar tidak bentrok dengan deteksi scroll
      setTimeout(() => {
        isClicking = false;
      }, 800);
    });
  });

  // 3. Geser bubble otomatis hanya saat halaman benar-benar di-scroll
  window.addEventListener("scroll", () => {
    if (isClicking) return;

    let currentSectionId = "";
    navItems.forEach((item) => {
      const targetId = item.getAttribute("href");
      if (targetId && targetId.startsWith("#")) {
        const section = document.querySelector(targetId);
        if (section) {
          const sectionTop = section.offsetTop - 150;
          if (window.scrollY >= sectionTop) {
            currentSectionId = targetId;
          }
        }
      }
    });

    if (currentSectionId) {
      navItems.forEach((item) => {
        if (item.getAttribute("href") === currentSectionId) {
          setActiveItem(item);
        }
      });
    }
  });

  // 4. Sesuaikan ulang posisi bubble jika ukuran layar diubah
  window.addEventListener("resize", () => {
    const currentActive = document.querySelector(".nav-item.active");
    moveIndicator(currentActive);
  });
});

(() => {
  const JUMLAH = 7;

  // buat canvas otomatis
  const canvas = document.createElement("canvas");
  canvas.style.cssText =
    "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:99999;";
  document.body.appendChild(canvas);
  document.documentElement.style.cursor = "none";
  document.body.style.cursor = "none";

  const ctx = canvas.getContext("2d");
  let w, h, dpr;
  const mouse = { x: innerWidth / 2, y: innerHeight / 2 };

  function resize() {
    dpr = window.devicePixelRatio || 1;
    w = innerWidth;
    h = innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  addEventListener("resize", resize);

  function gerak(e) {
    const t = e.touches ? e.touches[0] : e;
    mouse.x = t.clientX;
    mouse.y = t.clientY;
  }
  addEventListener("mousemove", gerak);
  addEventListener("touchmove", gerak, { passive: true });
  addEventListener("touchstart", gerak, { passive: true });

  const kunang = Array.from({ length: JUMLAH }, () => ({
    x: Math.random() * w,
    y: Math.random() * h,
    vx: 0,
    vy: 0,
    r: 1.5 + Math.random() * 2.5,
    jarak: 20 + Math.random() * 90,
    sudut: Math.random() * Math.PI * 2,
    kecepatanSudut:
      (Math.random() * 0.02 + 0.005) * (Math.random() < 0.5 ? -1 : 1),
    tarik: 0.004 + Math.random() * 0.01,
    fase: Math.random() * Math.PI * 2,
    kedip: 0.02 + Math.random() * 0.03,
    hue: 60 + Math.random() * 30,
  }));

  function frame() {
    ctx.clearRect(0, 0, w, h);
    ctx.globalCompositeOperation = "lighter";

    for (const k of kunang) {
      k.sudut += k.kecepatanSudut;
      k.fase += k.kedip;

      const tx = mouse.x + Math.cos(k.sudut) * k.jarak;
      const ty = mouse.y + Math.sin(k.sudut * 1.3) * k.jarak;

      k.vx += (tx - k.x) * k.tarik + (Math.random() - 0.5) * 0.15;
      k.vy += (ty - k.y) * k.tarik + (Math.random() - 0.5) * 0.15;
      k.vx *= 0.94;
      k.vy *= 0.94;
      k.x += k.vx;
      k.y += k.vy;

      const terang = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(k.fase));
      const R = k.r * 8;
      const g = ctx.createRadialGradient(k.x, k.y, 0, k.x, k.y, R);
      g.addColorStop(0, `hsla(${k.hue},100%,75%,${terang})`);
      g.addColorStop(0.3, `hsla(${k.hue},100%,60%,${terang * 0.35})`);
      g.addColorStop(1, `hsla(${k.hue},100%,50%,0)`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(k.x, k.y, R, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = `rgba(255,255,220,${terang})`;
      ctx.beginPath();
      ctx.arc(k.x, k.y, k.r * 0.6, 0, Math.PI * 2);
      ctx.fill();
    }

    requestAnimationFrame(frame);
  }

  frame();
})();

// parallax lapisan beranda
const lapisan = document.querySelectorAll('.lapis[data-speed]');

window.addEventListener('scroll', () => {
  const y = window.scrollY;
  lapisan.forEach(lapis => {
    lapis.style.transform = `translateY(${y * lapis.dataset.speed}px)`;
  });
});

// Membuat daun yang berguguran di latar hutan.
// Dipakai oleh semua elemen dengan class "latar-hutan__daun".

(function () {
  // ===== PENGATURAN =====
  var jumlah = 10;             // banyak daun di tiap section
  var ukuranMin = 12;          // ukuran daun terkecil (piksel)
  var ukuranMaks = 28;         // ukuran daun terbesar (piksel)
  var durasiMin = 12;          // jatuh tercepat (detik)
  var durasiMaks = 24;         // jatuh terlambat (detik)
  // ======================

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  function acak(min, maks) { return min + Math.random() * (maks - min); }

  document.querySelectorAll('.latar-hutan__daun').forEach(function (wadah) {
    for (var i = 0; i < jumlah; i++) {
      var daun = document.createElement('span');
      daun.className = 'latar-hutan__daun-satu';
      daun.style.setProperty('--daun-kiri', acak(2, 96).toFixed(1) + '%');
      daun.style.setProperty('--daun-ukuran', acak(ukuranMin, ukuranMaks).toFixed(0) + 'px');
      daun.style.setProperty('--daun-durasi', acak(durasiMin, durasiMaks).toFixed(1) + 's');
      daun.style.setProperty('--daun-tunda', '-' + acak(0, durasiMaks).toFixed(1) + 's');   // minus = sudah jatuh sejak awal
      daun.style.setProperty('--daun-opasitas', acak(0.3, 0.7).toFixed(2));
      daun.style.setProperty('--daun-goyang', acak(-70, 70).toFixed(0) + 'px');
      wadah.appendChild(daun);
    }
  });
})();

  var popup = document.getElementById('lomba-popup');
        var daftarLomba = document.querySelectorAll('.lomba-item');

        // klik lingkaran lomba, isi pop up lalu tampilkan
        for (var i = 0; i < daftarLomba.length; i++) {
            daftarLomba[i].onclick = function () {
                document.getElementById('popup-logo').src = this.dataset.logo;
                document.getElementById('popup-nama').textContent = this.dataset.nama;
                document.getElementById('popup-arti').textContent = this.dataset.arti;
                document.getElementById('popup-isi').textContent = this.dataset.isi;
                popup.showModal();
            };
        }

        // tombol tutup
        document.getElementById('popup-tutup').onclick = function () {
            popup.close();
        };

        // klik di luar kotak juga menutup
        popup.onclick = function (e) {
            if (e.target == popup) {
                popup.close();
            }
        };
          // kartu juara: klik untuk membalik
  document.querySelectorAll('.juara-kartu').forEach(function (kartu) {
    kartu.addEventListener('click', function () {
      kartu.classList.toggle('dibalik');
    });
  });

  // animasi (daun, galeri, kilau) berhenti saat section tidak terlihat, supaya ringan
  var pengamat = new IntersectionObserver(function (daftar) {
    daftar.forEach(function (item) {
      item.target.classList.toggle('jeda', !item.isIntersecting);
    });
  }, { rootMargin: '100px' });

  document.querySelectorAll('.section-block').forEach(function (bagian) {
    pengamat.observe(bagian);
  });

