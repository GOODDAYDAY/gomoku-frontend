import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleLogin = (e) => {
    e.preventDefault();
    localStorage.setItem("loggedIn", "1");
    alert("Login successful!");
    navigate("/");
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#F1F1F1] dark:bg-[#0D1B2A] text-[#2F2F2F] dark:text-gray-100 px-4">
      <div className="bg-white dark:bg-[#0F2538] rounded-xl shadow-lg p-6 w-full max-w-sm">
        <h1 className="text-2xl font-bold mb-4 text-center">Login</h1>
        <form onSubmit={handleLogin} className="flex flex-col gap-4">
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="px-3 py-2 border rounded-md dark:bg-gray-800 dark:border-gray-700"
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="px-3 py-2 border rounded-md dark:bg-gray-800 dark:border-gray-700"
          />
          <button
            type="submit"
            className="w-full bg-[#EF7C00] hover:bg-[#FFD166] text-white font-semibold py-2 rounded-md transition"
          >
            Sign In
          </button>
        </form>
        <p className="text-xs text-center mt-3 text-gray-500 dark:text-gray-400">
          Don’t have an account? <span className="text-[#EF7C00] cursor-pointer">Sign up</span>
        </p>
      </div>
    </div>
  );
}
