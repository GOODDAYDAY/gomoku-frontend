import React, { useMemo, useState } from "react";
import { aiApi } from "../api/ai";

const N = 15;

export default function Practice() {
  const [board, setBoard] = useState(() => Array.from({ length: N }, () => Array(N).fill(0)));
  const [turn, setTurn] = useState("BLACK");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const handleClick = async (r, c) => {
    if (busy || board[r][c] !== 0) return;
    setError("");
    const nextBoard = board.map((row, i) => row.map((v, j) => (i === r && j === c ? (turn === "BLACK" ? 1 : 2) : v)));
    setBoard(nextBoard);
    setTurn(turn === "BLACK" ? "WHITE" : "BLACK");
    setBusy(true);
    try {
      const ai = await aiApi.getGptMove(nextBoard, turn === "BLACK" ? "WHITE" : "BLACK");
      const { x, y } = ai || {};
      if (Number.isInteger(x) && Number.isInteger(y) && nextBoard[x]?.[y] === 0) {
        const after = nextBoard.map((row, i) => row.map((v, j) => (i === x && j === y ? (turn === "BLACK" ? 2 : 1) : v)));
        setBoard(after);
        setTurn(turn);
      }
    } catch (e) {
      setError(e?.message || "AI move failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="p-4 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold mb-3">Practice vs AI</h1>
      <div className="mb-2 text-sm">Turn: <b>{turn}</b> {busy && "• AI thinking..."}</div>
      {error && <div className="text-red-500 text-sm mb-2">{error}</div>}
      <div className="grid" style={{ gridTemplateColumns: `repeat(${N}, 28px)` }}>
        {board.map((row, r) =>
          row.map((cell, c) => (
            <div key={`${r}-${c}`}
                 onClick={() => handleClick(r, c)}
                 className="w-7 h-7 border border-gray-300 flex items-center justify-center cursor-pointer select-none bg-green-50">
              {cell === 1 ? "●" : cell === 2 ? "○" : ""}
            </div>
          ))
        )}
      </div>
      <button className="mt-3 px-3 py-1 rounded bg-gray-200" onClick={() => { setBoard(Array.from({ length: N }, () => Array(N).fill(0))); setTurn("BLACK"); }}>Reset</button>
    </div>
  );
}

