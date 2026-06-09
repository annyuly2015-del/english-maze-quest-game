import React from "react";
import { synth } from "../audioSynth";

interface MenuScreenProps {
  onPlay: () => void;
  onSelectWorld: () => void;
  onShop: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
}

export default function MenuScreen({
  onPlay,
  onSelectWorld,
  onShop,
  soundEnabled,
  onToggleSound
}: MenuScreenProps) {
  const handleClick = (action: () => void) => {
    synth.playClick();
    action();
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen text-center p-6 bg-gradient-to-b from-[#130a1c] to-[#030105]">
      {/* Decorative Skull & Gates */}
      <div className="text-5xl mb-3 animate-bounce select-none">💀</div>

      {/* Main Gothic Title */}
      <h1 
        className="font-['Metamorphous','Cinzel',serif] text-4xl md:text-6xl font-extrabold tracking-widest text-[#b91c1c] drop-shadow-[0_0_15px_rgba(185,28,28,0.7)] mb-4 uppercase"
        style={{ textShadow: "0 0 20px #ff0000, 0 0 40px #000" }}
      >
        English Maze Quest
      </h1>
      
      <p className="font-['Outfit',sans-serif] text-xs sm:text-sm tracking-[2px] uppercase text-[#94a3b8] mb-12 max-w-lg mx-auto">
        Aprende inglés para sobrevivir al laberinto oscuro
      </p>

      {/* Action Buttons */}
      <div className="flex flex-col gap-4 w-[340px] max-w-full">
        <button
          onClick={() => handleClick(onPlay)}
          className="font-mono py-4 px-8 font-bold text-sm tracking-[1.5px] uppercase bg-[#581c87] hover:bg-[#9333ea] text-white border-2 border-[#9333ea] hover:shadow-[0_0_20px_#9333ea] rounded-sm transform hover:-translate-y-0.5 transition duration-200 cursor-pointer"
        >
          🏰 JUGAR (Iniciar)
        </button>

        <button
          onClick={() => handleClick(onSelectWorld)}
          className="font-mono py-4 px-8 font-bold text-sm tracking-[1.5px] uppercase bg-[#110c16] hover:bg-[#2e2a36] text-[#e2e8f0] border-2 border-[#2e2a36] hover:border-[#581c87] hover:-translate-y-0.5 rounded-sm transition duration-200 cursor-pointer"
        >
          🗺️ SELECCIONAR MUNDO
        </button>

        <button
          onClick={() => handleClick(onShop)}
          className="font-mono py-4 px-8 font-bold text-sm tracking-[1.5px] uppercase bg-[#110c16] hover:bg-[#2e2a36] text-[#e2e8f0] border-2 border-[#2e2a36] hover:border-[#581c87] hover:-translate-y-0.5 rounded-sm transition duration-200 cursor-pointer"
        >
          🧙 TIENDA Y PERSONAJES
        </button>

        <button
          onClick={() => {
            synth.playClick();
            onToggleSound();
          }}
          className={`font-mono py-4 px-8 font-bold text-sm tracking-[1.5px] uppercase border-2 rounded-sm transition duration-200 cursor-pointer ${
            soundEnabled 
              ? "bg-[#1f1b24] text-[#eab308] border-[#eab308]/50 hover:bg-[#2db308]/10" 
              : "bg-[#110c16] text-[#94a3b8] border-[#581c87]/30 hover:bg-[#ff0000]/10"
          }`}
        >
          {soundEnabled ? "🔊 AUDIO: ACTIVADO" : "🔇 AUDIO: DESACTIVADO"}
        </button>
      </div>

      {/* Retro Instructions */}
      <div className="mt-12 text-center text-xs text-[#94a3b8] leading-relaxed max-w-sm">
        <p className="mb-2">
          Mueve al personaje con <strong className="text-[#b91c1c] font-mono">WASD o Flechas</strong>. En móvil, utiliza el panel direccional.
        </p>
        <p>
          Explora, recoge <span className="text-[#eab308]">monedas</span>, esquiva <strong className="text-[#b91c1c]">monstruos</strong> y responde las <span className="text-[#22c55e]">preguntas de inglés</span> para abrir las puertas.
        </p>
      </div>
    </div>
  );
}
