import React, { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import Select from "react-select";
import countryList from "react-select-country-list";
import BackgroundAnimation from "../components/BackgroundAnimation";
import { authApi } from "../api/auth";
import { emitAuthChange } from "../utils/authState";

export default function Signup() {
  const navigate = useNavigate();

  // Form fields
  const [nickname, setNickname] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [verificationCode, setVerificationCode] = useState("");
  const [gender, setGender] = useState("");
  const [age, setAge] = useState("");
  const [country, setCountry] = useState({ label: "Singapore", value: "SG" });
  const options = useMemo(() => countryList().getData(), []);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Verification code states
  const [sendingCode, setSendingCode] = useState(false);
  const [countdown, setCountdown] = useState(0);

  // Handle sending verification code
  const handleSendCode = async () => {
    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      toast.error("Please enter your email first");
      return;
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmedEmail)) {
      toast.error("Please enter a valid email address");
      return;
    }

    setSendingCode(true);
    try {
      await userApi.sendEmailVerification(trimmedEmail);
      toast.success("Verification code sent to your email!");

      // Start countdown (60 seconds)
      setCountdown(60);
      const timer = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } catch (err) {
      toast.error(err.message || "Failed to send verification code");
    } finally {
      setSendingCode(false);
    }
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const trimmedNick = nickname.trim();
      const trimmedEmail = email.trim();
      if (!trimmedNick) {
        throw new Error("Nickname/Username cannot be empty");
      }
      if (!trimmedEmail) {
        throw new Error("Email cannot be empty");
      }
      const registerData = await authApi.registerUser({
        email: trimmedEmail,
        nickname: trimmedNick,
        password,
        country: country?.label,
        gender,
      });
      // Auto-login after successful registration
      const loginData = await authApi.loginUser({ email: trimmedEmail, password });
      const session = loginData?.data || loginData;
      const registered = registerData?.data || registerData;
      const resolvedUserId = session?.userId || registered?.userId;
      if (resolvedUserId) {
        localStorage.setItem("userId", String(resolvedUserId));
      }
      if (session?.token) {
        localStorage.setItem("token", session.token);
      }
      localStorage.setItem("loggedIn", "1");
      emitAuthChange();
      alert("🎉 Account created successfully!");
      navigate("/");
    } catch (err) {
      setError(err.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden bg-[#F1F1F1] dark:bg-[#0D1B2A] text-[#2F2F2F] dark:text-gray-100">
      <BackgroundAnimation stoneCount={24} intensity={10} />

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
          {error && (
            <div className="text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 px-3 py-2 rounded">
              {error}
            </div>
          )}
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

          {/* Verification Code */}
          <div>
            <label className="text-sm font-medium mb-1 block text-gray-600 dark:text-gray-300">
              Verification Code
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Enter 6-digit code"
                value={verificationCode}
                onChange={(e) => setVerificationCode(e.target.value)}
                maxLength={6}
                className="flex-1 px-3 py-2 border-2 border-gray-300 dark:border-gray-700 rounded-md bg-gray-50 dark:bg-gray-800 focus:ring-2 focus:ring-[#EF7C00] focus:outline-none transition-all"
              />
              <button
                type="button"
                onClick={handleSendCode}
                disabled={sendingCode || countdown > 0}
                className="px-4 py-2 bg-[#003D7C] text-white rounded-md hover:bg-[#EF7C00] transition-all disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap text-sm font-medium"
              >
                {sendingCode ? "Sending..." : countdown > 0 ? `${countdown}s` : "Send Code"}
              </button>
            </div>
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
            disabled={loading}
            className="w-full bg-gradient-to-r from-[#003D7C] to-[#EF7C00] hover:from-[#EF7C00] hover:to-[#FFD166] text-white font-semibold py-2 rounded-md shadow-md hover:shadow-lg transition-all duration-300 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading ? "Creating..." : "Create Account"}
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
