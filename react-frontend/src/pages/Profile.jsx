import React from "react";
import SectionCard from "../components/SectionCard";

export default function Profile() {
  return (
    <div className="min-h-screen w-full flex flex-col items-center bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 p-4">
      <h1 className="text-3xl font-bold my-6">My Profile</h1>

      <SectionCard title="Avatar & Details" className="mb-6">
        <div className="flex flex-col sm:flex-row gap-6 items-center">
          <div className="relative">
            <img
              alt="avatar"
              src={`https://api.dicebear.com/7.x/bottts/svg?seed=gomoku`}
              className="w-28 h-28 rounded-full border border-gray-300 dark:border-gray-600"
            />
            <button className="absolute -bottom-2 left-1/2 -translate-x-1/2 text-xs px-3 py-1 rounded bg-orange-500 text-white">
              Edit Avatar Frame
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full">
            <input className="px-3 py-2 rounded border bg-white dark:bg-gray-800 dark:border-gray-700" placeholder="Name" />
            <input className="px-3 py-2 rounded border bg-white dark:bg-gray-800 dark:border-gray-700" placeholder="Email / Username" />
            <input className="px-3 py-2 rounded border bg-white dark:bg-gray-800 dark:border-gray-700" placeholder="Country" />
            <input className="px-3 py-2 rounded border bg-white dark:bg-gray-800 dark:border-gray-700" placeholder="Change Password" type="password" />
          </div>
        </div>
      </SectionCard>

      <SectionCard title="My Stats" className="mb-6">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
          <Stat label="Score" value="1420" />
          <Stat label="Games Played" value="120" />
          <Stat label="Wins" value="68" />
          <Stat label="Win Rate" value="56.7%" />
        </div>
        <div className="mt-6 text-sm text-gray-600 dark:text-gray-300">
          Game History (placeholder): last 10 matches…
        </div>
      </SectionCard>
    </div>
  );
}

function Stat({ label, value }) {
  return (
    <div className="p-4 rounded border border-gray-200 dark:border-gray-700">
      <div className="text-2xl font-bold">{value}</div>
      <div className="text-xs mt-1">{label}</div>
    </div>
  );
}
