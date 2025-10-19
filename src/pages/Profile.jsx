import React, { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import SectionCard from "../components/SectionCard";
import { Edit2, Mail, Lock, Globe, User, CheckCircle } from "lucide-react";
import Select from "react-select";
import countryList from "react-select-country-list";
import BackgroundAnimation from "../components/BackgroundAnimation";

export default function Profile() {
  const navigate = useNavigate();
  const [avatarSeed, setAvatarSeed] = useState("gomoku");
  const [nickname, setNickname] = useState("Shashank");
  const [username] = useState("gomoku_user_1247");
  const [email, setEmail] = useState("player@example.com");
  const [password, setPassword] = useState("");
  const [emailOtp, setEmailOtp] = useState("");
  const [passOtp, setPassOtp] = useState("");
  const [emailOtpSent, setEmailOtpSent] = useState(false);
  const [passOtpSent, setPassOtpSent] = useState(false);
  const [country, setCountry] = useState({ label: "Singapore", value: "SG" });
  const [level, setLevel] = useState(12);
  const [xp, setXp] = useState(76);
  const [showPopup, setShowPopup] = useState(false);

  const options = useMemo(() => countryList().getData(), []);

  const regenerateAvatar = () => {
    const newSeed = Math.random().toString(36).substring(7);
    setAvatarSeed(newSeed);
  };

  // OTP handlers
  const sendOtp = (type) => {
    if (type === "email") setEmailOtpSent(true);
    else setPassOtpSent(true);
    alert("OTP sent successfully!");
  };

  const verifyOtp = (type) => {
    const value = type === "email" ? emailOtp : passOtp;
    if (value === "123456") {
      alert(`${type.toUpperCase()} verified successfully!`);
      if (type === "email") {
        setEmailOtp("");
        setEmailOtpSent(false);
      } else {
        setPassOtp("");
        setPassOtpSent(false);
      }
    } else alert("Invalid OTP");
  };

  const handleSaveChanges = () => {
    setShowPopup(true);
    setTimeout(() => setShowPopup(false), 2000);
  };

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#F1F1F1] dark:bg-[#0D1B2A] text-[#2F2F2F] dark:text-gray-100 transition-colors duration-500">
      <BackgroundAnimation stoneCount={26} intensity={11} />

      <div className="relative z-10 flex flex-col items-center px-4 py-10">
        <h1 className="text-4xl sm:text-5xl font-extrabold text-center mb-8 bg-gradient-to-r from-[#003D7C] to-[#EF7C00] bg-clip-text text-transparent">
        My Profile
        </h1>

      {/* Avatar, Level & Stats Section */}
      <SectionCard
        title="Avatar, Level & Stats"
        className="w-full max-w-3xl mb-8 bg-white dark:bg-[#0F2538] shadow-lg rounded-xl p-6"
      >
        <div className="flex flex-col sm:flex-row justify-around items-center gap-6 mb-6">
          <div className="flex flex-col items-center">
            <div className="relative w-32 h-32 rounded-full overflow-hidden border-4 border-[#EF7C00] shadow-md">
              <img
                src={`https://api.dicebear.com/7.x/bottts/svg?seed=${avatarSeed}`}
                alt="avatar"
                className="w-full h-full"
              />
            </div>
            <button
              onClick={regenerateAvatar}
              className="mt-3 flex items-center gap-2 text-sm px-3 py-1 rounded-md bg-gradient-to-r from-[#003D7C] to-[#004C99] hover:from-[#EF7C00] hover:to-[#FF9B1A] text-white"
            >
              <Edit2 size={14} /> Regenerate
            </button>
          </div>

          <div className="flex flex-col w-full sm:w-1/2">
            <h2 className="text-lg font-semibold mb-2 text-center sm:text-left">
              Level {level}
            </h2>
            <div className="w-full bg-gray-300 dark:bg-gray-700 rounded-full h-4 overflow-hidden">
              <div
                className="bg-gradient-to-r from-[#EF7C00] to-[#FFD166] h-4 transition-all duration-700"
                style={{ width: `${xp}%` }}
              ></div>
            </div>
            <p className="text-xs mt-2 text-gray-600 dark:text-gray-400 text-center sm:text-left">
              {xp}% XP to next level
            </p>
          </div>
        </div>

        {/* Stats inline */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
          <Stat label="Score" value="1420" color="from-[#EF7C00] to-[#FFD166]" />
          <Stat label="Games Played" value="120" color="from-[#003D7C] to-[#3A86FF]" />
          <Stat label="Wins" value="68" color="from-[#1B998B] to-[#38B000]" />
          <Stat label="Win Rate" value="56.7%" color="from-[#EF476F] to-[#FF9B1A]" />
        </div>
      </SectionCard>

      {/* Account Section */}
      <SectionCard
        title="Account Information"
        className="w-full max-w-3xl mb-8 bg-white dark:bg-[#0F2538] shadow-lg rounded-xl p-6"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <InputField icon={<User size={16} />} label="Username" value={username} readOnly />
          <InputField icon={<User size={16} />} label="Nickname" value={nickname} onChange={(e) => setNickname(e.target.value)} />
          <div className="flex flex-col">
            <label className="text-xs mb-1 text-gray-500 dark:text-gray-400">Country</label>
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
        </div>
      </SectionCard>

      {/* Email */}
      <SectionCard
        title="Email & Verification"
        className="w-full max-w-3xl mb-8 bg-white dark:bg-[#0F2538] shadow-lg rounded-xl p-6"
      >
        <InputField
          icon={<Mail size={16} />}
          label="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <OtpBlock
          otp={emailOtp}
          setOtp={setEmailOtp}
          otpSent={emailOtpSent}
          sendOtp={() => sendOtp("email")}
          verifyOtp={() => verifyOtp("email")}
        />
      </SectionCard>

      {/* Password */}
      <SectionCard
        title="Change Password"
        className="w-full max-w-3xl mb-8 bg-white dark:bg-[#0F2538] shadow-lg rounded-xl p-6"
      >
        <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
          To change your password, you'll need to verify your email with a verification code for security.
        </p>
        <button
          onClick={() => navigate("/reset-password", { state: { email } })}
          className="flex items-center gap-2 px-4 py-2 rounded-md bg-gradient-to-r from-[#003D7C] to-[#004C99] hover:from-[#EF7C00] hover:to-[#FF9B1A] text-white font-semibold shadow-md transition-all"
        >
          <Lock size={16} />
          Change Password
        </button>
      </SectionCard>

      {/* Stats moved inside Avatar & Level section */}

      {/* Save Changes Button */}
      <button
        onClick={handleSaveChanges}
        className="px-6 py-2 mb-8 rounded-md bg-gradient-to-r from-[#003D7C] to-[#004C99] hover:from-[#EF7C00] hover:to-[#FF9B1A] text-white font-semibold shadow-md"
      >
        Save Changes
      </button>

      {/* ✅ Confirmation Popup */}
      {showPopup && (
        <div className="fixed bottom-8 right-8 bg-green-600 text-white px-4 py-2 rounded-md shadow-lg flex items-center gap-2 animate-bounce">
          <CheckCircle size={18} /> Changes saved successfully!
        </div>
      )}
      </div>
    </div>
  );
}

/* 📩 Reusable OTP block */
function OtpBlock({ otp, setOtp, otpSent, sendOtp, verifyOtp }) {
  return (
    <div className="flex justify-end mt-3">
      {!otpSent ? (
        <button
          onClick={sendOtp}
          className="text-xs px-3 py-1 rounded-md bg-[#003D7C] hover:bg-[#EF7C00] text-white transition-all"
        >
          Send OTP
        </button>
      ) : (
        <div className="flex items-center gap-2">
          <input
            type="text"
            placeholder="Enter OTP"
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
            className="w-24 px-2 py-1 text-sm border rounded bg-white dark:bg-gray-800 dark:border-gray-700"
          />
          <button
            onClick={verifyOtp}
            className="text-xs px-3 py-1 rounded-md bg-[#EF7C00] text-white transition-all"
          >
            Verify
          </button>
        </div>
      )}
    </div>
  );
}

/* 🧾 Input Field */
function InputField({ icon, label, value, onChange, type = "text", readOnly = false }) {
  return (
    <div className="flex flex-col mt-3">
      <label className="text-xs text-gray-500 dark:text-gray-400 mb-1">{label}</label>
      <div className="flex items-center border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 rounded-md px-3 py-2 focus-within:ring-2 focus-within:ring-[#EF7C00] transition-all">
        <span className="text-gray-500 dark:text-gray-400 mr-2">{icon}</span>
        <input
          type={type}
          value={value}
          readOnly={readOnly}
          onChange={onChange}
          className={`bg-transparent w-full outline-none text-sm ${readOnly ? "cursor-not-allowed opacity-70" : ""}`}
        />
      </div>
    </div>
  );
}

/* 🌍 Flag helper */
function getFlag(code) {
  return String.fromCodePoint(...[...code.toUpperCase()].map((c) => 127397 + c.charCodeAt()));
}

/* 🎨 react-select styles */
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
    zIndex: 50,
  }),
  singleValue: (base) => ({
    ...base,
    color: "inherit",
  }),
};

/* 📊 Stat */
function Stat({ label, value, color }) {
  return (
    <div
      className={`p-4 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 bg-gradient-to-r ${color} bg-opacity-10 hover:shadow-md transition-all`}
    >
      <div className="text-2xl font-extrabold drop-shadow-sm">{value}</div>
      <div className="text-xs mt-1 font-medium">{label}</div>
    </div>
  );
}
