import { useState } from 'react';
import { Sparkles, RefreshCw, Flame } from 'lucide-react';
import { playClickSound } from '../utils/audio';

const QUOTES = [
  { text: "Your skin but better! Jangan skip sunscreen biar ga gampang kusam, bestie! ☀️✨", author: "GlowUp Bestie" },
  { text: "No cap, progress tipis-tipis jauh lebih baik daripada ga mulai sama sekali! 🧠🔥", author: "Clean Vibes" },
  { text: "GlowUp itu ga cuma skincare, tapi belajar mencintai diri sendiri & pinter kelola waktu! 💅🧠", author: "Mindset Queen" },
  { text: "Grind now, shine even brighter later. Selesaikan tugasmu, habis itu scrolling TikTok sepuasnya! 📱👑", author: "The Productivity King" },
  { text: "Inhale confidence, exhale skincare steps. U did great today! 🥺💖", author: "Bestie Support" },
  { text: "Take a deep breath. Pomodoro selesai? Rehat bentar, minum air putih ya! 🥛🌸", author: "Hydration Guard" },
  { text: "Estetik tanpa produktif itu hampa. Yuk selesaikan sub-goal hari ini, u got this! 🚀🤝", author: "Daily Reminder" },
  { text: "Biar mental ga loyo, break 5 menit abis belajar itu mandatory, no debate! ☕🍪", author: "Lofi Study Guru" }
];

export default function ActiveQuotes() {
  const [currentIndex, setCurrentIndex] = useState(0);

  const handleNextQuote = () => {
    playClickSound();
    setCurrentIndex((prev) => (prev + 1) % QUOTES.length);
  };

  const currentQuote = QUOTES[currentIndex];

  return (
    <div className="relative overflow-hidden h-full rounded-3xl bg-neutral-900 border border-neutral-850 p-6 flex flex-col justify-between group shadow-lg transition-all duration-300 hover:border-pink-500/30 hover:shadow-pink-900/10 hover:shadow-xl">
      {/* Absolute Decorative Glow */}
      <div className="absolute -right-16 -top-16 w-32 h-32 rounded-full bg-pink-500/10 blur-3xl group-hover:bg-pink-500/20 transition-all duration-500 pointer-events-none" />

      <div>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-pink-500/10 text-pink-400">
              <Sparkles className="w-4 h-4" />
            </div>
            <span className="text-xs font-semibold uppercase tracking-wider text-neutral-400">Daily Vibe Check</span>
          </div>
          
          <button 
            id="btn_next_vibe"
            onClick={handleNextQuote}
            className="p-1.5 rounded-lg border border-neutral-800 text-neutral-400 hover:text-pink-400 hover:bg-neutral-850 transition-all active:scale-95 flex items-center justify-center"
            title="Ngisi Energi Baru"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>

        <p className="text-sm font-medium leading-relaxed text-neutral-200 mt-2 italic">
          "{currentQuote.text}"
        </p>
      </div>

      <div className="flex items-center justify-between mt-4 pt-4 border-t border-neutral-850">
        <span className="text-xs text-neutral-500 font-mono">
          by @{currentQuote.author}
        </span>
        <div className="flex items-center gap-1 text-[11px] font-sans px-2.5 py-1 bg-pink-500/5 text-pink-400 rounded-full border border-pink-500/20">
          <Flame className="w-3 h-3 text-pink-500 animate-pulse" />
          <span>Keep Glowing!</span>
        </div>
      </div>
    </div>
  );
}
