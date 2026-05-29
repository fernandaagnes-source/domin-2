import { motion } from 'motion/react';
import { PlusCircle, HelpCircle, AlertCircle, ArrowRight, CornerRightDown } from 'lucide-react';
import { DominoTile, GameSettings } from '../types';
import { Domino } from './Domino';

interface HandProps {
  hand: DominoTile[];
  selectedTile: DominoTile | null;
  onSelectTile: (tile: DominoTile) => void;
  onDrawTile: () => void;
  canDraw: boolean;
  deckCount: number;
  showVisualAids: boolean;
  hasPlayableTile: boolean;
  isPlayerTurn: boolean;
  leftValue: number | null;
  rightValue: number | null;
  onPlaceFirstTile: () => void;
  gameMode: 'vs_ai' | 'solo_puzzle';
}

export function Hand({
  hand,
  selectedTile,
  onSelectTile,
  onDrawTile,
  canDraw,
  deckCount,
  showVisualAids,
  hasPlayableTile,
  isPlayerTurn,
  leftValue,
  rightValue,
  onPlaceFirstTile,
  gameMode
}: HandProps) {
  // If we have selected a tile and the board is empty, show starting controls
  const isBoardEmpty = leftValue === null || rightValue === null;

  return (
    <div className="bg-indigo-600 p-5 rounded-3xl border-4 border-slate-800 shadow-[8px_8px_0px_rgba(0,0,0,0.15)] space-y-4" id="player-hand-section">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b-2 border-indigo-500/50 pb-3" id="hand-header">
        <h3 className="font-sans font-black text-indigo-100 uppercase text-xs tracking-widest flex items-center gap-2">
          <span className="flex h-3 w-3 relative">
            <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${isPlayerTurn ? 'bg-amber-400' : 'bg-slate-400'}`}></span>
            <span className={`relative inline-flex rounded-full h-3 w-3 ${isPlayerTurn ? 'bg-amber-300' : 'bg-slate-500'}`}></span>
          </span>
          {isPlayerTurn ? 'Sua Mão de Dominó (Sua vez de jogar!)' : 'Aguardando movimento do oponente humano ou virtual...'}
        </h3>

        {/* Hand controls */}
        <div className="flex items-center gap-3 w-full sm:w-auto justify-end" id="hand-action-buttons">
          {/* Deck draw trigger in bright yellow signature */}
          <button
            onClick={onDrawTile}
            disabled={!isPlayerTurn || !canDraw || deckCount === 0}
            id="btn-draw-card"
            className={`cursor-pointer border-2 border-slate-950 font-black text-xs uppercase px-5 py-2 rounded-full transition-all outline-none ${
              isPlayerTurn && !hasPlayableTile && deckCount > 0
                ? 'bg-yellow-400 hover:bg-yellow-300 text-slate-950 shadow-[3px_3px_0px_rgba(0,0,0,1)] active:translate-x-0.5 active:translate-y-0.5 ring-2 ring-yellow-300 animate-pulse'
                : 'bg-indigo-700/80 hover:bg-indigo-700 text-indigo-200 border-indigo-950 disabled:opacity-40 disabled:cursor-not-allowed'
            }`}
          >
            <span className="flex items-center gap-1.5 justify-center">
              Comprar Peça ({deckCount})
            </span>
          </button>
        </div>
      </div>

      {/* Play hints overlay context */}
      {isPlayerTurn && !hasPlayableTile && deckCount > 0 && (
        <div className="flex items-center gap-2.5 p-3.5 bg-amber-100 rounded-2xl border-4 border-slate-800 text-xs text-amber-950 font-bold shadow-[4px_4px_0px_rgba(0,0,0,0.1)]" id="draw-warning-hint">
          <AlertCircle className="w-5 h-5 text-amber-600 shrink-0" />
          <p className="font-sans leading-tight">
            Nenhuma peça sua encaixa na esquerda ({leftValue ?? '?'}) ou na direita ({rightValue ?? '?'})! Clique em <strong className="font-sans font-black underline text-red-600">"Comprar Peça"</strong> na pilha acima para buscar ajuda!
          </p>
        </div>
      )}

      {/* Board is empty starting instruction prompt */}
      {isPlayerTurn && isBoardEmpty && selectedTile && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 bg-emerald-50 rounded-2xl border-4 border-slate-800 text-emerald-950 shadow-[4px_4px_0px_rgba(0,0,0,0.1)] animate-bounce-short" id="first-tile-place-prompt">
          <div className="flex items-start gap-2.5" id="place-txt-box">
            <CornerRightDown className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <p className="text-xs font-sans font-bold leading-relaxed">
              Você selecionou uma ótima peça! Como a mesa de jogo está limpa, você pode colocá-la como a pioneira da rodada.
            </p>
          </div>
          <button
            onClick={onPlaceFirstTile}
            className="w-full sm:w-auto py-2.5 px-6 rounded-full bg-yellow-400 hover:bg-yellow-300 text-slate-950 font-black text-xs uppercase shadow-[3px_3px_0px_rgba(0,0,0,1)] border-2 border-slate-950 active:translate-x-0.5 active:translate-y-0.5 transition-transform cursor-pointer shrink-0"
            id="place-first-tile-btn"
          >
            Começar com esta! 🎯
          </button>
        </div>
      )}

      {/* Hand layout scroller */}
      {hand.length === 0 ? (
        <div className="text-center py-10 bg-indigo-700/50 border-4 border-dashed border-indigo-400 text-indigo-200 rounded-2xl text-sm font-black font-sans uppercase" id="empty-hand-scroller">
          Você jogou e resolveu todas as suas peças! Super campeão! 🎉
        </div>
      ) : (
        <div className="overflow-x-auto py-2 px-1 -mx-2" id="user-hand-dominoes-scroller" style={{ scrollbarWidth: 'thin' }}>
          <div className="flex items-center gap-4 px-2 min-w-max pb-2" id="hand-tiles-flex">
            {hand.map((tile) => {
              const isSelected = selectedTile?.id === tile.id;
              
              // We can visually highlight if this specific tile can be played anywhere on the board right now!
              const canPlayLeft = leftValue !== null && (tile.left.value === leftValue || tile.right.value === leftValue);
              const canPlayRight = rightValue !== null && (tile.left.value === rightValue || tile.right.value === rightValue);
              const isPlayable = isPlayerTurn && (isBoardEmpty || canPlayLeft || canPlayRight);

              return (
                <div key={tile.id} className="relative group shrink-0 pt-2" id={`hand-tile-wrapper-${tile.id}`}>
                  {/* Small badge saying "Encaixa!" if playable */}
                  {isPlayable && (
                    <span className="absolute top-0 left-2 z-10 px-2 py-0.5 bg-yellow-400 border border-slate-950 text-slate-950 text-[9px] font-black rounded-md uppercase tracking-wide animate-pulse">
                      Encaixa!
                    </span>
                  )}
                  
                  <Domino
                    tile={tile}
                    isSelected={isSelected}
                    onClick={() => {
                      if (isPlayerTurn) {
                        onSelectTile(tile);
                      }
                    }}
                    showVisualAids={showVisualAids}
                    size="md"
                  />
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
