const stones = document.querySelectorAll(".stone");
const centerStone = document.querySelector(".stone.center");
const overlay = document.getElementById("overlay");
const fadeItems = document.querySelectorAll(".fade-item");
const loader = document.getElementById("loader");

// Timings
const START_DELAY = 800; // before first stone drops
const DROP_INTERVAL = 600; // gap between stone drops
const AFTER_DROP_TO_BLACK = 800; // wait after last drop to flip
const AFTER_BLACK_TO_ZOOM = 400; // wait before zoom starts
const ZOOM_DURATION = 900; // zoom animation ms
const FADE_GAP = 500; // gap between overlay items

function dropSequence() {
  stones.forEach((stone, i) => {
    setTimeout(() => stone.classList.add("drop", "white"), START_DELAY + i * DROP_INTERVAL);
  });

  // Flip all to black
  const tBlack = START_DELAY + stones.length * DROP_INTERVAL + AFTER_DROP_TO_BLACK;
  setTimeout(() => stones.forEach(s => {
    s.classList.remove("white");
    s.classList.add("black");
  }), tBlack);

  // Zoom
  const tZoomStart = tBlack + AFTER_BLACK_TO_ZOOM;
  setTimeout(() => zoomFromCenterStone(), tZoomStart);

  // Show overlay text sequence
  const tOverlay = tZoomStart + ZOOM_DURATION + 200;
  setTimeout(() => {
    overlay.style.opacity = 1;
    fadeItems.forEach((el, idx) => {
      setTimeout(() => el.classList.add("show"), idx * FADE_GAP);
    });
  }, tOverlay);
}

function zoomFromCenterStone() {
  const rect = centerStone.getBoundingClientRect();
  const size = rect.width;
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;

  // Use NUS Orange from CSS variables
  const nusOrange = getComputedStyle(document.documentElement).getPropertyValue('--nus-orange');

  const zoomStone = document.createElement("div");
  zoomStone.style.position = "fixed";
  zoomStone.style.left = cx + "px";
  zoomStone.style.top = cy + "px";
  zoomStone.style.width = size + "px";
  zoomStone.style.height = size + "px";
  zoomStone.style.borderRadius = "50%";
  zoomStone.style.background = nusOrange.trim();
  zoomStone.style.transform = "translate(-50%, -50%) scale(1)";
  zoomStone.style.transition = `transform ${ZOOM_DURATION}ms ease-in-out`;
  zoomStone.style.zIndex = "9";
  document.body.appendChild(zoomStone);

  centerStone.style.opacity = "0";

  const diag = Math.hypot(window.innerWidth, window.innerHeight);
  const scale = (diag / size) * 1.2;

  requestAnimationFrame(() => {
    zoomStone.style.transform = `translate(-50%, -50%) scale(${scale})`;
  });
}

dropSequence();

// Auto redirect to home page with smooth fade
const totalTime = START_DELAY + stones.length * DROP_INTERVAL + AFTER_DROP_TO_BLACK + AFTER_BLACK_TO_ZOOM + ZOOM_DURATION + 500 + (fadeItems.length * FADE_GAP);

setTimeout(() => {
  document.body.style.transition = 'opacity 1s';
  document.body.style.opacity = '0';
  setTimeout(() => window.location.href = "home.html", 1000);
}, totalTime);
