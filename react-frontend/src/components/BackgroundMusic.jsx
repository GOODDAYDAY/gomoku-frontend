import React, { useEffect, useRef } from "react";
import { useSettings } from "../context/SettingsContext";

export default function BackgroundMusic() {
  const { music } = useSettings();       // controlled by Settings toggle
  const audioRef = useRef(null);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    audio.volume = 0.35;

    // Browser requires user gesture before play
    const tryPlay = () => {
      if (music) audio.play().catch(() => {});
    };
    document.addEventListener("click", tryPlay, { once: true });

    // Play or pause based on toggle
    if (music) {
      audio.play().catch(() => {});
    } else {
      audio.pause();
    }

    return () => document.removeEventListener("click", tryPlay);
  }, [music]);

  return (
    <audio ref={audioRef} loop>
      <source src="/sounds/background.mp3" type="audio/mpeg" />
    </audio>
  );
}
