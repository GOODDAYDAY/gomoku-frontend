import React, { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import "../styles/animations.css";
import "../styles/navbar.css";
import "../styles/variables.css";
import "../styles/buttons.css";
import "../styles/pages/error.css";

const ErrorPage = () => {
  const stonesContainerRef = useRef(null);

  useEffect(() => {
    const container = stonesContainerRef.current;
    if (!container) return;

    const count = 30;
    for (let i = 0; i < count; i++) {
      const stone = document.createElement("div");
      stone.classList.add("stone");
      stone.style.left = `${Math.random() * 100}vw`;
      const duration = 3 + Math.random() * 3;
      stone.style.animationDuration = `${duration}s`;
      stone.style.animationDelay = `${Math.random() * 5}s`;
      const size = 15 + Math.random() * 15;
      stone.style.width = `${size}px`;
      stone.style.height = `${size}px`;
      stone.style.backgroundColor = i % 2 === 0 ? "#5A8FB9" : "#EF7C00";
      container.appendChild(stone);
    }
  }, []);

  return (
    <div className="fade-in">
      <header className="navbar">
        <div className="logo">GOMOKU</div>
        <nav>
          <ul>
            <li><Link to="/home">Home</Link></li>
            <li><Link to="/leaderboard">Leaderboard</Link></li>
            <li><Link to="/profile">Profile</Link></li>
            <li><Link to="/settings">Settings</Link></li>
          </ul>
        </nav>
      </header>

      <div className="falling-stones" ref={stonesContainerRef}></div>

      <section className="error-section">
        <h1>ERROR - 404</h1>
        <p>Oops! The page you are looking for does not exist.</p>
        <Link to="/home" className="btn-home">Go Back Home</Link>
      </section>
    </div>
  );
};

export default ErrorPage;
