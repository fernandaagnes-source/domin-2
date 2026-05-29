export type Difficulty = 'easy' | 'medium' | 'hard';

export type OperationType = 'addition' | 'subtraction' | 'multiplication' | 'division';

export interface TileSide {
  type: 'expression' | 'value';
  value: number; // The numeric value of this side (must be matched)
  expressionText?: string; // e.g. "3 + 2"
  operands?: {
    a: number;
    b: number;
    op: '+' | '-' | 'x' | '÷';
  };
}

export interface DominoTile {
  id: string;
  left: TileSide;
  right: TileSide;
}

export interface PlacedTile {
  tile: DominoTile;
  isFlipped: boolean; // if true, we visual-swap left and right to fit the chain
  connectLocation: 'left' | 'right' | 'start';
}

export interface Player {
  id: 'player' | 'ai';
  name: string;
  avatar: string; // emoji or image path
  hand: DominoTile[];
  score: number;
  color: string;
}

export interface GameStats {
  additionSolved: number;
  subtractionSolved: number;
  multiplicationSolved: number;
  divisionSolved: number;
  starsEarned: number;
  gamesWon: number;
  gamesPlayed: number;
  equationHistory: { equation: string; answer: number; correct: boolean; timestamp: number }[];
}

export interface GameSettings {
  difficulty: Difficulty;
  operations: OperationType[];
  maxNumber: number; // e.g., 10 for easy, 20 for medium, 50 for hard
  opponentType: 'coelho' | 'macaquinho' | 'corujinha';
  gameMode: 'vs_ai' | 'solo_puzzle';
  showVisualAids: boolean; // if true, show counting dots (●)
}
