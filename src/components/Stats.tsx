import React, { SVGProps } from 'react';
import { motion } from 'motion/react';
import { Star, Trophy, Plus, Minus, Hash, Flame, Clock, RefreshCw, Sparkles, BookOpen } from 'lucide-react';
import { GameStats } from '../types';

interface StatsProps {
  stats: GameStats;
  onResetStats: () => void;
}

export function Stats({ stats, onResetStats }: StatsProps) {
  // Compute percentages & badges
  const totalSolved = stats.additionSolved + stats.subtractionSolved + stats.multiplicationSolved + stats.divisionSolved;
  
  // Custom badges list
  const badges = [
    {
      id: 'first_win',
      name: 'Super Vitórias',
      desc: 'Ganhou o primeiro jogo contra o robô!',
      unlocked: stats.gamesWon > 0,
      icon: '🏆',
      color: 'bg-yellow-100 hover:bg-yellow-250 text-slate-950 border-slate-800 shadow-[3px_3px_0px_rgba(0,0,0,1)]'
    },
    {
      id: 'addition_pro',
      name: 'Craque da Soma ➕',
      desc: 'Resolveu 10 ou mais adições!',
      unlocked: stats.additionSolved >= 10,
      icon: '🚀',
      color: 'bg-emerald-100 hover:bg-emerald-250 text-slate-950 border-slate-800 shadow-[3px_3px_0px_rgba(0,0,0,1)]'
    },
    {
      id: 'subtraction_pro',
      name: 'Rei da Subtração ➖',
      desc: 'Resolveu 10 ou mais subtrações!',
      unlocked: stats.subtractionSolved >= 10,
      icon: '🎯',
      color: 'bg-indigo-150 hover:bg-indigo-200 text-slate-950 border-slate-800 shadow-[3px_3px_0px_rgba(0,0,0,1)]'
    },
    {
      id: 'mult_div_pro',
      name: 'Gênio Cósmico ✖️➗',
      desc: 'Resolveu multiplicação ou divisão!',
      unlocked: stats.multiplicationSolved > 0 || stats.divisionSolved > 0,
      icon: '🧠',
      color: 'bg-rose-100 hover:bg-rose-250 text-slate-950 border-slate-800 shadow-[3px_3px_0px_rgba(0,0,0,1)]'
    },
    {
      id: 'star_collector',
      name: 'Super Estrela ⭐',
      desc: 'Acumulou 30 estrelas ou mais!',
      unlocked: stats.starsEarned >= 30,
      icon: '⭐',
      color: 'bg-amber-100 hover:bg-amber-250 text-slate-950 border-slate-800 shadow-[3px_3px_0px_rgba(0,0,0,1)]'
    },
    {
      id: 'math_veteran',
      name: 'Grande Herói',
      desc: 'Jogou 5 partidas completas!',
      unlocked: stats.gamesPlayed >= 5,
      icon: '🛡️',
      color: 'bg-teal-100 hover:bg-teal-250 text-slate-950 border-slate-800 shadow-[3px_3px_0px_rgba(0,0,0,1)]'
    }
  ];

  return (
    <div className="space-y-6" id="stats-tab-pane">
      {/* Top Banner with Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4" id="stats-summary-grid">
        <div className="bg-white p-4 rounded-3xl border-4 border-slate-800 shadow-[4px_4px_0px_rgba(0,0,0,0.15)] flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-amber-100 text-amber-600 border-2 border-slate-900 shadow-[2px_2px_0px_rgba(0,0,0,1)] flex items-center justify-center font-bold">
            <Star className="w-5 h-5 fill-amber-400 stroke-amber-500" />
          </div>
          <div>
            <p className="text-[10px] uppercase font-black tracking-wide text-slate-500 font-sans leading-none">Estrelas</p>
            <p className="text-xl font-black font-sans text-slate-900 mt-1">{stats.starsEarned}</p>
          </div>
        </div>

        <div className="bg-white p-4 rounded-3xl border-4 border-slate-800 shadow-[4px_4px_0px_rgba(0,0,0,0.15)] flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-amber-300 text-slate-950 border-2 border-slate-900 shadow-[2px_2px_0px_rgba(0,0,0,1)] flex items-center justify-center font-bold">
            <Trophy className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] uppercase font-black tracking-wide text-slate-500 font-sans leading-none">Vitórias</p>
            <p className="text-xl font-black font-sans text-slate-900 mt-1">{stats.gamesWon} / {stats.gamesPlayed}</p>
          </div>
        </div>

        <div className="bg-white p-4 rounded-3xl border-4 border-slate-800 shadow-[4px_4px_0px_rgba(0,0,0,0.15)] flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-sky-200 text-slate-950 border-2 border-slate-900 shadow-[2px_2px_0px_rgba(0,0,0,1)] flex items-center justify-center font-bold">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] uppercase font-black tracking-wide text-slate-500 font-sans leading-none">Desafios</p>
            <p className="text-xl font-black font-sans text-slate-900 mt-1">{totalSolved}</p>
          </div>
        </div>

        <div className="bg-white p-4 rounded-3xl border-4 border-slate-800 shadow-[4px_4px_0px_rgba(0,0,0,0.15)] flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-emerald-200 text-slate-950 border-2 border-slate-900 shadow-[2px_2px_0px_rgba(0,0,0,1)] flex items-center justify-center font-bold">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] uppercase font-black tracking-wide text-slate-500 font-sans leading-none">Precisão</p>
            <p className="text-xl font-black font-sans text-slate-900 mt-1 font-mono">
              {stats.equationHistory.length > 0
                ? `${Math.round((stats.equationHistory.filter(h => h.correct).length / stats.equationHistory.length) * 100)}%`
                : '100%'}
            </p>
          </div>
        </div>
      </div>

      {/* Grid: Badges & Specific math breakdowns */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="stats-details-breakdown">
        {/* Operations Breakdown */}
        <div className="bg-white p-5 rounded-3xl border-4 border-slate-800 shadow-[8px_8px_0px_rgba(0,0,0,0.15)] space-y-4 lg:col-span-1" id="ops-breakdown-card">
          <h3 className="font-black text-slate-900 text-xs uppercase tracking-widest border-b-2 border-slate-100 pb-2 flex items-center gap-2">
            <GraduationCap className="w-5 h-5 text-indigo-650" />
            Contas Resolvidas
          </h3>
          
          <div className="space-y-4" id="ops-progress-bars">
            {/* Soma */}
            <div className="space-y-1.5" id="add-stat">
              <div className="flex justify-between items-center text-xs font-bold text-slate-700">
                <span className="flex items-center gap-1"><Plus className="w-4 h-4 text-emerald-600 stroke-[3]" /> Adição (+)</span>
                <span className="font-black text-slate-900 font-mono">{stats.additionSolved}</span>
              </div>
              <div className="w-full bg-slate-100 h-3.5 rounded-full border-2 border-slate-800 overflow-hidden">
                <div
                  className="bg-emerald-400 h-full rounded-full transition-all duration-500 border-r-2 border-slate-800"
                  style={{ width: `${Math.min(100, (stats.additionSolved / 15) * 100)}%` }}
                />
              </div>
            </div>

            {/* Subtracao */}
            <div className="space-y-1.5" id="sub-stat">
              <div className="flex justify-between items-center text-xs font-bold text-slate-700">
                <span className="flex items-center gap-1"><Minus className="w-4 h-4 text-rose-600 stroke-[3]" /> Subtração (-)</span>
                <span className="font-black text-slate-900 font-mono">{stats.subtractionSolved}</span>
              </div>
              <div className="w-full bg-slate-100 h-3.5 rounded-full border-2 border-slate-800 overflow-hidden">
                <div
                  className="bg-rose-400 h-full rounded-full transition-all duration-500 border-r-2 border-slate-800"
                  style={{ width: `${Math.min(100, (stats.subtractionSolved / 15) * 100)}%` }}
                />
              </div>
            </div>

            {/* Multiplicacao */}
            <div className="space-y-1.5" id="mult-stat">
              <div className="flex justify-between items-center text-xs font-bold text-slate-700">
                <span className="flex items-center gap-1"><span className="text-amber-500 font-black text-sm">×</span> Multiplicação (x)</span>
                <span className="font-black text-slate-900 font-mono">{stats.multiplicationSolved}</span>
              </div>
              <div className="w-full bg-slate-100 h-3.5 rounded-full border-2 border-slate-800 overflow-hidden">
                <div
                  className="bg-amber-400 h-full rounded-full transition-all duration-500 border-r-2 border-slate-800"
                  style={{ width: `${Math.min(100, (stats.multiplicationSolved / 15) * 100)}%` }}
                />
              </div>
            </div>

            {/* Divisao */}
            <div className="space-y-1.5" id="div-stat">
              <div className="flex justify-between items-center text-xs font-bold text-slate-700">
                <span className="flex items-center gap-1"><span className="text-sky-500 font-black text-sm">÷</span> Divisão (÷)</span>
                <span className="font-black text-slate-900 font-mono">{stats.divisionSolved}</span>
              </div>
              <div className="w-full bg-slate-100 h-3.5 rounded-full border-2 border-slate-800 overflow-hidden">
                <div
                  className="bg-sky-400 h-full rounded-full transition-all duration-500 border-r-2 border-slate-800"
                  style={{ width: `${Math.min(100, (stats.divisionSolved / 15) * 100)}%` }}
                />
              </div>
            </div>
          </div>
          
          <div className="pt-2" id="reset-stats-btn-container">
            <button
              onClick={() => {
                if (window.confirm('Deseja zerar todas as estatísticas e medalhas?')) {
                  onResetStats();
                }
              }}
              type="button"
              className="cursor-pointer w-full py-2 px-3 border-2 border-slate-800 bg-white hover:bg-rose-500 text-slate-800 hover:text-white rounded-full text-xs font-black uppercase shadow-[2px_2px_0px_rgba(0,0,0,1)] active:translate-x-px active:translate-y-px active:shadow-none transition-all flex items-center justify-center gap-1"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Zerar Conquistas
            </button>
          </div>
        </div>

        {/* Badges Drawer */}
        <div className="bg-white p-5 rounded-3xl border-4 border-slate-800 shadow-[8px_8px_0px_rgba(0,0,0,0.15)] lg:col-span-2 space-y-4" id="badges-cabinet-card">
          <h3 className="font-black text-slate-900 text-xs uppercase tracking-widest border-b-2 border-slate-100 pb-2 flex items-center gap-2">
            <Trophy className="w-5 h-5 text-amber-500" />
            Galeria de Títulos e Medalhas
          </h3>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5" id="badges-grid-list">
            {badges.map((b) => (
              <div
                key={b.id}
                className={`p-3.5 rounded-2xl border-4 border-slate-800 flex flex-col items-center text-center transition-all duration-300 relative overflow-hidden ${
                  b.unlocked
                    ? `${b.color}`
                    : 'bg-slate-100 border-2 border-dashed border-slate-300 select-none opacity-45'
                }`}
              >
                {!b.unlocked && (
                  <div className="absolute top-1.5 right-2 text-xs opacity-70">🔒</div>
                )}
                <span className="text-3xl mb-1.5">{b.icon}</span>
                <span className="text-xs font-black tracking-tight leading-tight line-clamp-1 text-slate-900">{b.name}</span>
                <span className="text-[9px] text-slate-600 mt-1 leading-snug font-bold">{b.desc}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* History Log */}
      <div className="bg-white p-5 rounded-3xl border-4 border-slate-800 shadow-[8px_8px_0px_rgba(0,0,0,0.15)] space-y-4" id="equation-history-card">
        <h3 className="font-black text-slate-900 text-xs uppercase tracking-widest border-b-2 border-slate-100 pb-2 flex items-center gap-2">
          <Clock className="w-5 h-5 text-emerald-500" />
          Histórico da Aula de Matemática
        </h3>

        {stats.equationHistory.length === 0 ? (
          <div className="text-center py-6 text-slate-400 text-sm font-sans font-bold" id="no-history-ph">
            Nenhuma equação resolvida ainda. Comece a jogar dominó para ver seu diário de estudo! 🎮
          </div>
        ) : (
          <div className="overflow-x-auto" id="history-scroller">
            <table className="w-full text-left text-xs border-collapse" id="history-table">
              <thead>
                <tr className="border-b-2 border-slate-200 text-slate-800 font-extrabold uppercase tracking-wider text-[10px]">
                  <th className="py-2.5 px-3">Equação Proposta</th>
                  <th className="py-2.5 px-3">Valor Resolvido</th>
                  <th className="py-2.5 px-3">Resultado</th>
                  <th className="py-2.5 px-3">Data/Hora</th>
                </tr>
              </thead>
              <tbody className="divide-y-2 divide-slate-100 font-sans font-bold text-slate-700">
                {stats.equationHistory.slice(-8).reverse().map((h, i) => (
                  <tr key={i} className="hover:bg-slate-50">
                    <td className="py-3.5 px-3 font-sans font-black text-slate-900 text-sm">{h.equation}</td>
                    <td className="py-3.5 px-3 font-sans font-black text-indigo-700 text-sm">{h.answer}</td>
                    <td className="py-3.5 px-3">
                      {h.correct ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-100 border-2 border-slate-850 text-emerald-950 font-black text-[9px] uppercase">
                          ✓ Correto
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-rose-100 border-2 border-slate-850 text-rose-950 font-black text-[9px] uppercase">
                          ✕ Errado
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-3 text-slate-400 font-bold text-[10px]">
                      {new Date(h.timestamp).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

// Dummy export to prevent React warnings
function GraduationCap(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z" />
      <path d="M6 18.8v-4L2 13v6a1 1 0 0 0 1 1h4a1 1 0 0 0 1-1v-1.2L6 18.8z" id="cap-path" />
      <path d="M12 14v4" />
      <path d="M11 18h2" />
      <path d="M18 13.5v5a2 2 0 0 1-2 2h-1" />
    </svg>
  );
}
