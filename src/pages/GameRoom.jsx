import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import SectionCard from "../components/SectionCard";
import { useSettings } from "../context/SettingsContext";
import BackgroundAnimation from "../components/BackgroundAnimation";
import {
  Volume2,
  VolumeX,
  Mic,
  MicOff,
  Settings,
  LogOut,
  Handshake,
  ShieldOff,
  RotateCcw,
  PlayCircle,
} from "lucide-react";
import { lobbyApi, gameApi } from "../api";
import { getAuthData, isAuthenticated } from "../utils/auth";

const BOARD_DEFAULT_SIZE = 15;
const POLL_INTERVAL_MS = 500;

const createEmptyBoard = (size = BOARD_DEFAULT_SIZE) =>
  Array.from({ length: size }, () => Array.from({ length: size }, () => null));

const mapBoardSnapshot = (snapshot) => {
  if (!snapshot || !Array.isArray(snapshot.board)) {
    return createEmptyBoard(snapshot?.boardSize || BOARD_DEFAULT_SIZE);
  }
  return snapshot.board.map((row) =>
    row.map((value) => {
      if (value === 1) return "black";
      if (value === 2) return "white";
      return null;
    })
  );
};

const statusLabel = (status) => {
  switch (status) {
    case "WAITING":
      return "Waiting for players";
    case "PLAYING":
      return "Game in progress";
    case "FINISHED":
      return "Game finished";
    default:
      return status || "Unknown";
  }
};

const colorLabel = (color) => {
  if (color === "black") return "Black";
  if (color === "white") return "White";
  return "TBD";
};

function hexToRgb(hex) {
  const normalized = hex?.replace("#", "");
  if (!normalized || normalized.length < 6) return { r: 255, g: 255, b: 255 };
  const bigint = parseInt(normalized.substring(0, 6), 16);
  return {
    r: (bigint >> 16) & 255,
    g: (bigint >> 8) & 255,
    b: bigint & 255,
  };
}

function isColorDark(hex) {
  const { r, g, b } = hexToRgb(hex);
  // Perceived brightness
  const brightness = (r * 299 + g * 587 + b * 114) / 1000;
  return brightness < 140;
}

function stoneSurface(style, baseColor) {
  if (style === "pattern") {
    return `radial-gradient(circle at 30% 30%, ${baseColor} 0%, ${baseColor} 55%, rgba(0,0,0,0.45) 100%)`;
  }
  return baseColor;
}

const WIN_DIRECTIONS = [
  [0, 1], // horizontal →
  [1, 0], // vertical ↓
  [1, 1], // diagonal ↘
  [1, -1], // diagonal ↗
];

function findWinningSequence(board, targetColor, requiredCount = 5) {
  if (!Array.isArray(board) || !board.length || !targetColor) {
    return [];
  }
  const size = board.length;

  for (let row = 0; row < size; row += 1) {
    for (let col = 0; col < size; col += 1) {
      if (!board[row] || board[row][col] !== targetColor) {
        continue;
      }

      for (const [dr, dc] of WIN_DIRECTIONS) {
        const prevRow = row - dr;
        const prevCol = col - dc;

        if (
          prevRow >= 0 &&
          prevRow < size &&
          prevCol >= 0 &&
          prevCol < size &&
          board[prevRow] &&
          board[prevRow][prevCol] === targetColor
        ) {
          // Not the start of the sequence, skip to avoid duplicates
          continue;
        }

        const sequence = [];
        let r = row;
        let c = col;

        while (
          r >= 0 &&
          r < size &&
          c >= 0 &&
          c < size &&
          board[r] &&
          board[r][c] === targetColor
        ) {
          sequence.push({ row: r, col: c });
          r += dr;
          c += dc;
        }

        if (sequence.length >= requiredCount) {
          return sequence.slice(0, requiredCount);
        }
      }
    }
  }

  return [];
}

