/* ============================================================
   GC-script.js - Galang Ceria 18
   Dipasang dengan "defer" di index.html, jadi HTML sudah siap
   saat kode ini berjalan.

   Isi:
   1. Pengaturan umum
   2. Navbar
   3. Kursor kunang-kunang
   4. Daun berguguran
   5. Pop up lomba
   6. Kartu juara
   7. Animasi berhenti saat section di luar layar
   8. Linimasa: animasi muncul dan parallax
   ============================================================ */

(function () {
  'use strict';

  /* ---------- 1. PENGATURAN UMUM ---------- */

  var kurangiGerak = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var pakaiMouse = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var layarKecil = window.matchMedia('(max-width: 768px)').matches;

  function acak(min, maks) {
    return min + Math.random() * (maks - min);
  }


  /* ---------- 2. NAVBAR ---------- */
  /* Bubble menu mengikuti kursor, dan pindah sendiri saat halaman di-scroll. */

  (function () {
    var menu = document.querySelectorAll('.nav-item');
    var bubble = document.getElementById('navIndicator');
    if (!menu.length || !bubble) return;

    var menuAktif = document.querySelector('.nav-item.active');
    var sedangKlik = false;     // true sebentar setelah menu diklik
    var posisiBagian = [];      // posisi atas section tujuan tiap menu
    var menungguFrame = false;

    function geserBubble(el) {
      bubble.style.width = el.offsetWidth + 'px';
      bubble.style.transform = 'translateX(' + el.offsetLeft + 'px)';
    }

    function pilih(el) {
      if (el !== menuAktif) {
        if (menuAktif) menuAktif.classList.remove('active');
        el.classList.add('active');
        menuAktif = el;
      }
      geserBubble(el);
    }

    // posisi section dihitung sekali, bukan di setiap kali scroll
    function hitungPosisi() {
      posisiBagian = [];
      menu.forEach(function (item) {
        var tujuan = item.getAttribute('href');
        var bagian = null;
        if (tujuan && tujuan.length > 1 && tujuan.charAt(0) === '#') {
          bagian = document.querySelector(tujuan);
        }
        posisiBagian.push(bagian ? bagian.getBoundingClientRect().top + window.scrollY : null);
      });
    }

    function ikutiScroll() {
      menungguFrame = false;
      if (sedangKlik) return;

      var terpilih = -1;
      for (var i = 0; i < posisiBagian.length; i++) {
        if (posisiBagian[i] !== null && window.scrollY >= posisiBagian[i] - 150) {
          terpilih = i;
        }
      }
      if (terpilih > -1) pilih(menu[terpilih]);
    }

    menu.forEach(function (item) {
      item.addEventListener('mouseenter', function () {
        pilih(item);
      });

      item.addEventListener('click', function () {
        sedangKlik = true;
        pilih(item);
        setTimeout(function () { sedangKlik = false; }, 800);
      });
    });

    // scroll dibatasi satu kali per frame supaya ringan
    window.addEventListener('scroll', function () {
      if (!menungguFrame) {
        menungguFrame = true;
        requestAnimationFrame(ikutiScroll);
      }
    }, { passive: true });

    window.addEventListener('resize', function () {
      hitungPosisi();
      if (menuAktif) geserBubble(menuAktif);
    });

    // tinggi halaman bisa berubah saat gambar selesai dimuat, hitung ulang
    if ('ResizeObserver' in window) {
      new ResizeObserver(hitungPosisi).observe(document.body);
    }

    hitungPosisi();
    if (menuAktif) geserBubble(menuAktif);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () {
        if (menuAktif) geserBubble(menuAktif);
      });
    }
  })();


  /* ---------- 3. KURSOR KUNANG-KUNANG ---------- */
  /* Hanya jalan di perangkat dengan mouse. Cahaya kunang-kunang digambar
     dari gambar kecil yang dibuat sekali, bukan dihitung ulang tiap frame. */

  (function () {
    if (!pakaiMouse || kurangiGerak) return;

    var JUMLAH = 7;
    var kanvas = document.createElement('canvas');
    kanvas.setAttribute('aria-hidden', 'true');
    kanvas.style.cssText =
      'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:99999;';
    document.body.appendChild(kanvas);
    document.documentElement.style.cursor = 'none';
    document.body.style.cursor = 'none';

    var ctx = kanvas.getContext('2d');
    var lebar, tinggi;
    var kepadatan = Math.min(window.devicePixelRatio || 1, 1.5);   // dibatasi supaya ringan
    var tikus = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    var gerakTerakhir = Date.now();
    var hitungFrame = 0;

    function ukurKanvas() {
      lebar = window.innerWidth;
      tinggi = window.innerHeight;
      kanvas.width = lebar * kepadatan;
      kanvas.height = tinggi * kepadatan;
      ctx.setTransform(kepadatan, 0, 0, kepadatan, 0, 0);
    }
    ukurKanvas();
    window.addEventListener('resize', ukurKanvas);

    window.addEventListener('mousemove', function (e) {
      tikus.x = e.clientX;
      tikus.y = e.clientY;
      gerakTerakhir = Date.now();
    }, { passive: true });

    // gambar cahaya dibuat satu kali untuk tiap warna
    function buatCahaya(hue) {
      var ukuran = 64;
      var c = document.createElement('canvas');
      c.width = c.height = ukuran;
      var g = c.getContext('2d');
      var warna = g.createRadialGradient(ukuran / 2, ukuran / 2, 0, ukuran / 2, ukuran / 2, ukuran / 2);
      warna.addColorStop(0, 'rgba(255,255,225,1)');
      warna.addColorStop(0.12, 'hsla(' + hue + ',100%,75%,0.95)');
      warna.addColorStop(0.35, 'hsla(' + hue + ',100%,60%,0.3)');
      warna.addColorStop(1, 'hsla(' + hue + ',100%,50%,0)');
      g.fillStyle = warna;
      g.fillRect(0, 0, ukuran, ukuran);
      return c;
    }
    var daftarCahaya = [60, 70, 80, 90].map(buatCahaya);

    var kunang = [];
    for (var i = 0; i < JUMLAH; i++) {
      kunang.push({
        x: Math.random() * lebar,
        y: Math.random() * tinggi,
        vx: 0,
        vy: 0,
        r: 1.5 + Math.random() * 2.5,
        jarak: 20 + Math.random() * 90,
        sudut: Math.random() * Math.PI * 2,
        kecepatanSudut: (Math.random() * 0.02 + 0.005) * (Math.random() < 0.5 ? -1 : 1),
        tarik: 0.004 + Math.random() * 0.01,
        fase: Math.random() * Math.PI * 2,
        kedip: 0.02 + Math.random() * 0.03,
        cahaya: daftarCahaya[i % daftarCahaya.length]
      });
    }

    function gambar() {
      requestAnimationFrame(gambar);

      // kalau kursor lama diam, cukup gambar setiap dua frame
      hitungFrame++;
      if (Date.now() - gerakTerakhir > 4000 && hitungFrame % 2) return;

      ctx.clearRect(0, 0, lebar, tinggi);
      ctx.globalCompositeOperation = 'lighter';

      for (var n = 0; n < kunang.length; n++) {
        var k = kunang[n];
        k.sudut += k.kecepatanSudut;
        k.fase += k.kedip;

        var tujuanX = tikus.x + Math.cos(k.sudut) * k.jarak;
        var tujuanY = tikus.y + Math.sin(k.sudut * 1.3) * k.jarak;

        k.vx += (tujuanX - k.x) * k.tarik + (Math.random() - 0.5) * 0.15;
        k.vy += (tujuanY - k.y) * k.tarik + (Math.random() - 0.5) * 0.15;
        k.vx *= 0.94;
        k.vy *= 0.94;
        k.x += k.vx;
        k.y += k.vy;

        var terang = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(k.fase));
        var setengah = k.r * 8;
        ctx.globalAlpha = terang;
        ctx.drawImage(k.cahaya, k.x - setengah, k.y - setengah, setengah * 2, setengah * 2);
      }
      ctx.globalAlpha = 1;
    }
    gambar();
  })();


  /* ---------- 4. DAUN BERGUGURAN ---------- */
  /* Dipakai semua elemen ber-class "latar-hutan__daun". */

  (function () {
    if (kurangiGerak) return;

    var jumlah = layarKecil ? 4 : 6;   // banyak daun di tiap section
    var ukuranMin = 12;                // ukuran daun (piksel)
    var ukuranMaks = 28;
    var durasiMin = 12;                // lama jatuh (detik)
    var durasiMaks = 24;

    document.querySelectorAll('.latar-hutan__daun').forEach(function (wadah) {
      var kumpulan = document.createDocumentFragment();
      for (var i = 0; i < jumlah; i++) {
        var daun = document.createElement('span');
        daun.className = 'latar-hutan__daun-satu';
        daun.style.setProperty('--daun-kiri', acak(2, 96).toFixed(1) + '%');
        daun.style.setProperty('--daun-ukuran', acak(ukuranMin, ukuranMaks).toFixed(0) + 'px');
        daun.style.setProperty('--daun-durasi', acak(durasiMin, durasiMaks).toFixed(1) + 's');
        daun.style.setProperty('--daun-tunda', '-' + acak(0, durasiMaks).toFixed(1) + 's');
        daun.style.setProperty('--daun-opasitas', acak(0.3, 0.7).toFixed(2));
        daun.style.setProperty('--daun-goyang', acak(-70, 70).toFixed(0) + 'px');
        kumpulan.appendChild(daun);
      }
      wadah.appendChild(kumpulan);
    });
  })();


  /* ---------- 5. POP UP LOMBA ---------- */

  (function () {
    var popup = document.getElementById('lomba-popup');
    if (!popup) return;

    var logo = document.getElementById('popup-logo');
    var nama = document.getElementById('popup-nama');
    var arti = document.getElementById('popup-arti');
    var isi = document.getElementById('popup-isi');

    // klik lingkaran lomba: isi pop up, lalu tampilkan
    document.querySelectorAll('.lomba-item').forEach(function (tombol) {
      tombol.addEventListener('click', function () {
        logo.src = tombol.dataset.logo || '';
        nama.textContent = tombol.dataset.nama || '';
        arti.textContent = tombol.dataset.arti || '';
        isi.textContent = tombol.dataset.isi || '';
        popup.showModal();
      });
    });

    document.getElementById('popup-tutup').addEventListener('click', function () {
      popup.close();
    });

    // klik di luar kotak juga menutup
    popup.addEventListener('click', function (e) {
      if (e.target === popup) popup.close();
    });
  })();


  /* ---------- 6. KARTU JUARA ---------- */

  document.querySelectorAll('.juara-kartu').forEach(function (kartu) {
    kartu.addEventListener('click', function () {
      kartu.classList.toggle('dibalik');
    });
  });


  /* ---------- 7. ANIMASI BERHENTI SAAT DI LUAR LAYAR ---------- */
  /* Section yang tidak terlihat diberi class "jeda", CSS lalu menghentikan
     animasi di dalamnya (daun, galeri, kunang-kunang, dan lainnya). */

  if ('IntersectionObserver' in window) {
    var pengamatJeda = new IntersectionObserver(function (daftar) {
      daftar.forEach(function (item) {
        item.target.classList.toggle('jeda', !item.isIntersecting);
      });
    }, { rootMargin: '100px' });

    document.querySelectorAll('.section-block').forEach(function (bagian) {
      pengamatJeda.observe(bagian);
    });
  }


  /* ---------- 8. LINIMASA ---------- */

  (function () {
    var bagian = document.getElementById('timeline');
    if (!bagian) return;

    /* 8a. Animasi muncul: kartu dan titik tampil saat masuk layar */
    var baris = bagian.querySelectorAll('.linimasa-item');

    if (kurangiGerak || !('IntersectionObserver' in window)) {
      baris.forEach(function (b) { b.classList.add('muncul'); });
    } else {
      var pengamatBaris = new IntersectionObserver(function (daftar) {
        daftar.forEach(function (item) {
          if (item.isIntersecting) {
            item.target.classList.add('muncul');
            pengamatBaris.unobserve(item.target);
          }
        });
      }, { rootMargin: '0px 0px -12% 0px', threshold: 0.15 });

      baris.forEach(function (b) { pengamatBaris.observe(b); });
    }

    /* 8b. Parallax: elemen ber-atribut data-laju bergerak dengan kecepatan
       berbeda dari halaman, jadi terasa ada kedalaman.
       data-laju positif = bergerak lebih lambat (terasa jauh)
       data-laju negatif = bergerak lebih cepat (terasa dekat) */
    if (kurangiGerak) return;

    var lapis = [];
    document.querySelectorAll('[data-laju]').forEach(function (el) {
      var acuan = el.closest('.section-block, .pembatas-akar');
      if (acuan) {
        lapis.push({
          el: el,
          laju: parseFloat(el.dataset.laju),
          acuan: acuan,
          atas: 0,
          tinggi: 0,
          terakhir: null
        });
      }
    });
    if (!lapis.length) return;

    var aktif = false;
    var menungguFrame = false;

    // posisi acuan dihitung sekali, bukan di setiap kali scroll
    function ukurAcuan() {
      var y = window.scrollY;
      lapis.forEach(function (l) {
        var kotak = l.acuan.getBoundingClientRect();
        l.atas = kotak.top + y;
        l.tinggi = kotak.height;
      });
    }

    function gerakkan() {
      menungguFrame = false;
      if (!aktif) return;

      var tengahLayar = window.scrollY + window.innerHeight / 2;
      lapis.forEach(function (l) {
        var selisih = tengahLayar - (l.atas + l.tinggi / 2);
        var geser = Math.round(selisih * l.laju);
        if (geser !== l.terakhir) {
          l.el.style.translate = '0 ' + geser + 'px';
          l.terakhir = geser;
        }
      });
    }

    // parallax hanya bekerja saat Linimasa (dan akar di atasnya) dekat dengan layar
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (daftar) {
        aktif = daftar[0].isIntersecting;
        if (aktif) {
          ukurAcuan();
          gerakkan();
        }
      }, { rootMargin: '600px 0px' }).observe(bagian);
    } else {
      aktif = true;
    }

    window.addEventListener('scroll', function () {
      if (aktif && !menungguFrame) {
        menungguFrame = true;
        requestAnimationFrame(gerakkan);
      }
    }, { passive: true });

    window.addEventListener('resize', function () {
      ukurAcuan();
      gerakkan();
    });

    if ('ResizeObserver' in window) {
      new ResizeObserver(function () {
        ukurAcuan();
        gerakkan();
      }).observe(document.body);
    }

    ukurAcuan();
  })();

})();

