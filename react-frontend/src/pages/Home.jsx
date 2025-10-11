import React from "react";
import SectionCard from "../components/SectionCard";

export default function Home() {
  return (
    <div className="min-h-screen w-full flex flex-col items-center bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 p-4">
      <h1 className="text-4xl font-bold my-6">Gomoku HomePage</h1>

      {/* Private Room */}
      <SectionCard title="Private Room" className="mb-6 text-center">
        <div className="flex flex-col sm:flex-row justify-around items-center gap-4">
          <button className="font-medium border border-gray-300 dark:border-gray-600 rounded px-6 py-2 hover:bg-orange-100 dark:hover:bg-orange-900/30 transition">
            • Create Code
          </button>
          <button className="font-medium bg-gray-200 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded px-6 py-2 hover:bg-orange-200 dark:hover:bg-orange-800/50 transition">
            • Enter Code
          </button>
          <button className="font-medium border border-gray-300 dark:border-gray-600 rounded px-6 py-2 hover:bg-orange-100 dark:hover:bg-orange-900/30 transition">
            • Join Room
          </button>
        </div>
      </SectionCard>

      {/* Public Room */}
      <SectionCard title="Public Room" className="text-center">
        <div className="flex flex-col sm:flex-row justify-around items-center gap-4">
          <button className="font-medium border border-gray-300 dark:border-gray-600 rounded px-6 py-2 hover:bg-orange-100 dark:hover:bg-orange-900/30 transition">
            • Join Ranked
          </button>
          <button className="font-medium border border-gray-300 dark:border-gray-600 rounded px-6 py-2 hover:bg-orange-100 dark:hover:bg-orange-900/30 transition">
            • Join Casual
          </button>
        </div>
      </SectionCard>
    </div>
  );
}
