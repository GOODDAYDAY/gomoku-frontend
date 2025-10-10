import React, { useEffect, useState } from "react";
import "../styles/animations.css";
import "../styles/navbar.css";
import "../styles/variables.css";
import "../styles/buttons.css";
import "../styles/pages/game.css";

import myProfile from "../assets/images/profile.png";
import opponent1 from "../assets/images/opponent1.png";

const GameRoom = () => {
  const [board, setBoard] = useState(Array(15).fill(null).map(() => Array(15).fill(null)));
  const [turn, setTurn] = useState("black");
  const [status, setStatus] = useState("Waiting for opponent...");
  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => setStatus("Your turn!"), 2000);
    return () => clearTimeout(timer);
  }, []);

  const handleCellClick = (row, col) => {
    if (board[row][col]) return;
    const newBoard = board.map(r => [...r]);
    newBoard[row][col] = turn;
    setBoard(newBoard);
    setTurn(turn === "black" ? "white" : "black");
    setStatus(turn === "black" ? "Opponent's turn..." : "Your turn!");
  };

  const handleSendMessage = () => {
    if (!chatInput.trim()) return;
    setChatMessages([...chatMessages, `You: ${chatInput}`]);
    setChatInput("");
  };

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

      <section className="lobby-section">
        <div className="player-panel">
          <div className="player you">
            <img src={myProfile} alt="You" />
            <p className="username">You</p>
          </div>
          <div className="status"><p id="game-status">{status}</p></div>
          <div className="player opponent">
            <img src={opponent1} alt="Opponent" />
            <p className="username">Opponent</p>
          </div>
        </div>

        <div className="game-board-container">
          <div className="board" id="game-board">
            {board.map((row, rIdx) =>
              row.map((cell, cIdx) => (
                <div
                  key={`${rIdx}-${cIdx}`}
                  className={`cell ${cell ? "stone " + cell : ""}`}
                  onClick={() => handleCellClick(rIdx, cIdx)}
                />
              ))
            )}
          </div>
        </div>

        <div className="chat-panel">
          <h3>Chat</h3>
          <div className="chat-box">
            {chatMessages.map((msg, idx) => <p key={idx}>{msg}</p>)}
          </div>
          <input
            type="text"
            placeholder="Type a message..."
            value={chatInput}
            onChange={e => setChatInput(e.target.value)}
            onKeyDown={e => e.key === "Enter" && handleSendMessage()}
          />
          <button className="btn" onClick={handleSendMessage}>Send</button>
        </div>
      </section>
    </div>
  );
};

export default GameRoom;
