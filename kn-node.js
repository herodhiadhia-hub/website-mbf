// Animasi section saat mulai terlihat di layar.
// Script aman dipakai bersama section lain dan tidak memengaruhi elemen di luar .nature-intro.
(() => {
  const sections = document.querySelectorAll('.nature-intro');
  if (!sections.length) return;

  // Browser tanpa IntersectionObserver tetap menampilkan seluruh isi section.
  if (!('IntersectionObserver' in window)) return;

  sections.forEach((section) => {
    section.classList.add('nature-intro--motion');

    const observer = new IntersectionObserver((entries, currentObserver) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('nature-intro--visible');
          currentObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });

    observer.observe(section);
  });
})();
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
  const section = document.querySelector('#nlc-visual-section');
  if (!section) return;

  // Tambahkan daun berguguran tanpa perlu menulis elemen satu per satu di HTML.
  const leavesContainer = section.querySelector('.nlc-falling-leaves');
  if (leavesContainer && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const leafCount = window.matchMedia('(max-width: 700px)').matches ? 9 : 17;
    const leafSizes = [12, 15, 18, 21, 14, 17];

    for (let i = 0; i < leafCount; i++) {
      const leaf = document.createElement('span');
      leaf.className = 'nlc-falling-leaf';
      leaf.setAttribute('aria-hidden', 'true');
      leaf.style.setProperty('--leaf-left', `${(i * 37 + 7) % 100}%`);
      leaf.style.setProperty('--leaf-size', `${leafSizes[i % leafSizes.length]}px`);
      leaf.style.setProperty('--leaf-duration', `${11 + (i % 7) * 2.2}s`);
      leaf.style.setProperty('--leaf-delay', `${-((i * 2.7) % 19)}s`);
      leaf.style.setProperty('--leaf-sway', `${((i % 2 ? 1 : -1) * (35 + (i % 4) * 14))}px`);
      leaf.style.setProperty('--leaf-opacity', `${0.48 + (i % 4) * 0.12}`);
      leavesContainer.appendChild(leaf);
    }
  }

  const slides = [...section.querySelectorAll('.nlc-photo-slide')];
  const dotsWrap = section.querySelector('.nlc-gallery-dots');
  const counter = section.querySelector('.nlc-photo-counter');
  const prev = section.querySelector('.nlc-prev');
  const next = section.querySelector('.nlc-next');

  if (!slides.length || !dotsWrap) return;

  let activeIndex = 0;

  // Jumlah dot dibuat otomatis mengikuti jumlah foto di HTML.
  dotsWrap.innerHTML = '';
  const dots = slides.map((slide, index) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.setAttribute('aria-label', `Tampilkan foto ${index + 1}`);
    dot.addEventListener('click', () => showSlide(index));
    dotsWrap.appendChild(dot);
    return dot;
  });

  function showSlide(index) {
    activeIndex = (index + slides.length) % slides.length;

    slides.forEach((slide, i) => {
      slide.classList.toggle('is-active', i === activeIndex);
      slide.setAttribute('aria-hidden', i === activeIndex ? 'false' : 'true');
    });

    dots.forEach((dot, i) => {
      dot.classList.toggle('is-active', i === activeIndex);
      dot.setAttribute('aria-current', i === activeIndex ? 'true' : 'false');
    });

    if (counter) {
      const current = String(activeIndex + 1).padStart(2, '0');
      const total = String(slides.length).padStart(2, '0');
      counter.innerHTML = `<b>${current}</b> / ${total}`;
    }
  }

  prev?.addEventListener('click', () => showSlide(activeIndex - 1));
  next?.addEventListener('click', () => showSlide(activeIndex + 1));

  // Navigasi dengan keyboard ketika area section sedang difokuskan.
  section.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') showSlide(activeIndex - 1);
    if (event.key === 'ArrowRight') showSlide(activeIndex + 1);
  });

  showSlide(0);
})();




// Atur jumlah daun yang berguguran di sini.
const LEAF_COUNT = window.innerWidth <= 600 ? 8 : 15;
const section = document.querySelector(".guide-section");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (section && !reducedMotion) {
  for (let i = 0; i < LEAF_COUNT; i++) {
    const leaf = document.createElement("span");
    leaf.className = "falling-leaf";
    const size = 11 + ((i * 7) % 13);
    leaf.style.left = `${(i * 37 + 9) % 100}%`;
    leaf.style.width = `${size}px`;
    leaf.style.height = `${size * 1.35}px`;
    leaf.style.animationDuration = `${10 + ((i * 5) % 11)}s`;
    leaf.style.animationDelay = `${-((i * 3) % 17)}s`;
    leaf.style.opacity = `${0.24 + ((i * 13) % 35) / 100}`;
    leaf.innerHTML = `<svg viewBox="0 0 48 60" aria-hidden="true"><path d="M24 3C7 10 3 28 13 43c5 8 13 12 13 12s14-10 14-27C40 15 33 7 24 3Z"/><path d="M24 54Q23 28 34 12" fill="none" stroke="#e3edc9" stroke-width="1.6"/></svg>`;
    section.appendChild(leaf);
  }
}






const events = document.querySelectorAll(".event");

function getToday() {
    const now = new Date();

    return new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate()
    );
}

function parseDate(value) {
    const [year, month, day] = value.split("-").map(Number);

    return new Date(year, month - 1, day);
}

function updateTimeline() {

    const today = getToday();

    events.forEach(event => {

        const start = parseDate(event.dataset.start);
        const end = parseDate(event.dataset.end);

        const status = event.querySelector(".status");

        event.classList.remove(
            "completed",
            "ongoing",
            "upcoming"
        );

        if (today > end) {

            event.classList.add("completed");
            status.textContent = "✓ Selesai";

        } else if (today >= start && today <= end) {

            event.classList.add("ongoing");
            status.textContent = "● Berlangsung";

        } else {

            event.classList.add("upcoming");
            status.textContent = "Akan datang";

        }

    });

}

updateTimeline();
