import React, { useEffect } from "react";
import "../styles/animations.css";
import "../styles/navbar.css";
import "../styles/variables.css";
import "../styles/pages/leaderboard.css";

const Leaderboard = () => {
  useEffect(() => {
    console.log("Leaderboard loaded");
    // Future: fetch leaderboard API data here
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

      <section className="leaderboard-section">
        <h1>Leaderboard</h1>
        <table className="leaderboard-table">
          <thead>
            <tr>
              <th>Rank</th>
              <th>Player</th>
              <th>Games Played</th>
              <th>Wins</th>
              <th>Win Rate</th>
            </tr>
          </thead>
          <tbody>
            <tr className="top-player">
              <td>1</td>
              <td>Shashank Bagda</td>
              <td>24</td>
              <td>18</td>
              <td>75%</td>
            </tr>
            <tr>
              <td>2</td>
              <td>Hao Tian</td>
              <td>20</td>
              <td>15</td>
              <td>75%</td>
            </tr>
            <tr>
              <td>3</td>
              <td>Li YuanXing</td>
              <td>22</td>
              <td>16</td>
              <td>72%</td>
            </tr>
            <tr>
              <td>4</td>
              <td>Ding Zuhao</td>
              <td>18</td>
              <td>10</td>
              <td>55%</td>
            </tr>
            <tr>
              <td>5</td>
              <td>Muqin</td>
              <td>15</td>
              <td>8</td>
              <td>53%</td>
            </tr>
          </tbody>
        </table>
      </section>
    </div>
  );
};

export default Leaderboard;
