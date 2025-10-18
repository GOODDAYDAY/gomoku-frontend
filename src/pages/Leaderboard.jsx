import React, { useEffect, useState } from "react";
import SectionCard from "../components/SectionCard";
import { Link } from "react-router-dom";
import { Trophy, Medal, Star } from "lucide-react";
import BackgroundAnimation from "../components/BackgroundAnimation";

const top3 = [
  { name: "Alice", score: 1890 },
  { name: "Bob", score: 1725 },
  { name: "Chen", score: 1650 },
];

const top50 = Array.from({ length: 50 }).map((_, i) => ({
  rank: i + 1,
  name: `Player_${i + 1}`,
  score: 1500 - i * 5,
}));

export default function Leaderboard() {
  const [category, setCategory] = useState("Season");
  const [animatePodium, setAnimatePodium] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const categories = ["Daily", "Monthly", "Season"];

  useEffect(() => {
    // Trigger animations when page loads
    setTimeout(() => {
      setAnimatePodium(true);
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 4000); // stop confetti after 4s
    }, 300);
  }, []);

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#F1F1F1] dark:bg-[#0D1B2A] text-[#2F2F2F] dark:text-gray-100">
      <BackgroundAnimation stoneCount={28} intensity={12} />
      {showConfetti && <ConfettiEffect />}

      <div className="relative z-10 flex flex-col items-center px-4 py-10">

        {/* Header */}
        <h1 className="text-4xl sm:text-5xl font-extrabold text-center mb-6 bg-gradient-to-r from-[#003D7C] to-[#EF7C00] bg-clip-text text-transparent">
          Leaderboard
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mb-8 text-center text-sm sm:text-base">
          Track your rank and compete for the top spot!
        </p>

      {/* Category Tabs */}
      <div className="flex flex-wrap justify-center gap-3 mb-8">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={`px-5 py-2 rounded-full border-2 font-semibold text-sm sm:text-base transition-all duration-300 ${
              category === cat
                ? "border-[#EF7C00] text-[#EF7C00] bg-white dark:bg-[#0F2538]"
                : "border-gray-400 text-gray-500 hover:border-[#EF7C00] hover:text-[#EF7C00]"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* 🏆 Top 3 Podium */}
      <SectionCard
        title={`Top 3 Players (${category})`}
        className="w-full max-w-4xl mb-10 bg-white dark:bg-[#0F2538] shadow-lg rounded-xl p-6 sm:p-8 transition-all"
      >
        <div
          className={`flex flex-row justify-center items-end gap-3 sm:gap-6 text-center flex-wrap transition-transform duration-700 ${
            animatePodium ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
          }`}
        >
          {/* 2nd */}
          <PodiumPlayer
            position={2}
            player={top3[1]}
            height="h-28 sm:h-40 md:h-44"
            color="from-[#003D7C] to-[#1E6091]"
          />

          {/* 1st */}
          <PodiumPlayer
            position={1}
            player={top3[0]}
            height="h-32 sm:h-48 md:h-56"
            color="from-[#EF7C00] to-[#FFD166]"
            glow
          />

          {/* 3rd */}
          <PodiumPlayer
            position={3}
            player={top3[2]}
            height="h-24 sm:h-36 md:h-40"
            color="from-[#6A040F] to-[#E85D04]"
          />
        </div>
      </SectionCard>

      {/* 🧍 Player Rank Bar (between podium and table) */}
      <footer className="w-full max-w-5xl bg-gradient-to-r from-[#003D7C] to-[#002B5C] dark:from-[#0F2538] dark:to-[#0C1B2C] text-white px-6 py-3 flex flex-col sm:flex-row items-center justify-between shadow-lg rounded-xl my-6">
        <div className="flex items-center gap-2 text-sm sm:text-base">
          <span className="font-semibold text-[#FFD166]">Your Rank:</span>
          <span className="font-bold text-white">#17</span>
          <span className="text-gray-200 text-sm">/ 1000 Players</span>
        </div>

        <div className="flex items-center gap-3 mt-2 sm:mt-0">
          <span className="font-semibold text-[#FFD166]">Score:</span>
          <span className="font-bold text-white">1420</span>
          <span className="ml-4 text-sm text-gray-300">Player: Shashank</span>
        </div>
      </footer>

      {/* 🪶 Top 50 Table */}
      <SectionCard
        title={`Top 50 - ${category}`}
        className="w-full max-w-5xl bg-white dark:bg-[#0F2538] shadow-lg rounded-xl p-4 sm:p-6"
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm border-collapse">
            <thead>
              <tr className="text-gray-500 dark:text-gray-300 border-b border-gray-200 dark:border-gray-700">
                <th className="py-3 px-4">Rank</th>
                <th className="py-3 px-4">Player</th>
                <th className="py-3 px-4">Score</th>
              </tr>
            </thead>
            <tbody>
              {top50.map((row) => (
                <tr
                  key={row.rank}
                  className={`transition-colors ${
                    row.rank % 2 === 0
                      ? "bg-gray-50 dark:bg-[#102238]"
                      : "bg-white dark:bg-[#0C1B2C]"
                  } hover:bg-[#EF7C00]/10`}
                >
                  <td className="py-3 px-4 font-semibold flex items-center gap-2">
                    {row.rank <= 3 ? (
                      <RankBadge rank={row.rank} />
                    ) : (
                      <span>{row.rank}</span>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    <Link
                      to="/profile"
                      className="text-[#003D7C] dark:text-[#FFD166] hover:underline font-medium"
                    >
                      {row.name}
                    </Link>
                  </td>
                  <td className="py-3 px-4 text-[#EF7C00] font-semibold">
                    {row.score}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>

      </div>
    </div>
  );
}

/* 🥇 Podium Component */
function PodiumPlayer({ position, player, height, color, glow = false }) {
  const medal =
    position === 1 ? (
      <Trophy className="text-[#FFD700]" size={26} />
    ) : position === 2 ? (
      <Medal className="text-[#C0C0C0]" size={22} />
    ) : (
      <Star className="text-[#CD7F32]" size={20} />
    );

  return (
    <div
      className={`flex flex-col items-center justify-end relative w-24 sm:w-28 md:w-36 ${
        glow ? "animate-glow" : ""
      }`}
    >
      {/* Glow behind #1 */}
      {glow && (
        <div className="absolute -top-6 sm:-top-8 w-16 sm:w-24 h-16 sm:h-24 bg-[#FFD700] opacity-20 rounded-full blur-2xl animate-pulse"></div>
      )}

      {/* Podium block */}
      <div
        className={`w-full ${height} rounded-t-xl bg-gradient-to-t ${color} flex flex-col justify-end items-center p-2 sm:p-3 shadow-lg`}
      >
        <div className="text-sm sm:text-base md:text-lg font-bold text-white drop-shadow truncate w-full">
          {player.name}
        </div>
        <div className="text-xs text-white/90">Score: {player.score}</div>
      </div>

      {/* Medal below block */}
      <div className="mt-1 sm:mt-2 flex items-center justify-center gap-1">
        {medal}
        <span className="text-xs sm:text-sm font-semibold">{position}</span>
      </div>
    </div>
  );
}


/* 🎖 Rank Badge */
function RankBadge({ rank }) {
  const colors = {
    1: "bg-[#FFD700] text-black",
    2: "bg-[#C0C0C0] text-black",
    3: "bg-[#CD7F32] text-white",
  };
  return (
    <span
      className={`inline-block px-2 py-1 rounded-md text-xs font-bold ${colors[rank]} shadow-sm`}
    >
      #{rank}
    </span>
  );
}

/* 🎉 Confetti Animation */
function ConfettiEffect() {
  const confettiPieces = Array.from({ length: 60 });
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-50">
      {confettiPieces.map((_, i) => (
        <div
          key={i}
          className="absolute w-2 h-2 bg-[#EF7C00] animate-fall"
          style={{
            left: `${Math.random() * 100}%`,
            animationDuration: `${2 + Math.random() * 3}s`,
            animationDelay: `${Math.random() * 1.5}s`,
            backgroundColor:
              i % 3 === 0
                ? "#FFD700"
                : i % 3 === 1
                ? "#EF7C00"
                : "#003D7C",
          }}
        ></div>
      ))}
    </div>
  );
}

/* 💫 Confetti Keyframes */
const style = document.createElement("style");
style.innerHTML = `
@keyframes fall {
  0% { transform: translateY(-10vh) rotate(0deg); opacity: 1; }
  100% { transform: translateY(110vh) rotate(720deg); opacity: 0; }
}
.animate-fall { animation-name: fall; animation-timing-function: linear; }
@keyframes glow {
  0%, 100% { opacity: 0.8; transform: scale(1); }
  50% { opacity: 1; transform: scale(1.05); }
}
.animate-glow { animation: glow 2s infinite ease-in-out; }
`;
document.head.appendChild(style);
