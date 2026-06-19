import * as React from 'react';
import { useState, useEffect } from 'react';
import { Smile, Calendar, Sparkles, Check, Flame, ChevronRight, RefreshCw } from 'lucide-react';
import { playClickSound, playSparkleSound } from '../utils/audio';

const STORAGE_CAL_KEY = 'teenpulse_mood_calendar_v1';

interface DayMood {
  dateStr: string; // YYYY-MM-DD
  moodKey: string;
}

interface MoodItem {
  key: string;
  emoji: string;
  label: string;
  textCol: string;
  bgCol: string;
  borderCol: string;
}

const MOODS: MoodItem[] = [
  { key: 'vibing', emoji: '🌟', label: 'Vibing / Bersinar', textCol: 'text-amber-400', bgCol: 'bg-amber-500/10', borderCol: 'border-amber-500/20' },
  { key: 'grind', emoji: '🧠', label: 'Ambis / Fokus', textCol: 'text-indigo-400', bgCol: 'bg-indigo-500/10', borderCol: 'border-indigo-500/20' },
  { key: 'happy', emoji: '😊', label: 'Happy / Chill', textCol: 'text-emerald-400', bgCol: 'bg-emerald-500/10', borderCol: 'border-emerald-500/20' },
  { key: 'coffee', emoji: '☕', label: 'Santai / Rehat', textCol: 'text-purple-400', bgCol: 'bg-purple-500/10', borderCol: 'border-purple-500/20' },
  { key: 'sleepy', emoji: '😴', label: 'Snooze / Tired', textCol: 'text-blue-400', bgCol: 'bg-blue-500/10', borderCol: 'border-blue-500/20' },
];

