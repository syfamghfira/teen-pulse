import * as React from 'react';
import { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, Flame, Coffee, Laptop, Volume2, VolumeX, Sparkles } from 'lucide-react';
import { playClickSound, playAlarmSound } from '../utils/audio';

type TimerMode = 'study' | 'shortBreak' | 'longBreak';

interface Preset {
  mode: TimerMode;
  label: string;
  duration: number; // in seconds
  icon: React.ReactNode;
  themeColor: string; // Tailwind color class
  accentBg: string; // Tailwind color bg class
}

export default function StudyTimer() {
  const [mode, setMode] = useState<TimerMode>('study');
  const [timeLeft, setTimeLeft] = useState(25 * 60); // Default study 25 mins
  const [isRunning, setIsRunning] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Configuration Presets
  const PRESETS: Record<TimerMode, Preset> = {
    study: {
      mode: 'study',
      label: 'Fokus Belajar 📚',
      duration: 25 * 60,
      icon: <Laptop className="w-3.5 h-3.5" />,
      themeColor: 'from-pink-500 to-rose-500',
      accentBg: 'bg-pink-500/10 border-pink-500/10 text-pink-400'
    },
    shortBreak: {
      mode: 'shortBreak',
      label: 'Chill Break ☕',
      duration: 5 * 60,
      icon: <Coffee className="w-3.5 h-3.5" />,
      themeColor: 'from-teal-400 to-emerald-400',
      accentBg: 'bg-teal-500/10 border-teal-500/10 text-teal-400'
    },
    longBreak: {
      mode: 'longBreak',
      label: 'Snooze Rehat 🍕',
      duration: 15 * 60,
      icon: <Coffee className="w-3.5 h-3.5" />,
      themeColor: 'from-blue-500 to-indigo-500',
      accentBg: 'bg-blue-500/10 border-blue-500/10 text-blue-400'
    }
  };

  const activePreset = PRESETS[mode];

  // Sync duration when mode changes
  const changeMode = (newMode: TimerMode) => {
    if (soundEnabled) playClickSound();
    setIsRunning(false);
    if (timerRef.current) clearInterval(timerRef.current);
    setMode(newMode);
    setTimeLeft(PRESETS[newMode].duration);
  };

  // Run the clock
  useEffect(() => {
    if (isRunning) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            // Timer Hit 0!! Play sound, stop timer, reset fallback
            setIsRunning(false);
            if (timerRef.current) clearInterval(timerRef.current);
            if (soundEnabled) playAlarmSound();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    }

    // Cleanup countdown
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [isRunning, soundEnabled]);

  // Actions
  const togglePlay = () => {
    if (soundEnabled) playClickSound();
    setIsRunning(!isRunning);
  };

  const resetTimer = () => {
    if (soundEnabled) playClickSound();
    setIsRunning(false);
    if (timerRef.current) clearInterval(timerRef.current);
    setTimeLeft(activePreset.duration);
  };

  // Sound toggle
  const toggleSound = () => {
    const nextVal = !soundEnabled;
    setSoundEnabled(nextVal);
    if (nextVal) {
      playClickSound();
    }
  };

  // Computations
  const progressPercent = ((activePreset.duration - timeLeft) / activePreset.duration) * 100;
  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const formattedTime = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;

  // Tab Title Sync (Synchronize window title with user study timer)
  useEffect(() => {
    if (isRunning) {
      document.title = `[${formattedTime}] ${activePreset.label} | Productivity Tracker`;
    } else {
      document.title = 'GlowUp & Productivity Tracker';
    }
    return () => {
      document.title = 'GlowUp & Productivity Tracker';
    };
  }, [timeLeft, isRunning, activePreset.label, formattedTime]);

  return (
    <div className="rounded-3xl bg-neutral-900 border border-neutral-850 p-6 flex flex-col h-full items-center justify-between shadow-lg relative group overflow-hidden">
      
      {/* Glow effects matching mode */}
      <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 rounded-full blur-[90px] transition-all duration-700 pointer-events-none ${
        mode === 'study' ? 'bg-pink-500/5 group-hover:bg-pink-500/10' :
        mode === 'shortBreak' ? 'bg-teal-500/5 group-hover:bg-teal-500/10' : 'bg-blue-500/5 group-hover:bg-blue-500/10'
      }`} />

      {/* Widget Header Controls */}
      <div className="w-full flex items-center justify-between mb-4 z-10">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-pink-500/10 text-pink-400">
            <Flame className="w-4 h-4 animate-pulse text-pink-500" />
          </div>
          <span className="text-xs font-semibold uppercase tracking-wider text-neutral-400">Study Pomodoro</span>
        </div>

        {/* Sound toggle button */}
        <button
          id="btn_toggle_timer_sound"
          onClick={toggleSound}
          className="p-1.5 rounded-lg border border-neutral-800 hover:border-neutral-700 text-neutral-400 hover:text-white transition-all cursor-pointer"
          title={soundEnabled ? 'Mute Efek Suara' : 'Unmute Efek Suara'}
        >
          {soundEnabled ? <Volume2 className="w-3.5 h-3.5 text-pink-400" /> : <VolumeX className="w-3.5 h-3.5" />}
        </button>
      </div>

      {/* Preset pill toggle list */}
      <div className="w-full flex bg-neutral-950 p-1 rounded-2xl border border-neutral-850 z-10 mb-5 text-[11px] gap-1">
        <button
          id="preset_study"
          onClick={() => changeMode('study')}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl font-bold transition-all ${
            mode === 'study'
              ? 'bg-pink-500/15 border border-pink-500/20 text-pink-400'
              : 'text-neutral-400 hover:text-neutral-200'
          }`}
        >
          📚 Study (25m)
        </button>
        <button
          id="preset_short_break"
          onClick={() => changeMode('shortBreak')}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl font-bold transition-all ${
            mode === 'shortBreak'
              ? 'bg-teal-500/15 border border-teal-500/20 text-teal-400'
              : 'text-neutral-400 hover:text-neutral-200'
          }`}
        >
          ☕ Break (5m)
        </button>
        <button
          id="preset_long_break"
          onClick={() => changeMode('longBreak')}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl font-bold transition-all ${
            mode === 'longBreak'
              ? 'bg-blue-500/15 border border-blue-500/20 text-blue-400'
              : 'text-neutral-400 hover:text-neutral-200'
          }`}
        >
          🍕 Break (15m)
        </button>
      </div>

      {/* Main Timer Display Ring or Face */}
      <div className="flex flex-col items-center justify-center my-4 z-10 select-none relative">
        
        {/* Dynamic circular neon background glow */}
        <div className={`w-44 h-44 rounded-full border-4 flex flex-col items-center justify-center transition-all duration-500 ${
          isRunning 
            ? 'border-indigo-500 shadow-[0_0_20px_rgba(99,102,241,0.25)] animate-pulse' 
            : 'border-neutral-800'
        } bg-neutral-950/40 relative`}>
          
          <span className="text-[10px] font-semibold text-neutral-400 uppercase tracking-widest font-mono">
            {mode === 'study' ? 'GRINDING' : 'RELAXING'}
          </span>
          
          <span className="text-4xl font-extrabold text-white tracking-widest font-mono mt-0.5">
            {formattedTime}
          </span>

          <span className={`inline-flex items-center gap-1 text-[9px] font-bold px-2 py-0.5 rounded-full mt-2 border ${activePreset.accentBg}`}>
            {activePreset.icon}
            <span>{activePreset.label}</span>
          </span>

          {/* Svg countdown circle overlaid inside the circle */}
          <svg className="absolute inset-0 -rotate-90 w-full h-full pointer-events-none">
            <circle
              cx="88"
              cy="88"
              r="84"
              className="stroke-neutral-850/10 fill-none"
              strokeWidth="4"
            />
            <circle
              cx="88"
              cy="88"
              r="84"
              className={`fill-none transition-all duration-1000 ${
                mode === 'study' ? 'stroke-pink-500' :
                mode === 'shortBreak' ? 'stroke-teal-400' : 'stroke-blue-500'
              }`}
              strokeWidth="4"
              strokeDasharray={2 * Math.PI * 84}
              strokeDashoffset={2 * Math.PI * 84 * (1 - progressPercent / 100)}
              strokeLinecap="round"
            />
          </svg>
        </div>
      </div>

      {/* Timer Control Buttons */}
      <div className="w-full flex gap-3 z-10 pt-4">
        {/* Reset button */}
        <button
          id="btn_reset_timer"
          onClick={resetTimer}
          className="p-3 rounded-2xl border border-neutral-800 hover:border-neutral-700 bg-neutral-950/30 text-neutral-400 hover:text-white hover:bg-neutral-850/40 transition-all flex items-center justify-center"
          title="Reset timer kembali semula"
        >
          <RotateCcw className="w-4 h-4" />
        </button>

        {/* Start / Pause button */}
        <button
          id="btn_toggle_timer"
          onClick={togglePlay}
          className={`flex-1 py-3 px-6 rounded-2xl font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer ${
            isRunning
              ? 'bg-neutral-800 hover:bg-neutral-750 text-rose-400 border border-neutral-700 hover:border-rose-500/20 shadow-inner'
              : `bg-gradient-to-r ${activePreset.themeColor} text-neutral-950 font-extrabold hover:brightness-110 active:scale-98 shadow-md`
          }`}
        >
          {isRunning ? (
            <>
              <Pause className="w-4 h-4 fill-rose-400 text-rose-400" />
              <span>Pause / Rehat</span>
            </>
          ) : (
            <>
              <Play className="w-4 h-4 fill-neutral-950 text-neutral-950" />
              <span>Start Grind</span>
            </>
          )}
        </button>
      </div>

      {/* Tips text footer */}
      <p className="text-[10px] text-neutral-500 font-mono mt-4 text-center z-10">
        {isRunning 
          ? "Layar menyala, mulailah fokus belajar tanpa distractions! 🚀" 
          : "Pilih mode, nyalakan musik lo-fi, mari produktif! 📚"}
      </p>

    </div>
  );
}
