import * as React from 'react';
import { useState, useEffect } from 'react';
import { Sun, Moon, Plus, Trash2, Check, Sparkles } from 'lucide-react';
import { SkincareItem } from '../types';
import { playClickSound, playSparkleSound } from '../utils/audio';

const STORAGE_KEY = 'genz_glowup_skincare_routines_v1';

const DEFAULT_MORNING: Omit<SkincareItem, 'id'>[] = [
  { name: 'Facial Wash / Sabun Cuci Muka', isChecked: false, isMorning: true },
  { name: 'Moisturizer / Pelembab Kulit', isChecked: false, isMorning: true },
  { name: 'Serum Vitamin C / Brightening', isChecked: false, isMorning: true },
  { name: 'Sunscreen SPF 50+ (Kunci Glowing!) ☀️', isChecked: false, isMorning: true },
];

const DEFAULT_NIGHT: Omit<SkincareItem, 'id'>[] = [
  { name: 'Double Cleansing (Micellar + Wash)', isChecked: false, isMorning: false },
  { name: 'Hydrating Toner / Essence', isChecked: false, isMorning: false },
  { name: 'Serum Retinol atau Acne Serum', isChecked: false, isMorning: false },
  { name: 'Moisturizer / Night Cream', isChecked: false, isMorning: false },
  { name: 'Lip Mask / Lip Balm', isChecked: false, isMorning: false },
];

