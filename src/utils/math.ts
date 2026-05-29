import { DominoTile, TileSide, GameSettings, OperationType } from '../types';

// Helper to generate a random number between min and max (inclusive)
export function getRandomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// Get all divisors of a number (excluding 1 and itself if possible, for better multiplication variety)
function getDivisors(n: number): number[] {
  const divisors: number[] = [];
  for (let i = 1; i <= Math.sqrt(n); i++) {
    if (n % i === 0) {
      divisors.push(i);
      if (i !== n / i) {
        divisors.push(n / i);
      }
    }
  }
  return divisors.sort((a, b) => a - b);
}

// Generate a mathematical expression that evaluates to the target value
export function generateExpression(value: number, allowedOps: OperationType[], maxNumber: number): TileSide {
  if (allowedOps.length === 0) {
    allowedOps = ['addition'];
  }

  // Pick a random operation from the allowed ones
  const op = allowedOps[getRandomInt(0, allowedOps.length - 1)];

  switch (op) {
    case 'addition': {
      // V = a + b
      // easy constraint: make sure operands are nice
      const a = getRandomInt(0, value);
      const b = value - a;
      return {
        type: 'expression',
        value,
        expressionText: `${a} + ${b}`,
        operands: { a, b, op: '+' }
      };
    }

    case 'subtraction': {
      // V = a - b => a = V + b
      // Pick a reasonable b, up to V or up to 10
      const b = getRandomInt(1, Math.max(5, Math.ceil(maxNumber / 2)));
      const a = value + b;
      return {
        type: 'expression',
        value,
        expressionText: `${a} - ${b}`,
        operands: { a, b, op: '-' }
      };
    }

    case 'multiplication': {
      // V = a * b
      // Find divisors of V
      const divs = getDivisors(value);
      // Filter divisors that fit nice parameters (e.g., both a and b should ideally be <= 10 or 12)
      const validPairs: [number, number][] = [];
      for (const d of divs) {
        const other = value / d;
        if (d <= 12 && other <= 12) {
          validPairs.push([d, other]);
        }
      }

      if (validPairs.length > 0) {
        const pair = validPairs[getRandomInt(0, validPairs.length - 1)];
        // Randomly shuffle pair as a and b
        const [a, b] = Math.random() > 0.5 ? pair : [pair[1], pair[0]];
        return {
          type: 'expression',
          value,
          expressionText: `${a} x ${b}`,
          operands: { a, b, op: 'x' }
        };
      } else {
        // Fallback to addition if V has no nice divisors (like very large primes)
        const a = getRandomInt(0, value);
        const b = value - a;
        return {
          type: 'expression',
          value,
          expressionText: `${a} + ${b}`,
          operands: { a, b, op: '+' }
        };
      }
    }

    case 'division': {
      // V = a ÷ b => a = V * b
      // Pick a simple divisor b (typically between 2 and 5 for easy, or up to 8)
      const maxB = maxNumber <= 10 ? 3 : (maxNumber <= 20 ? 5 : 8);
      const b = getRandomInt(2, maxB);
      const a = value * b;
      return {
        type: 'expression',
        value,
        expressionText: `${a} ÷ ${b}`,
        operands: { a, b, op: '÷' }
      };
    }

    default:
      return {
        type: 'value',
        value,
        expressionText: `${value}`
      };
  }
}

// Generate a complete domino tile with left and right sides
export function generateTile(leftValue: number, rightValue: number, settings: GameSettings): DominoTile {
  const id = `tile-${Math.random().toString(36).substr(2, 9)}`;
  const { operations, maxNumber } = settings;

  // Decide presentation for left and right
  const r = Math.random();
  let leftSide: TileSide;
  let rightSide: TileSide;

  if (r < 0.6) {
    // One expression, one value
    if (Math.random() > 0.5) {
      leftSide = generateExpression(leftValue, operations, maxNumber);
      rightSide = { type: 'value', value: rightValue };
    } else {
      leftSide = { type: 'value', value: leftValue };
      rightSide = generateExpression(rightValue, operations, maxNumber);
    }
  } else if (r < 0.9) {
    // Both expressions
    leftSide = generateExpression(leftValue, operations, maxNumber);
    rightSide = generateExpression(rightValue, operations, maxNumber);
  } else {
    // Both values
    leftSide = { type: 'value', value: leftValue };
    rightSide = { type: 'value', value: rightValue };
  }

  return {
    id,
    left: leftSide,
    right: rightSide
  };
}

// Generate the initial deck of dominoes for a game session
export function generateDominoSet(settings: GameSettings, count: number = 24): DominoTile[] {
  // 1. Choose a pool of base values based on difficulty
  let baseValues: number[] = [];
  if (settings.difficulty === 'easy') {
    baseValues = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  } else if (settings.difficulty === 'medium') {
    baseValues = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 14, 15, 16, 18, 20];
  } else {
    // Hard
    baseValues = [3, 4, 5, 6, 7, 8, 9, 10, 12, 14, 15, 16, 18, 20, 21, 24, 25, 28, 30, 32, 35, 40];
  }

  const list: DominoTile[] = [];

  // To guarantee a solvable chain, we create a backbone chain of size 8-10, then add random tiles
  const backboneSize = Math.min(10, count - 4);
  const chainValues: number[] = [];
  
  // Pick values for the backbone
  for (let i = 0; i <= backboneSize; i++) {
    chainValues.push(baseValues[getRandomInt(0, baseValues.length - 1)]);
  }

  // Create tiles from backbone (V_i and V_{i+1})
  for (let i = 0; i < backboneSize; i++) {
    list.push(generateTile(chainValues[i], chainValues[i+1], settings));
  }

  // Fill up the rest of the count with random pairs from the general pool
  while (list.length < count) {
    const leftVal = baseValues[getRandomInt(0, baseValues.length - 1)];
    const rightVal = baseValues[getRandomInt(0, baseValues.length - 1)];
    list.push(generateTile(leftVal, rightVal, settings));
  }

  // Shuffle the final list to mix up the backbone
  return list.sort(() => Math.random() - 0.5);
}

// Check where a tile can fit on the current board
// Returns an array of valid connections: 'left', 'right', or both
export function checkPlayableLocations(tile: DominoTile, leftValue: number | null, rightValue: number | null): ('left' | 'right')[] {
  // If the board is completely empty, any tile can be placed at the center (start)
  if (leftValue === null || rightValue === null) {
    return ['left', 'right']; // Can place anywhere (behaves as starting)
  }

  const possible: ('left' | 'right')[] = [];

  // Match left of the board
  if (tile.left.value === leftValue || tile.right.value === leftValue) {
    possible.push('left');
  }

  // Match right of the board
  if (tile.left.value === rightValue || tile.right.value === rightValue) {
    possible.push('right');
  }

  return possible;
}

// Generate the history object for visual aids (such as how many dots/stars to draw)
export function getDotsCount(value: number): number {
  return value;
}
