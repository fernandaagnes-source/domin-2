import { motion } from 'motion/react';
import { DominoTile, TileSide } from '../types';

interface DominoProps {
  tile: DominoTile;
  isSelected?: boolean;
  isFlipped?: boolean;
  isValidPlayLeft?: boolean;
  isValidPlayRight?: boolean;
  onClick?: () => void;
  showVisualAids?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export function Domino({
  tile,
  isSelected = false,
  isFlipped = false,
  isValidPlayLeft = false,
  isValidPlayRight = false,
  onClick,
  showVisualAids = false,
  size = 'md'
}: DominoProps) {
  // Determine left and right based on flipped status
  const leftSide = isFlipped ? tile.right : tile.left;
  const rightSide = isFlipped ? tile.left : tile.right;

  // Sizes configurations
  const widthClass = size === 'sm' ? 'w-32 h-16' : size === 'md' ? 'w-40 h-20' : 'w-48 h-24';
  const textValClass = size === 'sm' ? 'text-xl' : size === 'md' ? 'text-2xl' : 'text-3.5xl';
  const textExprClass = size === 'sm' ? 'text-xs' : size === 'md' ? 'text-base' : 'text-lg';

  // Help render visual aid dots for a side
  const renderVisualDots = (side: TileSide) => {
    if (!showVisualAids) return null;

    // Core value up to 10
    const val = side.value;

    // Color theme based on side type
    const isExpression = side.type === 'expression';
    const dotColor = isExpression ? 'bg-amber-500' : 'bg-indigo-500';

    if (side.type === 'expression' && side.operands) {
      const { a, b, op } = side.operands;
      
      // Let's draw dots for addition, subtraction, etc.
      // E.g. (dotsA) op (dotsB)
      return (
        <div className="flex flex-col items-center justify-center gap-0.5 mt-1" id="dots-expr-box">
          <div className="flex items-center justify-center gap-1 flex-wrap max-w-full" id="dots-row">
            {/* Dots group a */}
            <div className="flex items-center gap-0.5" id="group-a-dots">
              {Array.from({ length: Math.min(10, a) }).map((_, i) => (
                <div key={`a-${i}`} className={`w-1.5 h-1.5 rounded-full bg-rose-500`} />
              ))}
              {a === 0 && <span className="text-[7px] text-slate-400 font-sans">0</span>}
            </div>

            {/* Op character */}
            <span className="text-[9px] font-bold text-slate-400 font-sans">{op}</span>

            {/* Dots group b */}
            {op !== 'x' && op !== '÷' && (
              <div className="flex items-center gap-0.5" id="group-b-dots">
                {Array.from({ length: Math.min(10, b) }).map((_, i) => (
                  <div key={`b-${i}`} className={`w-1.5 h-1.5 rounded-full bg-indigo-500`} />
                ))}
                {b === 0 && <span className="text-[7px] text-slate-400 font-sans">0</span>}
              </div>
            )}

            {/* Multiplier / Divisor note */}
            {op === 'x' && <span className="text-[7px] text-slate-500 font-sans">grupo</span>}
            {op === '÷' && <span className="text-[7px] text-slate-500 font-sans">partir</span>}
          </div>
        </div>
      );
    }

    // Single value - draw nice grid dots (standard domino style if fits, or simple dots block)
    // Limits dots to a max of 12 so it doesn't overflow.
    return (
      <div className="flex flex-wrap justify-center items-center gap-0.5 mt-1 max-w-[85%]" id="dots-value-container">
        {Array.from({ length: Math.min(12, val) }).map((_, i) => (
          <div key={i} className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
        ))}
        {val === 0 && <span className="text-[8px] text-slate-400 font-sans font-medium">zero</span>}
      </div>
    );
  };

  const renderSideContent = (side: TileSide) => {
    const isExpr = side.type === 'expression';
    
    if (isExpr) {
      // Color-code math operation based on operator
      const op = side.operands?.op;
      let opColorText = 'text-blue-600'; // Default
      if (op === '+') opColorText = 'text-blue-600 font-extrabold';
      if (op === '-') opColorText = 'text-red-500 font-extrabold';
      if (op === 'x') opColorText = 'text-green-600 font-extrabold';
      if (op === '÷') opColorText = 'text-purple-600 font-extrabold';

      return (
        <div className="flex flex-col items-center justify-center p-1 w-full text-center" id="expr-pane">
          <span className={`font-sans font-black tracking-tight ${opColorText} ${textExprClass}`}>
            {side.expressionText}
          </span>
          {renderVisualDots(side)}
        </div>
      );
    }

    return (
      <div className="flex flex-col items-center justify-center p-1 w-full text-center" id="val-pane">
        <span className={`font-sans font-black text-slate-800 tracking-tight ${textValClass}`}>
          {side.value}
        </span>
        {renderVisualDots(side)}
      </div>
    );
  };

  return (
    <motion.button
      whileHover={onClick ? { y: -6, scale: 1.03 } : undefined}
      whileTap={onClick ? { scale: 0.96 } : undefined}
      onClick={onClick}
      disabled={!onClick}
      id={`domino-${tile.id}`}
      className={`relative rounded-2xl border-4 border-slate-800 flex items-center select-none transition-all ${widthClass} ${
        isSelected
          ? 'bg-amber-100/90 border-amber-500 shadow-[6px_6px_0px_rgba(245,158,11,0.35)] ring-4 ring-amber-400/80 scale-103 z-10'
          : 'bg-white shadow-[6px_6px_0px_rgba(0,0,0,0.15)] hover:bg-slate-50'
      } ${
        !onClick ? 'cursor-default' : 'cursor-pointer'
      }`}
    >
      {/* Visual Glowing Overlays for Board Placement Slots */}
      {isValidPlayLeft && (
        <div className="absolute -left-2 top-0 bottom-0 w-4 bg-emerald-400 rounded-l-md animate-pulse border-y-4 border-l-4 border-slate-800" />
      )}
      {isValidPlayRight && (
        <div className="absolute -right-2 top-0 bottom-0 w-4 bg-emerald-400 rounded-r-md animate-pulse border-y-4 border-r-4 border-slate-800" />
      )}

      {/* Left side half of domino */}
      <div className="w-1/2 h-full flex items-center justify-center relative rounded-l-xl overflow-hidden hover:bg-slate-50/10" id="side-half-left">
        {renderSideContent(leftSide)}
      </div>

      {/* Modern metallic divider rivet / vertical line */}
      <div className="relative h-[85%] my-auto w-[4px] bg-slate-800 flex items-center justify-center" id="domino-divider">
        {/* Metal rivet center pin */}
        <div className="w-2.5 h-2.5 rounded-full bg-slate-200 border-2 border-slate-800 absolute shadow-sm" />
      </div>

      {/* Right side half of domino */}
      <div className="w-1/2 h-full flex items-center justify-center relative rounded-r-xl overflow-hidden hover:bg-slate-50/10" id="side-half-right">
        {renderSideContent(rightSide)}
      </div>
    </motion.button>
  );
}
