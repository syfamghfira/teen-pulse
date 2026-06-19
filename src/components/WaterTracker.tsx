import { useState, useEffect } from 'react';
import { Droplet, Plus, Minus, GlassWater } from 'lucide-react';
import { playClickSound, playSparkleSound } from '../utils/audio';

const STORAGE_KEY = 'genz_hud_water_tracker_cups';

export default function WaterTracker({ currentUserEmail = '' }: { currentUserEmail?: string }) {
  const getStorageKey = () => currentUserEmail ? `water_${currentUserEmail}_v1` : STORAGE_KEY;

  const [cups, setCups] = useState<number>(0);

  // Load cups on change of userEmail
  useEffect(() => {
    try {
      const uKey = getStorageKey();
      const saved = localStorage.getItem(uKey);
      setCups(saved ? parseInt(saved, 10) : 0);
    } catch {
      setCups(0);
    }
  }, [currentUserEmail]);

  // Save cups on change
  useEffect(() => {
    localStorage.setItem(getStorageKey(), cups.toString());
  }, [cups, currentUserEmail]);

  const addCup = () => {
    if (cups >= 8) {
      playSparkleSound();
      setCups(8);
      return;
    }
    playClickSound();
    setCups(prev => prev + 1);
  };

  const removeCup = () => {
    if (cups <= 0) return;
    playClickSound();
    setCups(prev => prev - 1);
  };

  const resetCups = () => {
    playClickSound();
    setCups(0);
  };

  const pct = Math.min((cups / 8) * 100, 100);

  return (
    <div className="relative overflow-hidden h-full rounded-3xl bg-neutral-900 border border-neutral-850 p-6 flex flex-col justify-between group shadow-lg transition-all duration-300 hover:border-blue-500/30 hover:shadow-blue-900/10 hover:shadow-xl">
      {/* Absolute Decorative Glow */}
      <div className="absolute -left-16 -bottom-16 w-32 h-32 rounded-full bg-blue-500/10 blur-3xl group-hover:bg-blue-500/20 transition-all duration-500 pointer-events-none" />

      <div>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-blue-500/10 text-blue-400">
              <GlassWater className="w-4 h-4 text-blue-400" />
            </div>
            <span className="text-xs font-semibold uppercase tracking-wider text-neutral-400">Hydration Sparkle</span>
          </div>
          {cups > 0 && (
            <button 
              id="btn_reset_water"
              onClick={resetCups}
              className="text-[10px] font-mono hover:text-blue-400 text-neutral-500 transition-colors"
            >
              RESET
            </button>
          )}
        </div>

        {/* Big Meter */}
        <div className="flex items-baseline gap-2 mt-2">
          <span className="text-3xl font-extrabold text-white tracking-tight">{cups}</span>
          <span className="text-sm font-mono text-neutral-500">/ 8 Gelas</span>
        </div>

        <p className="text-xs text-neutral-400 mt-1">
          Kunci kulit kenyal & glowing natural terbukti dari asupan air! No cap! ✨
        </p>

        {/* Visual Cups Matrix */}
        <div className="grid grid-cols-4 gap-2.5 my-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <button
              key={i}
              onClick={() => {
                if (i < cups) {
                  // toggle off
                  playClickSound();
                  setCups(i);
                } else {
                  // toggle to here
                  if (i === 7) {
                    playSparkleSound();
                  } else {
                    playClickSound();
                  }
                  setCups(i + 1);
                }
              }}
              className={`h-11 rounded-xl flex flex-col items-center justify-center border transition-all relative ${
                i < cups
                  ? 'bg-blue-500/15 border-blue-500/45 text-blue-400 shadow-md shadow-blue-500/10'
                  : 'bg-neutral-850 border-neutral-800 text-neutral-600 hover:border-neutral-700 hover:text-neutral-400'
              }`}
            >
              <Droplet className={`w-4 h-4 ${i < cups ? 'fill-blue-500/30 text-blue-400 animate-pulse' : ''}`} />
              <span className="text-[9px] font-mono mt-0.5">{i + 1}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Progress & Buttons Controls */}
      <div className="pt-2">
        <div className="flex items-center justify-between text-xs font-mono text-neutral-400 mb-2">
          <span>Skincare dari Dalam</span>
          <span className="text-blue-400 font-bold">{pct.toFixed(0)}%</span>
        </div>

        <div className="h-2 w-full bg-neutral-850 rounded-full overflow-hidden mb-4">
          <div 
            className="h-full bg-gradient-to-r from-blue-500 to-cyan-400 transition-all duration-500 rounded-full"
            style={{ width: `${pct}%` }}
          />
        </div>

        <div className="flex gap-2">
          <button
            id="btn_remove_water_cup"
            onClick={removeCup}
            disabled={cups <= 0}
            className="flex-1 py-1.5 rounded-xl border border-neutral-800 hover:bg-neutral-850 disabled:opacity-40 disabled:hover:bg-transparent text-neutral-300 flex items-center justify-center transition-all"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>
          
          <button
            id="btn_add_water_cup"
            onClick={addCup}
            className="flex-[2] py-1.5 rounded-xl bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white font-semibold text-xs flex items-center justify-center gap-1 transition-all hover:scale-[1.02] active:scale-95 shadow-md shadow-blue-500/20"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Tambah</span>
          </button>
        </div>
      </div>
    </div>
  );
}
