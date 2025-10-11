import React from "react";
import SectionCard from "../components/SectionCard";
import Toggle from "../components/Toggle";
import { useSettings } from "../context/SettingsContext";

export default function Settings() {
  const {
    dark, setDark, sound, setSound, music, setMusic,
    boardColor, setBoardColor, blackStone, setBlackStone, whiteStone, setWhiteStone,
  } = useSettings();

  return (
    <div className="min-h-screen w-full flex flex-col items-center bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 p-4">
      <h1 className="text-3xl font-bold my-6">Settings</h1>

      <SectionCard title="Audio" className="mb-6 max-w-xl">
        <Toggle checked={sound} onChange={setSound} label="Sound" />
        <Toggle checked={music} onChange={setMusic} label="Music" />
      </SectionCard>

      <SectionCard title="Appearance" className="mb-6 max-w-xl">
        <Toggle checked={dark} onChange={setDark} label="UI Mode: Light / Dark" />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-4">
          <ColorInput label="Board" value={boardColor} onChange={setBoardColor} />
          <ColorInput label="Black Stone" value={blackStone} onChange={setBlackStone} />
          <ColorInput label="White Stone" value={whiteStone} onChange={setWhiteStone} />
        </div>
      </SectionCard>

      <SectionCard title="Theme Presets (placeholder)" className="max-w-xl">
        <div className="flex gap-3">
          {["#F3F4F6", "#FEF3C7", "#E0F2FE", "#FEE2E2"].map((c) => (
            <button
              key={c}
              onClick={() => { setBoardColor(c); }}
              className="w-8 h-8 rounded border"
              style={{ background: c }}
              title={`Set board to ${c}`}
            />
          ))}
        </div>
      </SectionCard>
    </div>
  );
}

function ColorInput({ label, value, onChange }) {
  return (
    <label className="flex items-center justify-between gap-3">
      <span className="text-sm">{label}</span>
      <input type="color" value={value} onChange={e => onChange(e.target.value)} className="h-8 w-16 cursor-pointer" />
    </label>
  );
}