//* ---------- 10. PARALLAX ---------- */
/* Elemen bergeser dengan kecepatan berbeda saat halaman di-scroll. */

(function () {
  if (kurangiGerak) return;

  // daftar elemen dan lajunya.
  // laju positif = bergerak lebih lambat dari halaman (terasa jauh)
  // laju negatif = bergerak lebih cepat dari halaman (terasa dekat)
  var daftarLaju = [
    ['.hutan', 0.12],
    ['.beranda-container', -0.15],
    ['.tentang-teks h2', 0.06],
    ['.section-block > .container > h2', 0.06],
    ['.latar-hutan__pohon', 0.1],
    ['.tentang-foto', -0.04],
    ['.foto-maskot', -0.1],
    ['.maskot-gambar', -0.06],
    ['.lomba-bulat', 0.05]
  ];

  var lapis = [];
  daftarLaju.forEach(function (pasangan) {
    document.querySelectorAll(pasangan[0]).forEach(function (el, i) {
      if (el.parentNode.closest('.linimasa-board')) return;
      var laju = pasangan[1];
      // lingkaran lomba: selang-seling naik dan turun supaya terasa berlapis
      if (pasangan[0] === '.lomba-bulat' && i % 2) laju = -laju;
      el.classList.add('parallax');
      lapis.push({ el: el, laju: laju, geser: 0, terlihat: false });
    });
  });
  if (!lapis.length) return;

  // hanya hitung elemen yang sedang dekat dengan layar
  var pengamat = new IntersectionObserver(function (daftar) {
    daftar.forEach(function (item) {
      for (var i = 0; i < lapis.length; i++) {
        if (lapis[i].el === item.target) lapis[i].terlihat = item.isIntersecting;
      }
    });
    jadwalkan();
  }, { rootMargin: '200px 0px' });
  lapis.forEach(function (l) { pengamat.observe(l.el); });

  var menunggu = false;
  function jadwalkan() {
    if (!menunggu) {
      menunggu = true;
      requestAnimationFrame(gerakkan);
    }
  }

  function gerakkan() {
    menunggu = false;
    var tengahLayar = window.innerHeight / 2;
    var aktif = lapis.filter(function (l) { return l.terlihat; });

    // baca semua posisi dulu, baru tulis (supaya ringan)
    var posisi = aktif.map(function (l) {
      var kotak = l.el.getBoundingClientRect();
      // kurangi geseran sebelumnya supaya posisi aslinya yang dipakai
      return kotak.top + kotak.height / 2 - l.geser;
    });

    aktif.forEach(function (l, i) {
      var geser = Math.round((tengahLayar - posisi[i]) * l.laju);
      if (geser !== l.geser) {
        l.geser = geser;
        l.el.style.transform = 'translate3d(0,' + geser + 'px,0)';
      }
    });
  }

  window.addEventListener('scroll', jadwalkan, { passive: true });
  window.addEventListener('resize', jadwalkan);
  jadwalkan();
})();