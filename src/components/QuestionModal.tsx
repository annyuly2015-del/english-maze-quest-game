import React, { useState, useEffect } from "react";
import { Question } from "../types";
import { synth } from "../audioSynth";

interface QuestionModalProps {
  question: Question;
  onAnswerResolved: (isCorrect: boolean) => void;
}

export default function QuestionModal({
  question,
  onAnswerResolved
}: QuestionModalProps) {
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [isDone, setIsDone] = useState(false);
  const [shuffled, setShuffled] = useState<{ options: string[]; answerIndex: number } | null>(null);

  useEffect(() => {
    if (question) {
      const originalOptions = question.options;
      const items = originalOptions.map((opt, i) => ({
        text: opt,
        isCorrect: i === question.answerIndex
      }));
      
      // Shuffle the options array randomly
      const shuffledItems = [...items].sort(() => Math.random() - 0.5);
      const newAnswerIndex = shuffledItems.findIndex(item => item.isCorrect);

      setShuffled({
        options: shuffledItems.map(item => item.text),
        answerIndex: newAnswerIndex
      });
      setSelectedIdx(null);
      setIsDone(false);
    }
  }, [question]);

  // Use shuffled state if ready, else fallback to original question details
  const activeOptions = shuffled ? shuffled.options : question.options;
  const activeAnswerIndex = shuffled ? shuffled.answerIndex : question.answerIndex;

  const handleSelectOption = (idx: number) => {
    if (isDone) return;
    setSelectedIdx(idx);
    setIsDone(true);

    const isCorrect = idx === activeAnswerIndex;
    if (isCorrect) {
      synth.playGateUnlock();
    } else {
      synth.playHurt();
    }
  };

  const handleContinue = () => {
    synth.playClick();
    const isCorrect = selectedIdx === activeAnswerIndex;
    onAnswerResolved(isCorrect);
    // reset local states
    setSelectedIdx(null);
    setIsDone(false);
  };

  return (
    <div className="fixed inset-0 bg-black/90 backdrop-blur-xs flex justify-center items-center p-4 z-[999] select-none text-slate-200">
      <div className="w-full max-w-2xl bg-gradient-to-br from-[#18151f] to-[#0d0b11] border-4 border-[#581c87] shadow-[0_0_35px_rgba(185,28,28,0.5)] rounded-sm p-6 sm:p-8 flex flex-col gap-6 transform animate-[shake_0.4s_ease-in-out_1]">
        
        {/* Header Badges */}
        <div className="flex justify-between items-center border-b border-[#2e2a36] pb-3">
          <span className="bg-[#b91c1c] text-white text-xs font-bold px-3 py-1 rounded-sm uppercase tracking-wider border border-[#ef4444]">
            {question.cefr} - QUEST
          </span>
          <span className="font-['Metamorphous','Cinzel',serif] text-xs font-bold text-[#22c55e] tracking-widest">
            🛡️ {question.category}
          </span>
        </div>

        {/* Reading Passage if available */}
        {question.readingText && (
          <div className="bg-[#0e0a14] border border-[#581c87]/30 p-4 rounded-sm max-h-40 overflow-y-auto">
            <h4 className="text-xs text-[#22c55e] font-mono mb-2 flex items-center gap-1.5 font-bold">
              <span>📝 Reading Passage</span>
            </h4>
            <p className="text-xs sm:text-sm text-slate-300 italic leading-relaxed font-sans">
              "{question.readingText}"
            </p>
          </div>
        )}

        {/* Prompt */}
        <div className="py-2">
          <p className="text-base sm:text-lg font-medium text-slate-100 leading-relaxed font-sans">
            {question.prompt}
          </p>
        </div>

        {/* Options List */}
        <div className="flex flex-col gap-3">
          {activeOptions.map((opt, idx) => {
            let btnClass = "border-[#2e2a36] bg-[#120f18] hover:bg-[#1d1727] hover:border-[#581c87]";
            
            if (isDone) {
              if (idx === activeAnswerIndex) {
                // correct option is always highlighted green once done
                btnClass = "border-[#22c55e] bg-[#22c55e]/15 text-[#86efac] shadow-[0_0_12px_rgba(34,197,94,0.4)]";
              } else if (idx === selectedIdx) {
                // selected but incorrect
                btnClass = "border-[#b91c1c] bg-[#b91c1c]/25 text-[#fca5a5] shadow-[0_0_12px_rgba(185,28,28,0.4)]";
              } else {
                btnClass = "border-[#2e2a36] bg-[#120f18]/40 text-slate-500 opacity-60";
              }
            }

            return (
              <button
                key={idx}
                disabled={isDone}
                onClick={() => handleSelectOption(idx)}
                className={`w-full text-left font-sans py-3.5 px-5 rounded-sm text-sm font-medium border-2 transition-all duration-200 cursor-pointer ${btnClass} ${
                  !isDone ? "hover:translate-x-1" : ""
                }`}
              >
                <span className="font-mono text-xs text-[#94a3b8] mr-3 font-semibold">
                  {String.fromCharCode(65 + idx)}.
                </span>
                {opt}
              </button>
            );
          })}
        </div>

        {/* Results / Explanation Overlay */}
        {isDone && (
          <div className="border-t border-[#2e2a36] pt-5 flex flex-col gap-4 animate-fadeIn">
            <div className="flex items-center gap-2">
              <span className={`text-xl font-bold font-['Metamorphous','Cinzel',serif] ${
                selectedIdx === activeAnswerIndex ? "text-[#22c55e]" : "text-[#b91c1c]"
              }`}>
                {selectedIdx === activeAnswerIndex ? "✨ ¡RESPUESTA CORRECTA!" : "💀 INCORRECTO..."}
              </span>
              <span className="text-xs">
                {selectedIdx === activeAnswerIndex ? "(🪙 +25 Monedas Obtenidas)" : "(Perdiste 1 vida de protección)"}
              </span>
            </div>

            <p className="text-xs sm:text-sm text-[#94a3b8] leading-relaxed font-sans bg-[#0c0910] border-l-4 border-[#581c87] p-3 rounded-r-sm">
              <strong className="text-slate-200">Explicación: </strong> {question.explanation}
            </p>

            <button
              onClick={handleContinue}
              className="mt-2 py-3 w-full bg-[#581c87] hover:bg-[#9333ea] border border-[#9333ea] text-white text-xs font-bold tracking-widest uppercase transition rounded-sm cursor-pointer hover:shadow-[0_0_15px_#9333ea]"
            >
              Continuar la Búsqueda
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
