import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "../styles/animations.css";
import "../styles/navbar.css";
import "../styles/variables.css";
import "../styles/buttons.css";
import "../styles/pages/login.css";

const LoginPage = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      alert("Please enter both username and password.");
      return;
    }
    alert(`Welcome, ${username}!`);
    navigate("/home");
  };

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

      <section className="login-section">
        <div className="login-card">
          <h2>Login to Gomoku</h2>
          <form onSubmit={handleSubmit}>
            <label htmlFor="username">Username</label>
            <input
              type="text"
              id="username"
              placeholder="Enter username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
            <label htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <button type="submit" className="btn">Login</button>
          </form>
          <p className="signup-text">
            Don't have an account? <Link to="/register" className="signup-link">Sign Up</Link>
          </p>
        </div>
      </section>
    </div>
  );
};

export default LoginPage;
