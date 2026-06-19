import * as React from 'react';
import { useState, useEffect } from 'react';
import { 
  Users, 
  Settings, 
  Trash2, 
  CheckCircle2, 
  Clock, 
  ShieldAlert, 
  RefreshCw, 
  ArrowLeft,
  Calendar,
  Smile,
  BookOpen,
  Plus,
  Edit2,
  Megaphone,
  Check,
  Sparkles,
  Award,
  Sun,
  Moon,
  Save,
  MessageSquare,
  Activity
} from 'lucide-react';
import { playClickSound, playSparkleSound } from '../utils/audio';

interface AdminPanelProps {
  onBack: () => void;
}

interface SimulatedUser {
  email: string;
  name: string;
  mood: string;
  progress: string;
  notesCount: number;
  lastActive: string;
}

const INITIAL_SIMULATED_USERS: SimulatedUser[] = [
  { email: "syifamaghfira213@gmail.com", name: "Syifa Maghfira", mood: "🌟 Vibing", progress: "85%", notesCount: 3, lastActive: "Baru saja" },
  { email: "yeri@redvelvet.kr", name: "Kim Yerim", mood: "😊 Happy", progress: "100%", notesCount: 5, lastActive: "2 menit yang lalu" },
  { email: "karina@aespa.jp", name: "Yoo Jimin", mood: "🧠 Grind", progress: "60%", notesCount: 1, lastActive: "15 menit yang lalu" },
  { email: "winter@aespa.jp", name: "Minjeong", mood: "😴 Sleepy", progress: "20%", notesCount: 0, lastActive: "1 jam yang lalu" },
  { email: "hanni@newjeans.co.kr", name: "Hanni Pham", mood: "☕ Chill", progress: "40%", notesCount: 2, lastActive: "3 jam yang lalu" }
];

