import React, { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/animations.css";
import "../styles/navbar.css";
import "../styles/variables.css";
import "../styles/buttons.css";
import "../styles/pages/home.css";

const Home = () => {
  const navigate = useNavigate();
  const demoBoardRef = useRef(null);

  useEffect(() => {
    const demoBoard = demoBoardRef.current;
    if (!demoBoard) return;

    const size = 15;
    demoBoard.innerHTML = "";
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const cell = document.createElement("div");
        cell.classList.add("cell");
        demoBoard.appendChild(cell);
      }
    }

    const demoCells = demoBoard.querySelectorAll(".cell");
    const moves = [0, 16, 32, 48, 64, 80, 96];
    let moveIndex = 0;

    const playDemoMove = () => {
      if (moveIndex >= moves.length) return;
      const cell = demoCells[moves[moveIndex]];
      const stone = document.createElement("div");
      stone.classList.add("stone", moveIndex % 2 === 0 ? "black" : "white");
      cell.appendChild(stone);
      requestAnimationFrame(() => stone.classList.add("show"));
      moveIndex++;
      setTimeout(playDemoMove, 500);
    };

    playDemoMove();
  }, []);

  return (
    <div className="fade-in">
      <header className="navbar">
        <div className="logo">GOMOKU</div>
        <nav>
          <ul>
            <li><a href="/home">Home</a></li>
            <li><a href="/leaderboard">Leaderboard</a></li>
            <li><a href="/profile">Profile</a></li>
            <li><a href="/settings">Settings</a></li>
          </ul>
        </nav>
      </header>

      <section className="hero">
        <h1>Welcome to Gomoku Multiplayer Game</h1>
        <p>Challenge your friends and climb the leaderboard!</p>
        <div className="hero-buttons">
          <button className="btn" onClick={() => navigate("/custom-room")}>Custom Room</button>
          <button className="btn outline" onClick={() => navigate("/queue")}>Join Queue</button>
        </div>
      </section>

      <section className="game-demo">
        <h2>Game Preview</h2>
        <p className="online-count">Players online: <span id="online-count">1245</span></p>
        <div className="board" id="demo-board" ref={demoBoardRef}></div>
        <div className="game-highlights">
          <h3>Recent Highlights</h3>
          <ul>
            <li>Fastest Win: 3 mins</li>
            <li>Longest Streak: 5 Wins</li>
            <li>Recent Opponent: LiYuanXing</li>
          </ul>
        </div>
      </section>
    </div>
  );
};

export default Home;
