import React, { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import Select from "react-select";
import countryList from "react-select-country-list";

export default function Signup() {
  const navigate = useNavigate();

  // 🧠 Form fields
  const [nickname, setNickname] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [gender, setGender] = useState("");
  const [age, setAge] = useState("");
  const [country, setCountry] = useState({ label: "Singapore", value: "SG" });
  const options = useMemo(() => countryList().getData(), []);

  const handleSignup = (e) => {
    e.preventDefault();
    localStorage.setItem("loggedIn", "1");
    alert("🎉 Account created successfully!");
    navigate("/");
  };

  return (
    <div className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden bg-[#F1F1F1] dark:bg-[#0D1B2A] text-[#2F2F2F] dark:text-gray-100">
      {/* 🌀 Animated Background */}
      <div className="absolute inset-0 z-0 bg-[linear-gradient(to_right,#00000008_1px,transparent_1px),linear-gradient(to_bottom,#00000008_1px,transparent_1px)] bg-[size:40px_40px] dark:bg-[linear-gradient(to_right,#ffffff08_1px,transparent_1px),linear-gradient(to_bottom,#ffffff08_1px,transparent_1px)] animate-board-light" />
      <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_center,rgba(239,124,0,0.4)_0%,transparent_60%)]" />

      {/* 🟧 Header */}
      <div className="relative z-10 text-center mb-8">
        <h1 className="text-5xl sm:text-6xl font-extrabold tracking-wide mb-2">
          <span className="text-[#EF7C00]">G</span>
          <span className="text-[#003D7C] dark:text-[#FFD166]">omoku</span>
        </h1>
        <p className="text-gray-600 dark:text-gray-400 text-sm sm:text-base">
          Create your Gomoku account to get started.
        </p>
      </div>

      {/* 🧾 Sign-Up Card */}
      <div className="relative z-10 bg-white dark:bg-[#0F2538] rounded-2xl shadow-2xl p-8 w-full max-w-md border border-[#EF7C00]/30 backdrop-blur-md">
        <h2 className="text-2xl font-bold text-center mb-6 bg-gradient-to-r from-[#003D7C] to-[#EF7C00] bg-clip-text text-transparent">
          Sign Up
        </h2>

        <form onSubmit={handleSignup} className="flex flex-col gap-5">
          {/* Nickname */}
          <div>
            <label className="text-sm font-medium mb-1 block text-gray-600 dark:text-gray-300">
              Nickname
            </label>
            <input
              type="text"
              placeholder="Enter nickname"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              required
              className="w-full px-3 py-2 border-2 border-gray-300 dark:border-gray-700 rounded-md bg-gray-50 dark:bg-gray-800 focus:ring-2 focus:ring-[#EF7C00] focus:outline-none transition-all"
            />
          </div>

          {/* Email */}
          <div>
            <label className="text-sm font-medium mb-1 block text-gray-600 dark:text-gray-300">
              Email
            </label>
            <input
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full px-3 py-2 border-2 border-gray-300 dark:border-gray-700 rounded-md bg-gray-50 dark:bg-gray-800 focus:ring-2 focus:ring-[#EF7C00] focus:outline-none transition-all"
            />
          </div>

          {/* Password */}
          <div>
            <label className="text-sm font-medium mb-1 block text-gray-600 dark:text-gray-300">
              Password
            </label>
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full px-3 py-2 border-2 border-gray-300 dark:border-gray-700 rounded-md bg-gray-50 dark:bg-gray-800 focus:ring-2 focus:ring-[#003D7C] focus:outline-none transition-all"
            />
          </div>

          {/* Gender & Age */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium mb-1 block text-gray-600 dark:text-gray-300">
                Gender
              </label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                required
                className="w-full px-3 py-2 border-2 border-gray-300 dark:border-gray-700 rounded-md bg-gray-50 dark:bg-gray-800 focus:ring-2 focus:ring-[#EF7C00] focus:outline-none transition-all"
              >
                <option value="">Select</option>
                <option value="Male">Male ♂️</option>
                <option value="Female">Female ♀️</option>
                <option value="Other">Other ⚧️</option>
              </select>
            </div>

            <div>
              <label className="text-sm font-medium mb-1 block text-gray-600 dark:text-gray-300">
                Age
              </label>
              <input
                type="number"
                placeholder="e.g. 21"
                value={age}
                onChange={(e) => setAge(e.target.value)}
                min="10"
                max="100"
                required
                className="w-full px-3 py-2 border-2 border-gray-300 dark:border-gray-700 rounded-md bg-gray-50 dark:bg-gray-800 focus:ring-2 focus:ring-[#EF7C00] focus:outline-none transition-all"
              />
            </div>
          </div>

          {/* Country */}
          <div>
            <label className="text-sm font-medium mb-1 block text-gray-600 dark:text-gray-300">
              Country
            </label>
            <Select
              options={options}
              value={country}
              onChange={setCountry}
              formatOptionLabel={(opt) => (
                <div className="flex items-center gap-2">
                  <span>{getFlag(opt.value)}</span>
                  <span>{opt.label}</span>
                </div>
              )}
              styles={selectStyle}
            />
          </div>

          {/* Button */}
          <button
            type="submit"
            className="w-full bg-gradient-to-r from-[#003D7C] to-[#EF7C00] hover:from-[#EF7C00] hover:to-[#FFD166] text-white font-semibold py-2 rounded-md shadow-md hover:shadow-lg transition-all duration-300"
          >
            Create Account
          </button>
        </form>

        <p className="text-sm text-center mt-6 text-gray-600 dark:text-gray-400">
          Already have an account?{" "}
          <span
            onClick={() => navigate("/login")}
            className="text-[#EF7C00] hover:text-[#FFD166] cursor-pointer font-semibold transition"
          >
            Sign In
          </span>
        </p>
      </div>
    </div>
  );
}

/* 🌍 Flag helper */
function getFlag(code) {
  return String.fromCodePoint(...[...code.toUpperCase()].map((c) => 127397 + c.charCodeAt()));
}

/* 🎨 react-select style */
const selectStyle = {
  control: (base) => ({
    ...base,
    backgroundColor: "transparent",
    borderColor: "rgba(156,163,175,1)",
    color: "inherit",
    minHeight: "38px",
  }),
  menu: (base) => ({
    ...base,
    backgroundColor: "#fff",
    color: "#111",
    zIndex: 9999,
  }),
  singleValue: (base) => ({
    ...base,
    color: "inherit",
  }),
};
