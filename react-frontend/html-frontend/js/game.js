const board = document.getElementById("game-board");
const status = document.getElementById("game-status");

// Populate 15x15 board
for (let r = 0; r < 15; r++) {
  for (let c = 0; c < 15; c++) {
    const cell = document.createElement("div");
    cell.classList.add("cell");
    cell.dataset.row = r;
    cell.dataset.col = c;

    // Click handler demo
    cell.addEventListener("click", () => {
      if (!cell.classList.contains("stone")) {
        cell.classList.add("stone", "black"); // demo placing black stone
        status.textContent = "Opponent's turn...";
        // Add logic to switch turns / send to backend
      }
    });

    board.appendChild(cell);
  }
}

// Demo: Update opponent after 2 seconds
setTimeout(() => {
  status.textContent = "Your turn!";
}, 2000);

// Chat Demo
const chatBox = document.getElementById("chat-box");
const chatInput = document.getElementById("chat-input");
const sendBtn = document.getElementById("send-btn");

sendBtn.addEventListener("click", () => {
  const msg = chatInput.value.trim();
  if (msg === "") return;
  const message = document.createElement("p");
  message.textContent = `You: ${msg}`;
  chatBox.appendChild(message);
  chatInput.value = "";
  chatBox.scrollTop = chatBox.scrollHeight;
});
