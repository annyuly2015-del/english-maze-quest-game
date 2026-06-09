export interface Character {
  id: string;
  name: string;
  description: string;
  cost: number;
  unlocked: boolean;
  icon: string;
  speed: number; // speed multiplier, e.g., 1.0, 1.2
  maxLives: number; // lives count
}

export interface World {
  id: number;
  name: string;
  cefr: string;
  description: string;
  levelsCount: number;
  unlocked: boolean;
  themeClass: string; // for tailwind styles
  accentColor: string; // HEX or rgb for canvas
  lightIntensity: number; // radius of vision in canvas
}

export interface Question {
  id: string;
  cefr: string; // CEFR level like A1, A2, B1, B2, C1
  level?: string; // Level alias for user specifications
  type?: string; // Type of question, e.g., 'reading', 'fill_blank', 'match_concept', 'word_order', 'correct_sentence', 'error_correction', 'connector', 'tense', 'vocabulary_context', 'inference'
  sublevelRange?: string; // Target sublevels distribution
  category: string; // "GRAMMAR" | "VOCABULARY" etc or specific topics
  skill?: string; // Target language skill (Reading, Grammar, Vocabulary)
  topic?: string; // Topic like Articles, Pronouns, Adjectives, Prepositions, etc.
  context?: string; // Full passage context
  readingText?: string;
  prompt: string; // Original prompt field
  question?: string; // Alias for prompt
  options: string[];
  answerIndex: number;
  correctAnswer?: string; // The correct text
  explanation: string;
  difficulty?: number; // Target depth/level sequence indicator
}

export interface GameState {
  coins: number;
  xp: number;
  unlockedWorlds: number[]; // world IDs that are unlocked
  worldProgress: Record<number, number>; // worldId -> current level reached (1-indexed, e.g., 1 to 8)
  selectedCharacterId: string;
  unlockedCharacters: string[]; // character IDs
  soundEnabled: boolean;
}
