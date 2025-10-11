import React, { createContext, useContext, useEffect, useMemo, useState } from "react";

const SettingsContext = createContext(null);

export function SettingsProvider({ children }) {
  const [dark, setDark] = useState(() => localStorage.getItem("dark") === "1");
  const [sound, setSound] = useState(true);
  const [music, setMusic] = useState(false);

  // Theme options for board & stones (placeholders you can wire to game later)
  const [boardColor, setBoardColor] = useState("#F3F4F6");  // gray-100
  const [blackStone, setBlackStone] = useState("#111827");  // gray-900
  const [whiteStone, setWhiteStone] = useState("#FFFFFF");

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    localStorage.setItem("dark", dark ? "1" : "0");
  }, [dark]);

  const value = useMemo(() => ({
    dark, setDark, sound, setSound, music, setMusic,
    boardColor, setBoardColor, blackStone, setBlackStone, whiteStone, setWhiteStone,
  }), [dark, sound, music, boardColor, blackStone, whiteStone]);

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export const useSettings = () => useContext(SettingsContext);
