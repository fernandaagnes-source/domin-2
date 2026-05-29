import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Trophy, Settings as SettingsIcon, Play, RefreshCw, Star, Info, Crown, Flame, BookOpen, Volume2, Gamepad2, ArrowRight } from 'lucide-react';

import { DominoTile, PlacedTile, GameSettings, GameStats, Player, Difficulty } from './types';
import { generateDominoSet, checkPlayableLocations, getRandomInt } from './utils/math';
import { MathBuddy } from './components/MathBuddy';
import { Stats } from './components/Stats';
import { Settings } from './components/Settings';
import { GameBoard } from './components/GameBoard';
import { Hand } from './components/Hand';

const INITIAL_SETTINGS: GameSettings = {
  difficulty: 'easy',
  operations: ['addition', 'subtraction'],
  maxNumber: 10,
  opponentType: 'macaquinho',
  gameMode: 'vs_ai',
  showVisualAids: true
};

const INITIAL_STATS: GameStats = {
  additionSolved: 0,
  subtractionSolved: 0,
  multiplicationSolved: 0,
  divisionSolved: 0,
  starsEarned: 10, // start with 10 stars!
  gamesWon: 0,
  gamesPlayed: 0,
  equationHistory: []
};

// Simple web synth audio helper for feedback sounds (Web Audio API)
function playRewardSound(type: 'success' | 'win' | 'click' | 'bubble') {
  try {
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.connect(gain);
    gain.connect(ctx.destination);

    if (type === 'success') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(330, ctx.currentTime); // E4
      osc.frequency.exponentialRampToValueAtTime(660, ctx.currentTime + 0.15); // E5
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
      osc.start();
      osc.stop(ctx.currentTime + 0.3);
    } else if (type === 'win') {
      // Cheerful fanfare
      const playFreq = (freq: number, start: number, duration: number) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(freq, ctx.currentTime + start);
        g.gain.setValueAtTime(0.15, ctx.currentTime + start);
        g.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + start + duration);
        o.connect(g);
        g.connect(ctx.destination);
        o.start(ctx.currentTime + start);
        o.stop(ctx.currentTime + start + duration);
      };
      playFreq(523.25, 0, 0.15); // C5
      playFreq(659.25, 0.15, 0.15); // E5
      playFreq(783.99, 0.3, 0.15); // G5
      playFreq(1046.50, 0.45, 0.4); // C6
    } else if (type === 'click') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(600, ctx.currentTime);
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);
      osc.start();
      osc.stop(ctx.currentTime + 0.08);
    } else if (type === 'bubble') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(400, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(800, ctx.currentTime + 0.1);
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12);
      osc.start();
      osc.stop(ctx.currentTime + 0.12);
    }
  } catch (e) {
    // Audio contexts blocked or unsupported
  }
}

