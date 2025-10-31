import React, { useEffect, useMemo, useRef, useState } from "react";
import { useSettings } from "../context/SettingsContext";

export default function BackgroundMusic() {
  const { music, musicVolume } = useSettings();
  const audioRef = useRef(null);
  const [currentIndex, setCurrentIndex] = useState(0);

  // 🔹 Dynamically import all files in /public/sounds/bgm
  const tracks = useMemo(
    () => importAll(require.context("../assets/bgm", false, /\.(mp3|wav)$/)),
    []
  );

  function importAll(r) {
    return r.keys().map(r);
  }

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    audio.volume = Math.min(1, Math.max(0, musicVolume ?? 0.3));

    // Auto-switch when track ends
    const handleEnded = () => {
      setCurrentIndex((prev) => (prev + 1) % tracks.length);
    };
    audio.addEventListener("ended", handleEnded);

    // Browser click to allow autoplay
    const tryPlay = () => {
      if (music) audio.play().catch(() => {});
    };
    document.addEventListener("click", tryPlay, { once: true });

    if (music) audio.play().catch(() => {});
    else audio.pause();

    return () => {
      audio.removeEventListener("ended", handleEnded);
      document.removeEventListener("click", tryPlay);
    };
  }, [music, musicVolume, currentIndex, tracks.length]);

  if (tracks.length === 0) return null;

  return (
    <audio
      ref={audioRef}
      key={currentIndex}
      autoPlay
      preload="auto"
      loop={false} // false because we manually loop across tracks
    >
      <source src={tracks[currentIndex]} type="audio/mpeg" />
    </audio>
  );
}
