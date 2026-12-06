(function () {
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  }
  function $(s) { return document.querySelector(s); }
  function pad(n) { return String(n).padStart(2, "0"); }

  var id = new URLSearchParams(location.search).get("id");
  var base = LOMBA.find(function (x) { return x.id === id; });

  // ===== Lomba tidak ditemukan =====
  if (!base) {
    $("#dtJudul").textContent = "Lomba tidak ditemukan";
    $("#dtDeskripsi").textContent = "Silakan pilih lomba dari halaman daftar lomba.";
    $("#dtLogo").style.display = "none";
    $("#dtDaftar").style.display = "none";
    $("#dtGuide").style.display = "none";
    ["#nlc-visual-section", "#panduan-umum", "#jadwal"].forEach(function (s) { $(s).style.display = "none"; });
    return;
  }

  var d = Object.assign({}, LOMBA_DEFAULT, base);
  document.title = d.nama + " – Lomba MBF";
  var mascot = $(".character-image");
  mascot.src = d.maskot;
  mascot.alt = "Maskot " + d.namaMaskot + " untuk " + d.nama;

  // ===== SECTION 1: HERO =====
  var logo = $("#dtLogo");
  logo.src = d.logo; logo.alt = "Logo " + d.nama;
  $("#dtJudul").textContent = d.nama;

  var p0 = $("#dtDeskripsi");
  var paragraf = (d.deskripsi && d.deskripsi.length) ? d.deskripsi : [d.ringkas];
  p0.textContent = paragraf[0];
  var terakhir = p0;
  paragraf.slice(1).forEach(function (t) {
    var p = el("p", "deskripsi", t);
    terakhir.after(p);
    terakhir = p;
  });

  $("#dtDaftar").href = d.daftar;
  var guide = $("#dtGuide");
  guide.href = d.guidebook || "#panduan-umum";
  if (d.guidebook) {
    guide.target = "_blank";
  } else {
    guide.removeAttribute("target");
  }

  // ===== SECTION 2: GALERI =====
  if (!d.galeri.length) {
    $("#nlc-visual-section").style.display = "none";
  } else {
    var stage = $(".nlc-photo-stage");
    var tombolPrev = stage.querySelector(".nlc-prev");
    d.galeri.forEach(function (src, i) {
      var fig = el("figure", "nlc-photo-slide" + (i === 0 ? " is-active" : ""));
      var img = el("img");
      img.src = src; img.alt = "Dokumentasi " + d.nama;
      fig.appendChild(img);
      fig.appendChild(el("figcaption", "", pad(i + 1) + " / Dokumentasi"));
      stage.insertBefore(fig, tombolPrev);
    });
  }

  // ===== SECTION 3: PANDUAN PESERTA =====
  var h1 = $("#dtTeknis");
  h1.appendChild(document.createTextNode("TEKNIS "));
  h1.appendChild(el("em", "", d.nama));
  $("#dtIntro").textContent = "Baca dan pahami setiap ketentuan berikut sebelum mengikuti lomba " + d.nama + ".";

  var aturan = [
    "Peserta: " + d.peserta,
    "Tempat: " + d.tempat,
    "Waktu pelaksanaan: " + d.tanggal,
    "Biaya pendaftaran: " + d.biaya
  ];
  if (d.babak.length)     aturan.push("Babak lomba: " + d.babak.join(", ") + ".");
  if (d.penilaian.length) aturan.push(d.labelPenilaian + ": " + d.penilaian.join(", ") + ".");
  d.syarat.forEach(function (s) { aturan.push(s); });

  var DAUN = [
    { kls: "",                 a: "M54 6C31 8 10 20 10 40c0 12 10 19 21 14C47 45 55 26 54 6Z",            b: "M12 53C25 37 39 22 51 9M25 38l-4-14M34 28l12 1M19 46l-2-8" },
    { kls: " leaf-icon-wide",  a: "M8 48C8 23 25 9 55 10c-1 27-14 44-34 44-5 0-9-2-13-6Z",               b: "M9 51C23 38 37 25 52 13M24 38l-1-13M34 29l12 1M17 45l-1-9" },
    { kls: " leaf-icon-alt",   a: "M52 8C29 5 11 17 9 35 7 50 18 58 31 52 46 45 53 27 52 8Z",            b: "M11 53C23 39 37 24 49 11M24 39l-3-13M34 29l11 0M18 46l0-8" }
  ];
  var daftarAturan = $("#dtRules");
  aturan.forEach(function (teks, i) {
    var v = DAUN[i % 3];
    var item = el("article", "rule-item");
    var ikon = el("div", "botanical-icon leaf-icon" + v.kls);
    ikon.setAttribute("aria-hidden", "true");
    ikon.innerHTML = '<svg viewBox="0 0 64 64"><path class="leaf-fill" d="' + v.a + '"/><path class="leaf-vein" d="' + v.b + '"/></svg>';
    item.appendChild(ikon);
    item.appendChild(el("p", "", teks));
    daftarAturan.appendChild(item);
  });

  // ===== SECTION 4: TIMELINE =====
  var tl = $("#dtTimeline");
  d.jadwal.forEach(function (j, i) {
    var ev = el("article", "event");
    ev.dataset.start = j.mulai;
    ev.dataset.end = j.selesai || j.mulai;

    var info = el("div", "event-info");
    info.appendChild(el("span", "number", pad(i + 1)));
    info.appendChild(el("h2", "", j.nama));
    info.appendChild(el("p", "", j.teks));
    info.appendChild(el("span", "status"));   // status diisi otomatis berdasarkan tanggal

    var marker = el("span", "event-marker");
    marker.setAttribute("aria-hidden", "true");

    ev.appendChild(info);
    ev.appendChild(marker);
    tl.appendChild(ev);
  });

  var timelineEvents = Array.prototype.slice.call(tl.querySelectorAll(".event"));
  var reduceTimelineMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduceTimelineMotion || !("IntersectionObserver" in window)) {
    timelineEvents.forEach(function (event) {
      event.classList.add("is-visible");
    });
  } else {
    var triggerInset = Math.max(0, Math.floor((window.innerHeight - 72) / 2));
    var timelineObserver = new IntersectionObserver(function (entries, observer) {
      var lastVisibleIndex = -1;
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        lastVisibleIndex = Math.max(lastVisibleIndex, timelineEvents.indexOf(entry.target));
      });
      for (var i = 0; i <= lastVisibleIndex; i++) {
        timelineEvents[i].classList.add("is-visible");
        observer.unobserve(timelineEvents[i]);
      }
    }, {
      threshold: 0,
      rootMargin: "-" + triggerInset + "px 0px -" + triggerInset + "px 0px"
    });

    timelineEvents.forEach(function (event) {
      timelineObserver.observe(event);
    });
  }
})();