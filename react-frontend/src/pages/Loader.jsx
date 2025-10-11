import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";

export default function Loader() {
  const nav = useNavigate();
  useEffect(() => {
    const t = setTimeout(() => nav("/", { replace: true }), 1200);
    return () => clearTimeout(t);
  }, [nav]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 dark:bg-gray-900">
      <div className="text-3xl font-bold mb-6 dark:text-white">Gomoku</div>
      <div className="w-14 h-14 border-4 border-gray-300 border-t-orange-500 rounded-full animate-spin" />
      <p className="mt-4 text-gray-500 dark:text-gray-300 text-sm">Loading game assets…</p>
    </div>
  );
}
