import React, { useState } from "react";
import SectionCard from "../components/SectionCard";
import Navbar from "../components/Navbar";
import StoneLayer from "../components/StoneLayer";
import { Link } from "react-router-dom";

export default function Home() {
  const [roomCode, setRoomCode] = useState("");

  const handleGenerateCode = () => {
    const newCode = Math.floor(100000 + Math.random() * 900000).toString();
    setRoomCode(newCode);
  };

  const handleJoinRoom = () => {
    if (roomCode.trim().length === 6) {
      console.log("Joining room:", roomCode);
    } else {
      alert("Please enter a valid 6-digit room code.");
    }
  };

  return (
    <div className="relative flex flex-col min-h-screen w-full overflow-hidden 
      bg-[#F1F1F1] dark:bg-gradient-to-b dark:from-[#0D1B2A] dark:via-[#0A1520] dark:to-[#0C1C2C]
      text-[#2F2F2F] dark:text-gray-100 transition-colors duration-500">
      
      {/* 🟫 Animated Gomoku Background Grid */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#00000008_1px,transparent_1px),linear-gradient(to_bottom,#00000008_1px,transparent_1px)] 
        bg-[size:40px_40px] animate-board-light 
        dark:bg-[linear-gradient(to_right,#ffffff08_1px,transparent_1px),linear-gradient(to_bottom,#ffffff08_1px,transparent_1px)] z-0" />

      {/* ⚫⚪ Random Stones */}
      <StoneLayer count={28} intensity={12} />

      {/* Hero Header */}
      <section className="relative z-10 w-full 
        bg-gradient-to-r from-[#003D7C] to-[#00254C] 
        dark:from-[#0C2A45] dark:to-[#001B33] 
        text-white text-center py-10 sm:py-14 px-4 sm:px-6 shadow-md overflow-hidden">
        
        <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_center,rgba(239,124,0,0.4)_0%,transparent_60%)] animate-pulse" />

        {/* Navbar (responsive) */}
        <div className="relative z-20 mb-4">
          <Navbar />
        </div>

        <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold mb-3 relative z-10 tracking-wide leading-snug px-2">
          Welcome to{" "}
          <span className="text-[#EF7C00] drop-shadow-[0_2px_8px_rgba(239,124,0,0.5)]">
            GOMOKU
          </span>
        </h1>
        <p className="text-base sm:text-lg md:text-xl font-light relative z-10 mb-6 px-3">
          Challenge opponents and rise to the top!
        </p>
      </section>

      {/* Main Content */}
      <section className="relative z-10 flex flex-col flex-grow items-center justify-center w-full max-w-5xl mx-auto px-4 py-12 space-y-10">
        
        {/* 🟠 Public Room */}
        <SectionCard
          title="Public Room"
          className="text-center bg-white/90 dark:bg-[#0F2538]/70 shadow-lg hover:shadow-[#EF7C00]/20 dark:hover:shadow-[#EF7C00]/30 transition-all duration-300 rounded-xl backdrop-blur-sm">
          
          <p className="mb-6 text-gray-600 dark:text-gray-300">
            Join global matchmaking and play ranked or casual matches.
          </p>
        <div className="flex flex-col sm:flex-row justify-around items-center gap-4">
          <button className="w-44 sm:w-48 font-semibold border-2 border-[#EF7C00] text-[#EF7C00] rounded-md px-6 py-3 
            hover:bg-[#EF7C00] hover:text-white active:bg-[#EF7C00]/90 transition-all duration-300 shadow-sm hover:shadow-[#EF7C00]/40">
            🥇 Join Ranked
          </button>
          <button className="w-44 sm:w-48 font-semibold border-2 border-[#003D7C] text-[#003D7C] dark:border-[#4B8CD9] dark:text-[#4B8CD9] rounded-md px-6 py-3 
            hover:bg-[#003D7C] hover:text-white dark:hover:bg-[#4B8CD9] dark:hover:text-black active:scale-95 transition-all duration-300 shadow-sm hover:shadow-[#003D7C]/40">
            🎯 Join Casual
          </button>
        </div>
        </SectionCard>

        {/* 🔵 Private Room */}
        <SectionCard
          title="Private Room"
          className="text-center bg-white/90 dark:bg-[#0F2538]/70 shadow-lg hover:shadow-[#EF7C00]/20 dark:hover:shadow-[#EF7C00]/30 transition-all duration-300 rounded-xl backdrop-blur-sm">
          
          <p className="mb-6 text-gray-600 dark:text-gray-300">
            Create or join a private game using a 6-digit code.
          </p>

          <div className="flex flex-col sm:flex-row justify-center items-center gap-4 w-full">
            <button
              onClick={handleGenerateCode}
              className="w-44 sm:w-48 font-semibold border-2 border-[#003D7C] text-[#003D7C] dark:border-[#4B8CD9] dark:text-[#4B8CD9] rounded-md px-6 py-3 
                hover:bg-[#003D7C] hover:text-white dark:hover:bg-[#4B8CD9] dark:hover:text-black active:scale-95 transition-all duration-300 shadow-sm hover:shadow-[#003D7C]/40"
            >
              ⚙️ Generate Code
            </button>

            <input
              type="text"
              maxLength={6}
              value={roomCode}
              onChange={(e) => setRoomCode(e.target.value.replace(/\D/g, ""))}
              placeholder="Enter Code"
              className="w-44 sm:w-48 text-center font-mono text-lg tracking-widest border-2 border-gray-300 dark:border-gray-600 rounded-md px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#EF7C00] bg-gray-50 dark:bg-[#15293F] dark:text-gray-100 transition-all"
            />

            <button
              onClick={handleJoinRoom}
              className="w-44 sm:w-48 font-semibold border-2 border-[#EF7C00] text-[#EF7C00] rounded-md px-6 py-3 
                hover:bg-[#EF7C00] hover:text-white active:bg-[#EF7C00]/90 transition-all duration-300 shadow-sm hover:shadow-[#EF7C00]/40"
            >
              🚀 Join Room
            </button>
          </div>

          {roomCode && (
            <p className="mt-4 text-sm text-gray-500 dark:text-gray-400">
              Share this code with your friend:{" "}
              <span className="font-bold text-[#EF7C00]">{roomCode}</span>
            </p>
          )}
        </SectionCard>
      </section>

      {/* Footer */}
      <footer className="relative z-10 mt-auto w-full py-4 text-center text-sm 
        text-gray-600 dark:text-gray-400 
        border-t border-gray-300 dark:border-[#1E324F] 
        bg-gray-100 dark:bg-[#0A1520]/80 backdrop-blur-sm">
          Made with ❤️ at NUS ISS |
        © {new Date().getFullYear()} Gomoku Multiplayer | <Link to="/credits" className="text-[#EF7C00] hover:underline">Credits</Link>
    </footer>
    </div>
  );
}
