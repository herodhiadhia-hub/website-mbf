document.addEventListener("DOMContentLoaded", () => {
  const elements = [];
  const registeredElements = new Set();
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  function register(selector, direction) {
    document.querySelectorAll(selector).forEach((element, index) => {
      if (registeredElements.has(element)) return;
      registeredElements.add(element);

      const revealDirection =
        typeof direction === "function" ? direction(index, element) : direction;
      element.classList.add("reveal", `reveal-from-${revealDirection}`);
      element.style.setProperty("--reveal-delay", `${(index % 5) * 70}ms`);
      elements.push(element);
    });
  }

  register(".beranda-container > *", "bottom");
  register(".tentang-header", "bottom");
  register(".tentang-body > *", (_, element) =>
    element.classList.contains("tentang-teks") ? "left" : "right",
  );
  register(".maskot-info > *", "bottom");
  register(
    "#sub-events > .container > h2, #sub-events > .container > p",
    "bottom",
  );
  register(".evo-card", (index) => (index % 2 === 0 ? "left" : "right"));
  register(".sponsor-heading", "bottom");
  register(".sponsor-card", (index) => (index % 2 === 0 ? "left" : "right"));
  register(".footer-wrapper > *", (index) =>
    index % 2 === 0 ? "left" : "right",
  );

  if (!elements.length) return;

  if (reduceMotion.matches || !("IntersectionObserver" in window)) {
    elements.forEach((element) => element.classList.add("reveal-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries, currentObserver) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("reveal-visible");
        currentObserver.unobserve(entry.target);
      });
    },
    {
      threshold: 0.12,
      rootMargin: "0px 0px -40px 0px",
    },
  );

  elements.forEach((element) => observer.observe(element));
});
