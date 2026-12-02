(() => {
  const entries = Array.from(document.querySelectorAll(".maskot-entry"));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (entries.length !== 2) {
    console.error("Maskot swap requires exactly two .maskot-entry elements.");
    return;
  }

  let frontEntry = entries.find((entry) => entry.classList.contains("is-front"));
  if (!frontEntry) {
    console.error("Maskot swap requires one .is-front element.");
    return;
  }

  function setFront(nextFront, animate) {
    const nextBack = entries.find((entry) => entry !== nextFront);

    frontEntry = nextFront;

    entries.forEach((entry) => {
      entry.classList.toggle("is-front", entry === frontEntry);
      entry.classList.toggle("is-back", entry !== frontEntry);
      entry.classList.remove("is-swapping");

      const button = entry.querySelector(".maskot-swap");
      if (!button) {
        console.error("Maskot entry is missing its .maskot-swap button.", entry);
        return;
      }

      button.disabled = entry !== frontEntry;
      button.setAttribute("aria-label", `Tampilkan ${nextBack.dataset.maskotName}`);
    });

    if (!animate || reduceMotion.matches) return;

    entries.forEach((entry) => {
      void entry.offsetWidth;
      entry.classList.add("is-swapping");
    });

    window.setTimeout(() => {
      entries.forEach((entry) => entry.classList.remove("is-swapping"));
    }, 550);
  }

  entries.forEach((entry) => {
    const button = entry.querySelector(".maskot-swap");
    if (!button) return;

    button.addEventListener("click", () => {
      if (entry !== frontEntry) return;
      const nextFront = entries.find((candidate) => candidate !== frontEntry);
      if (nextFront) setFront(nextFront, true);
    });
  });

  setFront(frontEntry, false);
})();
