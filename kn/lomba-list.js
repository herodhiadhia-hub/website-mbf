(function () {
  function el(tag, cls, text) {
    var element = document.createElement(tag);
    if (cls) element.className = cls;
    if (text !== undefined) element.textContent = text;
    return element;
  }

  var main = document.getElementById("lomba");
  var transition = document.getElementById("forestTransition");
  var skipTransition = document.getElementById("skipTransition");
  var mascotFigure;
  var selectedHref = "";
  var isTransitioning = false;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var optionButtons = [];

  function detailHref(item) {
    return "lomba-detail.html?id=" + encodeURIComponent(item.id);
  }

  var lobby = el("section", "mascot-lobby");
  lobby.setAttribute("aria-label", "Jelajahi cabang lomba MBI Big Fair");

  var shell = el("div", "mascot-shell");
  var heading = el("header", "mascot-heading");
  var headingCopy = el("div", "mascot-heading-copy");
  headingCopy.appendChild(el("p", "mascot-eyebrow", "MBI BIG FAIR 2026"));
  var mainTitle = el("h1", "", "Pilih Lomba");
  mainTitle.id = "lobby-title";
  headingCopy.appendChild(mainTitle);
  heading.appendChild(headingCopy);
  // ★ teks petunjuk diubah: sekarang harus diklik ★
  heading.appendChild(el("p", "mascot-prompt", "Klik nama lomba untuk melihat informasinya"));
  shell.appendChild(heading);

  var layout = el("div", "mascot-layout");
  var mascotPanel = el("aside", "mascot-panel");
  mascotPanel.setAttribute("aria-label", "Maskot MBI Big Fair");
  mascotPanel.appendChild(el("div", "mascot-glow"));
  mascotFigure = el("img", "mascot-figure");
  mascotFigure.src = "forest-explorer.png";
  mascotFigure.alt = "Maskot penjelajah MBI Big Fair";
  mascotFigure.draggable = false;
  mascotPanel.appendChild(mascotFigure);
  var mascotCaption = el("div", "mascot-caption");
  mascotCaption.appendChild(el("strong", "", "Halo, Penjelajah!"));
  mascotCaption.appendChild(el("span", "", "Temukan tantanganmu."));
  mascotPanel.appendChild(mascotCaption);
  layout.appendChild(mascotPanel);

  var workspace = el("div", "competition-workspace");
  var competitionList = el("nav", "competition-list");
  competitionList.setAttribute("aria-label", "Pilih cabang lomba");

  var detail = el("section", "competition-detail");
  detail.setAttribute("aria-live", "polite");
  detail.setAttribute("aria-labelledby", "competition-title");
  var detailHeader = el("div", "competition-detail-header");
  var detailHeading = el("div", "competition-detail-heading");
  detailHeading.appendChild(el("p", "detail-eyebrow", "CABANG LOMBA"));
  var titleRow = el("div", "detail-title-row");
  var title = el("h2", "", "");
  title.id = "competition-title";
  var count = el("span", "detail-count");
  titleRow.appendChild(title);
  titleRow.appendChild(count);
  detailHeading.appendChild(titleRow);
  detailHeader.appendChild(detailHeading);
  var logo = el("img", "competition-logo");
  logo.alt = "";
  logo.draggable = false;
  detailHeader.appendChild(logo);
  detail.appendChild(detailHeader);

  var subtitle = el("h3", "competition-subtitle");
  var description = el("p", "competition-description");
  var detailLink = el("a", "detail-link", "Lihat penjelasan lomba");
  detail.appendChild(subtitle);
  detail.appendChild(description);
  detail.appendChild(detailLink);

  LOMBA.forEach(function (item, index) {
    var option = el("button", "competition-option");
    option.type = "button";
    option.setAttribute("aria-label", item.nama + ", " + item.kepanjangan);
    option.setAttribute("aria-pressed", "false");
    option.appendChild(el("span", "competition-number", String(index + 1).padStart(2, "0")));
    option.appendChild(el("span", "competition-name", item.nama));

    // ★ lomba hanya terpilih saat DIKLIK (atau Enter / Spasi lewat keyboard) ★
    // pointerenter dan focus sengaja dihapus supaya kursor yang lewat tidak memilih lomba
    option.addEventListener("click", function () {
      selectCompetition(index);
    });
    option.addEventListener("keydown", function (event) {
      if (event.key === "ArrowDown" || event.key === "ArrowRight") {
        event.preventDefault();
        focusCompetition(index + 1);
      } else if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
        event.preventDefault();
        focusCompetition(index - 1);
      }
    });

    competitionList.appendChild(option);
    optionButtons.push(option);
  });

  workspace.appendChild(competitionList);
  workspace.appendChild(detail);
  layout.appendChild(workspace);
  shell.appendChild(layout);
  lobby.appendChild(shell);
  main.appendChild(lobby);

  function selectCompetition(index) {
    if (index < 0 || index >= LOMBA.length) return;

    var item = LOMBA[index];
    title.textContent = item.nama;
    count.textContent = String(index + 1).padStart(2, "0") + " / " + String(LOMBA.length).padStart(2, "0");
    subtitle.textContent = item.kepanjangan;
    description.textContent = (item.deskripsi && item.deskripsi[0]) || item.ringkas;
    logo.src = item.logo;
    logo.alt = "Logo " + item.nama;
    detailLink.href = detailHref(item);

    optionButtons.forEach(function (option, optionIndex) {
      var isSelected = optionIndex === index;
      option.classList.toggle("is-active", isSelected);
      option.setAttribute("aria-pressed", isSelected ? "true" : "false");
      if (isSelected) option.setAttribute("aria-current", "true");
      else option.removeAttribute("aria-current");
    });
  }

  // ★ hanya memindah fokus; memilih tetap lewat klik / Enter / Spasi ★
  function focusCompetition(index) {
    var nextIndex = (index + LOMBA.length) % LOMBA.length;
    optionButtons[nextIndex].focus();
  }

  function startTransition(href) {
    if (isTransitioning) return;
    if (reduceMotion) {
      window.location.assign(href);
      return;
    }

    isTransitioning = true;
    selectedHref = href;
    document.body.classList.add("is-transitioning");
    mascotFigure.classList.add("is-leaving");
    transition.classList.add("is-active");
    transition.setAttribute("aria-hidden", "false");
    window.requestAnimationFrame(function () {
      window.requestAnimationFrame(function () {
        transition.classList.add("is-closing");
      });
    });

    window.setTimeout(function () {
      window.location.assign(selectedHref);
    }, 1400);
  }

  detailLink.addEventListener("click", function (event) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    startTransition(detailLink.href);
  });

  skipTransition.addEventListener("click", function () {
    if (selectedHref) window.location.assign(selectedHref);
  });

  // tampilan awal: lomba pertama ditampilkan di panel
  selectCompetition(0);
})();