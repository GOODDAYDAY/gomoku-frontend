import React, { useState, useEffect, useRef } from "react";
import SectionCard from "../components/SectionCard";
import { useSettings } from "../context/SettingsContext";
import BackgroundAnimation from "../components/BackgroundAnimation";
import { Volume2, VolumeX, Mic, MicOff, Settings } from "lucide-react";

export default function GameRoom() {
  const { boardColor, blackStone, whiteStone, sound, music } = useSettings();

  // === Board math: EXACT 15×15 intersections ===
  const INTERSECTIONS = 15;                 // number of intersection points per side
  const STEPS = INTERSECTIONS - 1;          // gaps between intersections (14)
  const STEP_PCT = 100 / STEPS;             // % distance between two adjacent intersections
  const EDGE_PADDING_PCT = STEP_PCT / 2;    // padding so edge stones are not clipped
  const HITBOX_PCT = STEP_PCT;              // square click/hover area centered at a node

  const [board, setBoard] = useState(
    Array(INTERSECTIONS).fill().map(() => Array(INTERSECTIONS).fill(null))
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

  // 🎵 Background music
  useEffect(() => {
    const audio = new Audio("/sounds/bgm/TakeOff.mp3");
    if (music) {
      audio.loop = true;
      audio.volume = 0.4;
      audio.play().catch(() => {});
    }
    return () => audio.pause();
  }, [music]);

  // ⏱ Timers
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

  // Chat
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
    <div className="relative min-h-screen w-full overflow-hidden bg-[#F1F1F1] dark:bg-[#0D1B2A] text-[#2F2F2F] dark:text-gray-100">
      <BackgroundAnimation stoneCount={30} intensity={14} />

      <div className="relative z-10 flex flex-col items-center px-4 py-8">
        <h1 className="text-4xl font-extrabold mb-4 bg-gradient-to-r from-[#003D7C] to-[#EF7C00] bg-clip-text text-transparent">
          Game Room
        </h1>

        <div className="flex flex-col md:flex-row gap-6 w-full max-w-6xl">
          {/* 🎯 Game Board */}
          <SectionCard
            title="Gomoku Board"
            className="flex-1 bg-white/90 dark:bg-[#0F2538] p-4 rounded-xl shadow-lg relative flex flex-col items-center"
          >
            {/* Outer wrapper: padding keeps edge intersections inside, so stones never clip */}
            <div
              className="relative aspect-square w-full max-w-[600px] rounded-lg shadow-inner border-2 dark:border-gray-700"
              style={{ padding: `${EDGE_PADDING_PCT}%`, backgroundColor: boardColor }}
            >
              {/* Inner grid with 15×15 intersections -> 15 lines each way */}
              <div
                className="absolute inset-0"
                style={{
                  backgroundImage:
                    "linear-gradient(to right, rgba(0,0,0,0.15) 1px, transparent 1px), linear-gradient(to bottom, rgba(0,0,0,0.15) 1px, transparent 1px)",
                  backgroundSize: `calc(100% / ${STEPS}) calc(100% / ${STEPS})`,
                }}
              >
                {/* Intersections: place nodes at exact centers */}
                {board.map((row, rIdx) =>
                  row.map((cell, cIdx) => {
                    const left = (cIdx / STEPS) * 100; // 0..100%
                    const top = (rIdx / STEPS) * 100;  // 0..100%
                    const isHovered =
                      hoverCell && hoverCell[0] === rIdx && hoverCell[1] === cIdx;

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
                          transform: "translate(-50%, -50%)", // <-- centers the hitbox on the intersection
                        }}
                      >
                        {/* Optional hover preview (kept subtle; remove if not needed) */}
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

                        {/* Placed stone – perfectly centered */}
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

            {/* 🕒 Timers */}
            <div className="flex justify-between mt-5 text-sm sm:text-base font-semibold w-full max-w-[600px]">
              <span className="text-[#003D7C] dark:text-[#FFD166]">
                ⚫ Black Timer: {timerBlack}s
              </span>
              <span className="text-[#EF7C00]">⚪ White Timer: {timerWhite}s</span>
            </div>

            {/* 🎭 Emote Animation */}
            {emote && (
              <div className="absolute inset-0 flex justify-center items-center text-6xl animate-bounce">
                {emote}
              </div>
            )}
          </SectionCard>

          {/* 💬 Right Pane (Chat, Emotes, Controls) */}
          <div className="w-full md:w-80 flex flex-col gap-4">
            {/* Chat */}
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

              {/* Contained input + button (no overflow) */}
              <form onSubmit={handleSendMessage} className="mt-3 flex gap-2 w-full">
                <input
                  type="text"
                  placeholder="Type message..."
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  className="flex-1 px-3 py-2 border rounded-lg dark:bg-gray-800 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-[#EF7C00]"
                />
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#EF7C00] hover:bg-[#FFD166] text-white rounded-lg shrink-0 transition"
                >
                  Send
                </button>
              </form>
            </SectionCard>

            {/* Controls */}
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
                    🏳️ Surrender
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
    </div>
  );
}
