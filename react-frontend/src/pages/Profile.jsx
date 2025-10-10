import React from "react";
import "../styles/animations.css";
import "../styles/navbar.css";
import "../styles/variables.css";
import "../styles/buttons.css";
import profilePic from "../assets/images/profile.png";
import "../styles/pages/profile.css";

const Profile = () => {
  const handleLogout = () => alert("Logging out...");
  const handleEditProfile = () => alert("Edit profile clicked!");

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

      <section className="profile-section">
        <div className="profile-card">
          <div className="profile-pic">
            <img src={profilePic} alt="Profile" />
          </div>
          <div className="profile-info">
            <h2>Shashank Bagda</h2>
            <p><strong>Username:</strong> shashank123</p>
            <p><strong>Email:</strong> shashank@example.com</p>
          </div>

          <div className="profile-stats">
            <div className="stat"><h3>24</h3><p>Games Played</p></div>
            <div className="stat"><h3>18</h3><p>Wins</p></div>
            <div className="stat"><h3>6</h3><p>Losses</p></div>
          </div>

          <div className="profile-actions">
            <button className="btn" onClick={handleEditProfile}>Edit Profile</button>
            <button className="btn outline" onClick={handleLogout}>Logout</button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Profile;
