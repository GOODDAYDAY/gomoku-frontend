import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Trophy, Medal, Star } from "lucide-react";
import SectionCard from "../components/SectionCard";
import BackgroundAnimation from "../components/BackgroundAnimation";
import { fetchLeaderboard, fetchUserRank } from "../api/leaderboard";
import { addAuthChangeListener } from "../utils/authState";

const readAuthStatus = () => {
  if (typeof window === "undefined") {
    return false;
  }
  return (
    localStorage.getItem("loggedIn") === "1" &&
    !!localStorage.getItem("token") &&
    !!localStorage.getItem("userId")
  );
};

export default function Leaderboard() {
  const [category, setCategory] = useState("Season");
  const [animatePodium, setAnimatePodium] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [podiumPlayers, setPodiumPlayers] = useState([]);
  const [leaderboardRows, setLeaderboardRows] = useState([]);
  const [userRank, setUserRank] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const categories = ["Daily", "Monthly", "Season"];
  const [hasAuth, setHasAuth] = useState(() => readAuthStatus());
  const podiumFirst = podiumPlayers[0] || null;
  const podiumSecond = podiumPlayers[1] || null;
  const podiumThird = podiumPlayers[2] || null;
  const leaderboardEmpty = !loading && !error && leaderboardRows.length === 0;

  useEffect(() => {
    // Trigger animations when page loads
    setTimeout(() => {
      setAnimatePodium(true);
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 4000); // stop confetti after 4s
    }, 300);
  }, []);

  useEffect(() => {
    const handleAuthChange = () => {
      setHasAuth(readAuthStatus());
    };
    const unsubscribe = addAuthChangeListener(handleAuthChange);
    window.addEventListener("storage", handleAuthChange);
    return () => {
      unsubscribe();
      window.removeEventListener("storage", handleAuthChange);
    };
  }, []);

  useEffect(() => {
    if (!hasAuth) {
      setLoading(false);
      setLeaderboardRows([]);
      setPodiumPlayers([]);
      setUserRank(null);
      setError("Please sign in to view the leaderboard.");
      return;
    }

    let cancelled = false;
    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const [leaderboardData, userData] = await Promise.all([
          fetchLeaderboard(category).catch((err) => {
            throw err;
          }),
          fetchUserRank(category).catch((err) => {
            if (err?.status === 404) {
              return null;
            }
            throw err;
          }),
        ]);

        if (cancelled) {
          return;
        }

        const normalizedEntries = normalizeLeaderboardEntries(leaderboardData).slice(0, 50);
        setLeaderboardRows(normalizedEntries);
        setPodiumPlayers(normalizedEntries.slice(0, 3));

        const normalizedUser = normalizeUserRank(userData, normalizedEntries.length, leaderboardData);
        setUserRank(normalizedUser);
      } catch (err) {
        if (!cancelled) {
          setError(err?.message || "Failed to load leaderboard.");
          setLeaderboardRows([]);
          setPodiumPlayers([]);
          setUserRank(null);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [category, hasAuth]);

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

        {error && (
          <div className="w-full max-w-4xl mb-6 text-sm sm:text-base text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700 px-4 py-3 rounded-lg">
            {error}
          </div>
        )}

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
        {loading ? (
          <LoadingState message="Loading leaderboard..." />
        ) : error ? (
          <EmptyState message={error} />
        ) : leaderboardEmpty ? (
          <EmptyState message="No leaderboard data available yet. Play some matches to get ranked!" />
        ) : (
          <div
            className={`flex flex-row justify-center items-end gap-3 sm:gap-6 text-center flex-wrap transition-transform duration-700 ${
              animatePodium ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
            }`}
          >
            {/* 2nd */}
            <PodiumPlayer
              position={2}
              player={podiumSecond}
              height="h-28 sm:h-40 md:h-44"
              color="from-[#003D7C] to-[#1E6091]"
            />

            {/* 1st */}
            <PodiumPlayer
              position={1}
              player={podiumFirst}
              height="h-32 sm:h-48 md:h-56"
              color="from-[#EF7C00] to-[#FFD166]"
              glow
            />

            {/* 3rd */}
            <PodiumPlayer
              position={3}
              player={podiumThird}
              height="h-24 sm:h-36 md:h-40"
              color="from-[#6A040F] to-[#E85D04]"
            />
          </div>
        )}
      </SectionCard>

      {/* 🧍 Player Rank Bar (between podium and table) */}
      <footer className="w-full max-w-5xl bg-gradient-to-r from-[#003D7C] to-[#002B5C] dark:from-[#0F2538] dark:to-[#0C1B2C] text-white px-6 py-3 flex flex-col sm:flex-row items-center justify-between shadow-lg rounded-xl my-6">
        {userRank ? (
          <>
            <div className="flex items-center gap-2 text-sm sm:text-base">
              <span className="font-semibold text-[#FFD166]">Your Rank:</span>
              <span className="font-bold text-white">
                {userRank.rank > 0 ? `#${userRank.rank}` : "Unranked"}
              </span>
              {userRank.totalPlayers ? (
                <span className="text-gray-200 text-sm">
                  / {userRank.totalPlayers} Players
                </span>
              ) : null}
            </div>

            <div className="flex items-center gap-3 mt-2 sm:mt-0">
              <span className="font-semibold text-[#FFD166]">Score:</span>
              <span className="font-bold text-white">
                {userRank.score != null ? userRank.score : "—"}
              </span>
              {userRank.nickname ? (
                <span className="ml-4 text-sm text-gray-300">
                  Player: {userRank.nickname}
                </span>
              ) : null}
            </div>
          </>
        ) : (
          <div className="text-sm sm:text-base text-center w-full">
            <span className="font-semibold text-[#FFD166]">Unranked:</span>{" "}
            <span className="text-gray-100">
              Win some games to appear on the leaderboard.
            </span>
          </div>
        )}
      </footer>

      {/* 🪶 Top 50 Table */}
      <SectionCard
        title={`Top 50 - ${category}`}
        className="w-full max-w-5xl bg-white dark:bg-[#0F2538] shadow-lg rounded-xl p-4 sm:p-6"
      >
        {loading ? (
          <LoadingState message="Fetching top players..." />
        ) : error ? (
          <EmptyState message={error} />
        ) : leaderboardEmpty ? (
          <EmptyState message="No ranked players yet. Be the first to climb the leaderboard!" />
        ) : (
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
                {leaderboardRows.map((row, index) => {
                  const rank = row.rank ?? index + 1;
                  const name = row.name || `Player ${rank}`;
                  return (
                    <tr
                      key={row.userId ?? row.id ?? rank}
                      className={`transition-colors ${
                        rank % 2 === 0
                          ? "bg-gray-50 dark:bg-[#102238]"
                          : "bg-white dark:bg-[#0C1B2C]"
                      } hover:bg-[#EF7C00]/10`}
                    >
                      <td className="py-3 px-4 font-semibold flex items-center gap-2">
                        {rank <= 3 ? <RankBadge rank={rank} /> : <span>{rank}</span>}
                      </td>
                      <td className="py-3 px-4">
                        <Link
                          to="/profile"
                          className="text-[#003D7C] dark:text-[#FFD166] hover:underline font-medium"
                        >
                          {name}
                        </Link>
                      </td>
                      <td className="py-3 px-4 text-[#EF7C00] font-semibold">
                        {row.score != null ? row.score : "—"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </SectionCard>

      </div>
    </div>
  );
}

function normalizeLeaderboardEntries(raw) {
  const candidateList = Array.isArray(raw)
    ? raw
    : Array.isArray(raw?.entries)
    ? raw.entries
    : Array.isArray(raw?.leaderboard)
    ? raw.leaderboard
    : Array.isArray(raw?.list)
    ? raw.list
    : Array.isArray(raw?.players)
    ? raw.players
    : Array.isArray(raw?.data)
    ? raw.data
    : [];

  if (!Array.isArray(candidateList)) {
    return [];
  }

  return candidateList
    .map((item, idx) => {
      const rank =
        item?.rank ??
        item?.rankPosition ??
        item?.position ??
        item?.ranking ??
        item?.order ??
        idx + 1;
      const score =
        item?.score ??
        item?.currentTotalScore ??
        item?.totalScore ??
        item?.points ??
        item?.rating ??
        null;
      const name =
        item?.nickname ??
        item?.username ??
        item?.playerName ??
        item?.displayName ??
        item?.name ??
        `Player ${rank}`;

      return {
        id: item?.id ?? item?.userId ?? item?.playerId ?? null,
        userId: item?.userId ?? item?.playerId ?? item?.id ?? null,
        rank,
        score,
        name,
        raw: item,
      };
    })
    .sort((a, b) => (a.rank ?? 0) - (b.rank ?? 0));
}

function normalizeUserRank(raw, leaderboardLength, leaderboardData) {
  if (!raw) {
    return null;
  }

  const payload =
    raw && typeof raw === "object" && !Array.isArray(raw)
      ? raw.data && typeof raw.data === "object" && !Array.isArray(raw.data)
        ? raw.data
        : raw
      : null;

  if (!payload || typeof payload !== "object") {
    return null;
  }

  const rank =
    payload?.rank ??
    payload?.rankPosition ??
    payload?.position ??
    payload?.ranking ??
    0;
  const score =
    payload?.score ??
    payload?.currentTotalScore ??
    payload?.totalScore ??
    payload?.points ??
    payload?.rating ??
    null;
  const nickname =
    payload?.nickname ??
    payload?.username ??
    payload?.playerName ??
    payload?.displayName ??
    payload?.name ??
    null;

  const totalPlayers =
    payload?.totalPlayers ??
    (typeof leaderboardData === "object" && leaderboardData !== null
      ? leaderboardData.totalPlayers ?? leaderboardData.count ?? leaderboardData.total
      : null) ??
    leaderboardLength ??
    null;

  return {
    rank: typeof rank === "number" ? rank : Number(rank) || 0,
    score: typeof score === "number" ? score : score != null ? Number(score) : null,
    nickname,
    totalPlayers:
      typeof totalPlayers === "number"
        ? totalPlayers
        : totalPlayers != null
        ? Number(totalPlayers)
        : null,
  };
}

function LoadingState({ message }) {
  return (
    <div className="py-6 text-center text-sm sm:text-base text-gray-500 dark:text-gray-400">
      {message}
    </div>
  );
}

function EmptyState({ message }) {
  return (
    <div className="py-6 text-center text-sm sm:text-base text-gray-500 dark:text-gray-400">
      {message}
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

  const displayName = player?.name ?? "—";
  const displayScore = player?.score == null ? "—" : player.score;
  const shouldGlow = glow && !!player;

  return (
    <div
      className={`flex flex-col items-center justify-end relative w-24 sm:w-28 md:w-36 ${
        shouldGlow ? "animate-glow" : ""
      }`}
    >
      {/* Glow behind #1 */}
      {shouldGlow && (
        <div className="absolute -top-6 sm:-top-8 w-16 sm:w-24 h-16 sm:h-24 bg-[#FFD700] opacity-20 rounded-full blur-2xl animate-pulse"></div>
      )}

      {/* Podium block */}
      <div
        className={`w-full ${height} rounded-t-xl bg-gradient-to-t ${color} flex flex-col justify-end items-center p-2 sm:p-3 shadow-lg`}
      >
        <div className="text-sm sm:text-base md:text-lg font-bold text-white drop-shadow truncate w-full">
          {displayName}
        </div>
        <div className="text-xs text-white/90">Score: {displayScore}</div>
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
