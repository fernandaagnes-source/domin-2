import { Plus, Minus, Check, Baby, Award } from 'lucide-react';
import { GameSettings, Difficulty, OperationType } from '../types';

interface SettingsProps {
  settings: GameSettings;
  onUpdateSettings: (settings: GameSettings) => void;
  onStartGame: () => void;
  isGameActive: boolean;
}

export function Settings({ settings, onUpdateSettings, onStartGame, isGameActive }: SettingsProps) {
  // Available animal opponents
  const opponents = [
    {
      id: 'coelho' as const,
      name: 'Pip, o Coelho (Fácil)',
      avatar: '🐰',
      desc: 'Bom para aprender devagarinho.',
      color: 'border-slate-800 bg-emerald-100 text-slate-900 shadow-[4px_4px_0px_rgba(0,0,0,1)]'
    },
    {
      id: 'macaquinho' as const,
      name: 'Kiko, o Macaquinho (Médio)',
      avatar: '🐒',
      desc: 'Gosta de jogar no ritmo normal.',
      color: 'border-slate-800 bg-amber-100 text-slate-900 shadow-[4px_4px_0px_rgba(0,0,0,1)]'
    },
    {
      id: 'corujinha' as const,
      name: 'Flora, a Corujinha (Sábia)',
      avatar: '🦉',
      desc: 'Bem esperta e muito rápida!',
      color: 'border-slate-800 bg-indigo-100 text-slate-900 shadow-[4px_4px_0px_rgba(0,0,0,1)]'
    }
  ];

  const toggleOperation = (op: OperationType) => {
    let newOps = [...settings.operations];
    if (newOps.includes(op)) {
      // Must keep at least one operation active
      if (newOps.length > 1) {
        newOps = newOps.filter((o) => o !== op);
      }
    } else {
      newOps.push(op);
    }
    
    onUpdateSettings({
      ...settings,
      operations: newOps
    });
  };

  const handleDifficultyChange = (diff: Difficulty) => {
    let maxNum = 10;
    if (diff === 'medium') maxNum = 20;
    if (diff === 'hard') maxNum = 40;

    onUpdateSettings({
      ...settings,
      difficulty: diff,
      maxNumber: maxNum
    });
  };

  return (
    <div className="bg-white p-6 rounded-3xl border-4 border-slate-800 shadow-[8px_8px_0px_rgba(0,0,0,0.15)] space-y-6" id="settings-card-form">
      {/* 1. Modo de Jogo */}
      <div className="space-y-3" id="settings-group-mode">
        <label className="block text-xs font-black uppercase text-slate-800 tracking-wider font-sans">
          1. Escolha o Modo de Jogo:
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5" id="game-mode-toggles">
          <button
            onClick={() => onUpdateSettings({ ...settings, gameMode: 'vs_ai' })}
            type="button"
            className={`cursor-pointer p-4 rounded-2xl border-4 text-left transition-all ${
              settings.gameMode === 'vs_ai'
                ? 'border-slate-800 bg-indigo-100 text-slate-900 font-extrabold shadow-[4px_4px_0px_rgba(0,0,0,1)] scale-[1.01]'
                : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
            }`}
          >
            <div className="text-xs font-black uppercase tracking-wide mb-1">vs Contra Robô Lúdico</div>
            <div className="text-[10px] text-slate-700 font-sans font-bold">Aprenda jogando contra os adoráveis bichinhos da floresta!</div>
          </button>
          <button
            onClick={() => onUpdateSettings({ ...settings, gameMode: 'solo_puzzle' })}
            type="button"
            className={`cursor-pointer p-4 rounded-2xl border-4 text-left transition-all ${
              settings.gameMode === 'solo_puzzle'
                ? 'border-slate-800 bg-indigo-100 text-slate-900 font-extrabold shadow-[4px_4px_0px_rgba(0,0,0,1)] scale-[1.01]'
                : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
            }`}
          >
            <div className="text-xs font-black uppercase tracking-wide mb-1">Desafio Solo (Quebra-Cabeça)</div>
            <div className="text-[10px] text-slate-700 font-sans font-bold">Tente solucionar e encaixar todo o deck de peças sozinho!</div>
          </button>
        </div>
      </div>

      {/* 2. Operacoes */}
      <div className="space-y-3" id="settings-group-operations">
        <label className="block text-xs font-black uppercase text-slate-800 tracking-wider font-sans">
          2. Operações de Matemática Ativas:
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5" id="settings-operations-container">
          <button
            type="button"
            onClick={() => toggleOperation('addition')}
            className={`cursor-pointer p-3 rounded-2xl border-4 flex flex-col items-center justify-center gap-1 transition-all ${
              settings.operations.includes('addition')
                ? 'border-slate-800 bg-emerald-250 text-emerald-950 font-black shadow-[3px_3px_0px_rgba(0,0,0,1)]'
                : 'border-slate-200 bg-slate-50 text-slate-400 hover:border-slate-350'
            }`}
          >
            <Plus className="w-5 h-5 text-emerald-600 stroke-[3]" />
            <span className="text-xs font-extrabold">Adição (+)</span>
          </button>

          <button
            type="button"
            onClick={() => toggleOperation('subtraction')}
            className={`cursor-pointer p-3 rounded-2xl border-4 flex flex-col items-center justify-center gap-1 transition-all ${
              settings.operations.includes('subtraction')
                ? 'border-slate-800 bg-rose-250 text-rose-950 font-black shadow-[3px_3px_0px_rgba(0,0,0,1)]'
                : 'border-slate-200 bg-slate-50 text-slate-400 hover:border-slate-350'
            }`}
          >
            <Minus className="w-5 h-5 text-rose-600 stroke-[3]" />
            <span className="text-xs font-extrabold">Subtração (-)</span>
          </button>

          <button
            type="button"
            onClick={() => toggleOperation('multiplication')}
            className={`cursor-pointer p-3 rounded-2xl border-4 flex flex-col items-center justify-center gap-1 transition-all ${
              settings.operations.includes('multiplication')
                ? 'border-slate-800 bg-amber-250 text-amber-950 font-black shadow-[3px_3px_0px_rgba(0,0,0,1)]'
                : 'border-slate-200 bg-slate-50 text-slate-400 hover:border-slate-350'
            }`}
          >
            <span className="text-xl font-black leading-5 text-amber-600 font-sans">×</span>
            <span className="text-xs font-extrabold">Multiplicar (x)</span>
          </button>

          <button
            type="button"
            onClick={() => toggleOperation('division')}
            className={`cursor-pointer p-3 rounded-2xl border-4 flex flex-col items-center justify-center gap-1 transition-all ${
              settings.operations.includes('division')
                ? 'border-slate-800 bg-sky-250 text-sky-950 font-black shadow-[3px_3px_0px_rgba(0,0,0,1)]'
                : 'border-slate-200 bg-slate-50 text-slate-400 hover:border-slate-350'
            }`}
          >
            <span className="text-xl font-black leading-5 text-sky-600 font-sans">÷</span>
            <span className="text-xs font-extrabold">Divisão (÷)</span>
          </button>
        </div>
      </div>

      {/* 3. Dificuldade */}
      <div className="space-y-3" id="settings-group-difficulty">
        <label className="block text-xs font-black uppercase text-slate-800 tracking-wider font-sans">
          3. Nível de Dificuldade:
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5" id="difficulty-grid-options">
          {(['easy', 'medium', 'hard'] as const).map((diff) => {
            let label = 'Fácil 👶';
            let desc = 'Contas de 0 a 10';
            let style = 'bg-emerald-100 text-slate-900 border-slate-800 shadow-[3px_3px_0px_rgba(0,0,0,1)]';
            if (diff === 'medium') {
              label = 'Médio 🧑‍🎓';
              desc = 'Contas de 0 a 20';
              style = 'bg-amber-100 text-slate-900 border-slate-800 shadow-[3px_3px_0px_rgba(0,0,0,1)]';
            } else if (diff === 'hard') {
              label = 'Difícil 🔥';
              desc = 'Cálculos de 0 a 40';
              style = 'bg-rose-100 text-slate-900 border-slate-800 shadow-[3px_3px_0px_rgba(0,0,0,1)]';
            }

            const active = settings.difficulty === diff;

            return (
              <button
                key={diff}
                type="button"
                onClick={() => handleDifficultyChange(diff)}
                className={`cursor-pointer p-4 rounded-2xl border-4 text-left transition-all ${
                  active
                    ? `${style} font-black`
                    : 'border-slate-200 bg-slate-50 text-slate-500 hover:bg-slate-100'
                }`}
              >
                <div className="text-xs font-black uppercase tracking-wide">{label}</div>
                <div className="text-[10px] text-slate-600 mt-1 leading-tight font-bold">{desc}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 4. Adversario se Vs AI */}
      {settings.gameMode === 'vs_ai' && (
        <div className="space-y-3 transition-opacity duration-300" id="settings-group-opponent">
          <label className="block text-xs font-black uppercase text-slate-800 tracking-wider font-sans">
            4. Escolha seu Oponente Amigo:
          </label>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5" id="opponent-cards-grid">
            {opponents.map((opp) => (
              <button
                key={opp.id}
                type="button"
                onClick={() => onUpdateSettings({ ...settings, opponentType: opp.id })}
                className={`cursor-pointer p-4 rounded-2xl border-4 text-left flex gap-3.5 items-center transition-all ${
                  settings.opponentType === opp.id
                    ? `${opp.color} scale-[1.01]`
                    : 'border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700'
                }`}
              >
                <span className="text-3xl shrink-0">{opp.avatar}</span>
                <div className="text-left font-sans">
                  <div className="text-xs font-black text-slate-900 uppercase leading-none">{opp.name}</div>
                  <div className="text-[10px] text-slate-600 mt-1 leading-snug font-bold">{opp.desc}</div>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 5. Ajudas Visuais */}
      <div className="p-4 bg-slate-50 rounded-2xl border-4 border-slate-800 shadow-[4px_4px_0px_rgba(0,0,0,0.1)] flex flex-col sm:flex-row items-center justify-between gap-4" id="visual-aids-toggle-row">
        <div>
          <h4 className="text-xs font-black uppercase text-slate-850 flex items-center gap-1.5 leading-none">
            <Baby className="w-5 h-5 text-rose-500" />
            Ativar Ajudas Visuais (Bolinhas)
          </h4>
          <p className="text-[10px] text-slate-600 mt-1 font-bold">
            Desenha bolinhas coloridas de contagem embaixo de cada continha de matemática. Super prático para guiar as crianças pequenas!
          </p>
        </div>
        <button
          onClick={() => onUpdateSettings({ ...settings, showVisualAids: !settings.showVisualAids })}
          className={`cursor-pointer relative inline-flex h-7 w-12 shrink-0 rounded-full border-2 border-slate-900 transition-colors duration-200 ease-in-out focus:outline-none ${
            settings.showVisualAids ? 'bg-emerald-400' : 'bg-slate-300'
          }`}
          id="visual-aid-switch-ui"
          type="button"
        >
          <span
            className={`pointer-events-none inline-block h-5.5 w-5.5 transform rounded-full bg-white border border-slate-950 shadow-sm ring-0 transition duration-200 ease-in-out ${
              settings.showVisualAids ? 'translate-x-5' : 'translate-x-0.5'
            } mt-0.5`}
          />
        </button>
      </div>

      {/* Submit */}
      <div className="pt-2 flex gap-3" id="settings-buttons">
        <button
          onClick={onStartGame}
          id="btn-play-game"
          className="cursor-pointer flex-1 py-4 px-6 rounded-2xl bg-yellow-400 hover:bg-yellow-300 text-slate-950 border-4 border-slate-800 font-sans font-black text-base shadow-[6px_6px_0px_rgba(0,0,0,1)] hover:shadow-[3px_3px_0px_rgba(0,0,0,1)] active:translate-x-1 active:translate-y-1 hover:-translate-x-px hover:-translate-y-px transition-all flex items-center justify-center gap-2 uppercase tracking-wider"
        >
          <Check className="w-5 h-5 stroke-[3]" />
          {isGameActive ? 'Reiniciar Jogo 🔄' : 'Começar Rodada Mágica! 🎲'}
        </button>
      </div>
    </div>
  );
}
