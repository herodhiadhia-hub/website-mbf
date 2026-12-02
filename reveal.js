document.addEventListener("DOMContentLoaded", () => {
  const selectors = [
    ".beranda-container > *",
    ".tentang-header",
    ".tentang-body > *",
    ".maskot-panggung > *",
    "#sub-events > .container > *",
    ".evo-card",
    "#add\\.sponsor .container",
    ".footer-wrapper > *",
  ];
  const elements = [...document.querySelectorAll(selectors.join(","))];
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  if (!elements.length) return;

  if (reduceMotion.matches || !("IntersectionObserver" in window)) {
    elements.forEach((element) => element.classList.add("pop-up-visible"));
    return;
  }

  elements.forEach((element, index) => {
    element.classList.add("pop-up");
    element.style.setProperty("--pop-up-delay", `${(index % 5) * 70}ms`);
  });
  document.documentElement.classList.add("pop-up-ready");

  const observer = new IntersectionObserver(
    (entries, currentObserver) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("pop-up-visible");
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