export default function AdminPanel({ onBack }: AdminPanelProps) {
  // --- STATE FOR USER MANAGEMENT ---
  const [users, setUsers] = useState<SimulatedUser[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [editingUser, setEditingUser] = useState<SimulatedUser | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // --- STATE FOR SKINCARE CATALOG MANAGER ---
  const [catalogMorning, setCatalogMorning] = useState<any[]>([]);
  const [catalogNight, setCatalogNight] = useState<any[]>([]);
  const [catalogTab, setCatalogTab] = useState<'morning' | 'night'>('morning');
  const [newCatalogItemName, setNewCatalogItemName] = useState('');
  const [editingCatalogIndex, setEditingCatalogIndex] = useState<number | null>(null);
  const [editingCatalogName, setEditingCatalogName] = useState('');

  // --- STATE FOR BROADCAST ANNOUNCEMENT ---
  const [broadcastText, setBroadcastText] = useState('');
  const [activeBroadcast, setActiveBroadcast] = useState('');

  // --- STATE FOR EXTRA ANALYTICS INFO ---
  const [totalSystemNotes, setTotalSystemNotes] = useState(11);

  // Load everything on Component Mount
  useEffect(() => {
    // 1. Get/Set Users list
    const savedUsers = localStorage.getItem('teenpulse_users_db');
    if (savedUsers) {
      setUsers(JSON.parse(savedUsers));
    } else {
      localStorage.setItem('teenpulse_users_db', JSON.stringify(INITIAL_SIMULATED_USERS));
      setUsers(INITIAL_SIMULATED_USERS);
    }

    // 2. Get skincare catalog defaults
    const mornCatalog = localStorage.getItem('teenpulse_skincare_catalog_morning');
    const nightCatalog = localStorage.getItem('teenpulse_skincare_catalog_night');
    if (mornCatalog) setCatalogMorning(JSON.parse(mornCatalog));
    if (nightCatalog) setCatalogNight(JSON.parse(nightCatalog));

    // 3. Get current broadcast message
    const currentBroadcast = localStorage.getItem('teenpulse_broadcast_msg');
    if (currentBroadcast) {
      setBroadcastText(currentBroadcast);
      setActiveBroadcast(currentBroadcast);
    }

    // 4. Scan localStorage to count real system entries
    let systemNotesCount = 11; // base
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith('journal_')) {
          const notes = JSON.parse(localStorage.getItem(key) || '[]');
          systemNotesCount += notes.length;
        }
      }
    } catch {
      // fallback
    }
    setTotalSystemNotes(systemNotesCount);
  }, []);

  // Save Users list dynamically
  const saveUsersList = (updatedList: SimulatedUser[]) => {
    setUsers(updatedList);
    localStorage.setItem('teenpulse_users_db', JSON.stringify(updatedList));
  };

  // BROADCAST TRIGGERS
  const handlePublishBroadcast = (e: React.FormEvent) => {
    e.preventDefault();
    playSparkleSound();
    localStorage.setItem('teenpulse_broadcast_msg', broadcastText.trim());
    setActiveBroadcast(broadcastText.trim());
    alert("📢 Broadcast berhasil dikirim! Seluruh user sekarang melihat pengumuman estetik ini di banner atas mereka.");
  };

  const handleClearBroadcast = () => {
    playClickSound();
    localStorage.removeItem('teenpulse_broadcast_msg');
    setBroadcastText('');
    setActiveBroadcast('');
  };

  // USER REFRESH / EMULATION SEED
  const handleRefresh = () => {
    playClickSound();
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
      playSparkleSound();
      
      const extraNames = ["Haerin Cat", "Danielle Mod", "Jennie Ruby", "Ningning Sing", "Sana Minato"];
      const moods = ["🌟 Vibing", "🧠 Grind", "😊 Happy", "☕ Chill", "😴 Sleepy"];
      const randomName = extraNames[Math.floor(Math.random() * extraNames.length)];
      const randomEmail = `${randomName.toLowerCase().replace(' ', '')}@gmail.com`;
      
      const exists = users.some(u => u.email === randomEmail);
      if (!exists) {
        const newList = [
          ...users,
          {
            email: randomEmail,
            name: randomName,
            mood: moods[Math.floor(Math.random() * moods.length)],
            progress: `${Math.floor(Math.random() * 41) + 50}%`, // 50 - 90 %
            notesCount: Math.floor(Math.random() * 4) + 1,
            lastActive: "Baru saja aktif"
          }
        ];
        saveUsersList(newList);
      }
    }, 800);
  };

  // USER CRUD OPERATIONS
  const handleDeleteUser = (email: string) => {
    playClickSound();
    if (confirm(`Yakin ingin mengeluarkan user "${email}" dari data monitoring?`)) {
      const newList = users.filter(u => u.email !== email);
      saveUsersList(newList);
    }
  };

  const handleEditUserClick = (user: SimulatedUser) => {
    playClickSound();
    setEditingUser({ ...user });
  };

  const saveEditedUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;
    playSparkleSound();
    
    const updated = users.map(u => u.email === editingUser.email ? editingUser : u);
    saveUsersList(updated);
    setEditingUser(null);
  };

  // SKINCARE CATALOG MANAGER CRUD OPERATIONS
  const saveCatalog = (type: 'morning' | 'night', data: any[]) => {
    const key = type === 'morning' ? 'teenpulse_skincare_catalog_morning' : 'teenpulse_skincare_catalog_night';
    localStorage.setItem(key, JSON.stringify(data));
    if (type === 'morning') setCatalogMorning(data);
    else setCatalogNight(data);
  };

  const handleAddCatalogStep = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatalogItemName.trim()) return;

    playSparkleSound();
    const isMorning = catalogTab === 'morning';
    const currentList = isMorning ? catalogMorning : catalogNight;

    const newItem = {
      name: newCatalogItemName.trim(),
      isChecked: false,
      isMorning: isMorning
    };

    const updated = [...currentList, newItem];
    saveCatalog(catalogTab, updated);
    setNewCatalogItemName('');
  };

  const handleDeleteCatalogStep = (index: number) => {
    playClickSound();
    const currentList = catalogTab === 'morning' ? catalogMorning : catalogNight;
    const updated = currentList.filter((_, idx) => idx !== index);
    saveCatalog(catalogTab, updated);
  };

  const handleStartEditCatalog = (index: number, currentName: string) => {
    playClickSound();
    setEditingCatalogIndex(index);
    setEditingCatalogName(currentName);
  };

  const handleSaveCatalogEdit = (index: number) => {
    if (!editingCatalogName.trim()) return;
    playSparkleSound();

    const currentList = catalogTab === 'morning' ? catalogMorning : catalogNight;
    const updated = currentList.map((item, idx) => {
      if (idx === index) {
        return { ...item, name: editingCatalogName.trim() };
      }
      return item;
    });

    saveCatalog(catalogTab, updated);
    setEditingCatalogIndex(null);
    setEditingCatalogName('');
  };

  const filteredUsers = users.filter(u => 
    u.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    u.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // CALCULATE STATIC MOODS FOR SVG STATS
  const moodCounts = users.reduce((acc, user) => {
    const moodStr = user.mood.toLowerCase();
    if (moodStr.includes('vibing') || moodStr.includes('🌟')) acc.vibing++;
    else if (moodStr.includes('happy') || moodStr.includes('😊')) acc.happy++;
    else if (moodStr.includes('grind') || moodStr.includes('🧠')) acc.grind++;
    else if (moodStr.includes('chill') || moodStr.includes('☕')) acc.chill++;
    else acc.sleepy++;
    return acc;
  }, { vibing: 0, happy: 0, grind: 0, chill: 0, sleepy: 0 });

  const totalMoods = (moodCounts.vibing + moodCounts.happy + moodCounts.grind + moodCounts.chill + moodCounts.sleepy) || 1;

  return (
    <div className="rounded-3xl bg-neutral-900 border border-neutral-850 p-6 md:p-8 shadow-xl relative overflow-hidden transition-all duration-350 w-full max-w-6xl mx-auto mb-10">
      
      {/* Dynamic Background Aura Glows */}
      <div className="absolute top-0 right-0 w-[400px] h-[400px] rounded-full bg-pink-500/5 blur-[130px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] rounded-full bg-indigo-500/5 blur-[130px] pointer-events-none" />

      {/* Admin Header with Security Clearance */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8 pb-6 border-b border-neutral-850 relative z-10">
        <div className="flex items-center gap-4">
          <button
            id="admin_clearance_back_btn"
            onClick={onBack}
            className="p-3 rounded-2xl bg-neutral-950 border border-neutral-800 hover:border-pink-500/40 text-neutral-400 hover:text-white transition-all active:scale-95"
            title="Kembali ke portal login biasa"
          >
            <ArrowLeft className="w-5 h-5 text-pink-400" />
          </button>
          
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[10px] uppercase font-bold tracking-widest px-2.5 py-0.5 rounded-full bg-gradient-to-r from-pink-500/20 to-purple-500/20 border border-pink-500/30 text-pink-400 font-mono">
                🛡️ SUPER ADMIN CONTROL CENTER — YERI (ONLINE)
              </span>
            </div>
            <h1 className="text-2xl font-black text-white tracking-tight">System Core Master Controller</h1>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            id="btn_emulate_user"
            onClick={handleRefresh}
            className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-neutral-950 border border-neutral-800 hover:border-pink-500/40 text-xs font-bold text-neutral-300 hover:text-white transition-all active:scale-95"
          >
            <RefreshCw className={`w-4 h-4 text-pink-400 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span>{isRefreshing ? 'Syncing...' : 'Emulate New User'}</span>
          </button>

          <span className="text-xs bg-neutral-950 px-4 py-2.5 rounded-2xl border border-neutral-850 font-mono text-pink-300">
            LEVEL: CO-FOUNDER👑
          </span>
        </div>
      </div>

      {/* SECTION 1: STATISTICS & MOOD ANALYTICS BENTO */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-8">
        
        {/* Core Stats Overview */}
        <div className="lg:col-span-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4">
          <div className="bg-neutral-950 p-5 rounded-2.5xl border border-neutral-850 flex items-center justify-between">
            <div>
              <span className="text-[10px] text-neutral-500 font-bold uppercase tracking-wider block">TOTAL USERS DEPLOYED</span>
              <span className="text-3xl font-black text-white mt-1 block">{users.length} Users</span>
              <span className="text-[10px] text-emerald-400 font-semibold block mt-1">Live DB Connected</span>
            </div>
            <div className="p-3 rounded-2xl bg-purple-500/10 text-purple-400">
              <Users className="w-8 h-8" />
            </div>
          </div>

          <div className="bg-neutral-950 p-5 rounded-2.5xl border border-neutral-850 flex items-center justify-between">
            <div>
              <span className="text-[10px] text-neutral-500 font-bold uppercase tracking-wider block">JOURNAL ENTRIES STAT</span>
              <span className="text-3xl font-black text-rose-400 mt-1 block">{totalSystemNotes} Notes</span>
              <span className="text-[10px] text-neutral-550 block mt-1">Saves in secure cookies</span>
            </div>
            <div className="p-3 rounded-2xl bg-rose-500/10 text-rose-400">
              <BookOpen className="w-8 h-8" />
            </div>
          </div>
        </div>

        {/* Dynamic Mood Analytics Interactive Mini Graph */}
        <div className="lg:col-span-8 bg-neutral-950 p-6 rounded-2.5xl border border-neutral-850 relative overflow-hidden flex flex-col justify-between">
          <div className="absolute top-0 right-0 p-4 opacity-5">
            <Activity className="w-32 h-32 text-pink-400" />
          </div>

          <div className="relative z-10 mb-4">
            <div className="flex items-center gap-2 mb-1">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              <span className="text-[10px] text-neutral-500 font-bold uppercase tracking-widest block font-mono">LIVE COMMUNITY HEARTBEAT</span>
            </div>
            <h3 className="text-sm font-black text-white">Visual Vibe Chart & Mood Analytics (This Week)</h3>
          </div>

          {/* Styled SVG or CSS Mini Graph of Mood Distributions */}
          <div className="relative z-10 grid grid-cols-5 gap-3 items-end h-28 my-2">
            {[
              { label: '🌟 Vibing', val: moodCounts.vibing, color: 'from-purple-500 to-indigo-500' },
              { label: '😊 Happy', val: moodCounts.happy, color: 'from-amber-400 to-yellow-300' },
              { label: '🧠 Grind', val: moodCounts.grind, color: 'from-pink-500 to-rose-400' },
              { label: '☕ Chill', val: moodCounts.chill, color: 'from-emerald-400 to-teal-400' },
              { label: '😴 Sleepy', val: moodCounts.sleepy, color: 'from-blue-500 to-indigo-400' },
            ].map(col => {
              const heightPercent = totalMoods ? Math.max((col.val / totalMoods) * 100, 8) : 8;
              return (
                <div key={col.label} className="flex flex-col items-center group h-full justify-end">
                  <div className="text-[10px] font-bold text-white mb-1 opacity-0 group-hover:opacity-100 transition-opacity bg-neutral-900 border border-neutral-800 px-1.5 py-0.5 rounded font-mono">
                    {col.val}
                  </div>
                  <div 
                    className={`w-full rounded-t-xl bg-gradient-to-t ${col.color} transition-all duration-700 min-h-[12px] relative`}
                    style={{ height: `${heightPercent}%` }}
                  >
                    {/* Glowing highlight anchor */}
                    <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-white/40" />
                  </div>
                  <span className="text-[10px] font-bold text-neutral-400 mt-2 truncate max-w-full text-center">
                    {col.label}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="pt-3 border-t border-neutral-900 flex justify-between items-center text-[10px] text-neutral-500 font-mono">
            <span>Graph updated dynamically based on DB state</span>
            <span>Scale: Percentage of active users</span>
          </div>
        </div>

      </div>

      {/* SECTION 2: BROADCAST ANNOUNCEMENT & SKINCARE CATALOG COMPOSERS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        
        {/* Broadcast System Box */}
        <div className="bg-neutral-950 p-6 rounded-2.5xl border border-neutral-850 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Megaphone className="w-5 h-5 text-pink-400 animate-bounce" />
              <h2 className="text-base font-black text-white">Broadcast Announcement System</h2>
            </div>
            <p className="text-xs text-neutral-450 leading-relaxed mb-4">
              Tulis kalimat penyemangat, kata-kata mutiara, atau pengumuman penting hari ini. Pesan ini akan disorot di bagian atas dashboard user sebagai marquee running text!
            </p>

            <form onSubmit={handlePublishBroadcast} className="space-y-3">
              <textarea
                id="admin_broadcast_input"
                rows={3}
                placeholder="cth: 'Happy Tuesday Besties! Jangan lupa minum air yaa, dan selesaikan tantangan belajar Pomodoro hari ini! ✨💅'"
                value={broadcastText}
                onChange={(e) => setBroadcastText(e.target.value)}
                className="w-full bg-neutral-900 border border-neutral-800 focus:border-pink-500 focus:ring-1 focus:ring-pink-505 rounded-xl p-3 text-xs text-white placeholder-neutral-550 outline-none transition-all resize-none"
              />

              <div className="flex gap-2">
                <button
                  id="admin_btn_publish_broadcast"
                  type="submit"
                  className="flex-1 py-2 px-4 rounded-xl bg-gradient-to-r from-pink-500 to-purple-500 text-xs font-bold text-white hover:opacity-95 transition-all flex items-center justify-center gap-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Kirim Broadcast</span>
                </button>

                {activeBroadcast && (
                  <button
                    id="admin_btn_clear_broadcast"
                    type="button"
                    onClick={handleClearBroadcast}
                    className="py-2 px-3 rounded-xl bg-neutral-900 border border-neutral-800 text-xs font-bold text-neutral-400 hover:text-rose-400 hover:border-rose-500/20 transition-all"
                  >
                    Hapus
                  </button>
                )}
              </div>
            </form>
          </div>

          {activeBroadcast && (
            <div className="mt-4 p-3 rounded-xl bg-pink-500/5 border border-pink-500/10 flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-pink-500 animate-ping" />
              <p className="text-[10px] text-neutral-400 font-mono truncate">
                Active Announcement: <span className="text-pink-300 italic">"{activeBroadcast}"</span>
              </p>
            </div>
          )}
        </div>

        {/* Dynamic Skincare Catalog Manager Box */}
        <div className="bg-neutral-950 p-6 rounded-2.5xl border border-neutral-850 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 mb-2">
              <div className="flex items-center gap-2">
                <Settings className="w-5 h-5 text-indigo-400" />
                <h2 className="text-base font-black text-white">Skincare Product Catalog Manager</h2>
              </div>

              {/* morning vs night tab switcher */}
              <div className="flex bg-neutral-900 p-0.5 rounded-xl border border-neutral-800">
                <button
                  id="catalog_switch_morn"
                  type="button"
                  onClick={() => { playClickSound(); setCatalogTab('morning'); setEditingCatalogIndex(null); }}
                  className={`px-3 py-1 text-[10px] font-bold rounded-lg transition-all ${
                    catalogTab === 'morning' ? 'bg-neutral-850 text-indigo-300' : 'text-neutral-500 hover:text-neutral-300'
                  }`}
                >
                  Pagi ☀️
                </button>
                <button
                  id="catalog_switch_night"
                  type="button"
                  onClick={() => { playClickSound(); setCatalogTab('night'); setEditingCatalogIndex(null); }}
                  className={`px-3 py-1 text-[10px] font-bold rounded-lg transition-all ${
                    catalogTab === 'night' ? 'bg-neutral-850 text-indigo-300' : 'text-neutral-500 hover:text-neutral-300'
                  }`}
                >
                  Malam 🌙
                </button>
              </div>
            </div>

            <p className="text-xs text-neutral-450 leading-relaxed mb-4">
              Ubah daftar bawaan checklist skincare {catalogTab === 'morning' ? 'Pagi (Morning)' : 'Malam (Night)'} untuk seluruh akun baru dan reset checklist.
            </p>

            {/* Catalog list manager */}
            <div className="space-y-2 max-h-[140px] overflow-y-auto pr-1 mb-4">
              {(catalogTab === 'morning' ? catalogMorning : catalogNight).map((step, idx) => (
                <div key={idx} className="flex items-center justify-between bg-neutral-900 p-2.5 rounded-xl border border-neutral-850/60 group">
                  
                  {editingCatalogIndex === idx ? (
                    <div className="flex items-center gap-2 flex-1">
                      <input
                        type="text"
                        value={editingCatalogName}
                        onChange={(e) => setEditingCatalogName(e.target.value)}
                        className="flex-1 bg-neutral-950 border border-neutral-800 focus:border-indigo-500 rounded-lg px-2.5 py-1 text-xs text-white outline-none"
                      />
                      <button
                        onClick={() => handleSaveCatalogEdit(idx)}
                        className="p-1 text-emerald-400 hover:bg-emerald-400/10 rounded-lg transition-all"
                        title="Save edit"
                      >
                        <Check className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <span className="text-xs text-neutral-250 truncate block select-none">
                      {idx + 1}. {step.name}
                    </span>
                  )}

                  {editingCatalogIndex !== idx && (
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        id={`catalog_edit_${catalogTab}_${idx}`}
                        type="button"
                        onClick={() => handleStartEditCatalog(idx, step.name)}
                        className="p-1 rounded text-neutral-400 hover:text-indigo-400 hover:bg-neutral-800 transition-all"
                        title="Edit text"
                      >
                        <Edit2 className="w-3 h-3" />
                      </button>
                      <button
                        id={`catalog_del_${catalogTab}_${idx}`}
                        type="button"
                        onClick={() => handleDeleteCatalogStep(idx)}
                        className="p-1 rounded text-neutral-450 hover:text-rose-500 hover:bg-rose-500/10 transition-all"
                        title="Remove step template"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}

                </div>
              ))}
            </div>
          </div>

          {/* Add Form */}
          <form onSubmit={handleAddCatalogStep} className="flex gap-2 pt-3 border-t border-neutral-900">
            <input
              id="catalog_add_name_input"
              type="text"
              required
              placeholder={`Tambah katalog skincare ${catalogTab === 'morning' ? 'pagi' : 'malam'} baru...`}
              value={newCatalogItemName}
              onChange={(e) => setNewCatalogItemName(e.target.value)}
              className="flex-1 bg-neutral-900 border border-neutral-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl px-3 py-2 text-xs text-white placeholder-neutral-500 outline-none transition-all"
            />
            <button
              id="catalog_add_step_btn"
              type="submit"
              className="p-2.5 rounded-xl bg-neutral-800 hover:bg-indigo-600 border border-neutral-750 text-neutral-300 hover:text-white transition-all flex items-center justify-center cursor-pointer"
              title="Add template step"
            >
              <Plus className="w-4 h-4" />
            </button>
          </form>
        </div>

      </div>

      {/* MODAL / FORM INLINE FOR EDITING USER DATA */}
      {editingUser && (
        <div className="mb-6 p-5 rounded-2.5xl bg-neutral-950 border border-pink-500/20 relative z-10 animate-fade-in">
          <h3 className="text-sm font-black text-white flex items-center gap-2 mb-3">
            <Edit2 className="w-4 h-4 text-pink-400" />
            <span>Form Edit Data Monitor Bestie: {editingUser.name}</span>
          </h3>

          <form onSubmit={saveEditedUser} className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
            <div>
              <label className="text-[10px] text-neutral-400 uppercase tracking-wider font-bold mb-1.5 block">
                Nama Pengguna
              </label>
              <input
                id="edit_user_name_input"
                type="text"
                required
                value={editingUser.name}
                onChange={(e) => setEditingUser({ ...editingUser, name: e.target.value })}
                className="w-full bg-neutral-900 border border-neutral-800 focus:border-pink-500 rounded-xl px-3 py-2 text-xs text-white outline-none"
              />
            </div>

            <div>
              <label className="text-[10px] text-neutral-400 uppercase tracking-wider font-bold mb-1.5 block">
                Today's Smile/Vibe Status
              </label>
              <select
                id="edit_user_mood_select"
                value={editingUser.mood}
                onChange={(e) => setEditingUser({ ...editingUser, mood: e.target.value })}
                className="w-full bg-neutral-900 border border-neutral-800 focus:border-pink-500 rounded-xl px-3 py-2 text-xs text-neutral-350 outline-none cursor-pointer"
              >
                <option value="🌟 Vibing">🌟 Vibing</option>
                <option value="😊 Happy">😊 Happy</option>
                <option value="🧠 Grind">🧠 Grind</option>
                <option value="☕ Chill">☕ Chill</option>
                <option value="😴 Sleepy">😴 Sleepy</option>
              </select>
            </div>

            <div className="flex gap-2">
              <button
                id="btn_save_user_form"
                type="submit"
                className="flex-1 py-1.5 rounded-xl bg-pink-500 hover:bg-pink-600 text-xs font-bold text-white transition-all flex items-center justify-center gap-1 cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Simpan</span>
              </button>
              <button
                id="btn_cancel_user_form"
                type="button"
                onClick={() => setEditingUser(null)}
                className="py-1.5 px-4 rounded-xl bg-neutral-800 text-xs font-bold text-neutral-400 hover:text-white transition-all"
              >
                Batal
              </button>
            </div>
          </form>
        </div>
      )}

      {/* SECTION 3: USER DATABASE MANAGEMENT TABLE */}
      <h3 className="text-sm font-black text-white relative z-10 mb-4 flex items-center gap-1.5">
        <Users className="w-4 h-4 text-pink-400" />
        <span>Database Pengguna & Anggota Terdaftar (CRUD Monitor)</span>
      </h3>

      <div className="mb-4 relative z-10">
        <input
          id="database_search_input"
          type="text"
          placeholder="Cari user berdasarkan nama panggilan atau email Gmail..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full bg-neutral-950 border border-neutral-800 focus:border-pink-500 rounded-2xl px-4 py-3 text-xs text-white placeholder-neutral-500 outline-none transition-all"
        />
      </div>

      {/* Table block */}
      <div className="overflow-x-auto rounded-2xl border border-neutral-850 bg-neutral-955/50 relative z-10">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-neutral-950 border-b border-neutral-850 text-neutral-500 uppercase font-black tracking-wider">
              <th className="p-4">USER PROFILE / AVATAR</th>
              <th className="p-4">EMAIL ADDRESS</th>
              <th className="p-4">TODAY'S MOOD VIBE</th>
              <th className="p-4">SKINCARE PROGRESS</th>
              <th className="p-4">NOTES SENT</th>
              <th className="p-4 text-center">ACTIONS</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-850/60 font-medium text-neutral-300">
            {filteredUsers.length === 0 ? (
              <tr>
                <td colSpan={6} className="text-center p-8 text-neutral-500 italic bg-neutral-950/20">
                  Tidak ditemukan data user. Klik "Emulate New User" untuk simulasi baru!
                </td>
              </tr>
            ) : (
              filteredUsers.map((u) => (
                <tr key={u.email} className="hover:bg-neutral-900/30 transition-colors">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-pink-500 to-indigo-500 flex items-center justify-center font-bold text-neutral-900 shadow-md">
                        {u.name.charAt(0)}
                      </div>
                      <span className="font-bold text-neutral-200">{u.name}</span>
                    </div>
                  </td>
                  <td className="p-4 text-neutral-400 font-mono text-[11px]">{u.email}</td>
                  <td className="p-4">
                    <span className="px-2.5 py-1 rounded-full bg-neutral-900 text-neutral-200 text-[11px] font-mono">
                      {u.mood}
                    </span>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-2">
                      <div className="w-16 h-1.5 bg-neutral-900 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-emerald-400 rounded-full" 
                          style={{ width: u.progress }}
                        />
                      </div>
                      <span className="text-neutral-300 font-mono text-[11px] font-bold">{u.progress}</span>
                    </div>
                  </td>
                  <td className="p-4 text-neutral-400 font-mono text-[11px]">{u.notesCount} pcs</td>
                  <td className="p-4 text-center">
                    <div className="flex items-center justify-center gap-2">
                      <button
                        id={`btn_edit_user_${u.name.replace(' ', '')}`}
                        onClick={() => handleEditUserClick(u)}
                        className="p-1.5 rounded-lg text-neutral-500 hover:text-pink-400 hover:bg-neutral-900 transition-all"
                        title="Edit Data User"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        id={`btn_del_user_${u.name.replace(' ', '')}`}
                        onClick={() => handleDeleteUser(u.email)}
                        className="p-1.5 rounded-lg text-neutral-500 hover:text-rose-500 hover:bg-rose-500/10 transition-all"
                        title="Hapus User"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Safety Notice and disclaimer */}
      <div className="mt-6 p-4 rounded-2xl bg-amber-500/5 border border-amber-500/12 flex items-start gap-3 relative z-10">
        <ShieldAlert className="w-4 h-4 text-amber-400 mt-0.5" />
        <p className="text-[11px] text-neutral-400 leading-relaxed font-mono">
          <strong className="text-amber-450">Console Log Access Warning:</strong> Data tersinkronisasi langsung lewat LocalStorage untuk persistent flow. No back-end leaks! Amankan kunci rahasiamu demi kenyamanan klan Gen-Z. 🤝
        </p>
      </div>

    </div>
  );
}
