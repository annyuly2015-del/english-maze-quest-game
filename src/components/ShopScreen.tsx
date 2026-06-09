import React from "react";
import { Character } from "../types";
import { synth } from "../audioSynth";

interface ShopScreenProps {
  characters: Character[];
  coins: number;
  selectedCharacterId: string;
  onBuyCharacter: (charId: string, cost: number) => void;
  onSelectCharacter: (charId: string) => void;
  onBack: () => void;
}

export default function ShopScreen({
  characters,
  coins,
  selectedCharacterId,
  onBuyCharacter,
  onSelectCharacter,
  onBack
}: ShopScreenProps) {
  const handleAction = (char: Character) => {
    synth.playClick();
    if (char.unlocked) {
      onSelectCharacter(char.id);
    } else {
      if (coins >= char.cost) {
        synth.playGateUnlock(); // Play nice unlock melody!
        onBuyCharacter(char.id, char.cost);
      } else {
        synth.playHurt(); // Play sad buzz sound!
      }
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-6 bg-gradient-to-b from-[#0c0512] to-[#030105] select-none text-slate-200">
      <h2 className="font-['Metamorphous','Cinzel',serif] text-3xl md:text-5xl font-bold tracking-widest text-[#b91c1c] mb-2 drop-shadow-[0_0_10px_rgba(185,28,28,0.5)]">
        TIENDA DE AVENTUREROS
      </h2>
      <p className="text-xs text-[#94a3b8] tracking-widest uppercase mb-6 font-mono">
        Equipa personajes oscuros con habilidades legendarias
      </p>

      {/* Coins Balance Banner */}
      <div className="flex items-center gap-3 bg-[#130a1c] border border-[#eab308]/40 hover:border-[#eab308] px-6 py-3 rounded-sm shadow-[0_0_15px_rgba(234,179,8,0.15)] mb-8 transition-all">
        <span className="text-lg">Tus Monedas:</span>
        <span className="text-2xl font-bold text-[#eab308] animate-pulse">🪙 {coins}</span>
      </div>

      {/* Characters Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 w-full max-w-5xl mb-12">
        {characters.map((char) => {
          const isSelected = char.id === selectedCharacterId;
          const canAfford = coins >= char.cost;

          return (
            <div
              key={char.id}
              className={`flex flex-col justify-between items-center bg-[#070409] border-[3px] p-6 rounded-sm text-center transition-all ${
                isSelected
                  ? "border-[#eab308] shadow-[0_0_15px_rgba(234,179,8,0.3)] bg-[#0d0a11]"
                  : char.unlocked
                  ? "border-[#581c87]/50 hover:border-[#9333ea]"
                  : "border-[#2e2a36] opacity-75"
              }`}
            >
              {/* Avatar Icon */}
              <div 
                className="text-5xl mb-4 p-4 rounded-full bg-[#130d1d] border border-[#581c87]/20 select-none scale-110"
                style={{ filter: char.unlocked ? "none" : "grayscale(0.6)" }}
              >
                {char.icon}
              </div>

              {/* Info */}
              <div>
                <h3 className="font-['Metamorphous','Cinzel',serif] text-base font-bold text-slate-100 mb-1">
                  {char.name}
                </h3>
                
                {/* Stats */}
                <div className="flex justify-center gap-4 text-[10px] font-mono text-[#94a3b8] mb-3">
                  <span>Velocidad: x{char.speed}</span>
                  <span>Vidas: {char.maxLives} ♥</span>
                </div>

                <p className="text-xs text-[#94a3b8] h-12 overflow-hidden leading-relaxed px-2">
                  {char.description}
                </p>
              </div>

              {/* Purchase Details & Call to Action */}
              <div className="w-full mt-6">
                {isSelected ? (
                  <button
                    disabled
                    className="w-full py-2 bg-[#581c87]/40 text-[#9333ea] border border-[#581c87]/30 rounded-sm text-xs font-bold tracking-wider uppercase font-mono"
                  >
                    ⚔️ Equipado
                  </button>
                ) : char.unlocked ? (
                  <button
                    onClick={() => handleAction(char)}
                    className="w-full py-2 bg-[#1f1b24] hover:bg-[#581c87] text-[#e2e8f0] border border-[#581c87] rounded-sm text-xs font-bold tracking-wider uppercase cursor-pointer transition"
                  >
                    Seleccionar
                  </button>
                ) : (
                  <button
                    onClick={() => handleAction(char)}
                    disabled={!canAfford}
                    className={`w-full py-2 rounded-sm text-xs font-bold tracking-wider uppercase transition cursor-pointer font-mono ${
                      canAfford
                        ? "bg-[#eab308] hover:bg-yellow-500 text-black border border-[#fbbf24]"
                        : "bg-[#1f1b24] text-slate-500 border border-[#2e2a36] cursor-not-allowed"
                    }`}
                  >
                    🪙 Comprar - {char.cost}
                  </button>
                )}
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
