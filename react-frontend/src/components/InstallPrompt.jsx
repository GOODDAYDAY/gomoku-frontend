import React, { useEffect, useState } from "react";

export default function InstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const handler = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setVisible(true);
    };
    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === "accepted") console.log("App installed!");
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div className="fixed bottom-6 right-6 bg-[#003D7C] text-white px-4 py-2 rounded-lg shadow-lg animate-bounce z-50">
      <p className="text-sm font-medium">Install Gomoku App?</p>
      <button
        onClick={handleInstall}
        className="mt-1 w-full bg-[#EF7C00] hover:bg-[#FFD166] text-black font-semibold px-3 py-1 rounded-md text-xs transition"
      >
        Install
      </button>
    </div>
  );
}
