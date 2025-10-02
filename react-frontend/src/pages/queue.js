// Carousel of opponent profiles
const opponentPhoto = document.getElementById("opponent-photo");
const opponentName = document.getElementById("opponent-name");

// Sample opponents (from assets folder)
const opponents = [
  { name: "Cheng Muqin", photo: "./assets/images/opponent1.png" },
  { name: "LiYuanXing", photo: "./assets/images/opponent2.png" },
  { name: "Xinyi", photo: "./assets/images/opponent3.png" },
  { name: "Hao Tian", photo: "./assets/images/opponent4.png" },
  { name: "Chun", photo: "./assets/images/opponent5.png" },
  { name: "Ding Zuhao", photo: "./assets/images/opponent6.png" }  
];

// Your profile
const myProfilePhoto = "./assets/images/profile.png";
document.querySelector(".player .profile").src = myProfilePhoto;

let index = 0;
let interval;

// Start carousel
function startCarousel() {
  interval = setInterval(() => {
    const current = opponents[index];
    opponentPhoto.src = current.photo;
    opponentName.textContent = current.name;
    index = (index + 1) % opponents.length;
  }, 200); // speed of carousel
}

// Stop carousel after 3 seconds and pick a random opponent
function stopCarousel() {
  clearInterval(interval);
  const finalOpponent = opponents[Math.floor(Math.random() * opponents.length)];
  opponentPhoto.src = finalOpponent.photo;
  opponentName.textContent = finalOpponent.name;

  // Redirect to game.html after a short delay to show opponent
  setTimeout(() => {
    window.location.href = "./game.html";
  }, 1500); // 1.5s delay
}

// Start carousel on page load
window.addEventListener("DOMContentLoaded", () => {
  startCarousel();
  setTimeout(stopCarousel, 3000); // stops after 3s
});
