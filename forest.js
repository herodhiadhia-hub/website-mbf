const introContainer = document.getElementById('forest-intro');
const redirectUrl = document.body.dataset.introRedirect;
const introShouldRun = sessionStorage.getItem("introSudahDiputar") !== "true";


if (introShouldRun) {
  sessionStorage.setItem("introSudahDiputar", "true");
} else {
  if (introContainer) introContainer.style.display = "none";
  if (redirectUrl) window.location.replace(redirectUrl);
}

const bootShield = document.getElementById('bootShield');
const cameraRig = document.getElementById('cameraRig');
const treeLeft = document.getElementById('treeLeft');
const treeRight = document.getElementById('treeRight');
const treeLeftBack = document.getElementById('treeLeftBack');
const treeRightBack = document.getElementById('treeRightBack');
const caveFlash = document.getElementById('caveFlash');
const fireflyLayer = document.getElementById('firefly-layer');
const skipBtn = document.getElementById('skipBtn');

function createAmbientFireflies() {
  for (let i = 0; i < 30; i++) {
    const fly = document.createElement('div');
    fly.classList.add('ambient-firefly');
    fly.style.left = (15 + Math.random() * 70) + '%';
    fly.style.top = (25 + Math.random() * 65) + '%';
    fly.style.animationDelay = (Math.random() * 3) + 's';
    fireflyLayer.appendChild(fly);
  }
}

async function runAutoIntro() {
  const images = Array.from(document.querySelectorAll('#forest-intro img'));
  await Promise.all(images.map(img => img.decode().catch(() => {})));

  createAmbientFireflies();
  bootShield.classList.add('hidden');

  setTimeout(() => {
    treeLeft.classList.add('open');
    treeRight.classList.add('open');
    treeLeftBack.classList.add('open');
    treeRightBack.classList.add('open');
  }, 200);

  setTimeout(() => {
    cameraRig.classList.add('move-forward');
  }, 1400);

  setTimeout(() => {
    caveFlash.classList.add('bright');
  }, 4800);

  setTimeout(() => {
    finishIntro();
  }, 5800);
}

function finishIntro() {
  if (!introContainer || introContainer.dataset.finished === "true") return;
  introContainer.dataset.finished = "true";
  introContainer.style.opacity = '0';
  document.body.style.overflow = 'auto';
  setTimeout(() => {
    introContainer.style.display = 'none';
    if (redirectUrl) window.location.replace(redirectUrl);
  }, 1100);
}

if (skipBtn) skipBtn.addEventListener('click', finishIntro);
window.addEventListener('load', () => {
  if (introShouldRun && introContainer) runAutoIntro();
});
