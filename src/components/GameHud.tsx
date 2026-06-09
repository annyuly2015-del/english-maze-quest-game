import React from "react";
import { synth } from "../audioSynth";

interface GameHudProps {
  worldName: string;
  levelNumber: number;
  levelsCount: number;
  lives: number;
  maxLives: number;
  coins: number;
  gatesOpened: number;
  totalGates: number;
  onExitToMenu: () => void;
}

export default function GameHud({
  worldName,
  levelNumber,
  levelsCount,
  lives,
  maxLives,
  coins,
  gatesOpened,
  totalGates,
  onExitToMenu
}: GameHudProps) {
  const handleExit = () => {
    synth.playClick();
    if (window.confirm("¿Seguro que quieres salir al menú? Todo tu progreso, monedas y personajes recolectados se mantendrán a salvo.")) {
      onExitToMenu();
    }
  };

  // Generate Heart elements
  const hearts = [];
  for (let i = 0; i < maxLives; i++) {
    hearts.push(
      <span
        key={i}
        className={`text-2xl transition-all duration-300 select-none ${
          i < lives ? "text-[#b91c1c] drop-shadow-[0_0_8px_#ef4444]" : "text-[#2e2a36]"
        }`}
      >
        ♥
      </span>
    );
  }

  return (
    <div className="absolute top-4 left-4 right-4 h-16 flex items-center justify-between px-6 bg-[#0d0b11]/95 border-2 border-[#581c87]/50 rounded-sm shadow-[0_6px_20px_rgba(0,0,0,0.85)] z-20 select-none font-mono text-slate-100">
      {/* HUD Left - Exit Button & World Info */}
      <div className="flex items-center gap-4 sm:gap-6">
        <button
          onClick={handleExit}
          id="hud-exit-to-menu-button"
          className="bg-red-950/40 hover:bg-red-900 border-2 border-red-700 hover:border-red-500 text-[10px] sm:text-xs text-red-200 font-bold px-3 py-1.5 cursor-pointer hover:scale-105 transition rounded-sm active:translate-y-0.5 tracking-wider uppercase font-sans flex items-center gap-1.5"
          title="Salir al menú"
        >
          🚪 Salir al menú
        </button>

        <div className="hidden md:flex flex-col">
          <span className="text-[9px] font-['Metamorphous','Cinzel',serif] text-[#94a3b8] tracking-widest uppercase">
            MUNDO
          </span>
          <span className="text-xs font-semibold text-[#b91c1c] uppercase tracking-wide">
            {worldName}
          </span>
        </div>

        <div className="flex flex-col">
          <span className="text-[9px] font-['Metamorphous','Cinzel',serif] text-[#94a3b8] tracking-widest uppercase">
            NIVEL
          </span>
          <span className="text-xs font-bold font-mono text-slate-100">
            {levelNumber} / {levelsCount}
          </span>
        </div>
      </div>

      {/* HUD Center - Health Bars */}
      <div className="flex flex-col items-center">
        <span className="text-[9px] font-['Metamorphous','Cinzel',serif] text-[#94a3b8] tracking-widest uppercase mb-1">
          SOBREVIVIENTES
        </span>
        <div className="flex gap-1.5">{hearts}</div>
      </div>

      {/* HUD Right - Resource Counters */}
      <div className="flex gap-6 items-center">
        {/* Coins count */}
        <div className="flex flex-col items-end">
          <span className="text-[9px] font-['Metamorphous','Cinzel',serif] text-[#94a3b8] tracking-widest uppercase">
            MONEDAS
          </span>
          <span className="text-xs font-bold text-[#eab308]">
            🪙 {coins}
          </span>
        </div>

        {/* Gate keys puzzle count */}
        <div className="flex flex-col items-end">
          <span className="text-[9px] font-['Metamorphous','Cinzel',serif] text-[#94a3b8] tracking-widest uppercase">
            PUERTAS LLAVES
          </span>
          <span className={`text-xs font-bold ${gatesOpened >= totalGates ? "text-[#22c55e]" : "text-[#2563eb]"}`}>
            🗝️ {gatesOpened} / {totalGates}
          </span>
        </div>
      </div>
    </div>
  );
}
