import React from "react";
import SectionCard from "../components/SectionCard";
import { Link } from "react-router-dom";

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
  return (
    <div className="min-h-screen w-full flex flex-col items-center bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 p-4">
      <h1 className="text-3xl font-bold my-6">Leaderboard</h1>

      <SectionCard title="Top 3" className="mb-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-center">
          {top3.map((p, idx) => (
            <div key={p.name} className="p-4 rounded border border-gray-200 dark:border-gray-700">
              <div className="text-2xl font-bold">{idx + 1}. {p.name}</div>
              <div className="text-sm text-gray-500 dark:text-gray-300">Score: {p.score}</div>
            </div>
          ))}
        </div>
      </SectionCard>

      <SectionCard title="Top 50 (Season / Daily / Month)" className="mb-6">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="text-gray-500 dark:text-gray-300">
                <th className="py-2 pr-4">Rank</th>
                <th className="py-2 pr-4">Player</th>
                <th className="py-2">Score</th>
              </tr>
            </thead>
            <tbody>
              {top50.map((row) => (
                <tr key={row.rank} className="border-t border-gray-200 dark:border-gray-700">
                  <td className="py-2 pr-4">{row.rank}</td>
                  <td className="py-2 pr-4">
                    <Link to="/profile" className="text-orange-600 hover:underline">{row.name}</Link>
                  </td>
                  <td className="py-2">{row.score}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>
    </div>
  );
}
