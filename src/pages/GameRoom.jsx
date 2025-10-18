import React, { useState, useEffect, useRef } from "react";
import SectionCard from "../components/SectionCard";
import { useSettings } from "../context/SettingsContext";
import BackgroundAnimation from "../components/BackgroundAnimation";
import { Volume2, VolumeX, Mic, MicOff, Settings } from "lucide-react";

export default function GameRoom() {
  const { boardColor, blackStone, whiteStone, sound } = useSettings();

  // === Board math: EXACT 15×15 intersections ===
  const INTERSECTIONS = 15;
  const STEPS = INTERSECTIONS - 1;
  const STEP_PCT = 100 / STEPS;
  const EDGE_PADDING_PCT = STEP_PCT / 2;
  const HITBOX_PCT = STEP_PCT;

  const [board, setBoard] = useState(
    Array(INTERSECTIONS)
      .fill()
      .map(() => Array(INTERSECTIONS).fill(null))
  );
  const [currentPlayer, setCurrentPlayer] = useState("black");
  const [hoverCell, setHoverCell] = useState(null);

  const [isMuted, setIsMuted] = useState(!sound);
  const [micOn, setMicOn] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [emote, setEmote] = useState(null);

  const [timerBlack, setTimerBlack] = useState(30);
  const [timerWhite, setTimerWhite] = useState(30);
  const timerRef = useRef();

  // Timer logic
  useEffect(() => {
    timerRef.current = setInterval(() => {
      if (currentPlayer === "black") setTimerBlack((t) => (t > 0 ? t - 1 : 0));
      else setTimerWhite((t) => (t > 0 ? t - 1 : 0));
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [currentPlayer]);

  const handleMove = (r, c) => {
    if (board[r][c]) return;
    const newBoard = board.map((row) => [...row]);
    newBoard[r][c] = currentPlayer;
    setBoard(newBoard);
    setCurrentPlayer((p) => (p === "black" ? "white" : "black"));
    if (sound && !isMuted) new Audio("/sounds/place.wav").play();
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (input.trim()) {
      setMessages((m) => [...m, { sender: currentPlayer, text: input.trim() }]);
      setInput("");
    }
  };

  const sendEmote = (emoji) => {
    setEmote(emoji);
    setTimeout(() => setEmote(null), 2000);
  };

  return (
    <div className="relative min-h-screen w-full bg-[#F1F1F1] dark:bg-[#0D1B2A] text-gray-900 dark:text-gray-100 overflow-hidden">
      <BackgroundAnimation stoneCount={30} intensity={14} />

      <div className="relative z-10 flex flex-col items-center pb-6">
        <h1 className="text-3xl sm:text-4xl font-extrabold my-4 bg-gradient-to-r from-[#003D7C] to-[#EF7C00] bg-clip-text text-transparent">
          Game Room
        </h1>

        {/* === Controls Bar (Sticky) === */}
        <div className="sticky top-0 z-20 w-full bg-white/80 dark:bg-[#0F2538]/80 backdrop-blur rounded-b-xl shadow-sm p-2 sm:p-3 flex flex-col sm:flex-row justify-center items-center gap-2 sm:gap-4">
          {/* Basic Control Buttons */}
          <div className="flex justify-center items-center gap-2 sm:gap-3">
            <button
              onClick={() => setMicOn(!micOn)}
              className={`p-2 sm:p-2.5 rounded-full transition ${
                micOn ? "bg-[#EF7C00]" : "bg-gray-300 dark:bg-gray-700"
              }`}
            >
              {micOn ? <Mic size={18} /> : <MicOff size={18} />}
            </button>

            <button
              onClick={() => setIsMuted(!isMuted)}
              className={`p-2 sm:p-2.5 rounded-full transition ${
                isMuted ? "bg-gray-300 dark:bg-gray-700" : "bg-[#EF7C00]"
              }`}
            >
              {isMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}
            </button>

            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className={`p-2 sm:p-2.5 rounded-full text-white transition-transform duration-300 ${
                menuOpen
                  ? "bg-[#EF7C00] rotate-90"
                  : "bg-[#003D7C] hover:bg-[#EF7C00]"
              }`}
            >
              <Settings size={18} />
            </button>
          </div>

          {/* Responsive Controls Menu */}
          <div
            className={`transition-all duration-300 ease-in-out overflow-hidden w-full sm:w-auto ${
              menuOpen
                ? "opacity-100 max-h-40 mt-2 sm:mt-0"
                : "opacity-0 max-h-0 mt-0 pointer-events-none"
            }`}
          >
            {menuOpen && (
              <div
                className="
                  flex flex-wrap justify-center sm:justify-start gap-2 sm:gap-3
                  px-2 py-2 sm:py-1 border-t sm:border-t-0 sm:border-l
                  border-gray-300 dark:border-gray-700
                  text-xs sm:text-sm
                "
              >
                {[
                  { text: "Undo", icon: "🔁" },
                  { text: "Redo", icon: "↩️" },
                  { text: "Draw", icon: "✋" },
                  { text: "Surrender", icon: "🏳️" },
                  { text: "Quit", icon: "🚪" },
                ].map((b, i) => (
                  <button
                    key={i}
                    className="
                      flex items-center justify-center gap-1 px-3 py-1.5
                      bg-white/80 dark:bg-gray-800/70 border border-gray-400 rounded
                      transition hover:border-[#EF7C00] hover:shadow-sm
                      w-[45%] sm:w-auto text-center
                    "
                  >
                    <span>{b.icon}</span>
                    <span className="whitespace-nowrap">{b.text}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* === Main Content === */}
        <div className="flex flex-col lg:flex-row gap-6 w-full max-w-6xl mt-6 px-3">
          {/* Game Board */}
          <div className="flex-1 flex flex-col items-center">
            <SectionCard className="w-full bg-white/90 dark:bg-[#0F2538] p-3 sm:p-4 rounded-xl shadow-md flex flex-col items-center">
              <div
                className="relative aspect-square w-full max-w-[600px] rounded-lg shadow-inner border-2 dark:border-gray-700"
                style={{
                  padding: `${EDGE_PADDING_PCT}%`,
                  backgroundColor: boardColor,
                }}
              >
                <div
                  className="absolute inset-0"
                  style={{
                    backgroundImage:
                      "linear-gradient(to right, rgba(0,0,0,0.15) 1px, transparent 1px), linear-gradient(to bottom, rgba(0,0,0,0.15) 1px, transparent 1px)",
                    backgroundSize: `calc(100% / ${STEPS}) calc(100% / ${STEPS})`,
                  }}
                >
                  {board.map((row, rIdx) =>
                    row.map((cell, cIdx) => {
                      const left = (cIdx / STEPS) * 100;
                      const top = (rIdx / STEPS) * 100;
                      const isHovered =
                        hoverCell &&
                        hoverCell[0] === rIdx &&
                        hoverCell[1] === cIdx;
                      return (
                        <div
                          key={`${rIdx}-${cIdx}`}
                          onClick={() => handleMove(rIdx, cIdx)}
                          onMouseEnter={() => setHoverCell([rIdx, cIdx])}
                          onMouseLeave={() => setHoverCell(null)}
                          className="absolute flex items-center justify-center cursor-pointer"
                          style={{
                            left: `${left}%`,
                            top: `${top}%`,
                            width: `${HITBOX_PCT}%`,
                            height: `${HITBOX_PCT}%`,
                            transform: "translate(-50%, -50%)",
                          }}
                        >
                          {!cell && isHovered && (
                            <div
                              className={`rounded-full opacity-50 ${
                                currentPlayer === "black"
                                  ? "bg-black"
                                  : "bg-white border border-gray-300"
                              }`}
                              style={{ width: "70%", height: "70%" }}
                            />
                          )}
                          {cell && (
                            <div
                              className={`rounded-full ${
                                cell === "black" ? "bg-black" : "bg-white"
                              }`}
                              style={{
                                width: "70%",
                                height: "70%",
                                boxShadow:
                                  cell === "black"
                                    ? `0 0 10px ${blackStone}`
                                    : `0 0 10px ${whiteStone}`,
                                border:
                                  cell === "white"
                                    ? "2px solid rgba(0,0,0,0.1)"
                                    : "none",
                              }}
                            />
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Timers */}
              <div className="flex justify-between mt-3 w-full max-w-[600px] text-sm sm:text-base font-semibold">
                <span className="text-[#003D7C] dark:text-[#FFD166]">
                  ⚫ Black: {timerBlack}s
                </span>
                <span className="text-[#EF7C00]">⚪ White: {timerWhite}s</span>
              </div>

              {emote && (
                <div className="absolute inset-0 flex justify-center items-center text-6xl animate-bounce">
                  {emote}
                </div>
              )}
            </SectionCard>
          </div>

          {/* Sidebar: Chat + Emotes */}
          <div className="w-full lg:w-[320px] flex flex-col gap-4">
            {/* Chat */}
            <SectionCard className="flex flex-col bg-white/90 dark:bg-[#0F2538] rounded-xl shadow-md p-3 sm:p-4 h-[340px]">
              <h2 className="text-lg font-semibold mb-2">Chat</h2>
              <div className="flex-1 overflow-y-auto border-b border-gray-300 dark:border-gray-700 pb-2">
                {messages.map((m, idx) => (
                  <p
                    key={idx}
                    className={`text-sm my-1 ${
                      m.sender === "black"
                        ? "text-[#003D7C]"
                        : "text-[#EF7C00]"
                    }`}
                  >
                    {m.sender}: {m.text}
                  </p>
                ))}
              </div>
              <form
                onSubmit={handleSendMessage}
                className="mt-2 flex border rounded-lg overflow-hidden focus-within:ring-1 focus-within:ring-[#EF7C00]"
              >
                <input
                  type="text"
                  placeholder="Type..."
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  className="flex-1 px-2 py-1 text-sm dark:bg-gray-800 focus:outline-none"
                />
                <button
                  type="submit"
                  className="bg-[#EF7C00] text-white flex items-center justify-center w-10 hover:bg-[#FFD166]"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="w-5 h-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M22 2L11 13M22 2L15 22L11 13L2 9L22 2Z"
                    />
                  </svg>
                </button>
              </form>
            </SectionCard>

            {/* Emotes */}
            <SectionCard className="bg-white/90 dark:bg-[#0F2538] p-3 rounded-xl shadow-md">
              <h2 className="text-lg font-semibold mb-2">Emotes</h2>
              <div className="flex flex-wrap justify-center gap-3">
                {["😀", "😎", "🔥", "💪", "😡", "🎉", "🤝", "😢", "🤔", "👏"].map(
                  (emoji) => (
                    <button
                      key={emoji}
                      onClick={() => sendEmote(emoji)}
                      className="text-2xl transition-transform hover:scale-125"
                    >
                      {emoji}
                    </button>
                  )
                )}
              </div>
            </SectionCard>
          </div>
        </div>
      </div>
    </div>
  );
}
