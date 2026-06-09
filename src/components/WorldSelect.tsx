import React from "react";
import { World } from "../types";
import { synth } from "../audioSynth";

interface WorldSelectProps {
  worlds: World[];
  progress: Record<number, number>; // worldId -> current level reached
  onSelectWorld: (worldId: number) => void;
  onBack: () => void;
}

export default function WorldSelect({
  worlds,
  progress,
  onSelectWorld,
  onBack
}: WorldSelectProps) {
  const handleSelect = (worldId: number) => {
    synth.playClick();
    onSelectWorld(worldId);
  };

  const currentLevelReached = (worldId: number) => {
    return progress[worldId] || 1;
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-6 bg-gradient-to-b from-[#0c0512] to-[#030105] select-none">
      <h2 className="font-['Metamorphous','Cinzel',serif] text-3xl md:text-5xl font-bold tracking-widest text-[#b91c1c] mb-12 drop-shadow-[0_0_10px_rgba(185,28,28,0.5)]">
        SELECCIONAR MUNDO
      </h2>

      {/* Worlds Grid / Carousel Wrapper */}
      <div className="flex flex-wrap gap-6 justify-center w-full max-w-6xl mb-12">
        {worlds.map((world) => {
          // All worlds are unlocked from the start!
          const isUnlocked = true;
          const levelReached = currentLevelReached(world.id);
          const percentComplete = Math.min(
            100,
            Math.round(((levelReached - 1) / world.levelsCount) * 100)
          );

          // Graphic thematic details / old texture cues for retro gothic premium feel
          const worldAssets: Record<number, { emoji: string; bgPattern: string; difficulty: string; diffColor: string }> = {
            1: {
              emoji: "🏚️",
              bgPattern: "radial-gradient(circle at top right, rgba(124, 58, 237, 0.1), transparent)",
              difficulty: "Muy Fácil (Principiante)",
              diffColor: "text-emerald-400 border-emerald-500/30 bg-emerald-500/10"
            },
            2: {
              emoji: "🌲",
              bgPattern: "radial-gradient(circle at top right, rgba(5, 150, 105, 0.1), transparent)",
              difficulty: "Fácil (Elemental)",
              diffColor: "text-green-400 border-green-500/30 bg-green-500/10"
            },
            3: {
              emoji: "🏰",
              bgPattern: "radial-gradient(circle at top right, rgba(217, 119, 6, 0.1), transparent)",
              difficulty: "Intermedio (Siniestro)",
              diffColor: "text-amber-400 border-amber-500/30 bg-amber-500/10"
            },
            4: {
              emoji: "🧛",
              bgPattern: "radial-gradient(circle at top right, rgba(185, 28, 28, 0.1), transparent)",
              difficulty: "Intermedio Alto (Avanzado)",
              diffColor: "text-orange-400 border-orange-500/30 bg-orange-500/10"
            },
            5: {
              emoji: "🔥",
              bgPattern: "radial-gradient(circle at top right, rgba(234, 88, 12, 0.1), transparent)",
              difficulty: "Difícil (Mítico)",
              diffColor: "text-red-500 border-red-500/30 bg-red-500/15"
            }
          };

          const asset = worldAssets[world.id] || {
            emoji: "💀",
            bgPattern: "none",
            difficulty: "Desafiante",
            diffColor: "text-slate-400 border-[#2e2a36] bg-[#110c16]"
          };

          // Customize theme color variables
          let borderStyle = "border-[#2e2a36]";
          let glowStyle = "hover:shadow-black";
          let badgeColor = "bg-[#2e2a36]";
          
          if (world.id === 1) {
            borderStyle = "border-[#581c87]/60 hover:border-[#a78bfa]";
            glowStyle = "hover:shadow-[0_10px_25px_rgba(124,58,237,0.25)]";
            badgeColor = "bg-[#7c3aed]";
          } else if (world.id === 2) {
            borderStyle = "border-[#064e3b]/80 hover:border-[#34d399]";
            glowStyle = "hover:shadow-[0_10px_25px_rgba(5,150,105,0.25)]";
            badgeColor = "bg-[#0b1a13] text-[#34d399] border border-[#059669]/40";
          } else if (world.id === 3) {
            borderStyle = "border-[#78350f]/80 hover:border-[#fbbf24]";
            glowStyle = "hover:shadow-[0_10px_25px_rgba(217,119,6,0.25)]";
            badgeColor = "bg-[#1c120c] text-[#fbbf24] border border-[#d97706]/40";
          } else if (world.id === 4) {
            borderStyle = "border-[#7f1d1d]/80 hover:border-[#ef4444]";
            glowStyle = "hover:shadow-[0_10px_25px_rgba(185,28,28,0.25)]";
            badgeColor = "bg-[#1a080c] text-[#ef4444] border border-[#b91c1c]/40";
          } else if (world.id === 5) {
            borderStyle = "border-[#7c2d12]/80 hover:border-[#f97316]";
            glowStyle = "hover:shadow-[0_10px_25px_rgba(234,88,12,0.25)]";
            badgeColor = "bg-[#1f0d07] text-[#f97316] border border-[#ea580c]/50";
          }

          return (
            <div
              key={world.id}
              style={{ backgroundImage: asset.bgPattern }}
              className={`relative flex flex-col justify-between w-64 h-[420px] p-6 rounded-md bg-[#0a070f]/95 border-[3px] transition-all duration-300 transform hover:-translate-y-1.5 ${borderStyle} ${glowStyle} opacity-100`}
            >
              {/* Card Header */}
              <div className="flex flex-col items-center text-center">
                <div className="flex items-center justify-between w-full mb-1">
                  <span className={`text-[10px] font-bold text-slate-100 px-2 py-0.5 rounded-sm uppercase tracking-wider font-mono ${badgeColor}`}>
                    {world.cefr}
                  </span>
                  <span className="text-[10px] font-bold text-[#e2e8f0]/60 font-mono">
                    NIVEL {world.id}
                  </span>
                </div>
                
                {/* Large thematic retro icon */}
                <div className="text-4xl my-2 filter drop-shadow-[0_4px_6px_rgba(0,0,0,0.6)] select-none">
                  {asset.emoji}
                </div>

                <h3 className="font-['Metamorphous','Cinzel',serif] text-base font-bold text-amber-100 tracking-wide mt-1 h-8 flex items-center justify-center text-center">
                  {world.name}
                </h3>
                
                {/* Clear Difficulty Badge */}
                <span className={`text-[10px] font-bold uppercase py-0.5 px-2.5 rounded-full border mb-4 mt-1.5 font-sans tracking-wide ${asset.diffColor}`}>
                  ⚔️ Dificultad: {asset.difficulty}
                </span>

                <p className="text-[11px] text-[#94a3b8] leading-relaxed h-[68px] overflow-hidden text-center font-sans border-t border-[#1a1523] pt-2">
                  {world.description}
                </p>
              </div>

              {/* Card Footer */}
              <div className="flex flex-col items-center w-full">
                {/* Progress details */}
                <div className="w-full text-center text-[10px] text-[#94a3b8] mb-3.5 font-mono">
                  <div className="flex justify-between items-center text-[#94a3b8]/70">
                    <span>Subniveles completados:</span>
                    <span className="text-amber-100 font-bold">{levelReached - 1} / {world.levelsCount}</span>
                  </div>
                  <div className="w-full bg-[#0d0a11] h-1.5 rounded-full mt-1 border border-[#2e2a36] overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-amber-600 via-orange-500 to-yellow-400 transition-all duration-500"
                      style={{ width: `${percentComplete}%` }}
                    />
                  </div>
                </div>

                <button
                  onClick={() => handleSelect(world.id)}
                  className="w-full py-2.5 bg-gradient-to-b from-[#7f1d1d] to-[#991b1b] hover:from-[#c2410c] hover:to-[#ea580c] text-amber-100 font-['Metamorphous','Cinzel',serif] text-[11px] font-bold tracking-widest border border-[#ea580c]/50 hover:border-[#f97316] rounded-sm cursor-pointer shadow-[0_2px_4px_rgba(0,0,0,0.5)] active:scale-95 transition uppercase"
                >
                  Entrar en Batalla
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <button
        onClick={() => {
          synth.playClick();
          onBack();
        }}
        className="py-3 px-8 bg-transparent hover:bg-[#110c16] text-[#94a3b8] hover:text-white border-2 border-[#2e2a36] hover:border-[#b91c1c] rounded-sm font-bold text-xs tracking-wider uppercase transition cursor-pointer"
      >
        Volver al Menú
      </button>
    </div>
  );
}
