import React from "react";
import { NavLink } from "react-router-dom";

const linkClass = ({ isActive }) =>
  `px-2 transition-colors ${
    isActive ? "text-orange-600 font-bold" : "hover:text-orange-500"
  }`;

export default function Navbar() {
  return (
    <nav className="flex gap-8 mb-8 text-lg font-semibold justify-center">
      <NavLink to="/" end className={linkClass}>Home</NavLink>
      <NavLink to="/leaderboard" className={linkClass}>Leaderboard</NavLink>
      <NavLink to="/settings" className={linkClass}>Settings</NavLink>
      <NavLink to="/profile" className={linkClass}>Profile</NavLink>
    </nav>
  );
}
