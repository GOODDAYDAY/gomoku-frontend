// JS for continuous falling stones
document.addEventListener("DOMContentLoaded", () => {
  const stoneCount = 30; // Number of stones
  const stonesContainer = document.getElementById("falling-stones");

  for (let i = 0; i < stoneCount; i++) {
    const stone = document.createElement("div");
    stone.classList.add("stone");

    // Random initial horizontal position
    stone.style.left = Math.random() * 100 + "vw";

    // Random animation duration (3-6s)
    const duration = 3 + Math.random() * 3;
    stone.style.animationDuration = `${duration}s`;

    // Random delay for natural spread
    stone.style.animationDelay = `${Math.random() * 5}s`;

    // Random size
    const size = 15 + Math.random() * 15;
    stone.style.width = `${size}px`;
    stone.style.height = `${size}px`;

    // Alternate colors for NUS theme
    stone.style.backgroundColor = i % 2 === 0 ? "#5A8FB9" : "#EF7C00";

    stonesContainer.appendChild(stone);
  }
});
