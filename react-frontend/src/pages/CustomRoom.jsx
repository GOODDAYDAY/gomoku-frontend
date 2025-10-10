import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/animations.css";
import "../styles/navbar.css";
import "../styles/variables.css";
import "../styles/buttons.css";
import "../styles/pages/custom-room.css";

const CustomRoom = () => {
  const [roomCode, setRoomCode] = useState("");
  const inputRef = useRef(null);
  const navigate = useNavigate();

  const generateRoomCode = () => Math.floor(100000 + Math.random() * 900000).toString();

  const handleCreateRoom = () => {
    const code = generateRoomCode();
    setRoomCode(code);
    alert(`Room created! Your room code is: ${code}`);
  };

  const handleJoinRoom = () => {
    if (roomCode.trim().length !== 6) {
      alert("Please enter a valid 6-digit room code!");
      return;
    }
    alert(`Joining room: ${roomCode}`);
    navigate("/game");
  };

  useEffect(() => {
    if (!inputRef.current) return;

    const adjustWidth = () => {
      const tmpSpan = document.createElement("span");
      tmpSpan.style.visibility = "hidden";
      tmpSpan.style.whiteSpace = "pre";
      const style = window.getComputedStyle(inputRef.current);
      tmpSpan.style.fontSize = style.fontSize;
      tmpSpan.style.fontFamily = style.fontFamily;
      tmpSpan.textContent = roomCode || inputRef.current.placeholder;
      document.body.appendChild(tmpSpan);
      inputRef.current.style.width = `${tmpSpan.offsetWidth + 20}px`;
      document.body.removeChild(tmpSpan);
    };

    adjustWidth();
  }, [roomCode]);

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

      <section className="custom-room-section">
        <h1>Custom Room</h1>
        <div className="room-actions">
          <button className="btn" onClick={handleCreateRoom}>Create Room</button>
          <div className="join-room">
            <input
              ref={inputRef}
              type="text"
              placeholder="Enter Room Code"
              value={roomCode}
              onChange={(e) => setRoomCode(e.target.value)}
              maxLength={6}
            />
            <button className="btn outline" onClick={handleJoinRoom}>Join Room</button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default CustomRoom;