export default function App() {
  // Navigation Tabs state
  const [activeTab, setActiveTab] = useState<'board' | 'stats' | 'settings'>('settings');

  // Load stats from localStorage if present
  const [stats, setStats] = useState<GameStats>(() => {
    try {
      const saved = localStorage.getItem('domino_math_stats_v2');
      return saved ? JSON.parse(saved) : INITIAL_STATS;
    } catch {
      return INITIAL_STATS;
    }
  });

  // Save stats automatically
  useEffect(() => {
    try {
      localStorage.setItem('domino_math_stats_v2', JSON.stringify(stats));
    } catch {
      // Ignored
    }
  }, [stats]);

  // Game configuration
  const [settings, setSettings] = useState<GameSettings>(INITIAL_SETTINGS);

  // Core Game State
  const [handPlayer, setHandPlayer] = useState<DominoTile[]>([]);
  const [handAI, setHandAI] = useState<DominoTile[]>([]);
  const [boardChain, setBoardChain] = useState<PlacedTile[]>([]);
  const [deck, setDeck] = useState<DominoTile[]>([]);
  const [leftValue, setLeftValue] = useState<number | null>(null);
  const [rightValue, setRightValue] = useState<number | null>(null);
  const [selectedTile, setSelectedTile] = useState<DominoTile | null>(null);
  const [isPlayerTurn, setIsPlayerTurn] = useState(true);
  const [gameMessage, setGameMessage] = useState<string>(
    'Bem-vindo ao Dominó da Matemática! Configure o nível acima e clique para começar.'
  );
  const [gameStatus, setGameStatus] = useState<'not_started' | 'active' | 'victory' | 'defeat' | 'draw'>('not_started');
  const [aiThinking, setAiThinking] = useState(false);

  // Dynamic explanation state for MathBuddy mascot
  const [helperTileSide, setHelperTileSide] = useState<DominoTile['left'] | undefined>(undefined);

  // Start/Restart Game session
  const startNewGame = () => {
    playRewardSound('click');
    
    // Generate fresh set
    // total of 26 pieces is great for drawing
    const pieces = generateDominoSet(settings, 24);

    // Distribute 7 pieces to each
    const playerSet = pieces.slice(0, 7);
    const aiSet = pieces.slice(7, 14);
    const pile = pieces.slice(14);

    setHandPlayer(playerSet);
    setHandAI(aiSet);
    setDeck(pile);

    // Reset Table
    setBoardChain([]);
    setLeftValue(null);
    setRightValue(null);
    setSelectedTile(null);
    setHelperTileSide(undefined);
    setIsPlayerTurn(true);
    setGameStatus('active');
    setGameMessage(
      'Jogo iniciado com sucesso! Escolha um dominó de sua mão para colocar no meio da mesa.'
    );
    setActiveTab('board');

    // Stats counter (gamesplayed)
    setStats((prev) => ({
      ...prev,
      gamesPlayed: prev.gamesPlayed + 1
    }));
  };

  // Select tile in hand
  const handleSelectTile = (tile: DominoTile) => {
    playRewardSound('bubble');
    setSelectedTile(tile);

    // Provide explanatory educational feedback inside the mascot box
    // Identify if the tile has expressions to explain
    if (tile.left.type === 'expression') {
      setHelperTileSide(tile.left);
      setGameMessage(
        `Você selecionou a peça com a conta ${tile.left.expressionText}. Ela vale ${tile.left.value}! Veja se encaixa em algum canto da mesa.`
      );
    } else if (tile.right.type === 'expression') {
      setHelperTileSide(tile.right);
      setGameMessage(
        `Você selecionou a peça com a conta ${tile.right.expressionText}. Ela vale ${tile.right.value}! Pode usá-la para encaixar.`
      );
    } else {
      setHelperTileSide(undefined);
      setGameMessage(
        `Peça ${tile.left.value} | ${tile.right.value} selecionada. É um dominó simples de números inteiros!`
      );
    }
  };

  // Helper inside hand - Check if player has playable tiles
  const hasPlayableTile = (hand: DominoTile[], left: number | null, right: number | null): boolean => {
    if (left === null || right === null) return true; // everything fits on empty board
    return hand.some((tile) => {
      return (
        tile.left.value === left ||
        tile.right.value === left ||
        tile.left.value === right ||
        tile.right.value === right
      );
    });
  };

  // Draw card from deck
  const handleDrawTile = () => {
    if (!isPlayerTurn || gameStatus !== 'active' || deck.length === 0) return;

    playRewardSound('click');
    const drawItem = deck[0];
    const remainingDeck = deck.slice(1);

    setHandPlayer([...handPlayer, drawItem]);
    setDeck(remainingDeck);

    setGameMessage(
      `Você puxou uma peça da pilha! Ela foi adicionada à sua mão.`
    );
  };

  // Check solved math expressions on placed domino to reward stars and record in stats
  const logEquationSolved = (tile: DominoTile) => {
    const sides = [tile.left, tile.right];
    let starsEarned = 0;
    
    let additionCount = 0;
    let subtractionCount = 0;
    let multiplicationCount = 0;
    let divisionCount = 0;
    const historyList: GameStats['equationHistory'] = [];

    for (const side of sides) {
      if (side.type === 'expression' && side.operands) {
        starsEarned += 2; // +2 stars for solving an expression!
        const opType = side.operands.op;
        const equation = `${side.expressionText} = ${side.value}`;

        if (opType === '+') additionCount++;
        if (opType === '-') subtractionCount++;
        if (opType === 'x') multiplicationCount++;
        if (opType === '÷') divisionCount++;

        historyList.push({
          equation,
          answer: side.value,
          correct: true,
          timestamp: Date.now()
        });
      }
    }

    if (starsEarned > 0) {
      playRewardSound('success');
      setStats((prev) => ({
        ...prev,
        additionSolved: prev.additionSolved + additionCount,
        subtractionSolved: prev.subtractionSolved + subtractionCount,
        multiplicationSolved: prev.multiplicationSolved + multiplicationCount,
        divisionSolved: prev.divisionSolved + divisionCount,
        starsEarned: prev.starsEarned + starsEarned,
        equationHistory: [...prev.equationHistory, ...historyList]
      }));
    }
  };

  // Place first tile on completely empty board
  const handlePlaceFirstTile = () => {
    if (!selectedTile || boardChain.length > 0) return;

    const newChain: PlacedTile[] = [
      {
        tile: selectedTile,
        isFlipped: false,
        connectLocation: 'start'
      }
    ];

    setBoardChain(newChain);
    setLeftValue(selectedTile.left.value);
    setRightValue(selectedTile.right.value);

    // Log solved equations
    logEquationSolved(selectedTile);

    // Remove from hand
    const nextHand = handPlayer.filter((t) => t.id !== selectedTile.id);
    setHandPlayer(nextHand);
    setSelectedTile(null);
    setHelperTileSide(undefined);

    // Evaluate Win condition
    if (nextHand.length === 0) {
      triggerEndGame('victory');
      return;
    }

    // Switch turns
    setIsPlayerTurn(false);
    setGameMessage('Peça colocada no meio da mesa! Agora é a vez do seu oponente.');
    triggerAITurn(newChain, selectedTile.left.value, selectedTile.right.value, nextHand);
  };

  // Place selected tile on active board
  const handlePlaceTileOnBoard = (location: 'left' | 'right') => {
    if (!selectedTile || leftValue === null || rightValue === null) return;

    let isFlipped = false;
    let newLeftValue = leftValue;
    let newRightValue = rightValue;
    let newChain = [...boardChain];

    if (location === 'left') {
      const isRightSideMatch = selectedTile.right.value === leftValue;
      const isLeftSideMatch = selectedTile.left.value === leftValue;

      if (isRightSideMatch) {
        // [left | right] matches board left edge
        isFlipped = false;
        newLeftValue = selectedTile.left.value;
      } else if (isLeftSideMatch) {
        // [left | right] needs flip to fit board left edge (left matches, becomes new connection, leaving right facing out)
        isFlipped = true;
        newLeftValue = selectedTile.right.value;
      } else {
        return; // invalid play
      }

      newChain = [
        {
          tile: selectedTile,
          isFlipped,
          connectLocation: 'left'
        },
        ...newChain
      ];

    } else { // right location
      const isLeftSideMatch = selectedTile.left.value === rightValue;
      const isRightSideMatch = selectedTile.right.value === rightValue;

      if (isLeftSideMatch) {
        // [left | right] matches board right edge
        isFlipped = false;
        newRightValue = selectedTile.right.value;
      } else if (isRightSideMatch) {
        // flip needed to make right side align to outer edge
        isFlipped = true;
        newRightValue = selectedTile.left.value;
      } else {
        return; // invalid
      }

      newChain = [
        ...newChain,
        {
          tile: selectedTile,
          isFlipped,
          connectLocation: 'right'
        }
      ];
    }

    // Apply change
    setBoardChain(newChain);
    setLeftValue(newLeftValue);
    setRightValue(newRightValue);

    // Log solved equations
    logEquationSolved(selectedTile);

    // Remove from hand
    const nextHand = handPlayer.filter((t) => t.id !== selectedTile.id);
    setHandPlayer(nextHand);
    setSelectedTile(null);
    setHelperTileSide(undefined);

    // Check Win
    if (nextHand.length === 0) {
      triggerEndGame('victory');
      return;
    }

    // Check tie/deadlock if AI also has no tiles and deck is empty
    if (nextHand.length > 0 && deck.length === 0 && !hasPlayableTile(nextHand, newLeftValue, newRightValue) && !hasPlayableTile(handAI, newLeftValue, newRightValue)) {
      triggerEndGame('draw');
      return;
    }

    // Switch turns to AI
    setIsPlayerTurn(false);
    setGameMessage('Grande jogada! Agora observe o movimento do robô matemático.');
    triggerAITurn(newChain, newLeftValue, newRightValue, nextHand);
  };

  // AI moves calculations
  const triggerAITurn = (
    currentChain: PlacedTile[],
    actLeft: number,
    actRight: number,
    playerHandState: DominoTile[]
  ) => {
    setAiThinking(true);

    setTimeout(() => {
      let aiHand = [...handAI];
      let currentDeck = [...deck];
      let hasPlayed = false;
      let leftVal = actLeft;
      let rightVal = actRight;
      let chainState = [...currentChain];

      // Opponent name avatar details
      const getOppName = () => {
        if (settings.opponentType === 'coelho') return 'Pip, o Coelho';
        if (settings.opponentType === 'corujinha') return 'Flora, a Corujinha';
        return 'Kiko, o Macaquinho';
      };
      const name = getOppName();

      // Loop to try playing or drawing
      while (!hasPlayed) {
        // Look for playable tile
        const playableTiles = aiHand.filter((tile) => {
          return (
            tile.left.value === leftVal ||
            tile.right.value === leftVal ||
            tile.left.value === rightVal ||
            tile.right.value === rightVal
          );
        });

        if (playableTiles.length > 0) {
          // Play smart! Select tile
          // easy / random, or owl-smart
          let chosenTileIndex = 0;
          if (settings.opponentType === 'corujinha') {
            // Flora prefers larger equations to clear difficult pieces first
            playableTiles.sort((a,b) => b.left.value + b.right.value - (a.left.value + a.right.value));
          } else {
            // random index
            chosenTileIndex = getRandomInt(0, playableTiles.length - 1);
          }

          const chosenTile = playableTiles[chosenTileIndex];

          // Determine where it fits
          const canFitLeft = chosenTile.left.value === leftVal || chosenTile.right.value === leftVal;
          const canFitRight = chosenTile.left.value === rightVal || chosenTile.right.value === rightVal;

          let location: 'left' | 'right' = 'left';
          if (canFitLeft && canFitRight) {
            // randomly choose end
            location = Math.random() > 0.5 ? 'left' : 'right';
          } else if (canFitRight) {
            location = 'right';
          }

          let isFlipped = false;
          if (location === 'left') {
            const isRightSideMatch = chosenTile.right.value === leftVal;
            if (isRightSideMatch) {
              isFlipped = false;
              leftVal = chosenTile.left.value;
            } else {
              isFlipped = true;
              leftVal = chosenTile.right.value;
            }
            chainState = [
              { tile: chosenTile, isFlipped, connectLocation: 'left' },
              ...chainState
            ];
          } else {
            const isLeftSideMatch = chosenTile.left.value === rightVal;
            if (isLeftSideMatch) {
              isFlipped = false;
              rightVal = chosenTile.right.value;
            } else {
              isFlipped = true;
              rightVal = chosenTile.left.value;
            }
            chainState = [
              ...chainState,
              { tile: chosenTile, isFlipped, connectLocation: 'right' }
            ];
          }

          // Apply state updates inside timeout block
          aiHand = aiHand.filter((t) => t.id !== chosenTile.id);
          setHandAI(aiHand);
          setBoardChain(chainState);
          setLeftValue(leftVal);
          setRightValue(rightVal);
          hasPlayed = true;

          // Check if AI won
          if (aiHand.length === 0) {
            setAiThinking(false);
            triggerEndGame('defeat');
            return;
          }

          // Check Draw/Tie
          if (playerHandState.length > 0 && currentDeck.length === 0 && !hasPlayableTile(playerHandState, leftVal, rightVal) && !hasPlayableTile(aiHand, leftVal, rightVal)) {
            setAiThinking(false);
            triggerEndGame('draw');
            return;
          }

          // Back to player turn
          setIsPlayerTurn(true);
          setAiThinking(false);
          setGameMessage(
            `${name} conectou uma peça na ${location === 'left' ? 'esquerda' : 'direita'}! Agora é a sua vez.`
          );
        } else {
          // No playable tiles - must draw!
          if (currentDeck.length > 0) {
            // Pull tile
            const drawTile = currentDeck[0];
            currentDeck = currentDeck.slice(1);
            aiHand = [...aiHand, drawTile];
            
            // Re-update states so children can see
            setHandAI(aiHand);
            setDeck(currentDeck);
            setGameMessage(`${name} não tinha jogadas válidas e comprou uma peça!`);
          } else {
            // Deck empty, AI must pass!
            hasPlayed = true; // leaves the loop
            setIsPlayerTurn(true);
            setAiThinking(false);
            setGameMessage(`${name} não pôde jogar e passou a vez para você!`);
          }
        }
      }
    }, 2200);
  };

  // End Game scenario calculations
  const triggerEndGame = (result: 'victory' | 'defeat' | 'draw') => {
    setGameStatus(result);
    setIsPlayerTurn(false);

    if (result === 'victory') {
      playRewardSound('win');
      setStats((prev) => ({
        ...prev,
        gamesWon: prev.gamesWon + 1,
        starsEarned: prev.starsEarned + 15 // Bonus +15 stars for winning!
      }));
      setGameMessage('Parabéns, você colocou todas as suas peças e VENCEU o jogo! 🌟 +15 Estrelas adicionadas!');
    } else if (result === 'defeat') {
      playRewardSound('click');
      setStats((prev) => ({
        ...prev,
        starsEarned: prev.starsEarned + 5 // Participation +5 stars!
      }));
      setGameMessage('Que jogo emocionante! Seu pequeno oponente colocou a última peça primeiro. Tente outra vez! 🌟 +5 Estrelas.');
    } else {
      // Draw (tie breaker loop)
      // Standard domino rules: player with lowest sum of points in hand wins
      const playerSum = handPlayer.reduce((acc, t) => acc + t.left.value + t.right.value, 0);
      const aiSum = handAI.reduce((acc, t) => acc + t.left.value + t.right.value, 0);

      playRewardSound('click');
      if (playerSum < aiSum) {
        setStats((prev) => ({
          ...prev,
          gamesWon: prev.gamesWon + 1,
          starsEarned: prev.starsEarned + 10
        }));
        setGameStatus('victory');
        setGameMessage(
          `Sem saídas! Pela regra matemática de somar os pontos das peças na mão: Você somou ${playerSum} e o oponente somou ${aiSum}. Você tem menos pontos e VENCEU! 🌟`
        );
      } else if (playerSum > aiSum) {
        setStats((prev) => ({
          ...prev,
          starsEarned: prev.starsEarned + 5
        }));
        setGameStatus('defeat');
        setGameMessage(
          `Jogo bloqueado! Soma dos seus pontos na mão: ${playerSum} contra ${aiSum} do robô. O robô venceu por ter menos pontos! Tente de novo! 🌟`
        );
      } else {
        setGameMessage(
          `Empate absoluto! Ambos somaram exatamente ${playerSum} pontos restantes nas mãos. Incrível partida equitativa! 🤝`
        );
      }
    }
  };

  // Reset all scoring stats
  const handleResetStats = () => {
    setStats(INITIAL_STATS);
  };

  // Computes validation spots left/right for selected card in hand
  const validLocationsForSelected = selectedTile
    ? checkPlayableLocations(selectedTile, leftValue, rightValue)
    : [];

  // Identify opponent avatar
  const getOpponentAvatar = () => {
    if (settings.opponentType === 'coelho') return '🐰';
    if (settings.opponentType === 'corujinha') return '🦉';
    return '🐒';
  };

  return (
    <div className="min-h-screen bg-[#F9F7F1] text-slate-800 p-3 sm:p-5 font-sans relative flex flex-col justify-between" id="root-math-domino-body" style={{ backgroundImage: 'radial-gradient(#E8E5DA 1.5px, transparent 1.5px)', backgroundSize: '24px 24px' }}>
      {/* Top Header Section */}
      <header className="max-w-6xl mx-auto w-full mb-5 flex flex-col md:flex-row justify-between items-center bg-amber-100 p-4 rounded-3xl border-4 border-slate-800 shadow-[4px_4px_0px_rgba(0,0,0,1)] gap-3" id="main-header">
        <div className="flex items-center gap-3" id="title-wrapper-row">
          <div className="w-11 h-11 bg-indigo-500 rounded-2xl border-2 border-slate-900 shadow-[2px_2px_0px_rgba(0,0,0,1)] text-slate-950 flex items-center justify-center" id="title-gamepad-icon">
            <Gamepad2 className="w-6 h-6 stroke-[3]" />
          </div>
          <div>
            <h1 className="font-sans font-black text-slate-950 text-lg tracking-tight uppercase flex items-center gap-1.5" id="dominoes-main-logo">
              Dominó da Matemática
            </h1>
            <p className="text-[11px] text-slate-700 font-bold font-sans">
              Aprender Adição, Subtração, Multiplicação e Divisão Brincando!
            </p>
          </div>
        </div>

        {/* Tab Selection Row */}
        <div className="flex bg-slate-100 p-1.5 rounded-2xl border-2 border-slate-800 gap-1 w-full md:w-auto" id="nav-tabs-bar">
          <button
            onClick={() => {
              playRewardSound('click');
              setActiveTab('settings');
            }}
            type="button"
            className={`flex-1 md:flex-none py-2 px-4 rounded-xl font-black text-xs uppercase flex items-center justify-center gap-1.5 transition-all outline-none cursor-pointer ${
              activeTab === 'settings'
                ? 'bg-yellow-300 text-slate-950 border-2 border-slate-900 shadow-[2px_2px_0px_rgba(0,0,0,1)]'
                : 'text-slate-600 hover:text-slate-900 font-bold'
            }`}
          >
            <SettingsIcon className="w-4 h-4 stroke-[3]" />
            Configurar
          </button>
          
          <button
            onClick={() => {
              playRewardSound('click');
              setActiveTab('board');
            }}
            type="button"
            className={`flex-1 md:flex-none py-2 px-4 rounded-xl font-black text-xs uppercase flex items-center justify-center gap-1.5 transition-all outline-none cursor-pointer ${
              activeTab === 'board'
                ? 'bg-yellow-300 text-slate-950 border-2 border-slate-900 shadow-[2px_2px_0px_rgba(0,0,0,1)]'
                : 'text-slate-600 hover:text-slate-900 font-bold'
            }`}
          >
            <Play className="w-4 h-4 fill-current stroke-[3]" />
            Mesa
          </button>

          <button
            onClick={() => {
              playRewardSound('click');
              setActiveTab('stats');
            }}
            type="button"
            className={`flex-1 md:flex-none py-2 px-4 rounded-xl font-black text-xs uppercase flex items-center justify-center gap-1.5 transition-all outline-none cursor-pointer ${
              activeTab === 'stats'
                ? 'bg-yellow-300 text-slate-950 border-2 border-slate-900 shadow-[2px_2px_0px_rgba(0,0,0,1)]'
                : 'text-slate-600 hover:text-slate-900 font-bold'
            }`}
          >
            <Trophy className="w-4 h-4 stroke-[3]" />
            Estatísticas
          </button>
        </div>

        {/* Stars count dashboard */}
        <div className="flex items-center gap-2 bg-yellow-300 border-2 border-slate-850 py-1.5 px-4 rounded-full shadow-[2px_2px_0px_rgba(0,0,0,1)]" id="stars-badge-counter">
          <Star className="w-4.5 h-4.5 fill-amber-400 stroke-slate-900 stroke-[2] animate-pulse" />
          <span className="font-sans font-black text-xs uppercase text-slate-950">{stats.starsEarned} Estrelas</span>
        </div>
      </header>

      {/* Main Container Area */}
      <main className="max-w-5xl mx-auto w-full flex-1 flex flex-col gap-6 relative" id="game-arena-scaffolding">
        <AnimatePresence mode="wait">
          {/* TAP 1: CONFIGURATION */}
          {activeTab === 'settings' && (
            <motion.div
              key="settings-tab"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.2 }}
              className="space-y-4"
              id="settings-tab-viewport"
            >
              <div className="bg-gradient-to-br from-indigo-550 to-indigo-700 text-white p-5 rounded-3xl border-4 border-slate-800 shadow-[6px_6px_0px_rgba(0,0,0,1)]" id="intro-banner-settings">
                <span className="text-2xl text-white">🤩</span>
                <h2 className="font-black text-lg mt-1.5 font-sans uppercase tracking-tight">Bem-vindo à Floresta dos Números!</h2>
                <p className="text-xs text-indigo-50 font-bold leading-relaxed mt-1">
                  Selecione as operações que você deseja praticar e jogue contra um bichinho da nossa floresta mágica para acumular medalhas de ouro! Ative as bolinhas de contagem se precisar de uma mãozinha.
                </p>
              </div>

              <Settings
                settings={settings}
                onUpdateSettings={setSettings}
                onStartGame={startNewGame}
                isGameActive={gameStatus === 'active'}
              />
            </motion.div>
          )}

          {/* TAP 2: INTUITIVE GAME BOARD */}
          {activeTab === 'board' && (
            <motion.div
              key="board-tab"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.2 }}
              className="space-y-6 flex-1 flex flex-col"
              id="board-tab-viewport"
            >
              {/* If game is not active yet */}
              {gameStatus === 'not_started' ? (
                <div className="bg-white p-8 rounded-3xl border-4 border-slate-800 shadow-[8px_8px_0px_rgba(0,0,0,0.15)] text-center flex flex-col items-center justify-center gap-4 py-16" id="welcome-action-board">
                  <div className="text-6xl font-bold animate-bounce mb-2">🎲</div>
                  <h3 className="font-black text-xl text-slate-900 uppercase tracking-tight">Pronto para Jogar Dominó?</h3>
                  <p className="text-sm font-bold text-slate-600 max-w-sm mx-auto leading-relaxed">
                    Personalize sua rodada com adição, subtração, multiplicação ou divisão na aba de configurações ou clique para começar imediatamente com as regras padrão!
                  </p>
                  <button
                    onClick={startNewGame}
                    className="cursor-pointer py-3.5 px-8 rounded-full border-2 border-slate-900 bg-yellow-300 hover:bg-yellow-400 text-slate-950 font-black text-xs uppercase tracking-wider transition-all shadow-[4px_4px_0px_rgba(0,0,0,1)] hover:shadow-none hover:translate-x-0.5 hover:translate-y-0.5 active:scale-95 flex items-center gap-2"
                    id="btn-quickstart-board"
                  >
                    Começar Partida Rápida <ArrowRight className="w-4 h-4 stroke-[3]" />
                  </button>
                </div>
              ) : (
                <div className="flex-1 flex flex-col gap-6" id="active-play-panel-grid">
                  {/* Visual Opponent Status Banner */}
                  {settings.gameMode === 'vs_ai' && (
                    <div className="bg-blue-50 p-4 rounded-3xl border-4 border-slate-800 shadow-[4px_4px_0px_rgba(0,0,0,0.15)] flex flex-wrap md:flex-nowrap gap-4 items-center justify-between" id="ai-opponent-banner">
                      <div className="flex items-center gap-3">
                        <span className={`text-3xl p-1.5 rounded-2xl bg-white border-2 border-slate-900 shadow-[2px_2px_0px_rgba(0,0,0,1)] ${aiThinking ? 'animate-bounce' : ''}`}>
                          {getOpponentAvatar()}
                        </span>
                        <div>
                          <h4 className="text-sm font-black text-slate-900 flex items-center gap-2">
                            {settings.opponentType === 'coelho' ? 'Pip, o Coelho' : settings.opponentType === 'corujinha' ? 'Flora, a Corujinha' : 'Kiko, o Macaquinho'}
                            {aiThinking && (
                              <span className="text-[9px] uppercase tracking-wider bg-yellow-300 text-slate-950 border-2 border-slate-900 py-0.5 px-2.5 rounded-full font-black animate-pulse whitespace-nowrap">
                                Pensando...
                              </span>
                            )}
                          </h4>
                          <p className="text-[10px] text-slate-600 font-bold mt-0.5">Oponente virtual no nível {settings.difficulty === 'easy' ? 'Fácil' : settings.difficulty === 'medium' ? 'Médio' : 'Difícil'}</p>
                        </div>
                      </div>

                      {/* Opponent remaining cards visualization */}
                      <div className="flex flex-col items-start md:items-end gap-1.5" id="ai-mini-hand">
                        <span className="text-[10px] uppercase font-black tracking-wide text-slate-500">Peças restantes dele:</span>
                        <div className="flex gap-1" id="visual-ai-cards-list">
                          {handAI.map((t, idx) => (
                            <div key={idx} className="w-5.5 h-8.5 bg-rose-500 rounded-md border-2 border-slate-900 flex flex-col items-center justify-center p-0.5 relative shadow-[1px_1.5px_0px_rgba(0,0,0,1)]" id="ai-brick-visual">
                              <span className="w-1.5 h-1.5 rounded-full bg-white/80 absolute top-1.5" />
                              <div className="w-[85%] h-[1.5px] bg-white/30" />
                              <span className="w-1.5 h-1.5 rounded-full bg-white/80 absolute bottom-1.5" />
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* The math board */}
                  <GameBoard
                    chain={boardChain}
                    leftValue={leftValue}
                    rightValue={rightValue}
                    selectedTile={selectedTile}
                    validLocationsForSelected={validLocationsForSelected}
                    onPlaceTile={handlePlaceTileOnBoard}
                    settings={settings}
                  />

                  {/* Mascot MathBuddy instruction bubble */}
                  <MathBuddy
                    message={gameMessage}
                    opponentType={settings.opponentType}
                    activeTileSide={helperTileSide}
                    showVisualAids={settings.showVisualAids}
                  />

                  {/* End dialogue prompt popup overlay */}
                  {gameStatus !== 'active' && gameStatus !== 'not_started' && (
                    <motion.div
                      initial={{ scale: 0.95, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="bg-indigo-900 text-white p-6 rounded-3xl border-4 border-slate-800 shadow-[8px_8px_0px_rgba(0,0,0,0.15)] text-center space-y-4 relative overflow-hidden"
                      id="game-ended-congratulations-card"
                    >
                      <div className="absolute top-0 right-0 p-8 text-8xl opacity-10 pointer-events-none">⭐</div>
                      <h4 className="text-xl font-sans font-black flex items-center justify-center gap-2 uppercase tracking-tight">
                        {gameStatus === 'victory' ? '🏆 VITÓRIA SENSACIONAL!' : '🤝 FIM DA RECREAÇÃO!'}
                      </h4>
                      <p className="text-sm font-bold text-indigo-100 max-w-lg mx-auto leading-relaxed">
                        {gameStatus === 'victory'
                          ? 'Excelente trabalho! Você provou ser incrível na matemática, resolvendo as operações e encaixando as peças com perfeição!'
                          : 'Foi uma grande partida! Encaixar as pontas e fazer as contas é a melhor maneira de treinar sua mente genial.'}
                      </p>
                      
                      <div className="flex gap-4 justify-center" id="endgame-action-buttons">
                        <button
                          onClick={startNewGame}
                          className="cursor-pointer py-2.5 px-6 rounded-full border-2 border-slate-950 bg-yellow-300 hover:bg-yellow-400 text-slate-950 font-black tracking-wide uppercase text-xs shadow-[3px_3px_0px_rgba(0,0,0,1)] active:shadow-none active:translate-x-px active:translate-y-px transition-all"
                          id="btn-play-again"
                        >
                          Jogar de Novo! 🎲
                        </button>
                        <button
                          onClick={() => setActiveTab('stats')}
                          className="cursor-pointer py-2.5 px-6 rounded-full border-2 border-indigo-950 bg-white/20 hover:bg-white/30 text-white font-black tracking-wide uppercase text-xs transition-transform active:scale-95"
                          id="btn-view-stats"
                        >
                          Ver Minhas Medalhas 🥇
                        </button>
                      </div>
                    </motion.div>
                  )}

                  {/* Player hand and select tools */}
                  {gameStatus === 'active' && (
                    <Hand
                      hand={handPlayer}
                      selectedTile={selectedTile}
                      onSelectTile={handleSelectTile}
                      onDrawTile={handleDrawTile}
                      canDraw={deck.length > 0}
                      deckCount={deck.length}
                      showVisualAids={settings.showVisualAids}
                      hasPlayableTile={hasPlayableTile(handPlayer, leftValue, rightValue)}
                      isPlayerTurn={isPlayerTurn && !aiThinking}
                      leftValue={leftValue}
                      rightValue={rightValue}
                      onPlaceFirstTile={handlePlaceFirstTile}
                      gameMode={settings.gameMode}
                    />
                  )}
                </div>
              )}
            </motion.div>
          )}

          {/* TAP 3: SCORE CARD / STATS */}
          {activeTab === 'stats' && (
            <motion.div
              key="stats-tab"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.2 }}
              className="space-y-4"
              id="stats-tab-viewport"
            >
              <Stats stats={stats} onResetStats={handleResetStats} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer copyright */}
      <footer className="max-w-6xl mx-auto w-full mt-8 border-t border-slate-200/60 pt-4 pb-2 text-center text-xs text-slate-400 font-sans" id="main-footer-copyright">
        <p className="font-medium">Dominó da Matemática © 2026</p>
        <p className="text-[10px] text-slate-400 font-normal mt-0.5">Criado para professores, escolas e famílias como ferramenta lúdica de educação matemática infantil.</p>
      </footer>
    </div>
  );
}
