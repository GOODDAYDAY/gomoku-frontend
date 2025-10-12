import React, { useMemo, useState, useEffect } from "react";

export default function StoneLayer({ count = 25, intensity = 10 }) {
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  // Generate random stones only once
  const stones = useMemo(() => {
    const arr = [];
    for (let i = 0; i < count; i++) {
      arr.push({
        id: i,
        left: Math.random() * 100,
        top: Math.random() * 100,
        color: Math.random() > 0.5 ? "black" : "white",
        size: 25 + Math.random() * 10,
        delay: Math.random() * 6,
        depth: 0.5 + Math.random() * 0.5, // how much each stone moves
      });
    }
    return arr;
  }, [count]);

  // Parallax mouse movement listener
  useEffect(() => {
    const handleMouseMove = (e) => {
      const { innerWidth, innerHeight } = window;
      const x = (e.clientX / innerWidth - 0.5) * 2;
      const y = (e.clientY / innerHeight - 0.5) * 2;
      setOffset({ x, y });
    };
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
      {stones.map((stone) => (
        <div
          key={stone.id}
          className="absolute rounded-full opacity-30 animate-stoneFade"
          style={{
            width: `${stone.size}px`,
            height: `${stone.size}px`,
            backgroundColor: stone.color === "black" ? "#EF7C00" : "#00254C",
            left: `calc(${stone.left}% + ${offset.x * stone.depth * intensity}px)`,
            top: `calc(${stone.top}% + ${offset.y * stone.depth * intensity}px)`,
            animationDelay: `${stone.delay}s`,
            filter: "blur(0.5px)",
            boxShadow:
              stone.color === "black"
                ? "0 0 8px rgba(0,0,0,0.4)"
                : "0 0 8px rgba(255,255,255,0.3)",
            transition: "transform 0.2s ease-out",
          }}
        />
      ))}
    </div>
  );
}
