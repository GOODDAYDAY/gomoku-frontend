// Home page button redirects
document.addEventListener("DOMContentLoaded", () => {
  const customRoomBtn = document.getElementById("custom-room-btn");
  const joinQueueBtn = document.getElementById("join-queue-btn");

  customRoomBtn.addEventListener("click", () => {
    window.location.href = "custom-room.html";
  });

  joinQueueBtn.addEventListener("click", () => {
    window.location.href = "queue.html";
  });
});

const demoBoard = document.getElementById("demo-board");
const size = 15;

// Generate 15x15 cells
for(let r=0; r<size; r++) {
  for(let c=0; c<size; c++) {
    const cell = document.createElement("div");
    cell.classList.add("cell");
    demoBoard.appendChild(cell);
  }
}

// Demo moves (animated)
const demoCells = demoBoard.querySelectorAll(".cell");
const moves = [0, 16, 32, 48, 64, 80, 96]; // sample indices for demo moves
let moveIndex = 0;

function playDemoMove() {
  if(moveIndex >= moves.length) return;
  const cell = demoCells[moves[moveIndex]];
  const stone = document.createElement("div");
  stone.classList.add("stone", moveIndex % 2 === 0 ? "black" : "white");
  cell.appendChild(stone);

  // Animate drop
  requestAnimationFrame(() => stone.classList.add("show"));

  moveIndex++;
  setTimeout(playDemoMove, 500); // 0.5s interval
}

window.addEventListener("DOMContentLoaded", playDemoMove);
