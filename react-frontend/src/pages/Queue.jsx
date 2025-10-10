import React, { useEffect, useState } from "react";
import "../styles/animations.css";
import "../styles/navbar.css";
import "../styles/variables.css";
import "../styles/buttons.css";
import "../styles/pages/queue.css";

import myProfile from "../assets/images/profile.png";
import opponent1 from "../assets/images/opponent1.png";
import opponent2 from "../assets/images/opponent2.png";
import opponent3 from "../assets/images/opponent3.png";
import opponent4 from "../assets/images/opponent4.png";
import opponent5 from "../assets/images/opponent5.png";
import opponent6 from "../assets/images/opponent6.png";

const Queue = () => {
  const opponents = [
    { name: "Cheng Muqin", photo: opponent1 },
    { name: "LiYuanXing", photo: opponent2 },
    { name: "Xinyi", photo: opponent3 },
    { name: "Hao Tian", photo: opponent4 },
    { name: "Chun", photo: opponent5 },
    { name: "Ding Zuhao", photo: opponent6 },
  ];

  const [currentIndex, setCurrentIndex] = useState(0);
  const [finalOpponent, setFinalOpponent] = useState(null);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex(prev => (prev + 1) % opponents.length);
    }, 200);

    const timeout = setTimeout(() => {
      clearInterval(interval);
      setFinalOpponent(opponents[Math.floor(Math.random() * opponents.length)]);
      setTimeout(() => window.location.href = "/game", 1500);
    }, 3000);

    return () => {
      clearInterval(interval);
      clearTimeout(timeout);
    };
  }, []);

  const displayOpponent = finalOpponent || opponents[currentIndex];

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

      <section className="queue-section">
        <h1>Finding Opponent...</h1>
        <div className="matchup">
          <div className="player">
            <img src={myProfile} alt="You" className="profile" />
            <p className="username">Shashank Bagda</p>
          </div>
          <div className="vs">VS</div>
          <div className="opponent">
            <img src={displayOpponent.photo} alt="Opponent" className="profile" />
            <p className="username">{displayOpponent.name}</p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Queue;
