const createBtn = document.getElementById("create-room-btn");
const joinBtn = document.getElementById("join-room-btn");
const roomInput = document.getElementById("room-code");

// Generate 6-digit random room code
function generateRoomCode() {
  return Math.floor(100000 + Math.random() * 900000);
}

// Create Room button
createBtn.addEventListener("click", () => {
  const code = generateRoomCode();
  roomInput.value = code;
  alert(`Room created! Your room code is: ${code}`);
  // TODO: Call backend API or redirect to room page
});

// Join Room button
joinBtn.addEventListener("click", () => {
  const code = roomInput.value.trim();
  if (code.length !== 6) {
    alert("Please enter a valid 6-digit room code!");
    return;
  }
  alert(`Joining room: ${code}`);
  
  // Redirect to game lobby page (or directly to game.html if you want)
  window.location.href = "game.html";
});

// Function to adjust width based on content
function adjustInputWidth() {
  const tmpSpan = document.createElement("span");
  tmpSpan.style.visibility = "hidden";
  tmpSpan.style.whiteSpace = "pre";
  tmpSpan.style.fontSize = window.getComputedStyle(roomInput).fontSize;
  tmpSpan.style.fontFamily = window.getComputedStyle(roomInput).fontFamily;
  document.body.appendChild(tmpSpan);

  return function() {
    tmpSpan.textContent = roomInput.value || roomInput.placeholder;
    const newWidth = tmpSpan.offsetWidth + 30; // extra padding
    roomInput.style.width = newWidth + "px";
  };
}

const resizeInput = adjustInputWidth();
roomInput.addEventListener("input", resizeInput);
resizeInput(); // initialize width
