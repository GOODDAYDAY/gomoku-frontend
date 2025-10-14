import React, { useState, useEffect, useRef } from "react";
import SectionCard from "../components/SectionCard";
import { useSettings } from "../context/SettingsContext";
import { Volume2, VolumeX, Mic, MicOff, Settings, RotateCcw, RotateCw, Flag, Hand, Music } from "lucide-react";

export default function GameRoom() {
  const { boardColor, blackStone, whiteStone, sound, music } = useSettings();
  const [board, setBoard] = useState(Array(15).fill().map(() => Array(15).fill(null)));
  const [currentPlayer, setCurrentPlayer] = useState("black");
  const [timerBlack, setTimerBlack] = useState(30);
  const [timerWhite, setTimerWhite] = useState(30);
  const [isMuted, setIsMuted] = useState(!sound);
  const [micOn, setMicOn] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [emote, setEmote] = useState(null);

  const timerRef = useRef();

  // 🎵 Background Music Loop
  useEffect(() => {
    const audio = new Audio("/sounds/bgm/TakeOff.mp3");
    if (music) {
      audio.loop = true;
      audio.volume = 0.5;
      audio.play().catch(() => {});
    }
    return () => audio.pause();
  }, [music]);

  // ⏱ Turn Timers
  useEffect(() => {
    timerRef.current = setInterval(() => {
      if (currentPlayer === "black") setTimerBlack((t) => (t > 0 ? t - 1 : 0));
      else setTimerWhite((t) => (t > 0 ? t - 1 : 0));
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [currentPlayer]);

  const handleMove = (r, c) => {
    if (board[r][c] || timerBlack === 0 || timerWhite === 0) return;
    const newBoard = board.map((row) => [...row]);
    newBoard[r][c] = currentPlayer;
    setBoard(newBoard);
    setCurrentPlayer((p) => (p === "black" ? "white" : "black"));
    if (sound) new Audio("/sounds/place.wav").play();
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (input.trim()) {
      setMessages((m) => [...m, { sender: currentPlayer, text: input }]);
      setInput("");
    }
  };

  const sendEmote = (emoji) => {
    setEmote(emoji);
    setTimeout(() => setEmote(null), 2000);
  };

  return (
    <div
      className="relative min-h-screen w-full flex flex-col items-center bg-[#F1F1F1] dark:bg-[#0D1B2A] text-[#2F2F2F] dark:text-gray-100 px-4 py-8"
      style={{ backgroundColor: boardColor }}
    >
      <h1 className="text-4xl font-extrabold mb-4 bg-gradient-to-r from-[#003D7C] to-[#EF7C00] bg-clip-text text-transparent">
        Game Room
      </h1>

      <div className="flex flex-col md:flex-row gap-6 w-full max-w-6xl">
        {/* 🎯 Gomoku Board */}
        <SectionCard
          title="Gomoku Board"
          className="flex-1 bg-white/90 dark:bg-[#0F2538] p-4 rounded-xl shadow-lg relative"
        >
          <div
            className="grid grid-cols-15 grid-rows-15 w-full aspect-square border-2 border-gray-400 dark:border-gray-700 mx-auto"
            style={{ backgroundColor: boardColor }}
          >
            {board.map((row, rIdx) =>
              row.map((cell, cIdx) => (
                <div
                  key={`${rIdx}-${cIdx}`}
                  onClick={() => handleMove(rIdx, cIdx)}
                  className="border border-gray-300 dark:border-gray-700 flex items-center justify-center cursor-pointer transition-all hover:bg-[#EF7C00]/10"
                >
                  {cell && (
                    <div
                      className={`rounded-full ${
                        cell === "black" ? "bg-black" : "bg-white border"
                      }`}
                      style={{
                        width: "70%",
                        height: "70%",
                        boxShadow:
                          cell === "black"
                            ? `0 0 6px ${blackStone}`
                            : `0 0 6px ${whiteStone}`,
                      }}
                    ></div>
                  )}
                </div>
              ))
            )}
          </div>

          {/* Emote Animation */}
          {emote && (
            <div className="absolute inset-0 flex justify-center items-center text-6xl animate-bounce">
              {emote}
            </div>
          )}

          {/* Timers */}
          <div className="flex justify-between mt-4 text-sm font-semibold">
            <div className="text-black dark:text-white">
              ⚫ Black: {timerBlack}s
            </div>
            <div className="text-black dark:text-white">
              ⚪ White: {timerWhite}s
            </div>
          </div>
        </SectionCard>

        {/* 💬 Chat & Controls */}
        <div className="w-full md:w-80 flex flex-col gap-4">
          <SectionCard
            title="Chat"
            className="flex flex-col flex-grow bg-white/90 dark:bg-[#0F2538] rounded-xl shadow-md p-4"
          >
            <div className="flex-1 overflow-y-auto h-60 border-b border-gray-300 dark:border-gray-700 pb-2">
              {messages.map((m, idx) => (
                <p
                  key={idx}
                  className={`text-sm my-1 ${
                    m.sender === "black" ? "text-[#003D7C]" : "text-[#EF7C00]"
                  }`}
                >
                  {m.sender}: {m.text}
                </p>
              ))}
            </div>
            <form onSubmit={handleSendMessage} className="mt-3 flex gap-2">
              <input
                type="text"
                placeholder="Type message..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                className="flex-1 px-2 py-1 border rounded dark:bg-gray-800 dark:border-gray-700"
              />
              <button
                type="submit"
                className="bg-[#EF7C00] hover:bg-[#FFD166] text-white px-3 rounded"
              >
                Send
              </button>
            </form>
          </SectionCard>

          {/* 🎭 Emotes */}
          <SectionCard
            title="Emotes"
            className="bg-white/90 dark:bg-[#0F2538] p-3 rounded-xl shadow-md"
          >
            <div className="flex flex-wrap justify-center gap-2">
              {["😀", "😎", "🔥", "💪", "😡", "🎉", "🤝"].map((e) => (
                <button
                  key={e}
                  onClick={() => sendEmote(e)}
                  className="text-2xl hover:scale-125 transition-transform"
                >
                  {e}
                </button>
              ))}
            </div>
          </SectionCard>

          {/* 🎤 Voice + Settings */}
          <SectionCard
            title="Controls"
            className="bg-white/90 dark:bg-[#0F2538] p-3 rounded-xl shadow-md"
          >
            <div className="flex justify-center gap-3">
              <button
                onClick={() => setMicOn(!micOn)}
                className={`p-2 rounded-full ${
                  micOn ? "bg-[#EF7C00]" : "bg-gray-300 dark:bg-gray-700"
                }`}
              >
                {micOn ? <Mic size={18} /> : <MicOff size={18} />}
              </button>
              <button
                onClick={() => setIsMuted(!isMuted)}
                className={`p-2 rounded-full ${
                  isMuted ? "bg-gray-300 dark:bg-gray-700" : "bg-[#EF7C00]"
                }`}
              >
                {isMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}
              </button>
              <button
                onClick={() => setMenuOpen(!menuOpen)}
                className="p-2 bg-[#003D7C] rounded-full text-white hover:bg-[#EF7C00]"
              >
                <Settings size={18} />
              </button>
            </div>

            {/* ⚙️ Mini Menu */}
            {menuOpen && (
              <div className="mt-4 p-3 border-t border-gray-300 dark:border-gray-700 space-y-2 text-sm">
                <button className="w-full py-1 rounded bg-[#EF7C00]/90 text-white">
                  🎵 Adjust Music / Sound
                </button>
                <button className="w-full py-1 rounded border border-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800">
                  🔁 Undo Move
                </button>
                <button className="w-full py-1 rounded border border-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800">
                  ↩️ Redo Move
                </button>
                <button className="w-full py-1 rounded border border-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800">
                  ✋ Draw Game
                </button>
                <button className="w-full py-1 rounded border border-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800">
                  🏳️ Surrender Game
                </button>
                <button className="w-full py-1 rounded bg-red-600 text-white">
                  🚪 Quit Game
                </button>
              </div>
            )}
          </SectionCard>
        </div>
      </div>
    </div>
  );
}
