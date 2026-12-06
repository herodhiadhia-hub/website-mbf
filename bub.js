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
