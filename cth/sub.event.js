document.addEventListener("DOMContentLoaded", () => {
  const gallery = document.querySelector(".evo-gallery");
  const cards = document.querySelectorAll(".evo-card");
  if (!gallery || cards.length === 0) return;

  let current = 0;
  let timer;
  let startX = 0;
  let isDragging = false;
  let hasDragged = false;

  // Matikan fitur drag gambar bawaan browser lewat JS langsung
  gallery.querySelectorAll("img").forEach((img) => {
    img.setAttribute("draggable", "false");
  });

  function setActive(index) {
    const nextIndex = (index + cards.length) % cards.length;
    cards.forEach((card) => card.classList.remove("active"));
    cards[nextIndex].classList.add("active");
    current = nextIndex;
  }

  function startAuto() {
    clearInterval(timer);
    timer = setInterval(() => {
      setActive(current + 1);
    }, 2000);
  }

  function handleGesture(endX) {
    const selisih = startX - endX;
    if (Math.abs(selisih) > 30) {
      hasDragged = true;
      clearInterval(timer);
      if (selisih > 0) {
        setActive(current + 1); // Geser ke kiri -> kartu berikutnya
      } else {
        setActive(current - 1); // Geser ke kanan -> kartu sebelumnya
      }
      startAuto();
    }
  }

  // 1. Geser via layar sentuh (HP)
  gallery.addEventListener(
    "touchstart",
    (e) => {
      startX = e.touches[0].clientX;
    },
    { passive: true },
  );

  gallery.addEventListener("touchend", (e) => {
    handleGesture(e.changedTouches[0].clientX);
  });

  // 2. Geser via drag mouse (Desktop)
  gallery.addEventListener("mousedown", (e) => {
    e.preventDefault();
    isDragging = true;
    hasDragged = false;
    startX = e.clientX;
  });

  window.addEventListener("mouseup", (e) => {
    if (!isDragging) return;
    isDragging = false;
    handleGesture(e.clientX);
  });

  // 3. Klik kartu (tanpa hover yang mengganggu)
  cards.forEach((card, index) => {
    card.addEventListener("click", () => {
      if (hasDragged) return;
      clearInterval(timer);
      setActive(index);
      startAuto();
    });
  });

  startAuto();
});
