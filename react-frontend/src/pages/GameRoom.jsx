import React from "react";
import SectionCard from "../components/SectionCard";

export default function GameRoom() {
  return (
    <div className="min-h-screen w-full flex flex-col items-center bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 p-4">
      <h1 className="text-3xl font-bold my-6">Game Room</h1>

      <SectionCard title="Board (placeholder)">
        <div className="h-64 rounded border border-dashed flex items-center justify-center text-sm text-gray-500 dark:text-gray-300">
          Board will render here using your theme colors.
        </div>

        <div className="flex gap-4 justify-center mt-6">
          <button className="px-5 py-2 rounded bg-orange-500 text-white">Surrender Game</button>
          <button className="px-5 py-2 rounded border border-gray-300 dark:border-gray-600 hover:bg-orange-100 dark:hover:bg-orange-900/30">
            Draw Game
          </button>
        </div>
      </SectionCard>
    </div>
  );
}