export default function SkincareTracker({ currentUserEmail = '' }: { currentUserEmail?: string }) {
  const getStorageKey = () => currentUserEmail ? `skincare_${currentUserEmail}_v1` : STORAGE_KEY;

  const [items, setItems] = useState<SkincareItem[]>([]);

  const [activeTab, setActiveTab] = useState<'morning' | 'night'>('morning');
  const [newItemName, setNewItemName] = useState('');

  // Helper to load dynamic catalog items
  const getCatalogItems = (type: 'morning' | 'night'): Omit<SkincareItem, 'id'>[] => {
    try {
      const key = type === 'morning' ? 'teenpulse_skincare_catalog_morning' : 'teenpulse_skincare_catalog_night';
      const stored = localStorage.getItem(key);
      if (stored) {
        return JSON.parse(stored);
      }
      // Seed if empty
      const fallback = type === 'morning' ? DEFAULT_MORNING : DEFAULT_NIGHT;
      localStorage.setItem(key, JSON.stringify(fallback));
      return fallback;
    } catch {
      return type === 'morning' ? DEFAULT_MORNING : DEFAULT_NIGHT;
    }
  };

  // Load items when user changes
  useEffect(() => {
    try {
      const uKey = getStorageKey();
      const saved = localStorage.getItem(uKey);
      if (saved) {
        setItems(JSON.parse(saved));
        return;
      }
    } catch {
      // fallback
    }

    // Default if no stored items found for this user, dynamically load from Admin Catalog first
    const dynamicMorning = getCatalogItems('morning');
    const dynamicNight = getCatalogItems('night');

    const morningList = dynamicMorning.map((item, idx) => ({
      ...item,
      id: `morn-${idx}-${Date.now()}`
    }));
    const nightList = dynamicNight.map((item, idx) => ({
      ...item,
      id: `night-${idx}-${Date.now()}`
    }));
    setItems([...morningList, ...nightList]);
  }, [currentUserEmail]);

  // Save items when items/user changes
  useEffect(() => {
    if (items.length > 0) {
      localStorage.setItem(getStorageKey(), JSON.stringify(items));
    }
  }, [items, currentUserEmail]);

  const filteredItems = items.filter(val => 
    activeTab === 'morning' ? val.isMorning : !val.isMorning
  );

  const completedCount = filteredItems.filter(val => val.isChecked).length;
  const totalCount = filteredItems.length;
  const percentage = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  // Toggle checklist
  const toggleItem = (id: string, currentlyChecked: boolean) => {
    playClickSound();
    
    const nextItems = items.map(item => {
      if (item.id === id) {
        return { ...item, isChecked: !item.isChecked };
      }
      return item;
    });

    // Check if we hit 100% on the active tab list after this click
    const activeItems = nextItems.filter(val => 
      activeTab === 'morning' ? val.isMorning : !val.isMorning
    );
    const completedNow = activeItems.filter(val => val.isChecked).length;
    
    if (!currentlyChecked && completedNow === activeItems.length && activeItems.length > 0) {
      // User just checked the last item! Play sparkly fanfare!
      setTimeout(() => {
        playSparkleSound();
      }, 150);
    }

    setItems(nextItems);
  };

  // Add custom skin-routine step
  const addItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemName.trim()) return;

    playClickSound();
    const newItem: SkincareItem = {
      id: `custom-${Date.now()}`,
      name: newItemName.trim(),
      isChecked: false,
      isMorning: activeTab === 'morning'
    };

    setItems(prev => [...prev, newItem]);
    setNewItemName('');
  };

  // Remove routine step
  const removeItem = (id: string) => {
    playClickSound();
    setItems(prev => prev.filter(item => item.id !== id));
  };

  // Reset progress checklist for active tab
  const resetRoutine = () => {
    playClickSound();
    setItems(prev => prev.map(item => {
      if ((activeTab === 'morning' && item.isMorning) || (activeTab === 'night' && !item.isMorning)) {
        return { ...item, isChecked: false };
      }
      return item;
    }));
  };

  return (
    <div className="rounded-3xl bg-neutral-900 border border-neutral-850 p-6 flex flex-col h-full shadow-lg hover:shadow-indigo-950/5 transition-all duration-350">
      {/* Header of Skincare Tracker */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/10 uppercase tracking-widest font-mono">
              Self-Care
            </span>
          </div>
          <h2 className="text-xl font-extrabold text-white tracking-tight">GlowUp Skincare Tracker</h2>
        </div>

        {/* Tab Buttons */}
        <div className="flex bg-neutral-950 p-1 rounded-2xl border border-neutral-850 self-start sm:self-auto">
          <button
            id="tab_morning"
            onClick={() => {
              playClickSound();
              setActiveTab('morning');
            }}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold tracking-wide transition-all ${
              activeTab === 'morning'
                ? 'bg-gradient-to-r from-amber-500/20 to-amber-400/10 text-amber-400 font-bold border border-amber-500/20 shadow-md shadow-amber-500/5'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            <Sun className={`w-3.5 h-3.5 ${activeTab === 'morning' ? 'animate-spin-slow' : ''}`} />
            <span>Pagi☀️</span>
          </button>
          
          <button
            id="tab_night"
            onClick={() => {
              playClickSound();
              setActiveTab('night');
            }}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold tracking-wide transition-all ${
              activeTab === 'night'
                ? 'bg-gradient-to-r from-indigo-500/20 to-indigo-400/10 text-indigo-400 font-bold border border-indigo-500/20 shadow-md shadow-indigo-500/5'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            <Moon className="w-3.5 h-3.5 text-indigo-400" />
            <span>Malam🌙</span>
          </button>
        </div>
      </div>

      {/* Progress Section */}
      <div className="bg-neutral-950 rounded-2xl border border-neutral-850/80 p-4 mb-5 flex items-center justify-between relative overflow-hidden group">
        <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:opacity-20 transition-opacity">
          {activeTab === 'morning' ? (
            <Sun className="w-16 h-16 text-amber-500" />
          ) : (
            <Moon className="w-16 h-16 text-indigo-400" />
          )}
        </div>

        <div className="flex-1 mr-4">
          <div className="flex items-center justify-between text-xs font-semibold mb-2">
            <span className="text-neutral-400">
              Progres Rutinitas {activeTab === 'morning' ? 'Pagi' : 'Malam'}
            </span>
            <span className={activeTab === 'morning' ? 'text-amber-400' : 'text-indigo-400'}>
              {completedCount} dari {totalCount} Selesai
            </span>
          </div>

          <div className="h-3 w-full bg-neutral-900 rounded-full overflow-hidden border border-neutral-850/50 p-[2px]">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                activeTab === 'morning'
                  ? 'bg-gradient-to-r from-amber-500 to-yellow-400 shadow-[0_0_10px_rgba(245,158,11,0.3)]'
                  : 'bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 shadow-[0_0_10px_rgba(99,102,241,0.3)]'
              }`}
              style={{ width: `${percentage}%` }}
            />
          </div>
        </div>

        <div className="flex flex-col items-center">
          <div className={`text-2xl font-black font-mono tracking-tighter ${
            percentage === 100 
              ? activeTab === 'morning' ? 'text-amber-400 animate-bounce' : 'text-indigo-400 animate-bounce'
              : 'text-neutral-200'
          }`}>
            {percentage}%
          </div>
          {percentage === 100 && (
            <span className="text-[9px] font-bold text-emerald-400 flex items-center gap-0.5">
              <Sparkles className="w-2.5 h-2.5" /> Complete!
            </span>
          )}
        </div>
      </div>

      {/* Checklist List Container */}
      <div className="flex-1 overflow-y-auto max-h-[220px] pr-1 space-y-2 mb-4">
        {filteredItems.length === 0 ? (
          <div className="py-8 text-center text-neutral-500 text-xs">
            Belum ada langkah perawatan kulit. Tambah di bawah! 😉
          </div>
        ) : (
          filteredItems.map(item => (
            <div
              key={item.id}
              className={`group flex items-center justify-between p-3 rounded-xl border transition-all ${
                item.isChecked
                  ? 'bg-neutral-950/60 border-neutral-850/60 text-neutral-400'
                  : 'bg-neutral-900 border-neutral-800/80 hover:border-neutral-700 hover:bg-neutral-850/30 text-white'
              }`}
            >
              <button
                id={`skincare_toggle_${item.id}`}
                onClick={() => toggleItem(item.id, item.isChecked)}
                className="flex items-center gap-3.5 flex-1 text-left select-none cursor-pointer"
              >
                {/* Custom Checkbox Design */}
                <div
                  className={`w-5 h-5 rounded-lg flex items-center justify-center transition-all border ${
                    item.isChecked
                      ? activeTab === 'morning'
                        ? 'bg-amber-500 border-amber-500 text-neutral-950'
                        : 'bg-indigo-600 border-indigo-600 text-white'
                      : 'border-neutral-700 bg-neutral-950 group-hover:border-neutral-500'
                  }`}
                >
                  {item.isChecked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                </div>

                <span className={`text-xs md:text-sm transition-all tracking-wide font-medium ${
                  item.isChecked ? 'line-through text-neutral-500' : 'text-neutral-200'
                }`}>
                  {item.name}
                </span>
              </button>

              <button
                id={`skincare_del_${item.id}`}
                onClick={() => removeItem(item.id)}
                className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg text-neutral-500 hover:text-rose-500 hover:bg-rose-500/10 transition-all ml-2"
                title="Hapus rutinitas"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))
        )}
      </div>

      {/* Add Custom Item / Controls */}
      <div className="pt-3 border-t border-neutral-850">
        <form onSubmit={addItem} className="flex gap-2 mb-3">
          <input
            id="input_skincare_step"
            type="text"
            placeholder="Tambah step skincare custom..."
            value={newItemName}
            onChange={(e) => setNewItemName(e.target.value)}
            className="flex-1 bg-neutral-950 border border-neutral-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 active:ring-indigo-500 rounded-xl px-3.5 py-1.5 text-xs text-white placeholder-neutral-500 outline-none transition-all"
          />
          <button
            id="btn_add_skincare_step"
            type="submit"
            className="p-2 rounded-xl bg-neutral-800 hover:bg-indigo-600 active:bg-indigo-700 border border-neutral-750 hover:border-indigo-500 text-neutral-300 hover:text-white transition-all flex items-center justify-center"
            title="Tambah ke list"
          >
            <Plus className="w-4 h-4" />
          </button>
        </form>

        {filteredItems.some(x => x.isChecked) && (
          <button
            id="btn_reset_skincare"
            onClick={resetRoutine}
            className="w-full py-1.5 text-[10px] font-semibold tracking-wider uppercase border border-neutral-800 hover:border-neutral-750 text-neutral-400 hover:text-neutral-200 rounded-xl bg-neutral-950/20 active:bg-neutral-950/50 transition-all cursor-pointer"
          >
            Reset checklist {activeTab === 'morning' ? 'pagi' : 'malam'}
          </button>
        )}
      </div>
    </div>
  );
}
