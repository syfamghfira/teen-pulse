import * as React from 'react';
import { useState, useEffect } from 'react';
import { BookOpen, AlertCircle, Save, Trash2, Heart, RefreshCw, Feather } from 'lucide-react';
import { playClickSound, playSparkleSound } from '../utils/audio';

const STORAGE_NOTES_KEY = 'teenpulse_journal_notes_v1';

interface JournalNote {
  id: string;
  text: string;
  timestamp: string;
  prompt: string;
}

const INSPO_PROMPTS = [
  "Apa hal paling kocak atau seru yang kamu alami hari ini? 😂",
  "Tulis 1 hal yang bikin kamu bersyukur hari ini (stay humble!) 🙏",
  "Ada progress glow-up apa hari ini yang bikin bangga? ✨",
  "Target ambis belajar minggu ini apa aja, bestie? 📚",
  "Self-reflection: Apa pelajaran hidup yang kamu petik hari ini? 🧠",
  "Random thoughts yang lewat di pikiranmu sekarang: 💭"
];

export default function AestheticJournal({ currentUserEmail = '' }: { currentUserEmail?: string }) {
  const getStorageKey = () => currentUserEmail ? `journal_${currentUserEmail}_v1` : STORAGE_NOTES_KEY;

  const [notes, setNotes] = useState<JournalNote[]>([]);
  const [activePromptIndex, setActivePromptIndex] = useState(0);
  const [inputText, setInputText] = useState('');

  // Load notes on user change
  useEffect(() => {
    try {
      const uKey = getStorageKey();
      const saved = localStorage.getItem(uKey);
      if (saved) {
        setNotes(JSON.parse(saved));
        return;
      }
    } catch {
      // fallback
    }

    setNotes([
      {
        id: '1',
        text: 'Hari ini produktif banget! Sesi Pomodoro 2 sesi kelar, abis itu langsung skincare routine malam biar kulit makin lembap. No cap, rasanya puas banget! 💅',
        timestamp: '16 Jun 2026, 11:34',
        prompt: 'Ada progress glow-up apa hari ini yang bikin bangga? ✨'
      }
    ]);
  }, [currentUserEmail]);

  // Save notes on changes
  useEffect(() => {
    if (notes.length > 0) {
      localStorage.setItem(getStorageKey(), JSON.stringify(notes));
    }
  }, [notes, currentUserEmail]);

  const handleNextPrompt = () => {
    playClickSound();
    setActivePromptIndex((prev) => (prev + 1) % INSPO_PROMPTS.length);
  };

  const handleSaveNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    playSparkleSound();
    const now = new Date();
    const formattedDate = now.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    }) + `, ${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;

    const newNote: JournalNote = {
      id: `${Date.now()}`,
      text: inputText.trim(),
      timestamp: formattedDate,
      prompt: INSPO_PROMPTS[activePromptIndex]
    };

    setNotes(prev => [newNote, ...prev]);
    setInputText('');
  };

  const handleDeleteNote = (id: string) => {
    playClickSound();
    setNotes(prev => prev.filter(note => note.id !== id));
  };

  return (
    <div className="rounded-3xl bg-neutral-900 border border-neutral-850 p-6 flex flex-col h-full shadow-lg hover:shadow-pink-950/5 transition-all duration-350">
      
      {/* Header of Journal */}
      <div className="mb-4">
        <div className="flex items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-pink-500/10 text-pink-400 border border-pink-500/10 uppercase tracking-widest font-mono">
              Therapy Note
            </span>
          </div>
          <button
            id="btn_next_journal_prompt"
            onClick={handleNextPrompt}
            className="flex items-center gap-1 text-[10px] text-pink-400 font-bold hover:text-pink-300 transition-colors uppercase font-mono px-2 py-1 rounded-lg border border-pink-500/10 bg-pink-500/5 active:scale-95"
            title="Ganti Inspirasi Pertanyaan"
          >
            <RefreshCw className="w-3 h-3 animate-spin-slow" />
            <span>Prompt Baru</span>
          </button>
        </div>
        <h2 className="text-xl font-extrabold text-white tracking-tight flex items-center gap-1.5">
          <Feather className="w-5 h-5 text-pink-400" />
          <span>Quick Journal & Thoughts</span>
        </h2>
        <p className="text-xs text-neutral-400 mt-1">
          Ketik ide random atau tulisan curahan hatimu di sini. Data aman tersimpan offline di browsermu!
        </p>
      </div>

      {/* Interactive Prompt Inspo Banner */}
      <div className="p-3.5 bg-neutral-950/80 rounded-2xl border border-neutral-850 mb-4 flex items-start gap-2.5">
        <div className="p-1 rounded-lg bg-pink-500/10 text-pink-400 mt-0.5 shrink-0">
          <Heart className="w-3.5 h-3.5 fill-pink-500/20" />
        </div>
        <p className="text-xs text-neutral-200 leading-relaxed font-semibold">
          {INSPO_PROMPTS[activePromptIndex]}
        </p>
      </div>

      {/* Editor Form */}
      <form onSubmit={handleSaveNote} className="mb-4 flex flex-col gap-2">
        <textarea
          id="textarea_journal_note"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="Tulis refleksi harianmu di sini... be honest! 🌸"
          rows={3}
          maxLength={400}
          className="w-full bg-neutral-950 border border-neutral-800 focus:border-pink-500 focus:ring-1 focus:ring-pink-500 rounded-2xl p-3.5 text-xs text-white placeholder-neutral-500 outline-none transition-all resize-none leading-relaxed"
        />

        <div className="flex items-center justify-between text-[10px] text-neutral-500 px-1">
          <span>Maksimal 400 karakter • offline save</span>
          <button
            id="btn_save_journal"
            type="submit"
            disabled={!inputText.trim()}
            className="px-4 py-2 rounded-xl bg-pink-500 text-neutral-950 hover:bg-pink-400 disabled:opacity-40 disabled:hover:bg-pink-500 font-extrabold text-xs flex items-center gap-1.5 transition-all cursor-pointer shadow-md shadow-pink-500/10"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Simpan Notes</span>
          </button>
        </div>
      </form>

      {/* Scrollable Journal Entries */}
      <div className="flex-1 overflow-y-auto max-h-[160px] pr-1 space-y-3">
        {notes.length === 0 ? (
          <div className="py-8 text-center text-neutral-600 text-xs flex flex-col items-center justify-center gap-1">
            <AlertCircle className="w-4 h-4 text-neutral-750" />
            <span>Belum ada lembar catatan journal. Mulai tuangkan perasaanmu! 💖</span>
          </div>
        ) : (
          notes.map(note => (
            <div 
              key={note.id}
              className="bg-neutral-950/40 hover:bg-neutral-950 transition-all border border-neutral-850 p-3 rounded-2xl relative group/note"
            >
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="text-[10px] font-semibold text-neutral-500 font-mono">
                  {note.timestamp}
                </span>
                
                <button
                  id={`btn_delete_note_${note.id}`}
                  onClick={() => handleDeleteNote(note.id)}
                  className="opacity-0 group-hover/note:opacity-100 p-1 rounded-lg text-neutral-500 hover:text-rose-500 hover:bg-rose-500/10 transition-all"
                  title="Hapus Catatan"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>

              {note.prompt && (
                <p className="text-[10px] font-semibold text-pink-400 bg-pink-500/5 px-2 py-0.5 rounded-md border border-pink-500/10 inline-block mb-1.5 max-w-full truncate">
                  Prompt: {note.prompt}
                </p>
              )}

              <p className="text-xs text-neutral-200 leading-relaxed break-words whitespace-pre-wrap">
                {note.text}
              </p>
            </div>
          ))
        )}
      </div>

    </div>
  );
}
