import React, { useState, useEffect } from "react";
import { Character, World, Question, GameState } from "./types";
import { synth } from "./audioSynth";
import MenuScreen from "./components/MenuScreen";
import WorldSelect from "./components/WorldSelect";
import ShopScreen from "./components/ShopScreen";
import GameHud from "./components/GameHud";
import GameCanvas from "./components/GameCanvas";
import QuestionModal from "./components/QuestionModal";
import { validateQuestionBank } from "./questionsData";

const WORLDS_DATA: World[] = [
  {
    id: 1,
    name: "Haunted Village",
    cefr: "A1",
    description: "Una aldea abandonada cubierta por niebla perpetua. Gramática básica, artículos, pronombres y presente simple.",
    levelsCount: 20,
    unlocked: true,
    themeClass: "from-[#1a102f] to-[#0a0514]",
    accentColor: "#7c3aed",
    lightIntensity: 4.5
  },
  {
    id: 2,
    name: "Dark Forest",
    cefr: "A2",
    description: "Bosques densos con sombras acechando. Pasado simple, adjetivos, pronombres, comparativos y preposiciones básicas.",
    levelsCount: 20,
    unlocked: true,
    themeClass: "from-[#082f1f] to-[#041009]",
    accentColor: "#059669",
    lightIntensity: 3.8
  },
  {
    id: 3,
    name: "Cursed Castle",
    cefr: "B1",
    description: "Un castillo ancestral lleno de trampas medievales. Presente perfecto, pasados continuos y verbos modales básicos.",
    levelsCount: 20,
    unlocked: true,
    themeClass: "from-[#3f2905] to-[#120801]",
    accentColor: "#d97706",
    lightIntensity: 3.2
  },
  {
    id: 4,
    name: "Vampire Kingdom",
    cefr: "B2",
    description: "La fortaleza de los señores de la noche de Rumania. Voz pasiva, estilo indirecto y modales de deducción avanzada.",
    levelsCount: 20,
    unlocked: true,
    themeClass: "from-[#3b0712] to-[#110104]",
    accentColor: "#b91c1c",
    lightIntensity: 2.8
  },
  {
    id: 5,
    name: "Infernal Citadel",
    cefr: "C1",
    description: "La ciudad de obsidiana ardiente del submundo. Comprensión lectora, inversión enfática y condicionales mixtos complejos.",
    levelsCount: 20,
    unlocked: true,
    themeClass: "from-[#2a0e05] to-[#080201]",
    accentColor: "#ea580c",
    lightIntensity: 2.2
  }
];

const INITIAL_CHARACTERS: Character[] = [
  {
    id: "alchemist",
    name: "Alchemist Lord",
    description: "Un alquimista con pociones para ver en la oscuridad. Personaje de inicio.",
    cost: 0,
    unlocked: true,
    icon: "🧙",
    speed: 1.0,
    maxLives: 5
  },
  {
    id: "witch",
    name: "Spell Witch",
    description: "Vuela velozmente sobre los pasadizos. Velocidad aumentada, menos protección.",
    cost: 150,
    unlocked: false,
    icon: "🧹",
    speed: 1.2,
    maxLives: 4
  },
  {
    id: "paladin",
    name: "Paladin Shield",
    description: "Caballero sagrado de gran armadura. Extremadamente resistente, pero lento.",
    cost: 300,
    unlocked: false,
    icon: "🛡️",
    speed: 0.85,
    maxLives: 7
  },
  {
    id: "doctor",
    name: "Plague Specialist",
    description: "Dédalo urbano experto en esquivar plagas malignas. Alta velocidad.",
    cost: 500,
    unlocked: false,
    icon: "🦅",
    speed: 1.25,
    maxLives: 5
  },
  {
    id: "hunter",
    name: "Vampire Slayer",
    description: "Cazador letal preparado para laberintos tenebrosos. Habilidades armadas superiores.",
    cost: 800,
    unlocked: false,
    icon: "🗡️",
    speed: 1.35,
    maxLives: 6
  },
  {
    id: "fiend",
    name: "Gothic Specter",
    description: "Un demonio que cruza las sombras infernales sin temor. Estadísticas legendarias.",
    cost: 1500,
    unlocked: false,
    icon: "👹",
    speed: 1.5,
    maxLives: 8
  }
];

