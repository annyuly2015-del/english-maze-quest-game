import React, { useRef, useEffect, useState } from "react";
import { Question, Character, World } from "../types";
import { getRandomQuestionsForCEFR, recordQuestionAnswered, recordQuestionViewed } from "../questionsData";
import { synth } from "../audioSynth";

interface GameCanvasProps {
  world: World;
  levelNumber: number;
  character: Character;
  onLoseLife: () => void;
  onCollectCoin: (amount: number) => void;
  onLevelComplete: (stats: {
    correctCount: number;
    incorrectCount: number;
    livesLost: number;
    powersUsed: number;
    timeElapsed: number;
  }) => void;
  onTriggerQuestion: (question: Question, callback: (isCorrect: boolean) => void) => void;
  lives: number;
}

// Entity Interfaces for Canvas Loop
interface Entity {
  x: number;
  y: number;
}

interface Trap extends Entity {
  active: boolean;
  warning: boolean;
  timer: number;
}

interface Monster extends Entity {
  dirX: number;
  dirY: number;
  lastMoveTime: number;
  emoji: string;
}

interface PuzzleGate extends Entity {
  id: string;
  solved: boolean;
  question: Question;
}

interface MagicBall extends Entity {
  dirX: number;
  dirY: number;
  active: boolean;
}

interface ImpactEffect {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
}

export type PowerType = 
  | 'magic_ball' 
  | 'light_beam' 
  | 'shield' 
  | 'freeze' 
  | 'torch' 
  | 'spirit_bomb' 
  | 'spectral_key' 
  | 'invisibility';

export const POWERS_LIST: PowerType[] = [
  'magic_ball',
  'light_beam',
  'shield',
  'freeze',
  'torch',
  'spirit_bomb',
  'spectral_key',
  'invisibility'
];

export const POWER_METADATA: Record<PowerType, { name: string; emoji: string; color: string; desc: string; keyHint: string }> = {
  magic_ball: { name: "Bola Mágica", emoji: "🔮", color: "#3b82f6", desc: "Varre al enemigo ordinario más cercano a ti.", keyHint: "Fires in path" },
  light_beam: { name: "Rayo de Luz", emoji: "⚡", color: "#eab308", desc: "Rayo fulminante en línea recta para eliminar monstruos.", keyHint: "Pierces line" },
  shield: { name: "Escudo Sagrado", emoji: "🛡️", color: "#10b981", desc: "Te vuelve completamente inmortal por 5 segundos.", keyHint: "Invulnerable x5s" },
  freeze: { name: "Tierra Helada", emoji: "❄️", color: "#06b6d4", desc: "Congela el movimiento de los esbirros por 4 segundos.", keyHint: "Freezes world" },
  torch: { name: "Antorcha Sagrada", emoji: "🔥", color: "#f97316", desc: "Expande significativamente tu rango de iluminación x8 segundos.", keyHint: "Expanded view" },
  spirit_bomb: { name: "Bomba Espiritual", emoji: "💥", color: "#ec4899", desc: "Explosión rimbombante que destruye amenazas en radio 2.", keyHint: "Area blast (r2)" },
  spectral_key: { name: "Llave Espectral", emoji: "🗝️", color: "#a855f7", desc: "Bypassea y abre la puerta quest más cercana ganando oro.", keyHint: "Bypass closest gate" },
  invisibility: { name: "Velo Invisible", emoji: "👻", color: "#64748b", desc: "Te cobija para que los enemigos te ignoren por 6 segundos.", keyHint: "Undetected x6s" }
};

