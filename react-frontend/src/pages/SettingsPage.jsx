// src/pages/SettingsPage.jsx
import React, { useState } from "react";
import { Link } from "react-router-dom";
import "../styles/pages/settings.css";

const SettingsPage = () => {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [sound, setSound] = useState(true);
  const [notifications, setNotifications] = useState(true);
  const [darkTheme, setDarkTheme] = useState(false);

  const handleSave = () => {
    if (password && password !== confirmPassword) {
      alert("Passwords do not match!");
      return;
    }
    alert("Settings saved!");
    console.log({ password, sound, notifications, darkTheme });
  };

  const handleCancel = () => {
    alert("Changes canceled");
    setPassword("");
    setConfirmPassword("");
    setSound(true);
    setNotifications(true);
    setDarkTheme(false);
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

      <section className="settings-section">
        <h1>Settings</h1>

        <div className="settings-card">
          <h2>Account</h2>
          <div className="form-group">
            <label htmlFor="password">Change Password</label>
            <input
              type="password"
              id="password"
              placeholder="Enter new password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label htmlFor="confirm-password">Confirm Password</label>
            <input
              type="password"
              id="confirm-password"
              placeholder="Confirm new password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </div>
        </div>

        <div className="settings-card">
          <h2>Preferences</h2>
          <div className="form-group toggle">
            <label htmlFor="sound">Sound</label>
            <input
              type="checkbox"
              id="sound"
              checked={sound}
              onChange={() => setSound(!sound)}
            />
          </div>
          <div className="form-group toggle">
            <label htmlFor="notifications">Notifications</label>
            <input
              type="checkbox"
              id="notifications"
              checked={notifications}
              onChange={() => setNotifications(!notifications)}
            />
          </div>
          <div className="form-group toggle">
            <label htmlFor="theme">Dark Theme</label>
            <input
              type="checkbox"
              id="theme"
              checked={darkTheme}
              onChange={() => setDarkTheme(!darkTheme)}
            />
          </div>
        </div>

        <div className="settings-actions">
          <button className="btn save" onClick={handleSave}>Save</button>
          <button className="btn cancel" onClick={handleCancel}>Cancel</button>
        </div>
      </section>
    </div>
  );
};

export default SettingsPage;
