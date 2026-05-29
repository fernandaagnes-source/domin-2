import { motion } from 'motion/react';
import { Sparkles, HelpCircle, GraduationCap } from 'lucide-react';
import { GameSettings, TileSide } from '../types';

interface MathBuddyProps {
  message: string;
  opponentType: GameSettings['opponentType'];
  activeTileSide?: TileSide; // If the player selected a tile, we can explain the math!
  showVisualAids?: boolean;
}

export function MathBuddy({ message, opponentType, activeTileSide, showVisualAids }: MathBuddyProps) {
  // Select mascot profile
  const getMascotDetails = () => {
    switch (opponentType) {
      case 'coelho':
        return {
          name: 'Pip, o Coelho',
          avatar: '🐰',
          bgColor: 'bg-emerald-300 border-slate-800 text-slate-900',
          bubbleBg: 'bg-white border-slate-800 text-slate-900',
          tagline: 'Super contas de cenoura!'
        };
      case 'corujinha':
        return {
          name: 'Flora, a Corujinha',
          avatar: '🦉',
          bgColor: 'bg-indigo-300 border-slate-800 text-slate-900',
          bubbleBg: 'bg-white border-slate-800 text-slate-900',
          tagline: 'Super sábia dos números!'
        };
      case 'macaquinho':
        return {
          name: 'Kiko, o Macaquinho',
          avatar: '🐒',
          bgColor: 'bg-amber-300 border-slate-800 text-slate-900',
          bubbleBg: 'bg-white border-slate-800 text-slate-900',
          tagline: 'Mestre da banana dourada!'
        };
      default:
        return {
          name: 'Prof. Númeron',
          avatar: '🤖',
          bgColor: 'bg-sky-300 border-slate-800 text-slate-900',
          bubbleBg: 'bg-white border-slate-800 text-slate-900',
          tagline: 'Seu assistente robótico!'
        };
    }
  };

  const mascot = getMascotDetails();

  // Helper to render representation of a math side
  const renderExplanations = () => {
    if (!activeTileSide || activeTileSide.type === 'value') return null;

    const op = activeTileSide.operands;
    if (!op) return null;

    // Build representation
    const dotsA = Array(op.a).fill('●');
    const dotsB = Array(op.b).fill('●');

    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mt-3 p-4 bg-sky-50 rounded-2xl border-4 border-slate-800 shadow-[3px_3px_0px_rgba(0,0,0,0.15)]"
        id="math-buddy-explanation-box"
      >
        <div className="flex items-center gap-1.5 text-xs text-sky-900 font-extrabold mb-2" id="grad-cap-hdr">
          <GraduationCap className="w-5 h-5 text-indigo-600" />
          <span className="uppercase tracking-widest text-[10px]">Super dica matemática:</span>
        </div>
        <p className="text-sm font-sans font-bold text-slate-900">
          <span className="text-blue-600 font-black text-lg">{activeTileSide.expressionText}</span> é igual a <span className="text-emerald-600 font-black text-lg underline">{activeTileSide.value}</span>!
        </p>

        {showVisualAids && (
          <div className="mt-2 text-xs flex flex-wrap items-center gap-1.5 p-2 bg-white rounded-xl border-2 border-slate-800" id="visual-dots-aid">
            <span className="text-slate-600 font-bold font-sans">Contando:</span>
            <div className="flex items-center gap-1 font-sans tracking-wide font-black text-xs">
              <span className="text-rose-600 bg-rose-50 border border-rose-200 px-1.5 py-0.5 rounded-md flex gap-0.5" title={`${op.a} unidades`}>
                {dotsA.map((d, i) => (
                  <span key={i} className="animate-pulse">●</span>
                ))}
                {op.a === 0 && <span className="text-xs font-sans text-slate-400">0</span>}
              </span>
              <span className="text-slate-800 text-sm font-black mx-1">{op.op}</span>
              {op.op !== 'x' && op.op !== '÷' && (
                <span className="text-purple-600 bg-purple-50 border border-purple-200 px-1.5 py-0.5 rounded-md flex gap-0.5" title={`${op.b} unidades`}>
                  {dotsB.map((d, i) => (
                    <span key={i} className="animate-pulse">●</span>
                  ))}
                  {op.b === 0 && <span className="text-xs font-sans text-slate-400">0</span>}
                </span>
              )}
              {op.op === 'x' && (
                <span className="text-purple-600 font-bold text-xs bg-purple-50 border border-purple-200 px-2 py-0.5 rounded-md">
                  {op.a} grupos de {op.b}
                </span>
              )}
              {op.op === '÷' && (
                <span className="text-purple-600 font-bold text-xs bg-purple-50 border border-purple-200 px-2 py-0.5 rounded-md">
                  {op.a} dividido em {op.b} partes
                </span>
              )}
              <span className="text-slate-500 mx-1">=</span>
              <span className="text-emerald-600 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md font-black text-sm">
                {activeTileSide.value}
              </span>
            </div>
          </div>
        )}
      </motion.div>
    );
  };

  return (
    <div className="flex flex-col md:flex-row items-start gap-4 p-5 bg-amber-50 rounded-3xl border-4 border-slate-800 shadow-[6px_6px_0px_rgba(0,0,0,0.15)]" id="math-buddy-section">
      {/* Mascot Side */}
      <div className="flex md:flex-col items-center gap-3 shrink-0" id="mascot-profile">
        <motion.div
          animate={{
            y: [0, -6, 0],
            rotate: [0, -2, 2, 0]
          }}
          transition={{
            duration: 4,
            repeat: Infinity,
            ease: "easeInOut"
          }}
          className={`w-16 h-16 rounded-2xl flex items-center justify-center text-4xl shadow-[4px_4px_0px_rgba(0,0,0,1)] border-4 ${mascot.bgColor}`}
          id="mascot-avatar"
        >
          {mascot.avatar}
        </motion.div>
        
        <div className="md:text-center text-left" id="mascot-info">
          <h4 className="font-sans font-black text-slate-900 text-sm leading-tight uppercase tracking-wide">{mascot.name}</h4>
          <span className="text-[10px] text-slate-600 font-sans font-bold leading-none">{mascot.tagline}</span>
        </div>
      </div>

      {/* Bubble Side */}
      <div className="flex-1 w-full" id="mascot-bubble-pane">
        <div className={`relative px-4 py-4 rounded-2xl border-4 ${mascot.bubbleBg} shadow-[4px_4px_0px_rgba(0,0,0,0.15)] min-h-[4rem] flex flex-col justify-center`} id="mascot-bubble">
          {/* Bubble Arrow with thick borders is trickier with simple rotate, let's keep it clean since it already matches beautifully */}
          
          <div className="flex items-start gap-2" id="mascot-message-content">
            <Sparkles className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
            <p className="text-sm font-sans text-slate-800 leading-relaxed font-black">
              {message}
            </p>
          </div>
          
          {renderExplanations()}
        </div>
      </div>
    </div>
  );
}