export default function MoodAndCalendar({ currentUserEmail = '' }: { currentUserEmail?: string }) {
  const getStorageKey = () => currentUserEmail ? `mood_${currentUserEmail}_v1` : STORAGE_CAL_KEY;

  const [moodHistory, setMoodHistory] = useState<DayMood[]>([]);
  const [selectedMoodKey, setSelectedMoodKey] = useState<string>('happy');

  // Load history when user changes
  useEffect(() => {
    try {
      const uKey = getStorageKey();
      const saved = localStorage.getItem(uKey);
      if (saved) {
        setMoodHistory(JSON.parse(saved));
        return;
      }
    } catch {
      // fallback
    }

    // Default mock grid values to look interesting initially
    const today = new Date();
    const history: DayMood[] = [];
    const moodsPool = ['vibing', 'grind', 'happy', 'coffee', 'sleepy'];
    
    // Seed some past days
    for (let i = 1; i <= 6; i++) {
      const pastDate = new Date();
      pastDate.setDate(today.getDate() - i);
      const yyyy = pastDate.getFullYear();
      const mm = String(pastDate.getMonth() + 1).padStart(2, '0');
      const dd = String(pastDate.getDate()).padStart(2, '0');
      const dateStr = `${yyyy}-${mm}-${dd}`;
      
      history.push({
        dateStr,
        moodKey: moodsPool[(i * 3) % moodsPool.length]
      });
    }

    setMoodHistory(history);
  }, [currentUserEmail]);

  useEffect(() => {
    if (moodHistory.length > 0) {
      localStorage.setItem(getStorageKey(), JSON.stringify(moodHistory));
    }
  }, [moodHistory, currentUserEmail]);

  const getTodayStr = () => {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  };

  const handleSaveMood = () => {
    playSparkleSound();
    const todayStr = getTodayStr();

    // Check if entry for today already exists
    const exists = moodHistory.some(h => h.dateStr === todayStr);
    
    if (exists) {
      setMoodHistory(prev => prev.map(h => {
        if (h.dateStr === todayStr) {
          return { ...h, moodKey: selectedMoodKey };
        }
        return h;
      }));
    } else {
      setMoodHistory(prev => [
        { dateStr: todayStr, moodKey: selectedMoodKey },
        ...prev
      ]);
    }
  };

  // Generate calendar days for visual list (the last 10 days)
  const renderCalendarDays = () => {
    const days = [];
    const today = new Date();

    for (let i = 0; i < 10; i++) {
      const d = new Date();
      d.setDate(today.getDate() - i);
      
      const yyyy = d.getFullYear();
      const mm = String(d.getMonth() + 1).padStart(2, '0');
      const dd = String(d.getDate()).padStart(2, '0');
      const dateString = `${yyyy}-${mm}-${dd}`;

      // Search match in history
      const matched = moodHistory.find(h => h.dateStr === dateString);
      const moodDetails = matched ? MOODS.find(m => m.key === matched.moodKey) : null;

      const weekdayLabel = d.toLocaleDateString('id-ID', { weekday: 'short' });
      const dayNum = d.getDate();
      const monthLabel = d.toLocaleDateString('id-ID', { month: 'short' });

      const isToday = i === 0;

      days.push({
        dateString,
        isToday,
        weekdayLabel,
        dayNum,
        monthLabel,
        moodDetails
      });
    }

    return days;
  };

  const calendarDays = renderCalendarDays();
  const currentTodayMood = moodHistory.find(h => h.dateStr === getTodayStr());
  const activeMoodObj = MOODS.find(m => m.key === selectedMoodKey);

  // Clear log function
  const handleClearHistory = () => {
    playClickSound();
    if (window.confirm('Reset semua histori mood calendar?')) {
      setMoodHistory([]);
    }
  };

  return (
    <div className="rounded-3xl bg-neutral-900 border border-neutral-850 p-6 flex flex-col h-full shadow-lg hover:shadow-emerald-950/5 transition-all duration-350">
      
      {/* Vibe selection header */}
      <div className="mb-5">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/10 uppercase tracking-widest font-mono">
            Vibe Check
          </span>
          <button
            id="btn_clear_mood_logs"
            onClick={handleClearHistory}
            className="text-[10px] font-mono text-neutral-500 hover:text-rose-400 transition-colors"
          >
            RESET GRID
          </button>
        </div>

        <h2 className="text-xl font-extrabold text-white tracking-tight flex items-center gap-1.5">
          <Smile className="w-5 h-5 text-emerald-400" />
          <span>Mood Tracker & Calendar</span>
        </h2>
        <p className="text-xs text-neutral-400 mt-1">
          Bagaimana energimu hari ini? Pilih emoji untuk menandai kalender estetikmu.
        </p>
      </div>

      {/* Main interactive selector zone */}
      <div className="bg-neutral-950 p-4 rounded-2xl border border-neutral-850 mb-5">
        <div className="flex items-center justify-between mb-3.5">
          <span className="text-[11px] font-bold text-neutral-300 font-mono">
            Mood Hari Ini:
          </span>
          {currentTodayMood ? (
            <span className="text-[10px] bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
              Saved!
            </span>
          ) : (
            <span className="text-[10px] text-amber-400 font-bold">
              Belum disimpan! 👇
            </span>
          )}
        </div>

        {/* Emojis selection row */}
        <div className="grid grid-cols-5 gap-2 mb-4">
          {MOODS.map(m => {
            const isChosen = selectedMoodKey === m.key;
            return (
              <button
                key={m.key}
                id={`mood_selector_${m.key}`}
                onClick={() => {
                  playClickSound();
                  setSelectedMoodKey(m.key);
                }}
                className={`flex flex-col items-center justify-center p-2 rounded-xl border transition-all ${
                  isChosen
                    ? `${m.bgCol} ${m.borderCol} ${m.textCol} scale-105 border-2 shadow-md shadow-neutral-950`
                    : 'bg-neutral-900 border-neutral-800/80 hover:border-neutral-700 hover:bg-neutral-850 text-neutral-400 hover:text-neutral-200'
                }`}
                title={m.label}
              >
                <span className={`text-2xl transition-all ${isChosen ? 'scale-115 animate-bounce' : 'group-hover:scale-110'}`}>
                  {m.emoji}
                </span>
                <span className="text-[9px] font-semibold mt-1 hidden sm:block truncate w-full text-center">
                  {m.key}
                </span>
              </button>
            );
          })}
        </div>

        <button
          id="btn_save_current_mood"
          onClick={handleSaveMood}
          className="w-full py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-neutral-950 font-bold text-xs flex items-center justify-center gap-1.5 transition-all shadow-md active:scale-98"
        >
          {activeMoodObj?.emoji} {currentTodayMood ? 'Update Mood Hari Ini' : 'Simpan Mood Hari Ini'}
        </button>
      </div>

      {/* Mini Calendar Row / Week grid of last 10 days */}
      <h3 className="text-xs font-bold text-neutral-300 font-mono flex items-center gap-1 mb-2.5">
        <Calendar className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
        <span>Histori Vibe Kalender 📅</span>
      </h3>

      <div className="flex-1 overflow-x-auto pb-1.5 scrollbar-thin">
        <div className="flex gap-2 min-w-max">
          {calendarDays.map((day) => (
            <div
              key={day.dateString}
              className={`w-[60px] p-2 rounded-xl transition-all text-center border relative ${
                day.isToday
                  ? 'bg-neutral-950 border-emerald-500/40 ring-1 ring-emerald-500/20'
                  : 'bg-neutral-950/40 border-neutral-850'
              }`}
            >
              {day.isToday && (
                <span className="absolute -top-1 left-1/2 -translate-x-1/2 text-[7px] font-bold tracking-widest text-[#090b11] bg-emerald-500 px-1 py-0.1 rounded font-mono uppercase">
                  TODAY
                </span>
              )}
              
              <div className="text-[10px] text-neutral-500 font-bold font-mono">
                {day.weekdayLabel}
              </div>

              <div className="text-sm font-extrabold text-neutral-200 my-0.5 font-mono">
                {day.dayNum}
              </div>

              <div className="text-[9px] text-neutral-600 font-mono mb-1">
                {day.monthLabel}
              </div>

              {/* Saved Mood Indicator */}
              <div className="h-7 flex items-center justify-center bg-neutral-900/80 rounded-lg border border-neutral-850">
                {day.moodDetails ? (
                  <span className="text-lg animate-fade-in" title={day.moodDetails.label}>
                    {day.moodDetails.emoji}
                  </span>
                ) : (
                  <span className="text-[10px] text-neutral-700 font-serif">•</span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
