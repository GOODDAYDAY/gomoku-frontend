import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { SettingsProvider } from "./context/SettingsContext";
import Navbar from "./components/Navbar";

import Loader from "./pages/Loader";
import Home from "./pages/Home";
import Leaderboard from "./pages/Leaderboard";
import Settings from "./pages/Settings";
import Profile from "./pages/Profile";
import GameRoom from "./pages/GameRoom";

export default function App() {
  return (
    <SettingsProvider>
      <Router>
        <div className="min-h-screen flex flex-col items-center bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100">
          <Routes>
            {/* Loader Page - no navbar */}
            <Route path="/loader" element={<Loader />} />

            {/* Home Page - has built-in hero navbar */}
            <Route path="/" element={<Home />} />

            {/* Other pages - show navbar at top */}
            <Route
              path="*"
              element={
                <>
                  <Navbar />
                  <Routes>
                    <Route path="/leaderboard" element={<Leaderboard />} />
                    <Route path="/settings" element={<Settings />} />
                    <Route path="/profile" element={<Profile />} />
                    <Route path="/room" element={<GameRoom />} />
                  </Routes>
                </>
              }
            />
          </Routes>
        </div>
      </Router>
    </SettingsProvider>
  );
}