const DEFAULT_STATE: GameState = {
  coins: 50, // Initial coins gift
  xp: 0,
  unlockedWorlds: [1, 2, 3, 4, 5], // Force all worlds unlocked!
  worldProgress: { 1: 1, 2: 1, 3: 1, 4: 1, 5: 1 },
  selectedCharacterId: "alchemist",
  unlockedCharacters: ["alchemist"],
  soundEnabled: true
};

type ScreenType = "MENU" | "WORLDS" | "SHOP" | "GAME";

export default function App() {
  const [gameState, setGameState] = useState<GameState>(DEFAULT_STATE);
  const [currentScreen, setCurrentScreen] = useState<ScreenType>("MENU");

  // Active playing level parameters
  const [playingWorld, setPlayingWorld] = useState<World | null>(null);
  const [playingLevel, setPlayingLevel] = useState<number>(1);
  const [playingLives, setPlayingLives] = useState<number>(5);
  
  // HUD interactive parameters
  const [gatesOpened, setGatesOpened] = useState(0);
  const [totalGates] = useState(3);
  const [levelCoins, setLevelCoins] = useState(0);

  // Modal display parameters
  const [activeQuestion, setActiveQuestion] = useState<Question | null>(null);
  const [questionCallback, setQuestionCallback] = useState<((cor: boolean) => void) | null>(null);

  // Outcome popups
  const [showGameoverModal, setShowGameoverModal] = useState(false);
  const [showVictoryModal, setShowVictoryModal] = useState(false);
  const [levelFinishedStats, setLevelFinishedStats] = useState<{
    correctCount: number;
    incorrectCount: number;
    livesLost: number;
    powersUsed: number;
    timeElapsed: number;
    stars: number;
  } | null>(null);

  // Load game state from LocalStorage on mount
  useEffect(() => {
    // Validate the complete handcrafted bilingual question bank on boot
    try {
      validateQuestionBank();
    } catch (e) {
      console.warn("Validation failed", e);
    }

    try {
      const saved = localStorage.getItem("english_maze_quest_state_v1");
      if (saved) {
        const parsed = JSON.parse(saved);
        // Ensure all worlds are always unlocked!
        parsed.unlockedWorlds = [1, 2, 3, 4, 5];
        setGameState(parsed);
        // Sync synthesizer initial state
        synth.setSoundEnabled(parsed.soundEnabled);
      }
    } catch (e) {
      console.warn("Could not load save state", e);
    }
  }, []);

  // Save game state helper
  const saveState = (updated: GameState) => {
    setGameState(updated);
    try {
      localStorage.setItem("english_maze_quest_state_v1", JSON.stringify(updated));
    } catch (e) {
      console.warn("Could not persist save state", e);
    }
  };

  const activeCharacter = INITIAL_CHARACTERS.find(
    (c) => c.id === gameState.selectedCharacterId
  ) || INITIAL_CHARACTERS[0];

  const handleToggleSound = () => {
    const newVal = !gameState.soundEnabled;
    synth.setSoundEnabled(newVal);
    saveState({ ...gameState, soundEnabled: newVal });
  };

  const handleSelectWorldFromCarousel = (worldId: number) => {
    const worldObj = WORLDS_DATA.find((w) => w.id === worldId) || WORLDS_DATA[0];
    const currentProgressLvl = gameState.worldProgress[worldId] || 1;

    setPlayingWorld(worldObj);
    setPlayingLevel(currentProgressLvl);
    setPlayingLives(activeCharacter.maxLives);
    setGatesOpened(0);
    setLevelCoins(0);
    setCurrentScreen("GAME");
  };

  const handleCharacterPurchase = (charId: string, cost: number) => {
    if (gameState.coins >= cost) {
      const updatedChars = [...gameState.unlockedCharacters, charId];
      const updatedState = {
        ...gameState,
        coins: gameState.coins - cost,
        unlockedCharacters: updatedChars,
        selectedCharacterId: charId // Auto equip upon buy
      };
      saveState(updatedState);
    }
  };

  const handleCharacterSelect = (charId: string) => {
    saveState({
      ...gameState,
      selectedCharacterId: charId
    });
  };

  // Callback whenever the player collects coins inside a maze level
  const handleCollectLocalCoin = (amount: number) => {
    setLevelCoins((prev) => prev + amount);
    saveState({
      ...gameState,
      coins: gameState.coins + amount
    });
  };

  // Callback when a monster damages the player or they fail a puzzle
  const handlePlayerLoseLife = () => {
    setPlayingLives((prev) => {
      const next = prev - 1;
      if (next <= 0) {
        // Halt and show Game Over UI
        synth.playGameover();
        setShowGameoverModal(true);
      }
      return next;
    });
  };

  // Callback when player hits the green magic exit portal
  const handleLevelFinished = (stats: {
    correctCount: number;
    incorrectCount: number;
    livesLost: number;
    powersUsed: number;
    timeElapsed: number;
  }) => {
    // Math to compute stars (1-5)
    let stars = 3; // Default

    const hasAllCorrect = stats.incorrectCount === 0;
    const hasNoLivesLost = stats.livesLost === 0;
    const hasGoodTime = stats.timeElapsed <= 45;
    const hasMinimalPowers = stats.powersUsed <= 1;

    // 5 Stars: Perfect run in good time and minimal/efficient powers
    if (hasAllCorrect && hasNoLivesLost && hasGoodTime && hasMinimalPowers) {
      stars = 5;
    } 
    // 4 Stars: Very good run, small margins
    else if (stats.incorrectCount <= 1 && stats.livesLost <= 1) {
      stars = 4;
    }
    // 2 Stars: High damage or excessive wrong guesses
    else if (stats.incorrectCount >= 4 || stats.livesLost >= 3) {
      stars = 2;
    }
    // 1 Star: Barely survived, on the brink of death
    else if (stats.incorrectCount >= 5 || stats.livesLost >= activeCharacter.maxLives - 1) {
      stars = 1;
    }
    // Otherwise stays 3 stars (Aceptable)

    setLevelFinishedStats({
      ...stats,
      stars
    });

    const xpBonus = 50 + playingLevel * 10;
    const levelGoldBonus = 40 + playingLevel * 5;

    // Save progress updates
    const currentLevelMap = { ...gameState.worldProgress };
    const unlockedWorldsArray = [...gameState.unlockedWorlds];

    const nextLvl = playingLevel + 1;
    let nextWorldThresholdUnlocked = false;
    const maxLvl = playingWorld?.levelsCount || 20;

    if (nextLvl > maxLvl) {
      // Completed world! Unlock the next world if available
      const nextWorldId = (playingWorld?.id || 1) + 1;
      if (nextWorldId <= 5 && !unlockedWorldsArray.includes(nextWorldId)) {
        unlockedWorldsArray.push(nextWorldId);
        nextWorldThresholdUnlocked = true;
      }
      currentLevelMap[playingWorld?.id || 1] = maxLvl; // Cap at 20
    } else {
      // Advance to next level in current world
      currentLevelMap[playingWorld?.id || 1] = Math.max(currentLevelMap[playingWorld?.id || 1], nextLvl);
    }

    const updatedState = {
      ...gameState,
      xp: gameState.xp + xpBonus,
      coins: gameState.coins + levelGoldBonus,
      worldProgress: currentLevelMap,
      unlockedWorlds: unlockedWorldsArray
    };

    saveState(updatedState);
    setShowVictoryModal(true);
  };

  // Handle Answer resolution from Modal popup
  const handleAnswerResolved = (isCorrect: boolean) => {
    if (questionCallback) {
      questionCallback(isCorrect);
    }
    if (isCorrect) {
      setGatesOpened((prev) => prev + 1);
    }
    setActiveQuestion(null);
    setQuestionCallback(null);
  };

  // Setup retry checkpoint logic
  const handleRetryCheckpoint = () => {
    synth.playClick();
    setPlayingLives(activeCharacter.maxLives);
    setGatesOpened(0);
    setLevelCoins(0);
    setShowGameoverModal(false);
    
    // We re-trigger current level to construct a fresh board!
    const savedLevel = playingLevel;
    setPlayingLevel(0); // brief toggler to force render cycle re-init
    setTimeout(() => {
      setPlayingLevel(savedLevel);
    }, 50);
  };

  // Setup advancing to next level
  const handleNextLevel = () => {
    synth.playClick();
    setShowVictoryModal(false);

    if (!playingWorld) return;
    const nextLvl = playingLevel + 1;
    const maxLvl = playingWorld.levelsCount;

    if (nextLvl > maxLvl) {
      // Go back to worlds select because they reached cap of current world CEFR!
      setCurrentScreen("WORLDS");
    } else {
      setPlayingLevel(nextLvl);
      setPlayingLives(activeCharacter.maxLives);
      setGatesOpened(0);
      setLevelCoins(0);
    }
  };

  const handleReturnToMenu = () => {
    synth.playClick();
    synth.stopDrone();
    setShowGameoverModal(false);
    setShowVictoryModal(false);
    setCurrentScreen("MENU");
  };

  // Dynamic World list matching database states
  const decoratedWorlds = WORLDS_DATA.map((w) => ({
    ...w,
    unlocked: gameState.unlockedWorlds.includes(w.id)
  }));

  // Dynamic Character list matching purchase states
  const decoratedCharacters = INITIAL_CHARACTERS.map((c) => ({
    ...c,
    unlocked: gameState.unlockedCharacters.includes(c.id)
  }));

  return (
    <div className="relative min-h-screen bg-[#050208] text-slate-200 overflow-x-hidden font-sans">
      {/* CRT Scanline Filter Ambiance */}
      <div 
        className="fixed inset-0 pointer-events-none z-[9999]" 
        style={{
          background: "linear-gradient(rgba(18, 16, 16, 0) 50%, rgba(0, 0, 0, 0.15) 50%), linear-gradient(90deg, rgba(255, 0, 0, 0.03), rgba(0, 255, 0, 0.01), rgba(0, 0, 255, 0.03))",
          backgroundSize: "100% 4px, 6px 100%"
        }}
      />

      {/* Screen Routing */}
      {currentScreen === "MENU" && (
        <MenuScreen
          onPlay={() => handleSelectWorldFromCarousel(1)}
          onSelectWorld={() => setCurrentScreen("WORLDS")}
          onShop={() => setCurrentScreen("SHOP")}
          soundEnabled={gameState.soundEnabled}
          onToggleSound={handleToggleSound}
        />
      )}

      {currentScreen === "WORLDS" && (
        <WorldSelect
          worlds={decoratedWorlds}
          progress={gameState.worldProgress}
          onSelectWorld={handleSelectWorldFromCarousel}
          onBack={() => setCurrentScreen("MENU")}
        />
      )}

      {currentScreen === "SHOP" && (
        <ShopScreen
          characters={decoratedCharacters}
          coins={gameState.coins}
          selectedCharacterId={gameState.selectedCharacterId}
          onBuyCharacter={handleCharacterPurchase}
          onSelectCharacter={handleCharacterSelect}
          onBack={() => setCurrentScreen("MENU")}
        />
      )}

      {currentScreen === "GAME" && playingWorld && (
        <div className="relative min-h-screen flex flex-col justify-center items-center bg-[#050208] px-4 pt-20 pb-6 w-full">
          {/* Top Header Stats HUD */}
          <GameHud
            worldName={playingWorld.name}
            levelNumber={playingLevel}
            levelsCount={playingWorld.levelsCount}
            lives={playingLives}
            maxLives={activeCharacter.maxLives}
            coins={gameState.coins}
            gatesOpened={gatesOpened}
            totalGates={totalGates}
            onExitToMenu={handleReturnToMenu}
          />

          {/* Core Interactive Canvas Engine */}
          {playingLevel > 0 && (
            <div className="w-full flex-1 flex flex-col justify-center max-w-lg">
              <GameCanvas
                world={playingWorld}
                levelNumber={playingLevel}
                character={activeCharacter}
                onLoseLife={handlePlayerLoseLife}
                onCollectCoin={handleCollectLocalCoin}
                onLevelComplete={handleLevelFinished}
                lives={playingLives}
                onTriggerQuestion={(q, cb) => {
                  setActiveQuestion(q);
                  setQuestionCallback(() => cb);
                }}
              />
            </div>
          )}

          {/* Spooky Footnotes */}
          <div className="text-[10px] text-slate-500 font-mono mt-4">
            CONTROLES DE PC: USA <kbd className="px-1 py-0.5 bg-[#120f18] border border-[#2e2a36] text-slate-300 rounded-sm">W</kbd>{" "}
            <kbd className="px-1 py-0.5 bg-[#120f18] border border-[#2e2a36] text-slate-300 rounded-sm">A</kbd>{" "}
            <kbd className="px-1 py-0.5 bg-[#120f18] border border-[#2e2a36] text-slate-300 rounded-sm">S</kbd>{" "}
            <kbd className="px-1 py-0.5 bg-[#120f18] border border-[#2e2a36] text-slate-300 rounded-sm">D</kbd> O LAS FLECHAS DEL TECLADO
          </div>
        </div>
      )}

      {/* --- FLOATING OVERLAYS (MODALS) --- */}

      {/* 1. English grammar Question overlay */}
      {activeQuestion && (
        <QuestionModal
          question={activeQuestion}
          onAnswerResolved={handleAnswerResolved}
        />
      )}

      {/* 2. GAME OVER MODAL OVERLAY */}
      {showGameoverModal && (
        <div className="fixed inset-0 bg-black/95 backdrop-blur-sm flex justify-center items-center p-4 z-[9999] select-none text-slate-200">
          <div className="w-full max-w-md bg-gradient-to-br from-[#1b0a11] to-[#070104] border-4 border-[#b91c1c] shadow-[0_0_40px_rgba(185,28,28,0.7)] rounded-sm p-8 text-center flex flex-col gap-6 animate-[shake_0.5s_ease-in-out_1]">
            <h2 className="font-['Metamorphous','Cinzel',serif] text-3xl font-extrabold text-[#b91c1c] tracking-widest uppercase filter drop-shadow-[0_0_10px_#ef4444]">
              💀 GAME OVER 💀
            </h2>
            <p className="text-sm text-[#94a3b8] leading-relaxed">
              Te has quedado sin almas de protección en la niebla del laberinto...
            </p>
            <div className="py-2 border-y border-[#2e2a36] flex justify-around text-xs font-mono">
              <span>Monedas Perdidas en este subnivel:</span>
              <span className="text-[#b91c1c] font-bold">🪙 {levelCoins}</span>
            </div>
            <div className="flex flex-col gap-3">
              <button
                onClick={handleRetryCheckpoint}
                className="py-3 px-6 bg-[#b91c1c] hover:bg-[#ef4444] text-white font-bold text-xs uppercase tracking-wider rounded-sm transition cursor-pointer"
              >
                🔄 Reintentar Nivel
              </button>
              <button
                onClick={handleReturnToMenu}
                className="py-3 px-6 bg-transparent hover:bg-[#120f18] text-[#94a3b8] hover:text-white border border-[#2e2a36] font-bold text-xs uppercase tracking-wider rounded-sm transition cursor-pointer"
              >
                🏯 Volver al Menú Principal
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3. LEVEL COMPLETE / VICTORY OVERLAY */}
      {showVictoryModal && playingWorld && (
        <div className="fixed inset-0 bg-black/95 backdrop-blur-sm flex justify-center items-center p-4 z-[9999] select-none text-slate-200">
          <div className="w-full max-w-md bg-gradient-to-br from-[#0e1814] to-[#040907] border-4 border-[#22c55e] shadow-[0_0_40px_rgba(34,197,94,0.6)] rounded-sm p-8 text-center flex flex-col gap-5 animate-bounceOnce">
            <h2 className="font-['Metamorphous','Cinzel',serif] text-3xl font-extrabold text-[#22c55e] tracking-widest uppercase filter drop-shadow-[0_0_10px_#4ade80]">
              🌟 ¡NIVEL COMPLETADO!
            </h2>
            <p className="text-[11px] tracking-wider text-[#94a3b8] uppercase font-mono">
              Has escapado con éxito al portal de almas de {playingWorld.name}
            </p>
            
            {/* Dynamic Star Ratings and Feedback */}
            {levelFinishedStats && (
              <div className="flex flex-col items-center gap-2 py-3 border-y border-[#22c55e]/15 bg-[#070d0a]/60 rounded-sm">
                <div className="flex gap-2 text-3xl">
                  {[1, 2, 3, 4, 5].map((starNum) => {
                    const isFilled = starNum <= levelFinishedStats.stars;
                    return (
                      <span 
                        key={starNum} 
                        className={`transition-all duration-300 ${
                          isFilled 
                            ? "text-[#eab308] filter drop-shadow-[0_0_8px_rgba(234,179,8,0.7)] scale-110" 
                            : "text-[#1d2d24]"
                        }`}
                      >
                        ★
                      </span>
                    );
                  })}
                </div>
                <span className="text-xs font-black font-sans uppercase tracking-widest text-[#22c55e] px-4 py-1.5 rounded-full bg-[#22c55e]/10 border border-[#22c55e]/25">
                  {levelFinishedStats.stars === 5 && "Excelente ✨"}
                  {levelFinishedStats.stars === 4 && "Muy bien 👍"}
                  {levelFinishedStats.stars === 3 && "Aceptable 👌"}
                  {levelFinishedStats.stars === 2 && "Difícil ⚠️"}
                  {levelFinishedStats.stars === 1 && "Sobreviviste por poco 💀"}
                </span>
              </div>
            )}

            {/* Level outcome report banner */}
            <div className="bg-[#0b100d] border border-[#22c55e]/20 p-4 rounded-sm text-left flex flex-col gap-1.5 font-mono text-xs">
              <div className="flex justify-between border-b border-[#22c55e]/10 pb-1 mb-1">
                <span className="text-[#94a3b8]">Respuestas Correctas:</span>
                <span className="text-emerald-400 font-bold">
                  {levelFinishedStats ? `✔️ ${levelFinishedStats.correctCount}` : "3"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#94a3b8]">Errores cometidos:</span>
                <span className={`font-bold ${levelFinishedStats && levelFinishedStats.incorrectCount > 0 ? "text-rose-400" : "text-[#94a3b8]"}`}>
                  ❌ {levelFinishedStats ? levelFinishedStats.incorrectCount : "0"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#94a3b8]">Vidas perdidas:</span>
                <span className={`font-bold ${levelFinishedStats && levelFinishedStats.livesLost > 0 ? "text-rose-400" : "text-[#94a3b8]"}`}>
                  💔 {levelFinishedStats ? levelFinishedStats.livesLost : "0"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#94a3b8]">Poderes usados:</span>
                <span className="text-purple-400 font-bold">
                  ⚡ {levelFinishedStats ? levelFinishedStats.powersUsed : "0"}
                </span>
              </div>
              <div className="flex justify-between border-b border-[#22c55e]/15 pb-1.5 mb-1.5">
                <span className="text-[#94a3b8]">Tiempo transcurrido:</span>
                <span className="text-cyan-400 font-bold">
                  ⏱️ {levelFinishedStats ? `${levelFinishedStats.timeElapsed}s` : "0s"}
                </span>
              </div>

              <div className="flex justify-between">
                <span className="text-[#94a3b8]">Monedas de Nivel:</span>
                <span className="text-[#eab308] font-bold">🪙 +{levelCoins}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#94a3b8]">Bono de Victoria:</span>
                <span className="text-[#eab308] font-bold">🪙 +{40 + playingLevel * 5}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#94a3b8]">Experiencia Obtenida:</span>
                <span className="text-[#7c3aed] font-bold">⭐ +{50 + playingLevel * 10} XP</span>
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <button
                onClick={handleNextLevel}
                className="py-3 px-6 bg-[#22c55e] hover:bg-[#4ade80] text-black font-extrabold text-xs uppercase tracking-wider rounded-sm transition cursor-pointer shadow-[0_0_15px_rgba(34,197,94,0.4)]"
              >
                ⚔️ Siguiente Nivel ({playingLevel + 1 > (playingWorld?.levelsCount || 20) ? "Ver mundos" : `Nivel ${playingLevel + 1}`})
              </button>
              <button
                onClick={handleReturnToMenu}
                className="py-3 px-6 bg-transparent hover:bg-[#120f18] text-[#94a3b8] hover:text-white border border-[#2e2a36] font-bold text-xs uppercase tracking-wider rounded-sm transition cursor-pointer"
              >
                🏯 Abandonar al Menú
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
