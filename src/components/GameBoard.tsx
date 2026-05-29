import { motion, AnimatePresence } from 'motion/react';
import { Plus, ArrowLeft, ArrowRight, Dices } from 'lucide-react';
import { PlacedTile, DominoTile, GameSettings } from '../types';
import { Domino } from './Domino';

interface GameBoardProps {
  chain: PlacedTile[];
  leftValue: number | null;
  rightValue: number | null;
  selectedTile: DominoTile | null;
  validLocationsForSelected: ('left' | 'right')[];
  onPlaceTile: (location: 'left' | 'right') => void;
  settings: GameSettings;
}

export function GameBoard({
  chain,
  leftValue,
  rightValue,
  selectedTile,
  validLocationsForSelected,
  onPlaceTile,
  settings
}: GameBoardProps) {
  const hasTiles = chain.length > 0;

  return (
    <div className="bg-[radial-gradient(circle,_#eefcff_0%,_#cdeffd_100%)] rounded-3xl border-4 border-slate-800 p-6 flex flex-col items-center justify-center relative min-h-[18rem] overflow-hidden shadow-[8px_8px_0px_rgba(0,0,0,0.1)]" id="game-board-area">
      {/* Visual background pattern */}
      <div className="absolute inset-0 bg-grid-slate-100 [mask-image:linear-gradient(0deg,white,rgba(255,255,255,0.4))]" style={{ pointerEvents: 'none' }} />

      {!hasTiles ? (
        <div className="relative text-center py-8 z-10 max-w-sm flex flex-col items-center gap-3" id="empty-board-banner">
          <div className="w-16 h-16 rounded-full bg-yellow-400 border-4 border-slate-800 text-slate-900 flex items-center justify-center mb-1 animate-bounce shadow-[3px_3px_0px_rgba(0,0,0,1)]" id="empty-icon-box">
            <Dices className="w-8 h-8" />
          </div>
          <h3 className="font-sans font-black text-slate-900 text-xl uppercase tracking-tight">Tabuleiro Vazio!</h3>
          <p className="text-xs font-sans font-bold text-slate-700 leading-snug">
            Escolha uma peça colorida na sua mão abaixo e clique em <span className="font-black text-indigo-700 underline">"Começar com esta"</span> para iniciar a trilha de cálculos!
          </p>
        </div>
      ) : (
        <div className="relative w-full flex flex-col items-center z-10" id="board-active-chain">
          {/* Header active values in highly-vibrant styling */}
          <div className="flex gap-8 font-sans font-black text-xs text-slate-800 mb-6 bg-white py-2 px-5 rounded-2xl shadow-[4px_4px_0px_rgba(0,0,0,0.15)] border-3 border-slate-800 uppercase tracking-wider" id="board-terminal-ends">
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-blue-500 border border-slate-850" />
              Esquerda: <span className="font-sans font-black text-blue-600 bg-blue-100 border border-blue-200 px-2 py-0.5 rounded-lg text-sm">{leftValue}</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-rose-500 border border-slate-850" />
              Direita: <span className="font-sans font-black text-rose-600 bg-rose-100 border border-rose-200 px-2 py-0.5 rounded-lg text-sm">{rightValue}</span>
            </span>
          </div>

          {/* Scrolling chain container */}
          <div className="w-full flex items-center justify-center px-4 overflow-x-auto py-6" id="horizontal-chain-container" style={{ scrollbarWidth: 'thin' }}>
            <div className="flex items-center gap-3.5" id="tiles-flex-row">
              <AnimatePresence mode="popLayout">
                {/* 1. Left glowing placement slot */}
                {selectedTile && validLocationsForSelected.includes('left') && (
                  <motion.button
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    whileHover={{ scale: 1.04 }}
                    onClick={() => onPlaceTile('left')}
                    id="place-spot-left"
                    className="w-32 h-16 rounded-2xl border-4 border-dashed border-emerald-500 bg-emerald-100 text-emerald-950 flex flex-col items-center justify-center p-1.5 shrink-0 font-sans font-black text-[10px] select-none shadow-[4px_4px_0px_rgba(0,0,0,0.15)] cursor-pointer animate-pulse leading-none gap-0.5"
                  >
                    <ArrowLeft className="w-4 h-4 text-emerald-700 animate-bounce" />
                    <span>Colocar Esq.</span>
                    <span className="text-[8px] bg-emerald-200 text-emerald-900 px-1.5 py-0.5 rounded-md font-sans">
                      (= {leftValue})
                    </span>
                  </motion.button>
                )}

                {/* 2. Placed tiles chain */}
                {chain.map((placed, index) => {
                  return (
                    <motion.div
                      layout
                      key={`${placed.tile.id}-${index}`}
                      initial={{ scale: 0.8, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ type: "spring", stiffness: 220, damping: 22 }}
                      className="shrink-0 flex items-center"
                      id={`placed-${index}`}
                    >
                      <Domino
                        tile={placed.tile}
                        isFlipped={placed.isFlipped}
                        showVisualAids={settings.showVisualAids}
                        size="sm"
                      />
                    </motion.div>
                  );
                })}

                {/* 3. Right glowing placement slot */}
                {selectedTile && validLocationsForSelected.includes('right') && (
                  <motion.button
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    whileHover={{ scale: 1.04 }}
                    onClick={() => onPlaceTile('right')}
                    id="place-spot-right"
                    className="w-32 h-16 rounded-2xl border-4 border-dashed border-emerald-500 bg-emerald-100 text-emerald-950 flex flex-col items-center justify-center p-1.5 shrink-0 font-sans font-black text-[10px] select-none shadow-[4px_4px_0px_rgba(0,0,0,0.15)] cursor-pointer animate-pulse leading-none gap-0.5"
                  >
                    <ArrowRight className="w-4 h-4 text-emerald-700 animate-bounce" />
                    <span>Colocar Dir.</span>
                    <span className="text-[8px] bg-emerald-200 text-emerald-900 px-1.5 py-0.5 rounded-md font-sans">
                      (= {rightValue})
                    </span>
                  </motion.button>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