export default function GameRoom() {
  const {
    boardColor,
    blackStone,
    whiteStone,
    stoneStyle,
    blackEmoji,
    whiteEmoji,
    sound,
  } = useSettings();
  const location = useLocation();
  const navigate = useNavigate();
  const params = useParams();
  const locationState = useMemo(() => location.state || {}, [location.state]);

  // Get roomId from URL params (/room/:roomId) or from location state
  // Use string format to avoid precision loss for large numbers
  const roomId = useMemo(() => {
    if (params.roomId) {
      const id = String(params.roomId).trim();
      return /^\d+$/.test(id) ? id : null;
    }
    if (locationState.roomId) {
      const id = String(locationState.roomId).trim();
      return /^\d+$/.test(id) ? id : null;
    }
    return null;
  }, [params.roomId, locationState.roomId]);

  // Get roomCode from location state or URL query params
  const roomCode = useMemo(() => {
    if (locationState.roomCode) {
      return String(locationState.roomCode);
    }
    const searchParams = new URLSearchParams(location.search);
    return searchParams.get("room") || "";
  }, [locationState.roomCode, location.search]);

  // Get playerId from auth data or location state, use string to avoid precision loss
  const authData = getAuthData();
  const derivedPlayerId = locationState.playerId || authData.userId || null;
  const playerId = derivedPlayerId ? String(derivedPlayerId).trim() : null;

  const [gameState, setGameState] = useState(null);
  const [lobbyStatus, setLobbyStatus] = useState("waiting");
  const [knownPlayers, setKnownPlayers] = useState([]);
  const [loadingGame, setLoadingGame] = useState(true);
  const [gameError, setGameError] = useState("");

  const [hoverCell, setHoverCell] = useState(null);
  const [isMuted, setIsMuted] = useState(!sound);
  const [micOn, setMicOn] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [emote, setEmote] = useState(null);

  const [readying, setReadying] = useState(false);
  const [surrendering, setSurrendering] = useState(false);
  const [requestingUndo, setRequestingUndo] = useState(false);
  const [proposingDraw, setProposingDraw] = useState(false);

  const pollTimerRef = useRef(null);
  const pollCallbackRef = useRef(() => {});
  const lastOutcomeRef = useRef(null);

  // Redirect if missing critical info
  useEffect(() => {
    if (!roomId && !roomCode) {
      toast.error("Missing room information. Returning home.");
      navigate("/");
    }
  }, [roomId, roomCode, navigate]);

  useEffect(() => {
    if (!playerId) {
      if (!isAuthenticated()) {
        toast.error("Please sign in to play Gomoku.");
        navigate("/login");
      } else {
        toast.error("Unable to determine your player ID. Returning home.");
        navigate("/");
      }
    }
  }, [playerId, navigate]);

  useEffect(() => {
    setLobbyStatus(locationState.lobbyStatus || "waiting");
    setKnownPlayers(
      Array.isArray(locationState.players) ? locationState.players : []
    );
    setGameState(null);
    setMessages([]);
    setEmote(null);
    setMenuOpen(false);
    setHoverCell(null);
  }, [locationState, roomCode, roomId]);

  useEffect(() => {
    setIsMuted(!sound);
  }, [sound]);

  // Poll backend for game state every 2 seconds
  useEffect(() => {
    if (!roomId || !playerId) {
      setLoadingGame(false);
      return;
    }

    let cancelled = false;

    const poll = async () => {
      try {
        const state = await gameApi.fetchGameState(roomId);
        if (cancelled) {
          return;
        }
        setGameState(state);
        setLobbyStatus((prev) => prev || "matched");
        const players = [];
        if (state?.blackPlayerId) {
          players.push(String(state.blackPlayerId));
        }
        if (state?.whitePlayerId) {
          players.push(String(state.whitePlayerId));
        }
        if (players.length > 0) {
          setKnownPlayers(players);
        }
        setGameError("");
      } catch (err) {
        if (cancelled) {
          return;
        }
        if (err?.status === 404) {
          // No game document yet; waiting for both players to ready
          setGameState(null);
          setGameError("");
        } else if (err?.status === 401 || err?.status === 403) {
          setGameError("Access denied. Please rejoin the room from the lobby.");
        } else {
          setGameError(err?.message || "Failed to load game state.");
        }
      } finally {
        if (!cancelled) {
          setLoadingGame(false);
          // Always schedule next poll to ensure continuous polling
          pollTimerRef.current = setTimeout(() => poll(), POLL_INTERVAL_MS);
        }
      }
    };

    // Store poll function in ref for manual refresh
    pollCallbackRef.current = poll;

    // Start polling immediately
    poll();

    return () => {
      cancelled = true;
      if (pollTimerRef.current) {
        clearTimeout(pollTimerRef.current);
      }
    };
  }, [roomId, playerId]);

  // Manual refresh function - triggers immediate poll without waiting for timer
  const refreshGameState = useCallback(() => {
    if (pollCallbackRef.current) {
      // Clear current timer
      if (pollTimerRef.current) {
        clearTimeout(pollTimerRef.current);
      }
      // Trigger immediate poll (which will reschedule itself)
      pollCallbackRef.current();
    }
  }, []);

  const boardSize = gameState?.currentState?.boardSize || BOARD_DEFAULT_SIZE;
  const boardMatrix = useMemo(
    () => mapBoardSnapshot(gameState?.currentState),
    [gameState]
  );

  const boardLineColor = useMemo(
    () =>
      isColorDark(boardColor)
        ? "rgba(255,255,255,0.3)"
        : "rgba(0,0,0,0.25)",
    [boardColor]
  );

  const currentTurnColor =
    gameState?.currentState?.currentTurn === "BLACK"
      ? "black"
      : gameState?.currentState?.currentTurn === "WHITE"
      ? "white"
      : null;

  // Determine current player's color, use string comparison to avoid precision issues
  const playerColor = useMemo(() => {
    if (!gameState || !playerId) return null;
    if (gameState.blackPlayerId && String(gameState.blackPlayerId) === String(playerId)) {
      return "black";
    }
    if (gameState.whitePlayerId && String(gameState.whitePlayerId) === String(playerId)) {
      return "white";
    }
    return null;
  }, [gameState, playerId]);

  const opponentColor =
    playerColor === "black" ? "white" : playerColor === "white" ? "black" : null;

  const playerReady =
    playerColor === "black"
      ? !!gameState?.blackReady
      : playerColor === "white"
      ? !!gameState?.whiteReady
      : false;

  const opponentReady =
    opponentColor === "black"
      ? !!gameState?.blackReady
      : opponentColor === "white"
      ? !!gameState?.whiteReady
      : false;

  const gameStatus = gameState?.status || "WAITING";

  const winnerCode = gameState?.currentState?.winner;
  const winnerLabel =
    winnerCode === 1
      ? "Black"
      : winnerCode === 2
      ? "White"
      : winnerCode === 0
      ? "Draw"
      : null;

  const isMyTurn =
    playerColor != null &&
    gameStatus === "PLAYING" &&
    currentTurnColor === playerColor;

  const canInteract = !!playerColor && gameStatus === "PLAYING";

  const winningSequence = useMemo(() => {
    if (winnerCode !== 1 && winnerCode !== 2) {
      return [];
    }
    const targetColor = winnerCode === 1 ? "black" : "white";
    return findWinningSequence(boardMatrix, targetColor);
  }, [boardMatrix, winnerCode]);

  const winningCells = useMemo(() => {
    if (!winningSequence.length) {
      return new Set();
    }
    return new Set(winningSequence.map((pos) => `${pos.row}-${pos.col}`));
  }, [winningSequence]);

  useEffect(() => {
    if (winnerCode == null || winnerCode < 0) {
      lastOutcomeRef.current = null;
      return;
    }

    if (lastOutcomeRef.current === winnerCode) {
      return;
    }

    lastOutcomeRef.current = winnerCode;

    if (isMuted || !sound) {
      return;
    }

    const playerWon =
      (winnerCode === 1 && playerColor === "black") ||
      (winnerCode === 2 && playerColor === "white");

    const audioSrc =
      winnerCode === 0
        ? "/sounds/victory.mp3"
        : playerWon
        ? "/sounds/victory.mp3"
        : "/sounds/lose.mp3";

    const outcomeAudio = new Audio(audioSrc);
    outcomeAudio.volume = playerWon ? 0.7 : 0.55;
    outcomeAudio.play().catch(() => {});
  }, [winnerCode, playerColor, sound, isMuted]);

  const handleToggleReady = async () => {
    if (!roomId || !playerId) return;
    setReadying(true);
    try {
      const state = await gameApi.readyUp(roomId, playerId);
      setGameState(state);
      // Use string comparison to check if player is ready
      const readyNow =
        (String(state.blackPlayerId) === String(playerId) && state.blackReady) ||
        (String(state.whitePlayerId) === String(playerId) && state.whiteReady);
      toast.success(readyNow ? "You are ready!" : "You are no longer ready.");
      refreshGameState();
    } catch (err) {
      toast.error(err?.message || "Failed to update ready status.");
    } finally {
      setReadying(false);
    }
  };

  const handleMove = async (row, col) => {
    if (!roomId || !playerId) return;
    if (!isMyTurn) {
      toast.info("Wait for your turn.");
      return;
    }
    if (boardMatrix[row]?.[col]) {
      return;
    }
    try {
      // Send coordinates: x=row, y=col (backend expects board[x][y] format)
      const state = await gameApi.makeMove(roomId, playerId, row, col);
      setGameState(state);
      refreshGameState();
      if (!isMuted && sound) {
        new Audio("/sounds/place.wav").play().catch(() => {});
      }
    } catch (err) {
      toast.error(err?.message || "Move failed.");
      refreshGameState();
    }
  };

  const handleSurrender = async () => {
    if (!roomId || !playerId) return;
    if (!window.confirm("Are you sure you want to surrender?")) {
      return;
    }
    setSurrendering(true);
    try {
      const state = await gameApi.surrender(roomId, playerId);
      setGameState(state);
      toast.info("You surrendered. Better luck next time!");
      refreshGameState();
    } catch (err) {
      toast.error(err?.message || "Failed to surrender.");
    } finally {
      setSurrendering(false);
    }
  };

  const handleProposeDraw = async () => {
    if (!roomId || !playerId) return;
    setProposingDraw(true);
    try {
      const state = await gameApi.proposeDraw(roomId, playerId);
      setGameState(state);
      toast.info("Draw proposal sent.");
      refreshGameState();
    } catch (err) {
      toast.error(err?.message || "Failed to propose a draw.");
    } finally {
      setProposingDraw(false);
    }
  };

  const handleRequestUndo = async () => {
    if (!roomId || !playerId) return;
    setRequestingUndo(true);
    try {
      const state = await gameApi.requestUndo(roomId, playerId);
      setGameState(state);
      toast.info("Undo request sent.");
      refreshGameState();
    } catch (err) {
      toast.error(err?.message || "Failed to request undo.");
    } finally {
      setRequestingUndo(false);
    }
  };

  const handleLeaveRoom = async () => {
    if (!roomCode || !playerId) {
      navigate("/");
      return;
    }
    try {
      await lobbyApi.leaveRoom(roomCode, playerId);
    } catch (err) {
      console.warn("Failed to leave room gracefully:", err);
    } finally {
      navigate("/");
    }
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (input.trim()) {
      setMessages((m) => [...m, { sender: playerColor || "You", text: input.trim() }]);
      setInput("");
    }
  };

  const sendEmote = (emoji) => {
    setEmote(emoji);
    setTimeout(() => setEmote(null), 2000);
  };

  const INTERSECTIONS = boardSize;
  const STEPS = INTERSECTIONS - 1;
  const STEP_PCT = 100 / STEPS;
  const EDGE_PADDING_PCT = STEP_PCT / 2;
  const HITBOX_PCT = STEP_PCT;

  return (
    <div className="relative min-h-screen w-full bg-[#F1F1F1] dark:bg-[#0D1B2A] text-gray-900 dark:text-gray-100 overflow-hidden">
      <BackgroundAnimation stoneCount={30} intensity={14} />

      <div className="relative z-10 flex flex-col items-center pb-6">
        <h1 className="text-3xl sm:text-4xl font-extrabold my-4 bg-gradient-to-r from-[#003D7C] to-[#EF7C00] bg-clip-text text-transparent">
          Game Room
        </h1>

        <SectionCard className="w-full max-w-5xl mb-4 bg-white/90 dark:bg-[#0F2538] rounded-xl shadow-md p-4 sm:p-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 text-sm sm:text-base">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="font-semibold text-[#003D7C] dark:text-[#FFD166]">
                  Room Code:
                </span>
                {roomCode ? (
                  <>
                    <span className="font-mono font-bold text-lg text-[#003D7C] dark:text-[#4B8CD9]">
                      {roomCode}
                    </span>
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(roomCode);
                        toast.success("Room code copied!");
                      }}
                      className="px-2 py-1 bg-[#EF7C00] text-white text-xs rounded hover:bg-[#D66D00] transition-all duration-200"
                      title="Copy room code"
                    >
                      📋
                    </button>
                  </>
                ) : (
                  <span>—</span>
                )}
              </div>
              <p>
                <span className="font-semibold text-[#003D7C] dark:text-[#FFD166]">
                  Status:
                </span>{" "}
                {gameError ? "Error" : statusLabel(gameStatus)}
              </p>
            </div>
            <div>
              <p>
                <span className="font-semibold">Your Color:</span>{" "}
                {colorLabel(playerColor)}
              </p>
              <p>
                <span className="font-semibold">Turn:</span>{" "}
                {gameStatus !== "PLAYING"
                  ? "—"
                  : currentTurnColor === "black"
                  ? "Black"
                  : currentTurnColor === "white"
                  ? "White"
                  : "—"}
              </p>
            </div>
            <div>
              <p>
                <span className="font-semibold">You Ready:</span>{" "}
                {playerReady ? "Yes" : "No"}
              </p>
              <p>
                <span className="font-semibold">Opponent Ready:</span>{" "}
                {opponentColor ? (opponentReady ? "Yes" : "No") : "—"}
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-2">
              <button
                onClick={handleToggleReady}
                disabled={readying || !roomId || !playerId}
                className={`flex items-center justify-center gap-2 px-4 py-2 rounded-md font-semibold transition ${
                  playerReady
                    ? "bg-green-600 text-white hover:bg-green-700"
                    : "bg-[#003D7C] text-white hover:bg-[#EF7C00]"
                } disabled:opacity-60 disabled:cursor-not-allowed`}
              >
                <PlayCircle size={18} />
                {readying ? "Updating..." : playerReady ? "Ready ✅" : "Ready Up"}
              </button>
              <button
                onClick={handleLeaveRoom}
                className="flex items-center justify-center gap-2 px-4 py-2 rounded-md font-semibold bg-gray-200 dark:bg-gray-800 hover:bg-gray-300 dark:hover:bg-gray-700 transition"
              >
                <LogOut size={18} />
                Leave
              </button>
            </div>
          </div>
          {winnerLabel && (
            <div className="mt-3 text-center text-sm sm:text-base font-semibold text-[#EF7C00]">
              Result: {winnerLabel === "Draw" ? "It's a draw!" : `${winnerLabel} wins!`}
            </div>
          )}
          {gameError && (
            <div className="mt-3 text-center text-sm text-red-500">
              {gameError}
            </div>
          )}
        </SectionCard>

        {/* Controls Bar */}
        <div className="sticky top-0 z-20 w-full bg-white/80 dark:bg-[#0F2538]/80 backdrop-blur rounded-b-xl shadow-sm p-2 sm:p-3 flex flex-col sm:flex-row justify-center items-center gap-2 sm:gap-4">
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

          <div
            className={`transition-all duration-300 ease-in-out overflow-hidden w-full sm:w-auto ${
              menuOpen
                ? "opacity-100 max-h-48 mt-2 sm:mt-0"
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
                <button
                  onClick={handleRequestUndo}
                  disabled={!canInteract || requestingUndo}
                  className="flex items-center justify-center gap-1 px-3 py-1.5 bg-white/80 dark:bg-gray-800/70 border border-gray-400 rounded transition hover:border-[#EF7C00] hover:shadow-sm disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  <RotateCcw size={16} />
                  Undo
                </button>
                <button
                  onClick={() => toast.info("Redo is not supported yet.")}
                  className="flex items-center justify-center gap-1 px-3 py-1.5 bg-white/80 dark:bg-gray-800/70 border border-gray-400 rounded transition hover:border-[#EF7C00] hover:shadow-sm disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  ↩️ Redo
                </button>
                <button
                  onClick={handleProposeDraw}
                  disabled={!canInteract || proposingDraw}
                  className="flex items-center justify-center gap-1 px-3 py-1.5 bg-white/80 dark:bg-gray-800/70 border border-gray-400 rounded transition hover:border-[#EF7C00] hover:shadow-sm disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  <Handshake size={16} />
                  Draw
                </button>
                <button
                  onClick={handleSurrender}
                  disabled={surrendering || !canInteract}
                  className="flex items-center justify-center gap-1 px-3 py-1.5 bg-white/80 dark:bg-gray-800/70 border border-gray-400 rounded transition hover:border-[#EF7C00] hover:shadow-sm disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  <ShieldOff size={16} />
                  Surrender
                </button>
                <button
                  onClick={handleLeaveRoom}
                  className="flex items-center justify-center gap-1 px-3 py-1.5 bg-white/80 dark:bg-gray-800/70 border border-gray-400 rounded transition hover:border-[#EF7C00] hover:shadow-sm"
                >
                  <LogOut size={16} />
                  Quit
                </button>
              </div>
            )}
          </div>
        </div>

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
                    backgroundImage: `linear-gradient(to right, ${boardLineColor} 1px, transparent 1px), linear-gradient(to bottom, ${boardLineColor} 1px, transparent 1px)`,
                    backgroundSize: `calc(100% / ${STEPS}) calc(100% / ${STEPS})`,
                  }}
                >
                  {boardMatrix.map((row, rIdx) =>
                    row.map((cell, cIdx) => {
                      const left = (cIdx / STEPS) * 100;
                      const top = (rIdx / STEPS) * 100;
                      const isHovered =
                        hoverCell &&
                        hoverCell[0] === rIdx &&
                        hoverCell[1] === cIdx;
                      const cellKey = `${rIdx}-${cIdx}`;
                      const isWinningStone = winningCells.has(cellKey);
                      return (
                        <div
                          key={`${rIdx}-${cIdx}`}
                          onClick={() => handleMove(rIdx, cIdx)}
                          onMouseEnter={() => setHoverCell([rIdx, cIdx])}
                          onMouseLeave={() => setHoverCell(null)}
                          className={`absolute flex items-center justify-center cursor-pointer ${
                            !canInteract || loadingGame ? "cursor-not-allowed opacity-70" : ""
                          }`}
                          style={{
                            left: `${left}%`,
                            top: `${top}%`,
                            width: `${HITBOX_PCT}%`,
                            height: `${HITBOX_PCT}%`,
                            transform: "translate(-50%, -50%)",
                          }}
                        >
                          {!cell && isHovered && canInteract && (
                            stoneStyle === "emoji" ? (
                              <div
                                className="flex items-center justify-center text-3xl"
                                style={{ opacity: 0.7 }}
                              >
                                {playerColor === "black" ? blackEmoji : whiteEmoji}
                              </div>
                            ) : (
                              <div
                                className="rounded-full opacity-60"
                                style={{
                                  width: "70%",
                                  height: "70%",
                                  background: stoneSurface(
                                    stoneStyle,
                                    playerColor === "black" ? blackStone : whiteStone
                                  ),
                                  border:
                                    stoneStyle === "classic"
                                      ? "1px solid rgba(0,0,0,0.25)"
                                      : "none",
                                }}
                              />
                            )
                          )}
                          {cell && (
                            <div className="relative flex items-center justify-center w-full h-full">
                              {isWinningStone && (
                                <>
                                  <div
                                    className="absolute rounded-full animate-ping"
                                    style={{
                                      width: "90%",
                                      height: "90%",
                                      backgroundColor: "rgba(250, 204, 21, 0.25)",
                                      zIndex: 0,
                                      pointerEvents: "none",
                                    }}
                                  />
                                  <div
                                    className="absolute rounded-full"
                                    style={{
                                      width: "78%",
                                      height: "78%",
                                      border: "2px solid rgba(250, 204, 21, 0.9)",
                                      boxShadow: "0 0 18px rgba(250, 204, 21, 0.65)",
                                      zIndex: 0,
                                      pointerEvents: "none",
                                    }}
                                  />
                                </>
                              )}
                              {stoneStyle === "emoji" ? (
                                <div
                                  className="flex items-center justify-center text-3xl"
                                  style={{ position: "relative", zIndex: 1 }}
                                >
                                  {cell === "black" ? blackEmoji : whiteEmoji}
                                </div>
                              ) : (
                                <div
                                  className="rounded-full"
                                  style={{
                                    width: "70%",
                                    height: "70%",
                                    background: stoneSurface(
                                      stoneStyle,
                                      cell === "black" ? blackStone : whiteStone
                                    ),
                                    boxShadow: `0 0 10px ${
                                      cell === "black" ? blackStone : whiteStone
                                    }80`,
                                    border:
                                      stoneStyle === "classic"
                                        ? "1px solid rgba(0,0,0,0.25)"
                                        : "none",
                                    position: "relative",
                                    zIndex: 1,
                                  }}
                                />
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              <div className="flex justify-between mt-3 w-full max-w-[600px] text-sm sm:text-base font-semibold">
                <span className="text-[#003D7C] dark:text-[#FFD166]">
                  ⚫ Black:{" "}
                  {gameState?.blackPlayerId
                    ? `Player ${gameState.blackPlayerId}`
                    : "Waiting"}
                </span>
                <span className="text-[#EF7C00]">
                  ⚪ White:{" "}
                  {gameState?.whitePlayerId
                    ? `Player ${gameState.whitePlayerId}`
                    : "Waiting"}
                </span>
              </div>

              {loadingGame && (
                <div className="mt-3 text-sm text-gray-600 dark:text-gray-400">
                  Loading latest game state...
                </div>
              )}

              {gameStatus === "WAITING" && !loadingGame && (
                <div className="mt-3 text-sm text-gray-600 dark:text-gray-400 text-center">
                  Waiting for both players to ready up.
                </div>
              )}

              {emote && (
                <div className="absolute inset-0 flex justify-center items-center text-6xl animate-bounce">
                  {emote}
                </div>
              )}
            </SectionCard>
          </div>

          {/* Sidebar */}
          <div className="w-full lg:w-[320px] flex flex-col gap-4">
            <SectionCard className="flex flex-col bg-white/90 dark:bg-[#0F2538] rounded-xl shadow-md p-3 sm:p-4 h-[340px]">
              <h2 className="text-lg font-semibold mb-2">Chat</h2>
              <div className="flex-1 overflow-y-auto border-b border-gray-300 dark:border-gray-700 pb-2">
                {messages.map((m, idx) => (
                  <p
                    key={idx}
                    className={`text-sm my-1 ${
                      m.sender === "black"
                        ? "text-[#003D7C]"
                        : m.sender === "white"
                        ? "text-[#EF7C00]"
                        : "text-gray-600 dark:text-gray-300"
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
                  ➤
                </button>
              </form>
            </SectionCard>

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

            <SectionCard className="bg-white/90 dark:bg-[#0F2538] p-3 rounded-xl shadow-md text-sm text-gray-600 dark:text-gray-300">
              <h2 className="text-lg font-semibold mb-2">Players</h2>
              <ul className="space-y-1">
                {knownPlayers.length > 0 ? (
                  knownPlayers.map((id) => (
                    <li key={id}>
                      Player {id}
                      {String(id) === String(playerId) ? " (You)" : ""}
                    </li>
                  ))
                ) : (
                  <li>No players registered yet.</li>
                )}
              </ul>
              <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                Status: {lobbyStatus}
              </p>
            </SectionCard>
          </div>
        </div>
      </div>
    </div>
  );
}