export default function GameCanvas({
  world,
  levelNumber,
  character,
  onLoseLife,
  onCollectCoin,
  onLevelComplete,
  onTriggerQuestion,
  lives
}: GameCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  
  // Game Board States
  const [grid, setGrid] = useState<number[][]>([]);
  const [gridCols, setGridCols] = useState(11);
  const [gridRows, setGridRows] = useState(11);

  // Positions on the grid
  const [player, setPlayer] = useState<Entity>({ x: 1, y: 1 });
  const [monsters, setMonsters] = useState<Monster[]>([]);
  const [coins, setCoins] = useState<Entity[]>([]);
  const [gates, setGates] = useState<PuzzleGate[]>([]);
  const [exitPos, setExitPos] = useState<Entity>({ x: 9, y: 9 });
  
  // Stats tracked per level
  const [localCoins, setLocalCoins] = useState(0);
  const [correctAnswers, setCorrectAnswers] = useState(0);
  const [incorrectAnswers, setIncorrectAnswers] = useState(0);
  const [powersUsed, setPowersUsed] = useState(0);
  const startTimeRef = useRef(Date.now());

  useEffect(() => {
    startTimeRef.current = Date.now();
    setIncorrectAnswers(0);
    setPowersUsed(0);
  }, [levelNumber, world.id]);

  const [isExitUnlocked, setIsExitUnlocked] = useState(false);
  const [isFlashed, setIsFlashed] = useState(false); // damaged screen flash

  // Magic Power-Up States
  const [orbs, setOrbs] = useState<{ x: number; y: number; powerType: PowerType }[]>([]);
  const [projectiles, setProjectiles] = useState<MagicBall[]>([]);
  const [impacts, setImpacts] = useState<ImpactEffect[]>([]);
  const [playerDir, setPlayerDir] = useState<{ dx: number; dy: number }>({ dx: 1, dy: 0 });
  const [isInvulnerable, setIsInvulnerable] = useState(false);
  const [traps, setTraps] = useState<Trap[]>([]);
  const [powerWarning, setPowerWarning] = useState<string | null>(null);

  // Advanced Powers inventory states
  const [powerInventory, setPowerInventory] = useState<Record<PowerType, number>>({
    magic_ball: 3,
    light_beam: 1,
    shield: 1,
    freeze: 1,
    torch: 1,
    spirit_bomb: 1,
    spectral_key: 0,
    invisibility: 1
  });
  const [activePowerIndex, setActivePowerIndex] = useState(0);
  const [isEnemiesFrozen, setIsEnemiesFrozen] = useState(false);
  const [hasHolyTorch, setHasHolyTorch] = useState(false);
  const [isInvisible, setIsInvisible] = useState(false);
  const [beamFlash, setBeamFlash] = useState<{ startX: number; startY: number; dirX: number; dirY: number; alpha: number } | null>(null);
  const [powerCollectedNotification, setPowerCollectedNotification] = useState<{ name: string; emoji: string } | null>(null);

  // Persistent answered questions helper
  const getAnsweredQuestionIds = (): string[] => {
    try {
      const stored = localStorage.getItem("english_maze_answered_questions");
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  };

  const saveAnsweredQuestionId = (id: string) => {
    try {
      const list = getAnsweredQuestionIds();
      if (!list.includes(id)) {
        list.push(id);
        localStorage.setItem("english_maze_answered_questions", JSON.stringify(list));
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Ref container size state
  const [dimensions, setDimensions] = useState({ width: 400, height: 400 });

  // DFS Maze Generator (Grid width & height must be odd numbers for correct walls/corridors)
  const generateMaze = (cols: number, rows: number) => {
    // 1: Wall, 0: Path
    const maze: number[][] = Array(rows)
      .fill(null)
      .map(() => Array(cols).fill(1));

    const stack: [number, number][] = [];
    maze[1][1] = 0; // Start path
    stack.push([1, 1]);

    while (stack.length > 0) {
      const [cx, cy] = stack[stack.length - 1];
      const neighbors: [number, number, number, number][] = []; // [nx, ny, wall_x, wall_y]

      const dirs = [
        [0, -2], // Up
        [0, 2],  // Down
        [-2, 0], // Left
        [2, 0]   // Right
      ];

      for (const [dx, dy] of dirs) {
        const nx = cx + dx;
        const ny = cy + dy;

        if (nx > 0 && nx < cols - 1 && ny > 0 && ny < rows - 1) {
          if (maze[ny][nx] === 1) {
            neighbors.push([nx, ny, cx + dx / 2, cy + dy / 2]);
          }
        }
      }

      if (neighbors.length > 0) {
        // Pick random sibling
        const [nx, ny, wx, wy] = neighbors[Math.floor(Math.random() * neighbors.length)];
        maze[wy][wx] = 0;
        maze[ny][nx] = 0;
        stack.push([nx, ny]);
      } else {
        stack.pop();
      }
    }

    // Carve alternative routes (loops) to avoid single dead end paths
    for (let r = 1; r < rows - 1; r++) {
      for (let c = 1; c < cols - 1; c++) {
        if (maze[r][c] === 1) {
          const leftIsPath = maze[r]?.[c - 1] === 0;
          const rightIsPath = maze[r]?.[c + 1] === 0;
          const upIsPath = maze[r - 1]?.[c] === 0;
          const downIsPath = maze[r + 1]?.[c] === 0;

          if ((leftIsPath && rightIsPath) || (upIsPath && downIsPath)) {
            // 28% probability to open the wall and connect corridors (injecting loops)
            if (Math.random() < 0.28) {
              maze[r][c] = 0;
            }
          }
        }
      }
    }

    // Create small strategic 2x2 chambers (rooms) as breathing/escape zones
    const numRooms = Math.max(1, Math.floor(cols / 4));
    for (let i = 0; i < numRooms; i++) {
      const rx = 2 + Math.floor(Math.random() * (cols - 5));
      const ry = 2 + Math.floor(Math.random() * (rows - 5));

      // Make sure we stay safely within the inner map
      if (rx > 0 && rx + 1 < cols - 1 && ry > 0 && ry + 1 < rows - 1) {
        maze[ry][rx] = 0;
        maze[ry + 1][rx] = 0;
        maze[ry][rx + 1] = 0;
        maze[ry + 1][rx + 1] = 0;
      }
    }

    return maze;
  };

  // Initialize Board
  useEffect(() => {
    // Maze size dynamically grows with level number to make it progressive
    const size = 9 + Math.floor(levelNumber / 2) * 2; // odd progression: 9, 11, 13, 15, 17...
    const cols = size;
    const rows = size;
    setGridCols(cols);
    setGridRows(rows);

    const initialMaze = generateMaze(cols, rows);

    // Place exit always at the bottom-right corner corridor
    let ex = cols - 2;
    let ey = rows - 2;
    // ensure it's empty
    initialMaze[ey][ex] = 0;
    setExitPos({ x: ex, y: ey });

    // Place Player safely at top-left corridor
    setPlayer({ x: 1, y: 1 });
    initialMaze[1][1] = 0;

    // Fetch non-repeated Questions for Gates (we place 3 gates)
    const answeredList = getAnsweredQuestionIds();
    const levelQuestions = getRandomQuestionsForCEFR(world.cefr, 3, answeredList);
    const puzzleGates: PuzzleGate[] = [];

    // Find random locations for the 3 locks (gates)
    let placedGates = 0;
    let attempts = 0;
    while (placedGates < 3 && attempts < 200) {
      const rx = 1 + Math.floor(Math.random() * (cols - 2));
      const ry = 1 + Math.floor(Math.random() * (rows - 2));

      // Make sure it's a corridor, not near the starting location, and is on an intersection or clear path
      if (
        initialMaze[ry][rx] === 0 &&
        (rx !== 1 || ry !== 1) &&
        (rx !== ex || ry !== ey) &&
        !puzzleGates.some(g => g.x === rx && g.y === ry)
      ) {
        // Set gate on grid (let value 2 = locked gate)
        initialMaze[ry][rx] = 2;
        puzzleGates.push({
          id: `gate_${placedGates}`,
          x: rx,
          y: ry,
          solved: false,
          question: levelQuestions[placedGates] || levelQuestions[0]
        });
        placedGates++;
      }
      attempts++;
    }

    setGates(puzzleGates);

    // Place Coins scattered
    const goldCoins: Entity[] = [];
    let placedCoins = 0;
    attempts = 0;
    const maxCoins = 4 + levelNumber * 2; // More coins at advanced sub-levels
    while (placedCoins < maxCoins && attempts < 200) {
      const rx = 1 + Math.floor(Math.random() * (cols - 2));
      const ry = 1 + Math.floor(Math.random() * (rows - 2));

      if (
        initialMaze[ry][rx] === 0 &&
        (rx !== 1 || ry !== 1) &&
        (rx !== ex || ry !== ey) &&
        !goldCoins.some(c => c.x === rx && c.y === ry) &&
        !puzzleGates.some(g => g.x === rx && g.y === ry)
      ) {
        goldCoins.push({ x: rx, y: ry });
        placedCoins++;
      }
      attempts++;
    }
    setCoins(goldCoins);

    // Place strategic Collectible Magic Orbs (Assigning random PowerTypes)
    const magicOrbs: { x: number; y: number; powerType: PowerType }[] = [];
    let placedOrbs = 0;
    attempts = 0;
    // Deliver abundant spells (more per level) so player can actually retrieve and use them strategically
    const maxOrbs = 5 + Math.floor(levelNumber / 2);
    while (placedOrbs < maxOrbs && attempts < 300) {
      const rx = 1 + Math.floor(Math.random() * (cols - 2));
      const ry = 1 + Math.floor(Math.random() * (rows - 2));

      if (
        initialMaze[ry]?.[rx] === 0 &&
        (rx !== 1 || ry !== 1) &&
        (rx !== ex || ry !== ey) &&
        !magicOrbs.some(o => o.x === rx && o.y === ry) &&
        !goldCoins.some(c => c.x === rx && c.y === ry) &&
        !puzzleGates.some(g => g.x === rx && g.y === ry)
      ) {
        const randomPower = POWERS_LIST[Math.floor(Math.random() * POWERS_LIST.length)];
        magicOrbs.push({ x: rx, y: ry, powerType: randomPower });
        placedOrbs++;
      }
      attempts++;
    }
    setOrbs(magicOrbs);

    // Spawn 2 to 4 Hostile Goblins/Monsters
    const monstersCount = Math.min(4, 2 + Math.floor(levelNumber / 3));
    const shadowMonsters: Monster[] = [];
    const monsterEmojis = ["👾", "👹", "💀", "👻"];
    let placedMonsters = 0;
    attempts = 0;
    while (placedMonsters < monstersCount && attempts < 400) {
      const rx = Math.floor(cols / 2) + Math.floor(Math.random() * (cols / 2 - 1));
      const ry = Math.floor(rows / 2) + Math.floor(Math.random() * (rows / 2 - 1));

      // Enforce safe spawning distance from Player (who starts at (1,1)) to avoid spawn-kills
      const isSafeDistance = (Math.abs(rx - 1) + Math.abs(ry - 1)) >= 6;
      // Do not block exit path directly
      const isNearExit = (Math.abs(rx - ex) + Math.abs(ry - ey)) <= 3;
      // Do not block puzzle gates directly
      const isNearGate = puzzleGates.some(g => (Math.abs(rx - g.x) + Math.abs(ry - g.y)) <= 2);

      // Verify surrounding walls to avoid dead ends/narrow dead end corridor trapping
      let wallNeighbors = 0;
      const directionsToCheck = [[0, 1], [0, -1], [1, 0], [-1, 0]];
      directionsToCheck.forEach(([dx, dy]) => {
        if (initialMaze[ry + dy]?.[rx + dx] === 1) {
          wallNeighbors++;
        }
      });
      const isDeadEndCell = wallNeighbors >= 3;

      if (
        initialMaze[ry]?.[rx] === 0 &&
        (rx !== 1 || ry !== 1) &&
        (rx !== ex || ry !== ey) &&
        isSafeDistance &&
        !isNearExit &&
        !isNearGate &&
        !isDeadEndCell &&
        !shadowMonsters.some(m => m.x === rx && m.y === ry) &&
        !puzzleGates.some(g => g.x === rx && g.y === ry) &&
        !goldCoins.some(c => c.x === rx && c.y === ry) &&
        !magicOrbs.some(o => o.x === rx && o.y === ry)
      ) {
        shadowMonsters.push({
          x: rx,
          y: ry,
          dirX: Math.random() > 0.5 ? 1 : -1,
          dirY: 0,
          lastMoveTime: 0,
          emoji: monsterEmojis[placedMonsters % monsterEmojis.length]
        });
        placedMonsters++;
      }
      attempts++;
    }
    setMonsters(shadowMonsters);

    // Place strategic spike traps (World 1 is tutorial, World 2+ has active traps)
    const activeTraps: Trap[] = [];
    const trapsCount = world.id >= 2 ? (world.id + Math.floor(levelNumber / 4)) : 0;
    let placedTraps = 0;
    attempts = 0;
    while (placedTraps < trapsCount && attempts < 200) {
      const rx = 1 + Math.floor(Math.random() * (cols - 2));
      const ry = 1 + Math.floor(Math.random() * (rows - 2));

      if (
        initialMaze[ry]?.[rx] === 0 &&
        (rx !== 1 || ry !== 1) &&
        (rx !== ex || ry !== ey) &&
        !goldCoins.some(c => c.x === rx && c.y === ry) &&
        !magicOrbs.some(o => o.x === rx && o.y === ry) &&
        !puzzleGates.some(g => g.x === rx && g.y === ry) &&
        !activeTraps.some(t => t.x === rx && t.y === ry)
      ) {
        activeTraps.push({
          x: rx,
          y: ry,
          active: false,
          warning: false,
          timer: Math.floor(Math.random() * 3) + 2 // alternate start offsets
        });
        placedTraps++;
      }
      attempts++;
    }
    setTraps(activeTraps);

    setGrid(initialMaze);
    setIsExitUnlocked(false);
    setCorrectAnswers(0);
    setLocalCoins(0);

    // Reset spell vectors and dynamic powers configurations
    setProjectiles([]);
    setImpacts([]);
    setIsInvulnerable(false);
    setIsEnemiesFrozen(false);
    setHasHolyTorch(false);
    setIsInvisible(false);
    setBeamFlash(null);
    setPowerCollectedNotification(null);
    setPowerWarning(null);
    setPowerInventory({
      magic_ball: 3,
      light_beam: 1,
      shield: 1,
      freeze: 1,
      torch: 1,
      spirit_bomb: 1,
      spectral_key: 0, // strategic bypass key starts at 0, collect inside level!
      invisibility: 1
    });
    setActivePowerIndex(0);

    // Start background atmospheric drone when playing
    synth.startDrone();

    return () => {
      synth.stopDrone();
    };
  }, [levelNumber, world.id]);

  // Handle Resize of Canvas beautifully
  useEffect(() => {
    if (!containerRef.current) return;

    const observer = new ResizeObserver((entries) => {
      for (let entry of entries) {
        const { width, height } = entry.contentRect;
        // Keep canvas perfectly square to match symmetrical game boards
        const size = Math.floor(Math.min(width, height || 500));
        setDimensions({ width: size, height: size });
      }
    });

    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  // Update exit gate locked state
  useEffect(() => {
    if (gates.length > 0 && gates.every(g => g.solved)) {
      setIsExitUnlocked(true);
    }
  }, [gates]);

  // Dynamic board loop rendering
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Clear Screen
    ctx.clearRect(0, 0, dimensions.width, dimensions.height);

    const cellW = dimensions.width / gridCols;
    const cellH = dimensions.height / gridRows;

    // 1. DRAW DUNGEON MAZE
    for (let r = 0; r < gridRows; r++) {
      for (let c = 0; c < gridCols; c++) {
        const x = c * cellW;
        const y = r * cellH;

        if (grid[r]?.[c] === 1) {
          // Drawing Gothic walls with nested retro bevel borders
          ctx.fillStyle = "#16131c";
          ctx.fillRect(x, y, cellW, cellH);
          
          ctx.strokeStyle = "#2c2536";
          ctx.lineWidth = 1;
          ctx.strokeRect(x + 1, y + 1, cellW - 2, cellH - 2);

          // Add a subtle middle brick dot
          ctx.fillStyle = "#3e324d";
          ctx.fillRect(x + cellW/2 - 2, y + cellH/2 - 2, 4, 4);
        } else {
          // Empty gothic stone floor corridor
          ctx.fillStyle = "#09060d";
          ctx.fillRect(x, y, cellW, cellH);
          
          ctx.strokeStyle = "#130f1a";
          ctx.lineWidth = 0.5;
          ctx.strokeRect(x, y, cellW, cellH);
        }
      }
    }

    // 2. DRAW COINS
    coins.forEach((coin) => {
      const cx = coin.x * cellW + cellW / 2;
      const cy = coin.y * cellH + cellH / 2;
      const rad = Math.min(cellW, cellH) * 0.22;

      // Sparkling Gold Coin
      ctx.beginPath();
      ctx.arc(cx, cy, rad, 0, Math.PI * 2);
      ctx.fillStyle = "#fbbf24";
      ctx.fill();
      ctx.strokeStyle = "#d97706";
      ctx.lineWidth = 2;
      ctx.stroke();

      // Shiny dot
      ctx.beginPath();
      ctx.arc(cx - rad*0.3, cy - rad*0.3, rad*0.15, 0, Math.PI * 2);
      ctx.fillStyle = "#ffffff";
      ctx.fill();
    });

    // 2.3 DRAW STRATEGIC SPIKE TRAPS (Magma and warnings)
    traps.forEach((trap) => {
      const tx = trap.x * cellW + cellW / 2;
      const ty = trap.y * cellH + cellH / 2;
      const size = Math.min(cellW, cellH);

      ctx.save();
      if (trap.active) {
        // Active Dangerous Spikes
        ctx.font = `${size * 0.7}px Arial`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("🌋", tx, ty);
        
        ctx.strokeStyle = "#ef4444";
        ctx.lineWidth = 2;
        ctx.strokeRect(trap.x * cellW + 2, trap.y * cellH + 2, cellW - 4, cellH - 4);
      } else if (trap.warning) {
        // Warning blink state
        ctx.font = `${size * 0.55}px Arial`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("⚠️", tx, ty);
        
        ctx.strokeStyle = "#fbbf24";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(trap.x * cellW + 2, trap.y * cellH + 2, cellW - 4, cellH - 4);
      } else {
        // Safe closed placeholder
        ctx.font = `${size * 0.45}px Arial`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = "rgba(100, 116, 139, 0.45)";
        ctx.fillText("⚙️", tx, ty);
      }
      ctx.restore();
    });

    // 2.5 DRAW MAGICAL POWER ORBS (with power-specific emoji & glow colors)
    orbs.forEach((orb) => {
      const ox = orb.x * cellW + cellW / 2;
      const oy = orb.y * cellH + cellH / 2;
      const rad = Math.min(cellW, cellH) * 0.28;
      const meta = POWER_METADATA[orb.powerType] || POWER_METADATA.magic_ball;

      ctx.save();
      ctx.beginPath();
      ctx.arc(ox, oy, rad, 0, Math.PI * 2);
      ctx.fillStyle = `${meta.color}25`; // Alpha glow
      ctx.fill();
      ctx.strokeStyle = meta.color;
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.font = `${Math.min(cellW, cellH) * 0.45}px Arial`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(meta.emoji, ox, oy);
      ctx.restore();
    });

    // 2.8 DRAW ACTIVE FLYING MAGIC SPELL BALLS
    projectiles.forEach((proj) => {
      const px = proj.x * cellW + cellW / 2;
      const py = proj.y * cellH + cellH / 2;
      const rad = Math.min(cellW, cellH) * 0.18;

      ctx.save();
      ctx.beginPath();
      ctx.arc(px, py, rad, 0, Math.PI * 2);
      ctx.fillStyle = "#ffffff";
      ctx.shadowColor = "#3b82f6";
      ctx.shadowBlur = 12;
      ctx.fill();

      // Plasma ring border
      ctx.strokeStyle = "#60a5fa";
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.restore();
    });

    // 2.9 DRAW IMPACT EXPLOSIONS
    impacts.forEach((imp) => {
      const ix = imp.x * cellW + cellW / 2;
      const iy = imp.y * cellH + cellH / 2;

      ctx.save();
      ctx.beginPath();
      ctx.arc(ix, iy, imp.radius, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(239, 68, 68, ${imp.alpha})`; // Orange-red wave
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(ix, iy, imp.radius * 0.5, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(245, 158, 11, ${imp.alpha * 0.85})`; // inner fire fill
      ctx.fill();
      ctx.restore();
    });

    // 3. DRAW PUZZLE GATES
    gates.forEach((gate) => {
      const x = gate.x * cellW;
      const y = gate.y * cellH;

      if (gate.solved) {
        // Open gate (Glow lines)
        ctx.fillStyle = "rgba(34, 197, 94, 0.1)";
        ctx.fillRect(x, y, cellW, cellH);
        
        ctx.strokeStyle = "#22c55e";
        ctx.lineWidth = 2;
        ctx.strokeRect(x + 4, y + 4, cellW - 8, cellH - 8);
        
        // Render open key icon
        ctx.font = `${Math.min(cellW, cellH) * 0.55}px Arial`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("🔓", x + cellW/2, y + cellH/2);
      } else {
        // Locked Gate (Strong Crimson Crossbars)
        ctx.fillStyle = "#1e0b11";
        ctx.fillRect(x, y, cellW, cellH);

        ctx.strokeStyle = "#ea580c";
        ctx.lineWidth = 3;
        ctx.strokeRect(x + 2, y + 2, cellW - 4, cellH - 4);

        // draw crossed bars
        ctx.beginPath();
        ctx.moveTo(x + 4, y + 4);
        ctx.lineTo(x + cellW - 4, y + cellH - 4);
        ctx.moveTo(x + cellW - 4, y + 4);
        ctx.lineTo(x + 4, y + cellH - 4);
        ctx.strokeStyle = "#b91c1c";
        ctx.stroke();

        // Locked key emoji
        ctx.font = `${Math.min(cellW, cellH) * 0.5}px Arial`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("🔒", x + cellW/2, y + cellH/2);
      }
    });

    // 4. DRAW EXIT PORTAL
    const exX = exitPos.x * cellW;
    const exY = exitPos.y * cellH;
    ctx.save();
    if (isExitUnlocked) {
      // Spinning green magic pentagram exit portal
      ctx.fillStyle = "rgba(34,197,94,0.15)";
      ctx.fillRect(exX, exY, cellW, cellH);
      
      ctx.strokeStyle = "#22c55e";
      ctx.lineWidth = 3;
      ctx.strokeRect(exX + 2, exY + 2, cellW - 4, cellH - 4);

      ctx.fillStyle = "#22c55e";
      ctx.shadowColor = "#22c55e";
      ctx.shadowBlur = 10;
      ctx.font = `${Math.min(cellW, cellH) * 0.7}px Arial`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("🌀", exX + cellW/2, exY + cellH/2);
    } else {
      // Locked Red Pentagram Circle portal
      ctx.fillStyle = "rgba(185,28,28,0.1)";
      ctx.fillRect(exX, exY, cellW, cellH);
      
      ctx.strokeStyle = "#b91c1c";
      ctx.lineWidth = 2;
      ctx.strokeRect(exX + 4, exY + 4, cellW - 8, cellH - 8);

      ctx.font = `${Math.min(cellW, cellH) * 0.5}px Arial`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("❌", exX + cellW/2, exY + cellH/2);
    }
    ctx.restore();

    // 4.5 DRAW RAY OF LIGHT BEAM FLASH
    if (beamFlash) {
      ctx.save();
      ctx.beginPath();
      const bPX = player.x * cellW + cellW / 2;
      const bPY = player.y * cellH + cellH / 2;
      ctx.moveTo(bPX, bPY);

      // Determine endpoint beyond borders
      let endX = bPX;
      let endY = bPY;
      if (beamFlash.dirX !== 0) {
        endX = beamFlash.dirX > 0 ? dimensions.width : 0;
      } else {
        endY = beamFlash.dirY > 0 ? dimensions.height : 0;
      }

      ctx.lineTo(endX, endY);
      ctx.strokeStyle = `rgba(251, 191, 36, ${beamFlash.alpha})`; // Golden yellow ray
      ctx.lineWidth = 14;
      ctx.shadowColor = "#fbbf24";
      ctx.shadowBlur = 18;
      ctx.stroke();

      ctx.lineWidth = 4;
      ctx.strokeStyle = `rgba(255, 255, 255, ${beamFlash.alpha})`;
      ctx.stroke();
      ctx.restore();
    }

    // 5. DRAW MONSTERS / SHADOWS
    monsters.forEach((mon) => {
      const mx = mon.x * cellW + cellW / 2;
      const my = mon.y * cellH + cellH / 2;
      
      ctx.save();
      ctx.font = `${Math.min(cellW, cellH) * 0.72}px Arial`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(mon.emoji, mx, my);

      if (isEnemiesFrozen) {
        // Draw ice block overlay around frozen enemies
        ctx.strokeStyle = "#06b6d4";
        ctx.lineWidth = 2.5;
        ctx.strokeRect(mx - cellW/2 + 2, my - cellH/2 + 2, cellW - 4, cellH - 4);
        ctx.fillStyle = "rgba(6, 182, 212, 0.25)";
        ctx.fillRect(mx - cellW/2 + 2, my - cellH/2 + 2, cellW - 4, cellH - 4);
        ctx.font = `${Math.min(cellW, cellH) * 0.28}px Arial`;
        ctx.fillText("❄️", mx + cellW * 0.3, my - cellH * 0.3);
      }
      ctx.restore();
    });

    // 6. DRAW PLAYER
    const px = player.x * cellW + cellW / 2;
    const py = player.y * cellH + cellH / 2;

    // A. Warm, flickering amber lantern/torchlight halo around player to illuminate the corridors
    ctx.save();
    const torchGlowRad = Math.min(cellW, cellH) * 3.5;
    const pGlow = ctx.createRadialGradient(px, py, 2, px, py, torchGlowRad);
    pGlow.addColorStop(0, "rgba(251, 146, 60, 0.25)");  // warm orange glow center
    pGlow.addColorStop(0.4, "rgba(245, 158, 11, 0.14)"); // soft amber
    pGlow.addColorStop(0.75, "rgba(217, 119, 6, 0.05)");  // faint dark golden
    pGlow.addColorStop(1.0, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = pGlow;
    ctx.beginPath();
    ctx.arc(px, py, torchGlowRad, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // B. Subtle magical purple aura
    ctx.save();
    const glowRad = Math.min(cellW, cellH) * 0.7;
    const pMagical = ctx.createRadialGradient(px, py, 2, px, py, glowRad);
    pMagical.addColorStop(0, "rgba(147, 51, 234, 0.35)");
    pMagical.addColorStop(1, "rgba(147, 51, 234, 0)");
    ctx.fillStyle = pMagical;
    ctx.beginPath();
    ctx.arc(px, py, glowRad, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Visual circular protective aura if currently invulnerable
    if (isInvulnerable) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(px, py, Math.min(cellW, cellH) * 0.56, 0, Math.PI * 2);
      ctx.strokeStyle = "#38bdf8"; // Magic sky-blue shield
      ctx.lineWidth = 3.5;
      ctx.shadowColor = "#0284c7";
      ctx.shadowBlur = 10;
      ctx.stroke();
      ctx.restore();
    }

    // Render Equipped Character Sprite with semi-transparency if currently invisible
    const shouldRenderPlayer = true;
    if (shouldRenderPlayer) {
      ctx.save();
      if (isInvisible) {
        ctx.globalAlpha = 0.45;
        // Draw spectral blue mist around character
        ctx.beginPath();
        ctx.arc(px, py, Math.min(cellW, cellH) * 0.45, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(100, 116, 139, 0.35)";
        ctx.fill();
      }
      ctx.font = `${Math.min(cellW, cellH) * 0.75}px Arial`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(character.icon, px, py);
      ctx.restore();
    }

    // 7. GOTHIC FOG OF WAR (IMPACT OF VISION INTENSITY)
    // Create a beautiful circular mask. The rest of the screen is dark mist.
    ctx.save();
    // Balanced base intensity expanded for maximum legibility in corners, gates, traps and paths
    let currentIntensity = Math.max(4.0, world.lightIntensity + 1.8);
    if (hasHolyTorch) {
      currentIntensity = 9.0; // Mega expansive vision range!
    }
    const lightRad = Math.min(cellW, cellH) * currentIntensity;
    const maskCanvas = document.createElement("canvas");
    maskCanvas.width = dimensions.width;
    maskCanvas.height = dimensions.height;
    const mctx = maskCanvas.getContext("2d");
    if (mctx) {
      // Paint mask completely black
      mctx.fillStyle = "rgba(4, 2, 7, 0.94)";
      mctx.fillRect(0, 0, dimensions.width, dimensions.height);

      // Carve out visual radial glow
      mctx.globalCompositeOperation = "destination-out";
      const radGlow = mctx.createRadialGradient(px, py, lightRad * 0.35, px, py, lightRad);
      radGlow.addColorStop(0, "rgba(0, 0, 0, 1)");        // fully open/clear
      radGlow.addColorStop(0.72, "rgba(0, 0, 0, 0.85)");   // highly visible corridor
      radGlow.addColorStop(0.88, "rgba(0, 0, 0, 0.45)");   // soft fade
      radGlow.addColorStop(1, "rgba(0, 0, 0, 0)");        // solid black outer edge

      mctx.fillStyle = radGlow;
      mctx.beginPath();
      mctx.arc(px, py, lightRad, 0, Math.PI * 2);
      mctx.fill();

      // Overlay mask to core canvas
      ctx.drawImage(maskCanvas, 0, 0);
    }
    ctx.restore();

    // 8. SCREEN DAMAGE FLASH EFFECT
    if (isFlashed) {
      ctx.fillStyle = "rgba(185, 28, 28, 0.4)";
      ctx.fillRect(0, 0, dimensions.width, dimensions.height);
    }

  }, [
    player,
    monsters,
    coins,
    orbs,
    projectiles,
    impacts,
    isInvulnerable,
    gates,
    grid,
    dimensions,
    isExitUnlocked,
    isFlashed,
    gridCols,
    gridRows,
    world.id,
    traps,
    hasHolyTorch,
    isInvisible,
    beamFlash
  ]);

  // Monster Wandering & Simple Chase AI tick
  useEffect(() => {
    if (grid.length === 0) return;

    // Helper to determine if a monster has direct Line of Sight (LOS) to the player
    const hasLineOfSight = (x1: number, y1: number, x2: number, y2: number): boolean => {
      if (x1 !== x2 && y1 !== y2) return false; // Must be in same row or column for linear sight
      if (x1 === x2) {
        const minY = Math.min(y1, y2);
        const maxY = Math.max(y1, y2);
        for (let sy = minY + 1; sy < maxY; sy++) {
          const tile = grid[sy]?.[x1];
          if (tile === 1 || tile === 2) return false; // Blocked by wall or puzzle gate
        }
      } else {
        const minX = Math.min(x1, x2);
        const maxX = Math.max(x1, x2);
        for (let sx = minX + 1; sx < maxX; sx++) {
          const tile = grid[y1]?.[sx];
          if (tile === 1 || tile === 2) return false; // Blocked by wall or puzzle gate
        }
      }
      return true;
    };

    const interval = setInterval(() => {
      // If enemies are frozen, they stand perfectly still!
      if (isEnemiesFrozen) return;

      setMonsters((prev) => {
        return prev.map((m) => {
          // Compute distance to player
          const dx = player.x - m.x;
          const dy = player.y - m.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          // Chase triggers: Player has to be visible via straight line of sight, OR very close (audio detection: audio radius of 2)
          const hasLOS = hasLineOfSight(m.x, m.y, player.x, player.y);
          const isNearby = dist <= 2.2;
          const isChasing = !isInvisible && (hasLOS || isNearby);

          let nextX = m.x;
          let nextY = m.y;

          if (isChasing) {
            // Human-like reaction time: 35% chance they pause or slide slightly rather than a perfect instant rush
            if (Math.random() < 0.35) {
              const possibleMoves: [number, number][] = [];
              const dirs = [[0, -1], [0, 1], [-1, 0], [1, 0]];
              for (const [vX, vY] of dirs) {
                if (grid[m.y + vY]?.[m.x + vX] === 0) possibleMoves.push([vX, vY]);
              }
              if (possibleMoves.length > 0) {
                const [rx, ry] = possibleMoves[Math.floor(Math.random() * possibleMoves.length)];
                nextX = m.x + rx;
                nextY = m.y + ry;
              }
            } else {
              // Smart chase step along dominant axis
              const stepX = dx !== 0 ? Math.sign(dx) : 0;
              const stepY = dy !== 0 ? Math.sign(dy) : 0;

              let moved = false;
              // Alternate trying dominant axes first
              const tryOrder = Math.abs(dx) >= Math.abs(dy) ? [[stepX, 0], [0, stepY]] : [[0, stepY], [[stepX, 0]]];

              for (const [vX, vY] of tryOrder) {
                if (vX !== 0 && grid[m.y]?.[m.x + vX] === 0) {
                  nextX = m.x + vX;
                  moved = true;
                  break;
                }
                if (vY !== 0 && grid[m.y + vY]?.[m.x] === 0) {
                  nextY = m.y + vY;
                  moved = true;
                  break;
                }
              }

              // Fallback to random wander step if blocked by layout to avoid standing in place
              if (!moved) {
                const possibleMoves: [number, number][] = [];
                const dirs = [[0, -1], [0, 1], [-1, 0], [1, 0]];
                for (const [vX, vY] of dirs) {
                  if (grid[m.y + vY]?.[m.x + vX] === 0) possibleMoves.push([vX, vY]);
                }
                if (possibleMoves.length > 0) {
                  const [rx, ry] = possibleMoves[Math.floor(Math.random() * possibleMoves.length)];
                  nextX = m.x + rx;
                  nextY = m.y + ry;
                }
              }
            }
          } else {
            // Standard Wandering AI: continue walking same direction of patrol if clear path
            if (grid[m.y + m.dirY]?.[m.x + m.dirX] === 0 && Math.random() < 0.8) {
              nextX = m.x + m.dirX;
              nextY = m.y + m.dirY;
            } else {
              // Pick random turn
              const possibleMoves: [number, number][] = [];
              const dirs = [[0, -1], [0, 1], [-1, 0], [1, 0]];
              for (const [vX, vY] of dirs) {
                if (grid[m.y + vY]?.[m.x + vX] === 0) possibleMoves.push([vX, vY]);
              }
              if (possibleMoves.length > 0) {
                const [rx, ry] = possibleMoves[Math.floor(Math.random() * possibleMoves.length)];
                nextX = m.x + rx;
                nextY = m.y + ry;
                m.dirX = rx;
                m.dirY = ry;
              }
            }
          }

          return { ...m, x: nextX, y: nextY };
        });
      });
    }, Math.max(1200, 2000 - levelNumber * 100)); // Calibrated progressive speed giving the player time to react

    return () => clearInterval(interval);
  }, [grid, player, character.id, isEnemiesFrozen, isInvisible]);

  // Handle Hostile Damage and Screen Shake Flash
  const handleHitPlayer = () => {
    if (isInvulnerable) return;

    synth.playHurt();
    onLoseLife();
    setIsFlashed(true);
    setIsInvulnerable(true);

    setTimeout(() => {
      setIsFlashed(false);
    }, 180);

    // Push the colliding monster(s) back so they don't immediately sit on the player
    setMonsters((prev) =>
      prev.map((m) => {
        if (m.x === player.x && m.y === player.y) {
          // Move 2 tiles opposite to its direction
          let rx = m.dirX !== 0 ? m.dirX : 1;
          let ry = m.dirY !== 0 ? m.dirY : 0;
          let backX = m.x - rx * 2;
          let backY = m.y - ry * 2;

          // If path is clear, push back, otherwise simple reverse direction
          if (
            backX > 0 &&
            backX < gridCols - 1 &&
            backY > 0 &&
            backY < gridRows - 1 &&
            grid[backY]?.[backX] === 0
          ) {
            return { ...m, x: backX, y: backY, dirX: -rx, dirY: -ry };
          } else {
            return { ...m, dirX: -rx, dirY: -ry };
          }
        }
        return m;
      })
    );

    // End invulnerability after 2 seconds
    setTimeout(() => {
      setIsInvulnerable(false);
    }, 2000);
  };

  // Trap cycle state ticker (every 1 second)
  useEffect(() => {
    if (traps.length === 0) return;

    const interval = setInterval(() => {
      setTraps((prev) => {
        return prev.map((t) => {
          let nextTimer = t.timer - 1;
          let nextActive = t.active;
          let nextWarning = t.warning;

          if (nextTimer <= 0) {
            if (!t.active && !t.warning) {
              // Safe -> Warning state (about to/ready to pop!)
              nextWarning = true;
              nextActive = false;
              nextTimer = 2; // Warning spikes display for 2 seconds
            } else if (t.warning) {
              // Warning -> Active spikes (danger!)
              nextWarning = false;
              nextActive = true;
              nextTimer = 2; // Active dangerous spikes stay for 2 seconds
            } else {
              // Active -> Safe retracted spikes
              nextWarning = false;
              nextActive = false;
              nextTimer = 3; // Safe retracted base state stays for 3 seconds
            }
          }

          return { ...t, active: nextActive, warning: nextWarning, timer: nextTimer };
        });
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [traps.length]);

  // Periodic active traps damage check if player stands or steps on them
  useEffect(() => {
    if (grid.length === 0 || lives <= 0 || isInvulnerable) return;

    const hitTrap = traps.find((t) => t.x === player.x && t.y === player.y && t.active);
    if (hitTrap) {
      handleHitPlayer();
    }
  }, [player.x, player.y, traps, grid.length, lives, isInvulnerable]);

  // Unified React Collision engine listener
  useEffect(() => {
    if (grid.length === 0 || lives <= 0 || isInvulnerable || isInvisible) return;
    const hit = monsters.some((m) => m.x === player.x && m.y === player.y);
    if (hit) {
      handleHitPlayer();
    }
  }, [player.x, player.y, monsters, grid.length, lives, isInvulnerable, isInvisible]);

  // Unified Magic spells & powers dynamic casting logic
  const castActivePower = (power: PowerType) => {
    if (lives <= 0) return;
    if ((powerInventory[power] || 0) <= 0) {
      synth.playClick();
      setPowerWarning("No powers available");
      setTimeout(() => {
        setPowerWarning(null);
      }, 1500);
      return;
    }

    // Decrement item charge from state inventory safely
    setPowerInventory(prev => ({
      ...prev,
      [power]: Math.max(0, (prev[power] || 0) - 1)
    }));
    setPowersUsed((prev) => prev + 1);

    synth.playShoot();

    if (power === "magic_ball") {
      let finalDirX = playerDir.dx;
      let finalDirY = playerDir.dy;

      // Soft auto-aim: Locate any nearby monster that is generally in front of the player's last facing direction
      let targetMonster: Monster | null = null;
      let closestDistance = 999;

      monsters.forEach((mon) => {
        const diffX = mon.x - player.x;
        const diffY = mon.y - player.y;
        let isActuallyInFront = false;

        // Check if monster's position is aligned in the general direction of player sight
        if (playerDir.dx > 0) {
          isActuallyInFront = (diffX > 0) && (Math.abs(diffY) <= 2);
        } else if (playerDir.dx < 0) {
          isActuallyInFront = (diffX < 0) && (Math.abs(diffY) <= 2);
        } else if (playerDir.dy > 0) {
          isActuallyInFront = (diffY > 0) && (Math.abs(diffX) <= 2);
        } else if (playerDir.dy < 0) {
          isActuallyInFront = (diffY < 0) && (Math.abs(diffX) <= 2);
        }

        if (isActuallyInFront) {
          const d = Math.max(Math.abs(diffX), Math.abs(diffY));
          if (d < closestDistance && d <= 6) { // inside 6 grid cell range
            closestDistance = d;
            targetMonster = mon;
          }
        }
      });

      if (targetMonster) {
        // Adjust the projectile angle towards the closest monster
        const diffX = targetMonster.x - player.x;
        const diffY = targetMonster.y - player.y;

        // Balance vectors with gentle diagonal tracking
        if (Math.abs(diffX) > Math.abs(diffY)) {
          finalDirX = Math.sign(diffX);
          finalDirY = diffY !== 0 ? Math.sign(diffY) : 0;
        } else {
          finalDirX = diffX !== 0 ? Math.sign(diffX) : 0;
          finalDirY = Math.sign(diffY);
        }
      }

      // Spawn magic ball projectile from player's center heading on final target vectors
      const proj: MagicBall = {
        x: player.x,
        y: player.y,
        dirX: finalDirX,
        dirY: finalDirY,
        active: true
      };
      setProjectiles((prev) => [...prev, proj]);
    } 
    else if (power === "light_beam") {
      // Fire a linear beam that kills everything in a direct line of sight (axis-aligned)
      setBeamFlash({ startX: player.x, startY: player.y, dirX: playerDir.dx, dirY: playerDir.dy, alpha: 1.0 });
      
      // Let's filter out any monsters on the beam's direct path
      setMonsters((prevMons) => {
        return prevMons.filter((mon) => {
          let isOnBeam = false;
          // Check alignment
          if (playerDir.dx !== 0) {
            // Horizontal path
            const yMatch = mon.y === player.y;
            const xMatch = playerDir.dx > 0 ? (mon.x >= player.x) : (mon.x <= player.x);
            if (yMatch && xMatch) isOnBeam = true;
          } else if (playerDir.dy !== 0) {
            // Vertical path
            const xMatch = mon.x === player.x;
            const yMatch = playerDir.dy > 0 ? (mon.y >= player.y) : (mon.y <= player.y);
            if (xMatch && yMatch) isOnBeam = true;
          }
          if (isOnBeam) {
            // add explosion impact at monster position
            setImpacts((prevImp) => [
              ...prevImp,
              { x: mon.x, y: mon.y, radius: 4, maxRadius: 20, alpha: 1.0 }
            ]);
          }
          return !isOnBeam;
        });
      });

      // Slowly fade out beam flash
      let fadeTimer = setInterval(() => {
        setBeamFlash((prev) => {
          if (!prev || prev.alpha <= 0.1) {
            clearInterval(fadeTimer);
            return null;
          }
          return { ...prev, alpha: prev.alpha - 0.15 };
        });
      }, 50);
    } 
    else if (power === "shield") {
      setIsInvulnerable(true);
      setTimeout(() => {
        setIsInvulnerable(false);
      }, 5000);
    } 
    else if (power === "freeze") {
      setIsEnemiesFrozen(true);
      setTimeout(() => {
        setIsEnemiesFrozen(false);
      }, 4000);
    } 
    else if (power === "torch") {
      setHasHolyTorch(true);
      setTimeout(() => {
        setHasHolyTorch(false);
      }, 8000);
    } 
    else if (power === "spirit_bomb") {
      // Explode everything in radius 2 of the player!
      setImpacts((prevImp) => [
        ...prevImp,
        { x: player.x, y: player.y, radius: 10, maxRadius: 60, alpha: 1.0 }
      ]);
      setMonsters((prevMons) => {
        return prevMons.filter((m) => {
          const dx = m.x - player.x;
          const dy = m.y - player.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist <= 2.2) {
            setImpacts((prevImp) => [
              ...prevImp,
              { x: m.x, y: m.y, radius: 4, maxRadius: 20, alpha: 1.0 }
            ]);
            return false; // dead!
          }
          return true;
        });
      });
    } 
    else if (power === "spectral_key") {
      // Seek closest unsolved puzzle gate in the list
      let closestGate: PuzzleGate | null = null;
      let minDist = 99999;
      
      gates.forEach((g) => {
        if (!g.solved) {
          const d = Math.abs(g.x - player.x) + Math.abs(g.y - player.y);
          if (d < minDist) {
            minDist = d;
            closestGate = g;
          }
        }
      });

      if (closestGate) {
        const targetGate: PuzzleGate = closestGate;
        setGates((prev) =>
          prev.map((g) => (g.id === targetGate.id ? { ...g, solved: true } : g))
        );
        setGrid((prev) => {
          const updated = [...prev.map((row) => [...row])];
          updated[targetGate.y][targetGate.x] = 0; // open path
          return updated;
        });
        setCorrectAnswers((prev) => prev + 1);
        onCollectCoin(25); // golden treasure!
        setLocalCoins((prev) => prev + 25);
        
        // Add mystical lock opening effects
        setImpacts((prevImp) => [
          ...prevImp,
          { x: targetGate.x, y: targetGate.y, radius: 4, maxRadius: 30, alpha: 1.0 }
        ]);
      } else {
        // give refund coins since no gate found
        onCollectCoin(15);
      }
    } 
    else if (power === "invisibility") {
      setIsInvisible(true);
      setTimeout(() => {
        setIsInvisible(false);
      }, 6000);
    }
  };

  // Active Projectiles Physics Engine Scheduler
  useEffect(() => {
    if (projectiles.length === 0) return;

    const interval = setInterval(() => {
      setProjectiles((prev) => {
        const nextProjectiles: MagicBall[] = [];

        for (const p of prev) {
          const nextX = p.x + p.dirX;
          const nextY = p.y + p.dirY;

          // Map boundaries check
          if (nextX < 0 || nextX >= gridCols || nextY < 0 || nextY >= gridRows) continue;

          // Maze Walls or Gate colliding -> Projectile consumed
          const tile = grid[nextY]?.[nextX];
          if (tile === 1 || tile === 2) continue;

          // Enemy collision check!
          let hitMonsterIndex = -1;
          monsters.forEach((mon, idx) => {
            if (mon.x === nextX && mon.y === nextY) {
              hitMonsterIndex = idx;
            }
          });

          if (hitMonsterIndex !== -1) {
            synth.playExplosion();

            // Spawn explosion impact effect
            setImpacts((prevImp) => [
              ...prevImp,
              { x: nextX, y: nextY, radius: 4, maxRadius: 26, alpha: 1.0 }
            ]);

            // Disintegrate monster!
            setMonsters((prevMons) => prevMons.filter((_, idx) => idx !== hitMonsterIndex));
            continue; // Projectile spent
          }

          nextProjectiles.push({
            ...p,
            x: nextX,
            y: nextY
          });
        }

        return nextProjectiles;
      });
    }, 110);

    return () => clearInterval(interval);
  }, [projectiles, monsters, grid, gridCols, gridRows]);

  // Impacts visual animation ticker
  useEffect(() => {
    if (impacts.length === 0) return;

    const interval = setInterval(() => {
      setImpacts((prev) =>
        prev
          .map((imp) => ({
            ...imp,
            radius: imp.radius + 3.5,
            alpha: imp.alpha - 0.2
          }))
          .filter((imp) => imp.alpha > 0)
      );
    }, 55);

    return () => clearInterval(interval);
  }, [impacts]);

  // Process Keyboard Actions
  const movePlayer = (dx: number, dy: number) => {
    if (lives <= 0) return;

    // Remember last facing coordinates for spell casting even if collision halts progression
    if (dx !== 0 || dy !== 0) {
      setPlayerDir({ dx, dy });
    }

    const targetX = player.x + dx;
    const targetY = player.y + dy;

    // Boundary Check
    if (targetY < 0 || targetY >= gridRows || targetX < 0 || targetX >= gridCols) return;

    const targetTile = grid[targetY]?.[targetX];

    // If Wall
    if (targetTile === 1) return;

    // If colliding with Locked Question Gate (value = 2)
    if (targetTile === 2) {
      const activeGate = gates.find((g) => g.x === targetX && g.y === targetY);
      if (activeGate && !activeGate.solved) {
        // Trigger Question interface
        onTriggerQuestion(activeGate.question, (isCorrect) => {
          // Persist answered question ID and statistics permanently to local storage!
          recordQuestionAnswered(activeGate.question, isCorrect);

          if (isCorrect) {
            // Unlock Gate tile and proceed
            setGates((prev) =>
              prev.map((g) => (g.id === activeGate.id ? { ...g, solved: true } : g))
            );
            setGrid((prev) => {
              const updated = [...prev.map((row) => [...row])];
              updated[targetY][targetX] = 0; // turn into normal path
              return updated;
            });
            setCorrectAnswers((prev) => prev + 1);
            onCollectCoin(25); // high yield bonus!
            setLocalCoins((prev) => prev + 25);
          } else {
            // Bounce Back and lose life
            setIncorrectAnswers((prev) => prev + 1);
            onLoseLife();
            setIsFlashed(true);
            setTimeout(() => {
              setIsFlashed(false);
            }, 180);

            // Fetch a single new question for this gate so they get a fresh challenge on retry!
            const newQList = getRandomQuestionsForCEFR(world.cefr, 1);
            if (newQList.length > 0) {
              setGates((prev) =>
                prev.map((g) => (g.id === activeGate.id ? { ...g, question: newQList[0] } : g))
              );
            }
          }
        });
        return; // Halt movement till solved!
      }
    }

    // Move player
    setPlayer({ x: targetX, y: targetY });

    // Check if stepped on a gold coin
    const pickedCoinIndex = coins.findIndex((c) => c.x === targetX && c.y === targetY);
    if (pickedCoinIndex !== -1) {
      synth.playCoin();
      setCoins((prev) => prev.filter((_, idx) => idx !== pickedCoinIndex));
      onCollectCoin(10); // Standard Gold weight
      setLocalCoins((prev) => prev + 10);
    }

    // Check if stepped on a magic power orb
    const pickedOrb = orbs.find((o) => o.x === targetX && o.y === targetY);
    if (pickedOrb) {
      synth.playCoin();
      const type = pickedOrb.powerType;
      setOrbs((prev) => prev.filter((o) => !(o.x === targetX && o.y === targetY)));
      setPowerInventory((prev) => ({
        ...prev,
        [type]: (prev[type] || 0) + 1
      }));
      onCollectCoin(5);

      const meta = POWER_METADATA[type];
      if (meta) {
        setPowerCollectedNotification({ name: meta.name, emoji: meta.emoji });
        setTimeout(() => {
          setPowerCollectedNotification(null);
        }, 1800);
      }
    }

    // Check if stepped on shadow monster
    const monsterCollided = monsters.some((m) => m.x === targetX && m.y === targetY);
    if (monsterCollided) {
      handleHitPlayer();
    }

    // Check if reached exit portal space
    if (targetX === exitPos.x && targetY === exitPos.y) {
      if (isExitUnlocked) {
        synth.playVictory();
        
        const correctCount = correctAnswers;
        const incorrectCount = incorrectAnswers;
        const livesLost = Math.max(0, character.maxLives - lives);
        const timeElapsed = Math.floor((Date.now() - startTimeRef.current) / 1000);

        onLevelComplete({
          correctCount,
          incorrectCount,
          livesLost,
          powersUsed,
          timeElapsed
        });
      }
    }
  };

  // Keyboard inputs capture hook
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      if (key === "arrowup" || key === "w") {
        e.preventDefault();
        movePlayer(0, -1);
      } else if (key === "arrowdown" || key === "s") {
        e.preventDefault();
        movePlayer(0, 1);
      } else if (key === "arrowleft" || key === "a") {
        e.preventDefault();
        movePlayer(-1, 0);
      } else if (key === "arrowright" || key === "d") {
        e.preventDefault();
        movePlayer(1, 0);
      } else if (key === "q") {
        // Change power active index
        e.preventDefault();
        setActivePowerIndex((prev) => (prev + 1) % POWERS_LIST.length);
        synth.playClick();
      } else if (key === "e") {
        // Use active power (special key)
        e.preventDefault();
        const activePower = POWERS_LIST[activePowerIndex];
        castActivePower(activePower);
      } else if (e.code === "Space" || e.key === " ") {
        e.preventDefault();
        // Fire active power (ordinary shoot)
        const activePower = POWERS_LIST[activePowerIndex];
        castActivePower(activePower);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [player, grid, gates, coins, monsters, isExitUnlocked, lives, powerInventory, activePowerIndex, playerDir, isEnemiesFrozen, isInvisible]);

  return (
    <div className="relative w-full h-full flex flex-col justify-center items-center">
      {/* Outer gameboard wrapper matching retro theme */}
      <div 
        ref={containerRef} 
        className="w-full max-w-[500px] h-full sm:max-h-[500px] flex items-center justify-center p-1 rounded-sm border-4 border-[#2e2a36] bg-[#050208] shadow-[0_0_30px_rgba(88,28,135,0.4)]"
      >
        <canvas
          ref={canvasRef}
          width={dimensions.width}
          height={dimensions.height}
          className="block rounded-sm select-none"
        />
      </div>

      {/* POWER COLLECTED ALERT NOTIFICATION POPUP */}
      {powerCollectedNotification && (
        <div className="absolute top-1/4 z-30 px-4 py-2 bg-[#12071f]/95 border-2 border-[#a855f7] rounded-md shadow-[0_0_20px_rgba(168,85,247,0.6)] animate-bounce text-center flex items-center gap-2">
          <span className="text-xl">{powerCollectedNotification.emoji}</span>
          <div className="text-xs">
            <p className="text-purple-300 font-bold uppercase tracking-wider text-[10px]">¡Poder Encontrado!</p>
            <p className="text-slate-100 font-black text-sm">{powerCollectedNotification.name}</p>
          </div>
        </div>
      )}

      {/* POWER WARNING / BLANK ERROR BANNER */}
      {powerWarning && (
        <div className="absolute top-1/3 z-30 px-5 py-2.5 bg-[#4c0519]/95 border-2 border-red-500 rounded-md shadow-[0_0_20px_rgba(239,68,68,0.7)] animate-pulse text-center">
          <p className="text-red-400 font-extrabold uppercase tracking-wider text-[10px]">⚠️ ¡Alerta!</p>
          <p className="text-slate-100 font-black text-xs mt-0.5">{powerWarning}</p>
        </div>
      )}

      {/* GOTHIC POWER EXPERIENCES PANEL (Access to all 8 core powers) */}
      <div className="w-full max-w-[500px] mt-4 p-3 bg-[#0c0912]/90 border border-[#2e233d] rounded-sm shadow-md text-slate-100 select-none">
        
        {/* Quick Power Title Bar */}
        <div className="flex justify-between items-center mb-1.5 pb-1 border-b border-[#2e233d]">
          <span className="text-[10px] font-mono tracking-wider text-purple-400 font-extrabold uppercase flex items-center gap-1">
            🏺 Hechizos & Arsenal
          </span>
          <span className="hidden sm:inline text-[9px] font-mono text-slate-400">
            [Q] Cambiar Poder • [Espacio/E] Lanzar Hechizo
          </span>
        </div>

        {/* Dynamic Horizontal Inventory Selectors Row */}
        <div className="flex items-center justify-between gap-1 mt-2 p-1 bg-[#050208] rounded-sm border border-[#1b1526]/50">
          {POWERS_LIST.map((power, idx) => {
            const meta = POWER_METADATA[power];
            const stock = powerInventory[power] || 0;
            const isSelected = idx === activePowerIndex;
            const hasCharge = stock > 0;

            return (
              <button
                key={power}
                onClick={() => {
                  if (isSelected && hasCharge) {
                    castActivePower(power);
                  } else {
                    setActivePowerIndex(idx);
                    synth.playClick();
                  }
                }}
                className={`
                  relative flex flex-col items-center justify-center w-11 h-11 rounded-sm transition-all duration-200 cursor-pointer select-none
                  ${isSelected 
                    ? "bg-[#27163f]/80 border-2 border-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.5)] scale-105 z-10" 
                    : "bg-[#0f0b14] border border-[#21192e] hover:bg-[#191124] hover:border-[#3a205a]"
                  }
                  ${!hasCharge ? "opacity-35 hover:opacity-50" : ""}
                `}
                title={`${meta.name}: ${meta.desc}`}
              >
                {/* Active selection pulse overlay */}
                {isSelected && (
                  <span className="absolute inset-0 bg-amber-500/5 animate-pulse rounded-sm" />
                )}

                {/* Spell Emoji */}
                <span className="text-lg leading-none filter drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)]">
                  {meta.emoji}
                </span>

                {/* Stock Tag Indicator */}
                <span className={`
                  absolute -bottom-1 -right-1 font-mono text-[8px] p-0.5 rounded-sm border leading-none font-bold
                  ${hasCharge 
                    ? "bg-[#06b6d4]/90 text-white border-[#0891b2]" 
                    : "bg-slate-800 text-slate-400 border-slate-700"
                  }
                `}>
                  {stock}
                </span>
              </button>
            );
          })}
        </div>

        {/* Active Power Focus Detailed Indicator Section */}
        {(() => {
          const activePower = POWERS_LIST[activePowerIndex];
          const activeMeta = POWER_METADATA[activePower];
          const activeStock = powerInventory[activePower] || 0;

          return (
            <div className="mt-2.5 p-2 bg-[#09050d] rounded-sm border border-[#1d142b] flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="text-2xl p-1 bg-[#160d21] rounded border border-[#3e255c] flex items-center justify-center min-w-[38px] h-[38px] shadow-[0_0_8px_rgba(168,85,247,0.25)]">
                  {activeMeta.emoji}
                </span>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-xs text-amber-400 tracking-wide font-sans">{activeMeta.name}</span>
                    <span className={`text-[9px] font-mono font-bold uppercase tracking-widest px-1.5 py-0.5 rounded leading-none ${activeStock > 0 ? "bg-[#06b6d4]/20 text-[#22d3ee]" : "bg-red-950/25 text-red-400"}`}>
                      {activeStock > 0 ? `${activeStock} disponibles` : "sin cargas"}
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-300 font-serif leading-tight mt-1 truncate max-w-[210px] sm:max-w-[260px]">
                    {activeMeta.desc}
                  </p>
                </div>
              </div>
              
              {/* Sleek Cast HUD Action Box */}
              <div className="flex flex-col items-center justify-center min-w-[95px]">
                <button
                  disabled={activeStock <= 0}
                  onClick={() => castActivePower(activePower)}
                  className={`
                    w-full py-1 px-2 rounded-sm font-sans font-black text-[9px] uppercase tracking-wider transition-all duration-150 active:scale-95 text-center
                    ${activeStock > 0
                      ? "bg-purple-900/80 hover:bg-purple-800 border-2 border-purple-500 text-white shadow-[0_0_8px_rgba(168,85,247,0.4)] cursor-pointer"
                      : "bg-[#0f0b14]/90 border border-[#21192e] text-slate-600 cursor-not-allowed"
                    }
                  `}
                >
                  CAST
                </button>
                <span className="text-[8px] font-mono font-bold text-slate-400 mt-1 uppercase tracking-wider animate-pulse">
                  Space: Cast
                </span>
              </div>
            </div>
          );
        })()}

      </div>

      {/* Screen notifications alert */}
      <div className="mt-3 text-center">
        {!isExitUnlocked ? (
          <span className="text-[11px] font-mono text-[#2563eb] tracking-wider animate-pulse font-bold uppercase">
            🚪 Encuentra {gates.filter(g => !g.solved).length} puertas cerradas and resuelve quests en inglés
          </span>
        ) : (
          <span className="text-[11px] font-mono text-[#22c55e] tracking-wider animate-bounce font-extrabold uppercase">
            ✨ ¡Portal de salida desbloqueado! Escápate de inmediato
          </span>
        )}
      </div>
    </div>
  );
}
